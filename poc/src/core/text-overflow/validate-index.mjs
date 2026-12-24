import fs from 'node:fs';import crypto from 'node:crypto';
export const fileHash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
export function validateEvidenceIndex(index,{runId,sourceHash}){
 if(index.run_id!==runId)throw Error('wrong_run');if(index.source_sha256!==sourceHash)throw Error('wrong_source');
 if(!Array.isArray(index.files)||!index.files.length)throw Error('empty_index');const paths=new Set();
 for(const f of index.files){if(paths.has(f.path))throw Error('duplicate_path');paths.add(f.path);if(!fs.existsSync(f.path))throw Error('missing_file');if(fs.statSync(f.path).size!==f.bytes)throw Error('bytes_mismatch');if(fileHash(f.path)!==f.sha256)throw Error('sha256_mismatch');}
 return {pass:true,files:index.files.length};
}
