import fs from 'node:fs';import {put,run,hash} from './prepare.mjs';
const p='poc/src/adapters/reuse/transfer.ps1',old=fs.readFileSync(p,'utf8');put(run+'/alternative-001/transfer-worker.ps1',old);
const marker='$b.CustomLayout=$matches[0];ReuseRelease $matches[0]';if(!old.includes(marker))throw Error('marker not found');
const next=old.replace(marker,`${marker}
    # Layout assignment can regenerate empty placeholders absent from the source.
    # Remove only proved-new EMPTY placeholders, never arbitrary unknown content.
    $sourceNames=@($before.slides[$n-1].objects|ForEach-Object {$_.name})
    for($z=$b.Shapes.Count;$z -ge 1;$z--){$q=$b.Shapes.Item($z);if($q.Name -notin $sourceNames){if($q.Type -eq 14 -and $q.HasTextFrame -eq -1 -and [string]::IsNullOrEmpty([string]$q.TextFrame.TextRange.Text)){$q.Delete()}else{throw 'Unexpected new content after layout assignment'}};ReuseRelease $q}
`);fs.writeFileSync(p,next);fs.mkdirSync(run+'/alternative-002',{recursive:true});put('poc/expected/FX03/alternative-revision-002.json',{reason:'Explicit layout assignment generated two empty placeholders per slide, absent from actual source',previous:run+'/alternative-001',cleanup:'only new empty placeholders proved absent by native source inventory; unknown or nonempty new content stops',same_24_observations:true,worker_sha256:hash(p),threshold_change:false});
