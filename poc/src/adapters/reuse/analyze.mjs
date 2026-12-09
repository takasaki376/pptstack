import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {put,read} from './prepare.mjs';
const folder=process.argv[2];if(!folder)throw Error('Specify completed fresh trial');
const jobs=['single','batch'].map(route=>({action:'read',input:path.resolve(folder+'/'+route+'/output.pptx'),output:path.resolve(folder+'/'+route+'/package.json')}));
put(folder+'/extract-request.json',jobs);
const r=spawnSync('powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-File','poc/src/core/snapshots/package.ps1','-RequestFile',path.resolve(folder+'/extract-request.json')],{encoding:'utf8',windowsHide:true,timeout:60000});put(folder+'/extract-stdout.log',r.stdout??'');put(folder+'/extract-stderr.log',r.stderr??'');if(r.status!==0)throw Error(r.stderr);
const e=spawnSync(process.execPath,['poc/src/adapters/reuse/evaluate.mjs',folder],{encoding:'utf8',windowsHide:true});put(folder+'/evaluation-stdout.log',e.stdout??'');put(folder+'/evaluation-stderr.log',e.stderr??'');process.stdout.write(e.stdout??'');if(e.status!==0)throw Error(e.stderr);
