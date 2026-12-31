import { Camera, Matrix4, Vector3 } from 'three';

type XY = { x: number; y: number };
/* Perspective transform from a DOM rectangle to the four projected corners.
   The browser lays out text at its actual displayed size; only the perspective
   skew is applied, not a low-resolution WebGL text texture. */
export function homography([a,b,c,d]: XY[], width: number, height: number) {
  const dx1 = b.x-c.x, dx2 = d.x-c.x, dx3 = a.x-b.x+c.x-d.x;
  const dy1 = b.y-c.y, dy2 = d.y-c.y, dy3 = a.y-b.y+c.y-d.y;
  const denominator = dx1*dy2-dx2*dy1;
  if (Math.abs(denominator)<0.00001) return '';
  const g = (dx3*dy2-dx2*dy3)/denominator;
  const h = (dx1*dy3-dx3*dy1)/denominator;
  return 'matrix3d('+[
    (b.x-a.x+g*b.x)/width,(b.y-a.y+g*b.y)/width,0,g/width,
    (d.x-a.x+h*d.x)/height,(d.y-a.y+h*d.y)/height,0,h/height,
    0,0,1,0,a.x,a.y,0,1
  ].join(',')+')';
}
const point = new Vector3();
export function projectCover(element: HTMLElement, matrix: Matrix4, camera: Camera, viewport: {width:number;height:number}, width: number, height: number) {
  const corners = [[-width/2,height/2],[width/2,height/2],[width/2,-height/2],[-width/2,-height/2]].map(([x,y]) => {
    point.set(x,y,0.003).applyMatrix4(matrix).project(camera);
    return {x:(point.x+1)*viewport.width/2,y:(1-point.y)*viewport.height/2,z:point.z};
  });
  if (corners.some(c=>c.z < -1 || c.z > 1 || !Number.isFinite(c.x)) ||
      Math.max(...corners.map(c=>c.x))<0 || Math.min(...corners.map(c=>c.x))>viewport.width ||
      Math.max(...corners.map(c=>c.y))<0 || Math.min(...corners.map(c=>c.y))>viewport.height) {
    element.style.visibility='hidden'; return;
  }
  const distance=(a:XY,b:XY)=>Math.hypot(a.x-b.x,a.y-b.y);
  // Real layout width, rounded in small steps so it doesn't reflow on every
  // tiny mouse movement. The transform is usually within a few percent of 1×.
  const w = Math.max(8,Math.round(Math.max(distance(corners[0],corners[1]),distance(corners[2],corners[3]))/4)*4);
  const h = Math.max(8,Math.round(Math.max(distance(corners[0],corners[3]),distance(corners[1],corners[2]))/4)*4);
  const transform = homography(corners,w,h);
  if (!transform) {element.style.visibility='hidden';return;}
  element.style.width = w+'px'; element.style.height=h+'px';
  element.style.transform=transform; element.style.visibility='visible';
}
