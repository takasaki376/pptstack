import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {load,fileAccess} from './model.mjs';
import {render} from './render.mjs';

const args=process.argv.slice(2),command=args.shift();
const options={root:path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),json:false,check:false};
function usage(message){if(message)console.error(message);console.error('Usage: node tools/task-management/cli.mjs check|generate [--root PATH] [--context FILE] [--json] [--check]');process.exitCode=2;}
if(!['check','generate'].includes(command))usage('check または generate を指定してください');
else {
  try {
    while(args.length){const arg=args.shift();if(['--root','--context'].includes(arg)){if(!args[0]||args[0].startsWith('--'))throw Error(`${arg}の値が必要`);options[arg.slice(2)]=args.shift();}else if(arg==='--json')options.json=true;else if(arg==='--check')options.check=true;else throw Error(`不明な引数: ${arg}`);}
    if(command==='check'&&options.check)throw Error('--check はgenerate専用');
    const root=path.resolve(options.root),access=fileAccess(root);
    const context=options.context?JSON.parse(access.read(options.context)):{};
    const model=load(root,context);
    const report={...model.summary,diagnostics:model.diagnostics,readiness:model.tasks.map(t=>({id:t.id,...t.readiness}))};
    if(model.summary.errors){console.error(options.json?JSON.stringify(report,null,2):`FAIL: ${model.summary.errors} errors\n`+model.diagnostics.filter(d=>d.level==='error').map(d=>`${d.code} ${d.subject}: ${d.message}`).join('\n'));process.exitCode=1;}
    else {
      let stale=[];
      if(command==='generate'){
        const outputs=render(model);
        for(const [p,text] of Object.entries(outputs)){
          if(options.check){if(!access.exists(p)||access.read(p)!==text)stale.push(p);}
          else {fs.mkdirSync(path.dirname(access.resolve(p)),{recursive:true});fs.writeFileSync(access.resolve(p),text);}
        }
      }
      if(stale.length){console.error(`STALE: ${stale.join(', ')}`);process.exitCode=1;}
      else console.log(options.json?JSON.stringify(report,null,2):`PASS: ${model.summary.tasks} tasks (${model.summary.detailed} detailed / ${model.summary.outline} outline), ${model.summary.topLevel} categories, ${model.summary.coverageTargets} PoC/X, ${model.summary.warnings} warnings${command==='generate'?options.check?' / generated files match':' / generated 3 files':''}`);
    }
  }catch(e){console.error(`ERROR: ${e.message}`);process.exitCode=2;}
}
