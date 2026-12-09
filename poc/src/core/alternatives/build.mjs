import fs from 'node:fs';import {put,hash} from './setup.mjs';
// Local copies preserve all old implementation bytes and historical regressions.
let tx=fs.readFileSync('poc/src/core/patch/transaction.mjs','utf8');
tx=tx.replace("from './xml-patch.mjs'","from '../patch/xml-patch.mjs'");
tx=tx.replace("const B=read(Bfile),D=read(Dfile),P=read(request.Psnapshot),pkg=read(request.Ppackage);",`const B=read(Bfile),D=read(Dfile),P=read(request.Psnapshot),pkg=read(request.Ppackage);
 const freshPath=path.join(dir,'fresh-package.json');
 packageJobs([{action:'read',input:path.resolve(Pfile),output:path.resolve(freshPath)}],dir,'bind-source');
 const fresh=read(freshPath),actualP=normalize(fresh,{source:P.source,verifiedLineage:true});
 const order=v=>Array.isArray(v)?v.map(order):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,order(v[k])])):v;
 const same=(a,b)=>JSON.stringify(order(a))===JSON.stringify(order(b));
 if(!same(pkg,fresh)||!same(P.entities,actualP.entities)||!same(P.issues,actualP.issues))return finish(4,'stopped_cache_content_binding');
 if(hash(Pfile)!==expectedPHash)return finish(4,'stopped_source_changed_during_extract');`);
tx=tx.replace('afterStage?.();',"afterStage?.();\n  const expectedStagedHash=read(path.join(dir,'checkpoint-validated.json')).staged_sha256;");
tx=tx.replace('staged:path.resolve(staged),output:path.resolve(output)','staged:path.resolve(staged),expectedStagedHash,output:path.resolve(output)');
tx=tx.replace("path.resolve('poc/src/core/patch/publish.ps1')","path.resolve('poc/src/adapters/alternatives/publish.ps1')");
tx=tx.replace('write(receipt,{',"if(fault==='process_exit_after_publish')process.exit(99);\n  write(receipt,{");
tx=tx.replace("  afterStage?.();","  write(path.join(dir,'publish-journal.json'),{stage:'validated',P_sha256:expectedPHash,D_sha256:expectedDHash,staged_sha256:hash(staged),output,policy:'existing output without matching receipt is stopped, no blind replay'});\n  afterStage?.();");
put('poc/src/core/alternatives/transaction-b.mjs',tx);
let a=fs.readFileSync('poc/src/core/patch/transaction.mjs','utf8').replace("from './xml-patch.mjs'","from '../patch/xml-patch.mjs'");
// Fault instrumentation only; normal A path is unchanged. Used for real process death.
a=a.replace('write(receipt,{',"if(fault==='process_exit_after_publish')process.exit(99);\n  write(receipt,{");
put('poc/src/core/alternatives/transaction-a.mjs',a);
put('poc/src/core/alternatives/build-manifest.json',{A_original_sha256:hash('poc/src/core/patch/transaction.mjs'),A_instrumentation:'actual process.exit(99) after publish before receipt; import path only otherwise',B_copy_sha256:hash('poc/src/core/alternatives/transaction-b.mjs'),old_core_modified:false});
