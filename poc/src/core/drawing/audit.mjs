import fs from 'node:fs';import {isDeepStrictEqual as same} from 'node:util';import {RUN,read,put,hash} from './io.mjs';
const plan=read(RUN+'/compile-002/plans.json'), before=read(RUN+'/regression-before.json'), regression=read(RUN+'/regression-001/regression/snapshot.json');
const rows=before.related_native_cases.map(id=>{const batch=plan.batches.find(b=>b.cases.includes(id));const primary=read(RUN+'/final-001/'+batch.id+'/snapshot.json').slides.find(s=>s.name==='FX06-'+id),repeat=regression.slides.find(s=>s.name==='FX06-'+id);return {id,objects_equal:same(primary.objects,repeat.objects),notes_equal:primary.notes===repeat.notes};});
const density=regression.slides.find(s=>s.name==='FX06-DENSITY-OVERFLOW'),result=read(RUN+'/regression-001/result.json').cases.find(c=>c.id==='DENSITY-OVERFLOW');
const colors=['D27-N','D27-H','D28-N','D28-H'].map(id=>{const c=read(RUN+'/inspection-001/'+id+'/chart-colors.json');const rgb=id.startsWith('D27')?c.series.map(s=>s.rgb):c.series[0].points.map(p=>p.rgb);return {id,color_count:rgb.length,distinct:new Set(rgb).size,all_distinct:new Set(rgb).size===rgb.length};});
const imagePlan=rows.map(r=>({id:r.id,baseline:RUN+'/final-001/'+r.id+'/slide.png',candidate:RUN+'/regression-001/'+r.id+'/slide.png',overlay:RUN+'/audit-001/'+r.id+'-overlay.png',width:1920,height:1080}));
put(RUN+'/audit-001/image-plan.json',imagePlan);
put(RUN+'/audit-001/structure.json',{related:rows,engine_unchanged:hash('poc/src/core/drawing/engine.mjs')===before.engine_sha256,density:{result,notes_preserve_input:density.notes.includes('input'),notes_length:density.notes.length},colors});
console.log(JSON.stringify({related:rows,colors,engine_unchanged:hash('poc/src/core/drawing/engine.mjs')===before.engine_sha256}));
