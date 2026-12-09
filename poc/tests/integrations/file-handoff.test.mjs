import test from 'node:test';import assert from 'node:assert/strict';
import {validateRequest,INPUT} from '../../src/integrations/file-handoff/bridge.mjs';
const good={input:INPUT,permission:'synthetic-FX01-only',connected:true,caller:'codex-fallback',run_id:'RUN-unit',case_id:'正常 1'};
test('固定したFX01とエンジン版だけを受け付ける',()=>assert.ok(validateRequest(good).endsWith('design.json')));
for(const [name,patch,code] of [
 ['ルート外',{input:'../outside/design.json'},2],['許可なし',{permission:'none'},4],['切断注入',{connected:false},5],['他入力',{input:'README.md'},4],['呼出元欠落',{caller:null},2],['case逸脱',{case_id:'../bad'},2]
])test(name+'は生成前に拒否',()=>assert.throws(()=>validateRequest({...good,...patch}),e=>e.code===code));
