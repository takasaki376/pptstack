import {spawn} from 'node:child_process';
import {ROOT} from '../../core/model.mjs';
export function exchange(request,{disconnect=false,rawFrames=null}={}){
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,['poc/src/integrations/file-handoff/stdio-server.mjs'],{cwd:ROOT,windowsHide:true,stdio:['pipe','pipe','pipe']});
    let stdout='',stderr='',buffer='',sent=false;const messages=[];
    child.stdin.on('error',()=>{});child.on('error',reject);
    child.stdout.on('data',chunk=>{
      const value=chunk.toString('utf8');stdout+=value;buffer+=value;
      while(buffer.includes('\n')){
        const i=buffer.indexOf('\n'),line=buffer.slice(0,i);buffer=buffer.slice(i+1);
        try{
          const message=JSON.parse(line);messages.push(message);
          if(message.event==='ready'&&!sent){sent=true;child.stdin.write(rawFrames??(JSON.stringify(request)+'\n'));if(rawFrames!==null)child.stdin.end();}
          if(message.event==='accepted'){if(disconnect)child.stdin.end();else child.stdin.end('commit:'+request.case_id+'\n');}
          if(message.event==='result')child.stdin.end();
        }catch(e){child.stdin.end();}
      }
    });
    child.stderr.on('data',chunk=>stderr+=chunk.toString('utf8'));
    child.on('close',(exit_code,signal)=>resolve({exit_code,signal,stdout,stderr,messages,result:messages.find(m=>m.event==='result')?.result??null}));
  });
}
