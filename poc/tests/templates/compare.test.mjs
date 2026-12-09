import test from 'node:test';import assert from 'node:assert/strict';
import {detectMappings,compareTemplate} from '../../src/adapters/com-powershell/template-analysis/compare.mjs';
const shape=(name,placeholder=null)=>({name,placeholder,x:1,y:1,w:100,h:50,rotation:0,text:'seed',fill_theme:5});
const spec={font:'Yu Gothic',masters:[{accent1:'000000'},{accent1:'000000'}],title:'日本語タイトル',body:'本文',diagram_labels:['設計','配置','確認'],criteria:{geometry_pt:.5,rotation_degrees:.1}};
function fixture(){const masters=[1,2].map(i=>({layouts:[1,2,3],shapes:[shape('FIXED_LOGO'),shape('FIXED_FOOTER')],colors:[0,0,0,0,0],fonts:[{major:'Yu Gothic',minor:'Yu Gothic'}]}));const before={width:960,height:540,masters,slides:Array.from({length:6},(_,i)=>({layout:'layout'+i,design:'master'+Math.floor(i/3),shapes:[shape('title',1),shape('body',2),shape('FIXED_PAGE')]}))};const after=structuredClone(before);for(const s of before.slides){const out=structuredClone(s);out.shapes[0].text=spec.title;out.shapes[1].text=spec.body;for(let n=0;n<3;n++)out.shapes.push({...shape('CONTENT_NODE_'+(n+1)),text:spec.diagram_labels[n]});for(let n=0;n<2;n++)out.shapes.push(shape('CONTENT_ARROW_'+(n+1)));after.slides.push(out);}return {before,after};}
const compare=r=>compareTemplate(r,spec,{width:960,height:540},{});
test('独立の正常構造を合格とする',()=>assert.equal(compare(fixture()).pass,true));
for(const [name,mutate] of [
 ['ロゴ欠落',r=>r.after.masters[0].shapes.shift()],
 ['マスタ増加',r=>r.after.masters.push(structuredClone(r.after.masters[0]))],
 ['配置ずれ',r=>r.after.slides[6].shapes[0].x+=.501],
 ['本文欠落',r=>r.after.slides[6].shapes[1].text=''],
 ['固定番号欠落',r=>r.after.slides[6].shapes.splice(2,1)],
 ['テーマ参照喪失',r=>r.after.slides[6].shapes[3].fill_theme=0],
 ['関係変更',r=>r.after.slides[6].design='wrong'],
 ['原本スライド変更',r=>r.after.slides[0].shapes[0].text='changed']
])test(name+'を検出',()=>{const r=fixture();mutate(r);assert.equal(compare(r).pass,false)});
test('0.5pt境界は許容、越境は拒否',()=>{const r=fixture();r.after.slides[6].shapes[0].x+=.5;assert.equal(compare(r).pass,true);r.after.slides[6].shapes[0].x+=.001;assert.equal(compare(r).pass,false)});
test('直書きタイトル候補が複数なら確認を要求',()=>{const r=fixture();r.before.slides[2].shapes=[shape('TITLE_LEFT'),shape('TITLE_RIGHT'),shape('BODY_REGION')];const detected=detectMappings(r.before);assert.equal(detected[2].requires_confirmation,true);assert.equal(detected[2].candidates.length,2);assert.equal(detected[0].requires_confirmation,false)});
