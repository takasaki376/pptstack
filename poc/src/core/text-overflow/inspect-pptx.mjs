#!/usr/bin/env node
// CLI: node inspect-pptx.mjs <file.pptx> --out <xml-observations.json>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {inspectTextDeck} from './pptx-text.mjs';

const args=process.argv.slice(2);
const pptx=args.find(a=>!a.startsWith('--'));
const outIdx=args.indexOf('--out');
const out=outIdx>=0?args[outIdx+1]:null;
if(!pptx||!out){console.error('usage: inspect-pptx.mjs <file.pptx> --out <json>');process.exit(2)}
try{
 const deck=inspectTextDeck(path.resolve(pptx));
 const payload={schema_version:'0.1',kind:'xml-observations',generated_at:new Date().toISOString(),input_sha256:crypto.createHash('sha256').update(fs.readFileSync(pptx)).digest('hex'),...deck};
 fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
 fs.writeFileSync(out,JSON.stringify(payload,null,2));
 console.log(`wrote ${out} slides=${deck.slide_count}`);
}catch(e){
 console.error('inspect-pptx failed: '+(e&&e.stack||e));
 process.exit(5);
}
