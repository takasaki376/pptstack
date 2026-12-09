import fs from 'node:fs';import {put,hash,run} from './prepare.mjs';
const worker='poc/src/adapters/reuse/transfer.ps1';put(run+'/native-002/transfer-worker-original.ps1',fs.readFileSync(worker,'utf8'));put(run+'/native-002/snapshot-worker.ps1',fs.readFileSync('poc/src/adapters/reuse/snapshot.ps1','utf8'));
let s=fs.readFileSync(worker,'utf8');const marker='  $rebinding=@();if($Mode';if(!s.includes(marker))throw Error('worker marker missing');
s=s.replace(marker,`  if($Mode -eq 'rebind'){
   $clone=$dest.Designs.Clone($source.Slides.Item(1).Design);$clone.Name=[string]$source.Slides.Item(1).Design.Name
   for($n=1;$n -le 12;$n++){
    $a=$source.Slides.Item($n);$b=$dest.Slides.Item($n);$b.Name=[string]$a.Name;$b.Design=$clone
    $matches=@();for($z=1;$z -le $clone.SlideMaster.CustomLayouts.Count;$z++){$l=$clone.SlideMaster.CustomLayouts.Item($z);if($l.Name -eq $a.CustomLayout.Name){$matches+=,$l}else{ReuseRelease $l}}
    if($matches.Count -ne 1){throw 'Source custom layout mapping ambiguous'};$b.CustomLayout=$matches[0];ReuseRelease $matches[0]
    $b.FollowMasterBackground=$a.FollowMasterBackground;$b.DisplayMasterShapes=$a.DisplayMasterShapes;ReuseRelease $a;ReuseRelease $b
   };ReuseRelease $clone
  }
  $rebinding=@();if($Mode`);
const old='$old=$a.Shapes.Item($j);$h=$old.ActionSettings(1).Hyperlink;';if(!s.includes(old))throw Error('link marker missing');
s=s.replace(old,"$old=$a.Shapes.Item($j);$observed=@($before.slides[$i-1].objects|Where-Object {$_.name -eq $old.Name -and $null -ne $_.links});if(!$observed.Count){ReuseRelease $old;continue};$h=$old.ActionSettings(1).Hyperlink;");
fs.writeFileSync(worker,s);
put('poc/expected/FX03/alternative-plan.json',{fixed_before_trial:true,candidate:'COM native copy + one source-master clone + explicit layout/name retention + directed-operation internal-link rebinding',primary_trial:run+'/native-002',same_cases:12,routes:['single','batch'],extra_master:'one intentional source master imported, not one per slide',input_scope:'all source slides use one verified FX02 master/layout; other masters not inferred',identity:'operation mapping is engine copy provenance, not automatic UUID resolution',worker_sha256:hash(worker),new_thresholds:false,approval:'proposed_unapproved'});
fs.mkdirSync(run+'/alternative-001',{recursive:true});
