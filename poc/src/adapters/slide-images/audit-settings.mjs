import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import zlib from 'node:zlib';
// Audit slideshow/settings-bearing XML parts of pptx files (no COM, read-only zip scan).
// Detects unintended setting drift vs a baseline (e.g. fresh PowerPoint deck).
// usage: node audit-settings.mjs <outJson> <pptx...>
const rd=p=>fs.readFileSync(p);
function zipGet(buf,wanted){
 let eocd=-1;for(let i=buf.length-22;i>=Math.max(0,buf.length-22-65536);i--){if(buf.readUInt32LE(i)===0x06054b50){eocd=i;break}}
 if(eocd<0)return{};
 const count=buf.readUInt16LE(eocd+10);let off=buf.readUInt32LE(eocd+16);const meta={};
 for(let i=0;i<count;i++){
  const nlen=buf.readUInt16LE(off+28),elen=buf.readUInt16LE(off+30),clen=buf.readUInt16LE(off+32);
  const name=buf.toString('utf8',off+46,off+46+nlen);const method=buf.readUInt16LE(off+10),csize=buf.readUInt32LE(off+20),lho=buf.readUInt32LE(off+42);
  meta[name]={method,csize,lho};off+=46+nlen+elen+clen;
 }
 const out={};
 for(const w of wanted){const e=meta[w];if(!e)continue;
  const lnlen=buf.readUInt16LE(e.lho+26),lelen=buf.readUInt16LE(e.lho+28);
  const raw=buf.slice(e.lho+30+lnlen+lelen,e.lho+30+lnlen+lelen+e.csize);
  out[w]=e.method===8?zlib.inflateRawSync(raw).toString('utf8'):raw.toString('utf8');}
 return out;
}
const showPrRe=/<p:showPr[\s\S]*?<\/p:showPr>|<p:showPr[^>]*\/>/;
const sldSzRe=/<p:sldSz[^>]*>/;
const out=[];
for(const p of process.argv.slice(3)){
 const buf=rd(p);const z=zipGet(buf,['ppt/presProps.xml','ppt/presentation.xml']);
 const pp=z['ppt/presProps.xml']||'';const pr=z['ppt/presentation.xml']||'';
 const showPr=(pp.match(showPrRe)||[''])[0];
 out.push({path:p.replace(/\\/g,'/'),sha256:crypto.createHash('sha256').update(buf).digest('hex'),
  sldSz:(pr.match(sldSzRe)||[''])[0],
  showPr:showPr||null,
  kiosk:/kiosk/.test(showPr),useTimings:(showPr.match(/useTimings="(\d)"/)||[])[1]??null,
  advanceMode:(showPr.match(/advanceMode="(\d+)"/)||[])[1]??null});
}
fs.writeFileSync(process.argv[2],JSON.stringify({generated_at:new Date().toISOString(),note:'showPr=null means element absent (application defaults)',files:out},null,1));
console.log('files='+out.length);
