import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
export const RUN='poc/runs/RUN-PoC06-20261209/PoC06';
export const read=p=>JSON.parse(fs.readFileSync(p));export const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
export function put(p,v){if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n');}
