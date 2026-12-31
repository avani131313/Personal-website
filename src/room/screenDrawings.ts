import { WallItem } from '../content/walls';
import { profile } from '../content/profile';
import { experience } from '../content/experience';
import { skills } from '../content/skills';
import { awards, certificates } from '../content/certifications';
import { getPicture, projectClips, sizeOf } from './liveClips';

/* Draws what each wall screen shows. "time" is in seconds, so the pictures move. */
export type Pen = CanvasRenderingContext2D;

const font = (weight: number, size: number) => `${weight} ${size}px "Space Grotesk", sans-serif`;
const ink = '#f1efe8';
const quiet = '#c2c9c9';
const cyan = '#86e3ed';
const amber = '#e8b780';
const side = 56;

/* The last part of every screen: its name, one line and an arrow. */
export const labelHeight = 208;
export function drawLabel(pen: Pen, item: WallItem, width: number, height: number, time: number) {
  const top = height - labelHeight;
  pen.fillStyle = '#111a1e';
  pen.fillRect(0, top, width, labelHeight);
  pen.fillStyle = 'rgba(255,255,255,0.14)';
  pen.fillRect(0, top, width, 2);

  const arrowRoom = 130;
  let size = 70;
  do { pen.font = font(700, size); size -= 2; } while (pen.measureText(item.name).width > width - side * 2 - arrowRoom);
  pen.textBaseline = 'alphabetic';
  pen.textAlign = 'left';
  pen.fillStyle = ink;
  pen.fillText(item.name, side - 3, top + 92);

  pen.fillStyle = quiet;
  pen.font = font(450, 36);
  wrap(pen, item.line, side, top + 138, width - side * 2 - arrowRoom, 42, 2);

  const x = width - side - 40, y = top + labelHeight / 2;
  const nudge = Math.max(0, Math.sin(time * 2.2)) * 7;
  pen.strokeStyle = ink;
  pen.lineWidth = 3;
  pen.beginPath();
  pen.arc(x, y, 40, 0, Math.PI * 2);
  pen.stroke();
  pen.lineWidth = 4;
  pen.lineCap = pen.lineJoin = 'round';
  pen.beginPath();
  pen.moveTo(x - 17 + nudge, y);
  pen.lineTo(x + 15 + nudge, y);
  pen.moveTo(x + 3 + nudge, y - 12);
  pen.lineTo(x + 15 + nudge, y);
  pen.lineTo(x + 3 + nudge, y + 12);
  pen.stroke();
}

function wrap(pen: Pen, text: string, x: number, y: number, room: number, lineHeight: number, mostLines = 9) {
  let line = '', lines = 0;
  for (const word of text.split(' ')) {
    if (line && pen.measureText(line + ' ' + word).width > room) {
      pen.fillText(line, x, y + lines * lineHeight);
      lines++;
      line = word;
      if (lines === mostLines) return lines;
    } else {
      line = line ? line + ' ' + word : word;
    }
  }
  pen.fillText(line, x, y + lines * lineHeight);
  return lines + 1;
}

/* Fills an area with a video, cutting off what does not fit. */
function drawClip(pen: Pen, slug: string, x: number, y: number, width: number, height: number) {
  const picture = getPicture(slug);
  if (!picture) return;
  const full = sizeOf(picture);
  const scale = Math.max(width / full.width, height / full.height);
  const cutWidth = width / scale, cutHeight = height / scale;
  pen.drawImage(picture, (full.width - cutWidth) / 2, 0, cutWidth, cutHeight, x, y, width, height);
}

/* A sentence types itself out, waits, then the next one starts. */
function drawAbout(pen: Pen, width: number, height: number, time: number) {
  const sentences = [profile.line, 'I care about the product side of AI.', 'I turn data into things people use.'];
  const each = 5.5;
  const text = sentences[Math.floor(time / each) % sentences.length];
  const typed = text.slice(0, Math.floor((time % each) * 22));
  pen.fillStyle = cyan;
  pen.font = font(500, 34);
  pen.fillText(profile.name, side, 96);
  pen.fillStyle = ink;
  pen.font = font(500, 78);
  const cursor = Math.floor(time * 2) % 2 === 0 ? '|' : '';
  wrap(pen, typed + cursor, side - 3, 220, width - side * 2, 90);
  pen.fillStyle = 'rgba(111,220,255,0.75)';
  for (let bar = 0; bar * 18 < width - side * 2; bar++) {
    const tall = 8 + Math.abs(Math.sin(bar * 0.42 + time * 1.6) * Math.sin(bar * 0.13 - time * 0.7)) * 74;
    pen.fillRect(side + bar * 18, height - 74 - tall / 2, 7, tall);
  }
}

/* A timeline. A light moves from job to job. */
function drawExperience(pen: Pen, width: number, height: number, time: number) {
  const rowHeight = (height - 60) / experience.length;
  const lit = Math.floor(time / 2.4) % experience.length;
  pen.fillStyle = 'rgba(255,255,255,0.2)';
  pen.fillRect(side + 9, 78, 3, rowHeight * (experience.length - 1));
  experience.forEach((job, index) => {
    const y = 78 + index * rowHeight;
    const isLit = index === lit;
    pen.fillStyle = isLit ? amber : '#5b6873';
    pen.beginPath();
    pen.arc(side + 10, y, isLit ? 13 : 9, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = isLit ? ink : quiet;
    pen.font = font(600, 42);
    const lines = wrap(pen, job.role, side + 52, y + 14, width - side * 2 - 52, 48, 2);
    pen.fillStyle = isLit ? amber : '#8795a1';
    pen.font = font(450, 31);
    wrap(pen, job.place, side + 52, y + 14 + lines * 46, width - side * 2 - 52, 38, 1);
  });
}

/* The real projects, playing side by side. */
function drawProjects(pen: Pen, width: number, height: number) {
  const space = 14, rows = Math.ceil(projectClips.length / 2);
  const wide = (width - space * 3) / 2, tall = (height - space * (rows + 1)) / rows;
  projectClips.forEach(({ slug, name }, index) => {
    const x = space + (index % 2) * (wide + space), y = space + Math.floor(index / 2) * (tall + space);
    pen.save();
    pen.beginPath();
    pen.roundRect(x, y, wide, tall, 14);
    pen.clip();
    pen.fillStyle = '#10171f';
    pen.fillRect(x, y, wide, tall);
    drawClip(pen, slug, x, y, wide, tall);
    pen.font = font(600, 29);
    pen.fillStyle = 'rgba(5,8,13,0.86)';
    pen.fillRect(x, y + tall - 50, pen.measureText(name).width + 36, 50);
    pen.fillStyle = ink;
    pen.fillText(name, x + 18, y + tall - 15);
    pen.restore();
  });
}

/* Rows of skills slide past each other. */
function drawSkills(pen: Pen, width: number, height: number, time: number) {
  const rowHeight = height / skills.length;
  skills.forEach(({ items }, row) => {
    pen.font = font(600, 58);
    const text = items.join('     ') + '     ';
    const length = pen.measureText(text).width;
    const moved = (time * (26 + row * 7)) % length;
    const start = row % 2 === 0 ? -moved : moved - length;
    pen.fillStyle = [ink, cyan, ink, amber][row % 4];
    pen.globalAlpha = row % 2 === 0 ? 0.95 : 0.8;
    for (let x = start; x < width; x += length) pen.fillText(text, x, rowHeight * (row + 0.62));
  });
  pen.globalAlpha = 1;
}

/* Certificates move up one at a time. */
function drawCertifications(pen: Pen, width: number, height: number, time: number) {
  const all = [...awards, ...certificates];
  const cardHeight = 176, space = 18, step = cardHeight + space;
  const steps = time / 2.6;
  const moved = (Math.floor(steps) + Math.min(1, Math.max(0, (steps % 1) * 3 - 2)) ** 2) * step;
  for (let index = Math.floor(moved / step) - 1; index * step - moved < height; index++) {
    const item = all[((index % all.length) + all.length) % all.length];
    const y = index * step - moved + 26;
    pen.fillStyle = '#121b24';
    pen.beginPath();
    pen.roundRect(side - 18, y, width - side * 2 + 36, cardHeight, 18);
    pen.fill();
    pen.fillStyle = amber;
    pen.beginPath();
    pen.arc(side + 34, y + 62, 22, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = '#121b24';
    pen.lineWidth = 5;
    pen.beginPath();
    pen.moveTo(side + 25, y + 62);
    pen.lineTo(side + 32, y + 70);
    pen.lineTo(side + 45, y + 54);
    pen.stroke();
    pen.fillStyle = ink;
    pen.font = font(600, 36);
    const lines = wrap(pen, item.name, side + 80, y + 62, width - side * 2 - 80, 42, 2);
    pen.fillStyle = quiet;
    pen.font = font(450, 28);
    wrap(pen, item.from, side + 80, y + 62 + lines * 42, width - side * 2 - 80, 34, 1);
  }
}

export function drawScreen(pen: Pen, item: WallItem, width: number, height: number, time: number, separateClip = false) {
  const top = height - labelHeight;
  pen.textBaseline = 'alphabetic';
  pen.textAlign = 'left';
  pen.fillStyle = '#070c12';
  pen.fillRect(0, 0, width, height);
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, width, top);
  pen.clip();
  if (item.slug === 'about') drawAbout(pen, width, top, time);
  else if (item.slug === 'experience') drawExperience(pen, width, top, time);
  else if (item.slug === 'projects') drawProjects(pen, width, top);
  else if (item.slug === 'skills') drawSkills(pen, width, top, time);
  else if (item.slug === 'certifications') drawCertifications(pen, width, top, time);
  else if (item.hasClip) {
    // The project preview is a distinct GPU video texture on top of this panel.
    if (!separateClip) {
      const picture = getPicture(item.slug);
      if (picture) {
        const full = sizeOf(picture);
        const scale = Math.min(width / full.width, top / full.height);
        const wide = full.width * scale, tall = full.height * scale;
        pen.drawImage(picture, (width - wide) / 2, (top - tall) / 2, wide, tall);
      }
    }
  } else {
    pen.fillStyle = cyan;
    pen.font = font(600, 120);
    wrap(pen, item.name, side, 190, width - side * 2, 130);
  }
  pen.restore();
  drawLabel(pen, item, width, height, time);
}
