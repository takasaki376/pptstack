import fs from 'node:fs';
import zlib from 'node:zlib';
// Minimal ZIP reader (stored + deflate) and writer (stored), matching
// poc/src/adapters/slide-images/verify-transfer.mjs reader conventions.
export function zipEntries(file){
 const buf=fs.readFileSync(file);let eocd=-1;
 for(let i=buf.length-22;i>=Math.max(0,buf.length-22-65536);i--){if(buf.readUInt32LE(i)===0x06054b50){eocd=i;break}}
 if(eocd<0)throw new Error('zip EOCD not found: '+file);
 const count=buf.readUInt16LE(eocd+10);let off=buf.readUInt32LE(eocd+16);const meta={};
 for(let i=0;i<count;i++){
  if(buf.readUInt32LE(off)!==0x02014b50)throw new Error('bad central header');
  const method=buf.readUInt16LE(off+10),csize=buf.readUInt32LE(off+20),lho=buf.readUInt32LE(off+42);
  const nlen=buf.readUInt16LE(off+28),elen=buf.readUInt16LE(off+30),clen=buf.readUInt16LE(off+32);
  const name=buf.toString('utf8',off+46,off+46+nlen);
  meta[name]={method,csize,lho};off+=46+nlen+elen+clen;
 }
 const get=name=>{
  const e=meta[name];if(!e)return null;
  const lnlen=buf.readUInt16LE(e.lho+26),lelen=buf.readUInt16LE(e.lho+28);
  const start=e.lho+30+lnlen+lelen;const raw=buf.slice(start,start+e.csize);
  return e.method===8?zlib.inflateRawSync(raw):e.method===0?raw:null;
 };
 return {names:Object.keys(meta),get,buf};
}
// entries: [{name, data:Buffer|string}] -> Buffer (stored method, UTF-8 names)
export function zipWrite(entries){
 const locals=[],centrals=[];let offset=0;
 for(const e of entries){
  const name=Buffer.from(e.name,'utf8');const data=Buffer.isBuffer(e.data)?e.data:Buffer.from(String(e.data),'utf8');
  const crc=crc32(data);
  const lh=Buffer.alloc(30);lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(0x0800,6);lh.writeUInt16LE(0,8);lh.writeUInt16LE(0,10);lh.writeUInt16LE(0,12);lh.writeUInt32LE(crc,14);lh.writeUInt32LE(data.length,18);lh.writeUInt32LE(data.length,22);lh.writeUInt16LE(name.length,26);lh.writeUInt16LE(0,28);
  locals.push(lh,name,data);
  const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(20,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(0x0800,8);ch.writeUInt16LE(0,10);ch.writeUInt16LE(0,12);ch.writeUInt16LE(0,14);ch.writeUInt32LE(crc,16);ch.writeUInt32LE(data.length,20);ch.writeUInt32LE(data.length,24);ch.writeUInt16LE(name.length,28);ch.writeUInt16LE(0,30);ch.writeUInt16LE(0,32);ch.writeUInt16LE(0,34);ch.writeUInt16LE(0,36);ch.writeUInt32LE(0,38);ch.writeUInt32LE(offset,42);
  centrals.push(ch,name);
  offset+=30+name.length+data.length;
 }
 const cdSize=centrals.reduce((a,b)=>a+b.length,0);
 const eocd=Buffer.alloc(22);eocd.writeUInt32LE(0x06054b50,0);eocd.writeUInt16LE(entries.length,8);eocd.writeUInt16LE(entries.length,10);eocd.writeUInt32LE(cdSize,12);eocd.writeUInt32LE(offset,16);
 return Buffer.concat([...locals,...centrals,eocd]);
}
const CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(buf){let c=0xFFFFFFFF;for(let i=0;i<buf.length;i++)c=CRC_TABLE[(c^buf[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
