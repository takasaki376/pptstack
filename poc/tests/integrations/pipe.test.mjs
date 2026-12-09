import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {exchange} from '../../src/integrations/file-handoff/pipe-client.mjs';
import {sha,ROOT} from '../../src/core/model.mjs';
import path from 'node:path';
const request={input:'poc/fixtures/FX01/design.json',permission:'synthetic-FX01-only',connected:true,caller:'codex-fallback',run_id:'RUN-pipe-test',case_id:'disconnect-no-engine'};
test('実pipeを受付後commit前に閉じ、エンジンを起動しない',async()=>{
 const before=sha(path.join(ROOT,request.input));const response=await exchange(request,{disconnect:true});
 assert.equal(response.exit_code,5);assert.ok(response.messages.some(m=>m.event==='accepted'));assert.equal(response.result.engine_started,false);
 assert.equal(sha(path.join(ROOT,request.input)),before);assert.equal(fs.existsSync(path.join(ROOT,'poc/runs',request.run_id,'PoC02',request.case_id)),false);
});
test('不正JSONを構造化拒否する',async()=>{const r=await exchange(request,{rawFrames:'{bad\n'});assert.equal(r.exit_code,2);assert.equal(r.result.engine_started,false);});
test('無許可入力はpipe受付前に拒否する',async()=>{const r=await exchange({...request,permission:'none'});assert.equal(r.exit_code,4);assert.equal(r.messages.some(m=>m.event==='accepted'),false);});
