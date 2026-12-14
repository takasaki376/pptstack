import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const run='poc/runs/RUN-PoC08-20261213/PoC08';
const out='poc/runs/RUN-PoC08-review-20261214/PoC08';
fs.mkdirSync(out,{recursive:true});
const audit={review_date:'2026-12-14',office_operations:false};
audit.hashes={};
for(const name of ['evidence-index-001.json','code-manifest-001.json']){
 const data=rd(`${run}/${name}`), entries=Array.isArray(data)?data:data.entries;
 audit.hashes[name]={total:entries.length,mismatches:entries.filter(e=>!fs.existsSync(e.path)||hash(e.path)!==e.sha256).map(e=>e.path)};
}
audit.exports=[];
for(const batch of ['rep1','rep2','rep3','extra960','extra2560']){
 const manifest=rd(`${run}/exports/${batch}/manifest.json`);
 for(const f of manifest.files){
  const bytes=fs.readFileSync(f.path);
  audit.exports.push({batch,id:f.id,hash_matches:hash(f.path)===f.sha256,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),expected_width:f.width,expected_height:f.height_expected});
 }
}
audit.performance=rd(`${run}/perf-exports/index.json`);
audit.transfer=rd('poc/work/PoC08/RUN-PoC08-20261213/review/transfer-verify-result.json');
audit.report_missing_transfer_result=!fs.existsSync(`${run}/transfer-verify-result.json`);
audit.reference=rd('poc/expected/PoC08/reference-manifest.json');
audit.pdf_alternative_files=fs.readdirSync(run,{recursive:true}).filter(p=>/\.pdf$|alternative/i.test(p));
fs.writeFileSync(`${out}/ledger-before.json`,fs.readFileSync('tasks/task-index.yaml'));
fs.writeFileSync(`${out}/review-audit.json`,JSON.stringify(audit,null,2));
console.log(JSON.stringify({hashes:audit.hashes,exports:audit.exports.length,exports_valid:audit.exports.filter(x=>x.hash_matches&&x.width===x.expected_width&&x.height===x.expected_height).length,transfer_moved:audit.transfer.moved,pdf_alternative_files:audit.pdf_alternative_files},null,2));
