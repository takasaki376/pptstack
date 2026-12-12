import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=process.cwd();
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const out='poc/expected/FX03/cross-template/notes-expectations.json';
if(fs.existsSync(out))throw new Error('Preserve '+out);
const spec=read('poc/expected/FX03/cross-template/spec.json');
const cases=read('poc/expected/FX03/cross-template/cases.json').cases;
const snaps={A:read('poc/fixtures/FX03/cross-template/source-A.snapshot.json'),B:read('poc/fixtures/FX03/cross-template/source-B.snapshot.json')};
const slideNotes={};for(const id of ['A','B'])for(const s of snaps[id].slides)slideNotes[`${id}:${s.name}`]=s.notes??'';
const expectations={};
for(const c of cases){const key=`${c.source}:${c.source_slide_name}`;if(!(key in slideNotes))throw new Error('No notes oracle for '+key);expectations[c.id]={route:c.route,policy:c.policy,kind:c.kind,source_slide:key,expected_notes:slideNotes[key]};}
const doc={version:'0.1',created_before_remediation_run:true,task_id:'T01-010',poc_id:'PoC05',spec_version:spec.version,revision:'attempt-003 remediation REV-T010-01: notes transferred verbatim; expected = source slide notes body text',cases:expectations,spec_sha256:hash('poc/expected/FX03/cross-template/spec.json'),source_snapshots:{A:{path:'poc/fixtures/FX03/cross-template/source-A.snapshot.json',sha256:hash('poc/fixtures/FX03/cross-template/source-A.snapshot.json')},B:{path:'poc/fixtures/FX03/cross-template/source-B.snapshot.json',sha256:hash('poc/fixtures/FX03/cross-template/source-B.snapshot.json')}},approval:'proposed_unapproved'};
fs.writeFileSync(out,JSON.stringify(doc,null,2)+'\n');
console.log(JSON.stringify({cases:Object.keys(expectations).length,with_notes:Object.values(expectations).filter(e=>e.expected_notes!=='').length}));
