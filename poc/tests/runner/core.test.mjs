import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {ROOT,readJson,validateDesign,compare,inside,slug,digest} from '../../src/core/model.mjs';
const fixture=()=>readJson(path.join(ROOT,'poc/fixtures/FX01/design.json'));
const expected=readJson(path.join(ROOT,'poc/expected/FX01/expected.json'));
test('独立に固定された合成数値',()=>{const d=fixture();assert.equal(d.numbers.investment_man_yen/d.numbers.annual_effect_man_yen,2.5);assert.equal(validateDesign(d),d);});
for(const [label,mutate] of [
 ['枚数',d=>d.slides.pop()],['重複slide ID',d=>d.slides[1].id=d.slides[0].id],['重複shape ID',d=>d.slides[1].shapes[0].id=d.slides[0].shapes[0].id],
 ['ページ外',d=>d.slides[0].shapes[0].x=950],['NaN',d=>d.slides[0].shapes[0].w=NaN],['未対応部品',d=>d.slides[0].shapes[0].kind='execute_script'],
 ['色',d=>d.slides[0].shapes[0].color='red'],['表',d=>d.slides[2].shapes[1].rows[0].pop()],['数値',d=>d.numbers.investment_man_yen=800],
 ['承認の種類',d=>d.approval.kind='real_user'],['合成出所',d=>d.source='real'],['未知コマンド',d=>d.execute='bad']
])test('不正入力を拒否: '+label,()=>{const d=fixture();mutate(d);assert.throws(()=>validateDesign(d),e=>e.code===2);});
for(const id of ['../out','a/b','a\\b','C:out','..','NUL','x.','x ',''])test('パスID拒否 '+JSON.stringify(id),()=>assert.throws(()=>slug(id)));
test('日本語・空白を含むIDは許可',()=>assert.equal(slug('日本語 空白 normal-01'),'日本語 空白 normal-01'));
test('ルート外参照を拒否',()=>assert.throws(()=>inside(ROOT,'../outside')));
test('本体比較は文字・表・IDを検出',()=>{const actual={slides:fixture().slides.map(s=>({id:s.id,shapes:s.shapes.map(s=>({...s,text:s.text??'',rows:s.rows??null}))}))};assert.equal(compare(actual,expected).pass,true);actual.slides[2].shapes[1].rows[1][1]='501万円';assert.equal(compare(actual,expected).pass,false);});
test('合成承認hashは変更で一致しなくなる',()=>{const a=fixture().approval;assert.notEqual(digest(a),digest({...a,message:'changed'}));});
test('独立期待値を原本と別ファイルに保持',()=>assert(fs.existsSync(path.join(ROOT,'poc/expected/FX01/expected.json'))));
