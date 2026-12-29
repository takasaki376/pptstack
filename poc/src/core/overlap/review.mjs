// PoC16 only. A complete answer is not proof that the saved deck/screenshots passed.
export const reviewIds=Array.from({length:10},(_,i)=>'C'+String(i+1).padStart(2,'0'));
export function responseTemplate(){return {schema_version:'0.1',taskId:'T01-017',reviewId:'W03-review-001',saved:null,closedAndReopened:null,noRepairPrompt:null,cases:reviewIds.map(id=>({id,beforeIssueVisible:null,afterReadable:null,editRetained:null,relationsPreserved:null,notes:''}))};}
export function validateResponse(r){
 if(r?.taskId!=='T01-017'||r.reviewId!=='W03-review-001')throw Error('wrong_review');
 if(!Array.isArray(r.cases)||r.cases.length!==10||new Set(r.cases.map(c=>c.id)).size!==10||reviewIds.some(id=>!r.cases.some(c=>c.id===id)))throw Error('case_set');
 const fields=['saved','closedAndReopened','noRepairPrompt'];for(const f of fields)if(typeof r[f]!=='boolean')throw Error('unanswered_'+f);
 const issues=fields.filter(f=>!r[f]);for(const c of r.cases)for(const f of ['beforeIssueVisible','afterReadable','editRetained','relationsPreserved']){if(typeof c[f]!=='boolean')throw Error('unanswered_'+c.id+'_'+f);if(!c[f])issues.push(c.id+'_'+f);}
 return {complete:true,reportedIssues:issues,reportedNoIssue:issues.length===0,savedArtifactVerification:'pending',screenshotsVerification:'pending'};
}
