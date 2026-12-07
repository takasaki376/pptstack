import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
export class PocError extends Error{constructor(code,message){super(message);this.code=code;}}
export const readJson=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
export const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
export const digest=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
export function inside(root,p){const abs=path.resolve(root,p),rel=path.relative(root,abs);if(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))throw new PocError(2,'指定ルート外のパス');let parent=abs;while(!fs.existsSync(parent)){const next=path.dirname(parent);if(next===parent)throw new PocError(2,'パスを解決できない');parent=next;}const real=fs.realpathSync.native(parent);const base=fs.realpathSync.native(root);const resolved=path.relative(base,real);if(resolved==='..'||resolved.startsWith('..'+path.sep)||path.isAbsolute(resolved))throw new PocError(2,'symlink/junctionで指定範囲外へ逸脱');return abs;}
export function slug(id){if(typeof id!=='string'||!id||id.length>100||!/^[\p{L}\p{N} _.-]+$/u.test(id)||id.includes('..')||/[. ]$/.test(id)||/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(id))throw new PocError(2,'run/case/request IDの形式が不正');return id;}
export function json(p,value){fs.mkdirSync(path.dirname(p),{recursive:true});const temp=p+'.'+crypto.randomUUID()+'.tmp';fs.writeFileSync(temp,JSON.stringify(value,null,2)+'\n');fs.renameSync(temp,p);}
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
export function validateDesign(d){
 const fail=s=>{throw new PocError(2,'design: '+s);};
 const keys=(o,allowed)=>{if(Object.keys(o).some(k=>!allowed.includes(k)))fail('未定義プロパティ');};
 if(!plain(d)||d.version!=='0.1'||d.id!=='FX01'||d.source!=='synthetic'||typeof d.title!=='string')fail('FX01合成designの必須項目');
 keys(d,['version','id','source','title','page','approval','numbers','slides']);
 if(!plain(d.page)||d.page.width!==960||d.page.height!==540)fail('960×540が必要');
 if(!plain(d.approval)||d.approval.kind!=='synthetic_fixture_only'||d.approval.status!=='approved'||typeof d.approval.message!=='string')fail('合成承認の識別');
 if(!plain(d.numbers)||d.numbers.investment_man_yen!==500||d.numbers.annual_effect_man_yen!==200||d.numbers.simple_payback_years!==2.5)fail('独立の固定数値500/200/2.5');
 if(!Array.isArray(d.slides)||d.slides.length!==3)fail('日本語3枚が必要');
 const ids=new Set();
 const id=x=>{if(typeof x!=='string'||!/^[-.a-zA-Z0-9_]+$/.test(x)||ids.has(x))fail('論理ID欠落/重複');ids.add(x);};
 for(const slide of d.slides){if(!plain(slide))fail('slide object');id(slide.id);if(!Array.isArray(slide.shapes)||!slide.shapes.length)fail('shapes');for(const s of slide.shapes){if(!plain(s))fail('shape object');id(s.id);if(!['text','box','arrow','table'].includes(s.kind))fail('未定義shape kind');for(const k of ['x','y','w','h','size'])if(!Number.isFinite(s[k]))fail(k);if(s.x<0||s.y<0||s.w<=0||s.h<=0||s.x+s.w>960||s.y+s.h>540||s.size<12)fail('範囲/寸法/文字サイズ');if(!/^[A-F0-9]{6}$/i.test(s.color)||s.fill&&!/^[A-F0-9]{6}$/i.test(s.fill))fail('色');if(s.kind==='table'){if(!Array.isArray(s.rows)||s.rows.length!==4||s.rows.some(r=>!Array.isArray(r)||r.length!==2||r.some(c=>typeof c!=='string')))fail('4×2文字列表');}else if(typeof s.text!=='string')fail('text');}}
 return d;
}
export function compare(actual,expected){
 const failures=[];const slides=actual.slides??[];const shapes=slides.flatMap(s=>s.shapes??[]);
 const eq=(name,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))failures.push({metric:name,expected:b,actual:a});};
 eq('slide_ids',slides.map(s=>s.id),expected.slide_ids);eq('slide_shape_counts',slides.map(s=>s.shapes.length),expected.slide_shape_counts);eq('shape_count',shapes.length,expected.shape_count);
 eq('unique_shape_ids',new Set(shapes.map(s=>s.id)).size,shapes.length);
 for(const [id,text] of Object.entries(expected.shape_texts)){eq(id+'.text',shapes.find(s=>s.id===id)?.text,text);}
 const table=shapes.find(s=>s.id===expected.table.id);eq('numbers.table',table?.rows,expected.table.rows);
 eq('approval_message',shapes.find(s=>s.id==='cover.message')?.text,expected.approval_message);
 return {pass:failures.length===0,failures,slide_count:slides.length,shape_count:shapes.length};
}
export function sourceIdentity(){const files=['poc/src/core/model.mjs','poc/src/runner/cli.mjs','poc/src/adapters/com-powershell/worker.ps1','poc/schemas/design.schema.json'];return Object.fromEntries(files.map(p=>[p,sha(path.join(ROOT,p))]));}
