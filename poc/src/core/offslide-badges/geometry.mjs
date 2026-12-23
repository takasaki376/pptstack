// Slide-space AABB geometry in EMU. Rotation -> conservative flag.
export function intersects(a,b){ // a,b = {x,y,w,h}
 return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}
export function unionBounds(list){
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const r of list){if(!r||r.x===null||r.x===undefined)continue;x0=Math.min(x0,r.x);y0=Math.min(y0,r.y);x1=Math.max(x1,r.x+r.w);y1=Math.max(y1,r.y+r.h)}
 if(x0===Infinity)return null;
 return {x:x0,y:y0,w:x1-x0,h:y1-y0};
}
export function slideRect(slideEmu){return {x:0,y:0,w:slideEmu[0],h:slideEmu[1]}}
export function pt(emu){return emu/12700}
