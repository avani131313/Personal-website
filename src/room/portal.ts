/* Animate a clone of the *actual* browser cover, not a WebGL screenshot.
   The compositor can keep the flight smooth even while a world downloads. */
export function beginPortal(slug: string): HTMLElement | null {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const source = document.getElementById('cover-'+slug);
  if (!source || source.style.visibility!=='visible') return null;
  const width=source.offsetWidth,height=source.offsetHeight;
  const bounds=source.getBoundingClientRect();
  if (!width || !height || bounds.right<0 || bounds.bottom<0 || bounds.left>innerWidth || bounds.top>innerHeight) return null;
  const layer=document.createElement('div');
  layer.className='portal-flight';
  const clone=source.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id'); clone.removeAttribute('data-active');
  clone.style.opacity='1'; clone.style.visibility='visible';
  layer.append(clone); document.body.append(layer);
  const scale=Math.max(innerWidth/width,innerHeight/height)*1.025;
  const x=(innerWidth-width*scale)/2, y=(innerHeight-height*scale)/2;
  clone.animate([{transform:source.style.transform},{transform:`matrix3d(${scale},0,0,0,0,${scale},0,0,0,0,1,0,${x},${y},0,1)`}], {duration:950,easing:'cubic-bezier(.19,.72,.25,1)',fill:'forwards'});
  return layer;
}
export function finishPortal(layer: HTMLElement|null) {
  if (!layer) return;
  // Hold the enlarged cover until navigation has committed, then reveal the world.
  const animation=layer.animate([{opacity:1},{opacity:0}], {duration:550,delay:150,easing:'ease-in-out',fill:'forwards'});
  animation.onfinish=()=>layer.remove();
  window.setTimeout(()=>layer.remove(),1000);
}
export function cancelPortal(layer: HTMLElement|null) { layer?.remove(); }
