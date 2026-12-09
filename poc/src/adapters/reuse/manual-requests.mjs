import path from 'node:path';import {read,put,run} from './prepare.mjs';
const manifest=read(run+'/manual-input-001/manifest.json'),jobs=[],packages=[];
for(const file of manifest.files.filter(f=>f.exists&& !f.path.endsWith('/source.pptx'))){const id=path.basename(file.path,'.pptx');jobs.push({id,input:path.resolve(file.preserved_copy),snapshot:path.resolve(run+'/manual-input-001/'+id+'-snapshot.json')});packages.push({action:'read',input:path.resolve(file.preserved_copy),output:path.resolve(run+'/manual-input-001/'+id+'-package.json')});}
put(run+'/manual-input-001/native-request.json',jobs);put(run+'/manual-input-001/package-request.json',packages);
