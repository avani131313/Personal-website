import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/* Surface patterns are drawn in code, so there are no big image files to download. */
type Draw = (pen: CanvasRenderingContext2D, width: number, height: number) => void;

function drawTexture(width: number, height: number, draw: Draw, isColor: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!, width, height);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  if (isColor) texture.colorSpace = SRGBColorSpace;
  return texture;
}

/* The same "random" numbers every visit, so the room never changes. */
function makeRandom(seed: number) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/* The pale version takes on the colour of the material, so the desk can match each theme. */
export function woodTexture(isPale = false) {
  const random = makeRandom(11);
  return drawTexture(2048, 1024, (pen, width, height) => {
    pen.fillStyle = isPale ? '#e6d9d0' : '#5a382a';
    pen.fillRect(0, 0, width, height);
    for (let line = 0; line < 1500; line++) {
      const y = random() * height;
      const wave = 2 + random() * 7;
      pen.strokeStyle = random() > 0.45 ? `rgba(28,15,10,${random() * (isPale ? 0.2 : 0.4)})` : `rgba(168,116,84,${random() * 0.22})`;
      pen.lineWidth = 0.5 + random() * 1.8;
      pen.beginPath();
      const start = random() * width - 500;
      pen.moveTo(start, y);
      pen.bezierCurveTo(start + 300, y + wave, start + 700, y - wave, start + 500 + random() * 1300, y + wave * 0.4);
      pen.stroke();
    }
  }, true);
}

export function marbleTexture() {
  const random = makeRandom(5);
  return drawTexture(1024, 1024, (pen, width, height) => {
    pen.fillStyle = '#141b25';
    pen.fillRect(0, 0, width, height);
    for (let vein = 0; vein < 34; vein++) {
      let x = random() * width;
      let y = random() * height;
      const direction = random() * Math.PI;
      pen.strokeStyle = `rgba(150,170,190,${0.12 + random() * 0.4})`;
      pen.lineWidth = 0.6 + random() * 1.8;
      pen.beginPath();
      pen.moveTo(x, y);
      for (let step = 0; step < 26; step++) {
        const angle = direction + (random() - 0.5) * 1.7;
        x += Math.cos(angle) * 24;
        y += Math.sin(angle) * 24;
        pen.lineTo(x, y);
      }
      pen.stroke();
    }
  }, true);
}

export function brushedMetalTexture() {
  const random = makeRandom(3);
  return drawTexture(1024, 1024, (pen, width, height) => {
    pen.fillStyle = '#8a8a8a';
    pen.fillRect(0, 0, width, height);
    for (let line = 0; line < 5200; line++) {
      const shade = random() > 0.5 ? 255 : 0;
      pen.fillStyle = `rgba(${shade},${shade},${shade},${random() * 0.12})`;
      pen.fillRect(random() * width - 200, random() * height, 80 + random() * 600, 1);
    }
  }, false);
}

/* Soft blotches plus fine speckle. Used for concrete, felt and plastic. */
export function speckleTexture(blotches: number, seed: number) {
  const random = makeRandom(seed);
  return drawTexture(512, 512, (pen, width, height) => {
    pen.fillStyle = '#808080';
    pen.fillRect(0, 0, width, height);
    for (let blotch = 0; blotch < blotches; blotch++) {
      const x = random() * width;
      const y = random() * height;
      const radius = 20 + random() * 80;
      const shade = random() > 0.5 ? 255 : 0;
      const soft = pen.createRadialGradient(x, y, 0, x, y, radius);
      soft.addColorStop(0, `rgba(${shade},${shade},${shade},0.1)`);
      soft.addColorStop(1, `rgba(${shade},${shade},${shade},0)`);
      pen.fillStyle = soft;
      pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    const pixels = pen.getImageData(0, 0, width, height);
    for (let index = 0; index < pixels.data.length; index += 4) {
      const change = (random() - 0.5) * 90;
      for (let channel = 0; channel < 3; channel++) pixels.data[index + channel] += change;
    }
    pen.putImageData(pixels, 0, 0);
  }, false);
}

/* The AVANI sign: A shapes without a crossbar, spaced widely. */
export function signTexture(blur: number) {
  return drawTexture(1536, 512, (pen) => {
    const drawLetters = () => {
      const left = 270, top = 170, bottom = 342;
      const peak = (x: number) => { pen.moveTo(x, bottom); pen.lineTo(x + 78, top); pen.lineTo(x + 156, bottom); };
      const valley = (x: number) => { pen.moveTo(x, top); pen.lineTo(x + 78, bottom); pen.lineTo(x + 156, top); };
      pen.beginPath();
      peak(left);
      valley(left + 226);
      peak(left + 452);
      pen.moveTo(left + 700, bottom); pen.lineTo(left + 700, top); pen.lineTo(left + 828, bottom); pen.lineTo(left + 828, top);
      pen.moveTo(left + 946, top); pen.lineTo(left + 946, bottom);
      pen.stroke();
    };
    pen.strokeStyle = '#ffffff';
    pen.lineJoin = 'miter';
    pen.miterLimit = 8;
    pen.lineWidth = blur ? 34 : 19;
    if (blur) pen.filter = `blur(${blur}px)`;
    drawLetters();
  }, true);
}

/* A cone of light seen through haze: bright at the top, gone at the bottom. */
export function hazeTexture() {
  return drawTexture(256, 256, (pen, width, height) => {
    const pixels = pen.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const down = y / height;
        const spread = 0.12 + down * 0.36;
        const side = (x / width - 0.5) / spread;
        const strength = Math.exp(-side * side * 2.4) * (1 - down) ** 1.6;
        const index = (y * width + x) * 4;
        pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = 255;
        pixels.data[index + 3] = strength * 255;
      }
    }
    pen.putImageData(pixels, 0, 0);
  }, true);
}
