import fs from 'node:fs';
const r=JSON.parse(fs.readFileSync('poc/src/adapters/slide-images/survey-result.json','utf8'));
const byFile={};for(const x of r){(byFile[x.file]=byFile[x.file]||[]).push(x)}
for(const [f,slides] of Object.entries(byFile)){
 console.log('===',f,'('+slides.length+' slides, '+slides[0].width+'x'+slides[0].height+')');
 for(const s of slides)console.log(' ',s.slide_index,s.name,'|',s.layout,'| obj',s.objects,'ch',s.charts,'tb',s.tables,'pic',s.pictures,'conn',s.connectors,'grp',s.groups,'sa',s.smartart,'fx',s.effects,'media',s.media,'notes',s.notes_len);
}
