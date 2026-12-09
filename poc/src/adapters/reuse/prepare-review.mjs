import fs from 'node:fs';import path from 'node:path';import {put,hash,run} from './prepare.mjs';
// Prepare editable copies BEFORE asking the user to open anything. Ctrl+S is safe
// on these copies; immutable experiment originals stay in the run directory.
const [phase,tag]=process.argv.slice(2);if(!['source','target'].includes(phase)||!/^[-\w]+$/.test(tag??''))throw Error('Usage: prepare-review.mjs source|target NEW-TAG');
const dir='poc/fixtures/FX03/editable-'+tag;if(fs.existsSync(dir))throw Error('Preserve prior edits');fs.mkdirSync(dir,{recursive:true});
const entries=phase==='source'?[{name:'source-editable.pptx',source:'poc/fixtures/FX03/source.pptx'}]:['single','batch'].map(route=>({name:route+'-editable.pptx',source:run+'/alternative-002/'+route+'/output.pptx'}));
const files=entries.map(e=>{const target=path.join(dir,e.name);fs.copyFileSync(e.source,target,fs.constants.COPYFILE_EXCL);return {source:e.source,editable:target,sha256:hash(target)};});
put(dir+'/manifest.json',{phase,tag,files,workflow:'Open ONLY editable copies above, then normal Ctrl+S; do not require late Save As',immutable_source:'run experiment originals retained separately',no_automatic_overwrite:true});console.log(JSON.stringify({editable_copies_ready:files},null,2));
