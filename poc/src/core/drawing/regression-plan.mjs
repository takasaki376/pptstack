import fs from 'node:fs';import {RUN,read,put,hash} from './io.mjs';
const all=read(RUN+'/compile-001/plans.json').plans,ids=['X01','D02-N','D02-H','D19-N','D19-H','D25-H'],density=read(RUN+'/compile-001/density-boundary-result.json');
density.head='収容不能な入力は情報を省略せず明示的に拒否する';density.title='収容不能境界';density.legend='追加境界。78例の母数へ加えない。';density.source='出所：FX06自作合成。';density.notes='DENSITY-OVERFLOWは主78例とは別。全50ノード入力を保持して拒否する。';
const plans=[...ids.map(id=>all.find(p=>p.case_id===id)),density];put(RUN+'/regression-plan.json',{plans,batches:[{id:'regression',cases:plans.map(p=>p.case_id)}]});
put(RUN+'/regression-before.json',{engine_sha256:hash('poc/src/core/drawing/engine.mjs'),registered_master_sha256:hash(RUN+'/compile-001/registered-masters.json'),related_native_cases:ids,density_additional:true,reason:'data-only master registration followed by native regeneration; core code unchanged; prior77 compile plans exactly equal'});fs.mkdirSync(RUN+'/regression-001',{recursive:true});
