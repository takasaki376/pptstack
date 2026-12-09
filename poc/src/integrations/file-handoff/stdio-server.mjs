// PoC-only local pipe relay. No network listener or ChatGPT/MCP registration.
import readline from 'node:readline';
import {validateRequest,execute} from './bridge.mjs';
import {PocError} from '../../core/model.mjs';
const emit=value=>process.stdout.write(JSON.stringify(value)+'\n');
let pending=null,committed=false;
emit({event:'ready',protocol:'poc02-pipe-0.1'});
try{
  for await(const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){
    if(line.length>65536)throw new PocError(2,'frame too large');
    if(!pending){
      try{pending=JSON.parse(line);}catch{throw new PocError(2,'invalid request JSON');}
      validateRequest(pending);
      emit({event:'accepted',case_id:pending.case_id,engine_started:false});
    }else{
      if(line!=='commit:'+pending.case_id)throw new PocError(4,'commit mismatch');
      committed=true;
      const result=execute(pending);emit({event:'result',result});process.exitCode=result.exit_code;
      break;
    }
  }
  if(!committed)throw new PocError(5,'pipe disconnected before commit; engine not started');
}catch(e){const code=e instanceof PocError?e.code:5;emit({event:'result',result:{poc_id:'PoC02',execution_status:'rejected',exit_code:code,error:e.message,engine_started:false}});process.exitCode=code;}
