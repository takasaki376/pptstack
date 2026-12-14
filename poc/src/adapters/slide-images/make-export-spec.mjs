import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=process.cwd();
const sel=JSON.parse(fs.readFileSync('poc/expected/PoC08/selection.json','utf8'));
const runId=process.argv[2];
if(!runId)throw new Error('usage: node make-export-spec.mjs <run-id>');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const decks=new Map();
for(const c of sel.cases){
 if(!decks.has(c.source_path))decks.set(c.source_path,{pptx:path.resolve(root,c.source_path),sha256:c.source_sha256,slides:[]});
 decks.get(c.source_path).slides.push({id:c.id,index:c.slide_index,W:c.slide_size_pt[0],H:c.slide_size_pt[1]});
}
const deckList=[...decks.values()];
const outRoot=path.join(root,'poc/runs',runId,'PoC08/exports');
fs.mkdirSync(outRoot,{recursive:true});
const functional={runId,outDir:outRoot,decks:deckList,batches:[
 {label:'rep1',outputs:[{tag:'main1920',width:1920,reps:1}]},
 {label:'rep2',outputs:[{tag:'main1920',width:1920,reps:1}]},
 {label:'rep3',outputs:[{tag:'main1920',width:1920,reps:1}]},
 {label:'extra960',outputs:[{tag:'w960',width:960,reps:1}]},
 {label:'extra2560',outputs:[{tag:'w2560',width:2560,reps:1}]}
]};
fs.writeFileSync(path.join(root,'poc/work/PoC08',`export-spec-${runId}.json`),JSON.stringify(functional,null,2));
const perfOut=path.join(root,'poc/runs',runId,'PoC08/perf-exports');
fs.mkdirSync(perfOut,{recursive:true});
const perf={runId,outDir:perfOut,decks:deckList,batches:[
 {label:'warmup',outputs:[{tag:'perf1920',width:1920,reps:1}],measurePeak:true},
 {label:'m1',outputs:[{tag:'perf1920',width:1920,reps:1}],measurePeak:true},
 {label:'m2',outputs:[{tag:'perf1920',width:1920,reps:1}],measurePeak:true},
 {label:'m3',outputs:[{tag:'perf1920',width:1920,reps:1}],measurePeak:true},
 {label:'m4',outputs:[{tag:'perf1920',width:1920,reps:1}],measurePeak:true},
 {label:'m5',outputs:[{tag:'perf1920',width:1920,reps:1}],measurePeak:true}
]};
fs.writeFileSync(path.join(root,'poc/work/PoC08',`perf-spec-${runId}.json`),JSON.stringify(perf,null,2));
console.log(JSON.stringify({decks:deckList.length,slides:sel.cases.length,functional:path.join('poc/work/PoC08',`export-spec-${runId}.json`),perf:path.join('poc/work/PoC08',`perf-spec-${runId}.json`)}));
