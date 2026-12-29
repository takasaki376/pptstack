// PoC16 only: supported rectangles/straight connectors; pt and degree.
export const I=[1,0,0,1,0,0];
export function mul(a,b){return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];}
export const T=(x,y)=>[1,0,0,1,x,y],S=(x,y)=>[x,0,0,y,0,0];
export const R=d=>{const a=d*Math.PI/180;return [Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0];};
export const point=(m,[x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
export function rectPolygon([x,y,w,h],deg=0){const m=mul(mul(T(x+w/2,y+h/2),R(deg)),T(-w/2,-h/2));return [[0,0],[w,0],[w,h],[0,h]].map(p=>point(m,p));}
export function bounds(p){const x=p.map(p=>p[0]),y=p.map(p=>p[1]);return [Math.min(...x),Math.min(...y),Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)];}
export function aabbArea(a,b){return Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));}
export function area(p){return p.length<3?0:Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0];},0))/2;}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function intersect(subject,clip){let out=subject;for(let i=0;i<clip.length;i++){const a=clip[i],b=clip[(i+1)%clip.length],input=out;out=[];if(!input.length)break;let s=input.at(-1);for(const e of input){const ds=cross(a,b,s),de=cross(a,b,e),si=ds>=-1e-9,ei=de>=-1e-9;if(ei!==si){const t=ds/(ds-de);out.push([s[0]+t*(e[0]-s[0]),s[1]+t*(e[1]-s[1])]);}if(ei)out.push(e);s=e;}}return out;}
export function linePolygon(a,b,width){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(!l)return [];const x=-dy/l*width/2,y=dx/l*width/2;return [[a[0]+x,a[1]+y],[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y]];}
export const overlap=(a,b)=>area(intersect(a,b));
export function zCompare(a,b){for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length;}
