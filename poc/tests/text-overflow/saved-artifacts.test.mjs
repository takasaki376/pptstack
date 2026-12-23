import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {zipWrite} from '../../src/core/offslide-badges/zip.mjs';
import {inspectTextDeck,isSingleLineSpacing} from '../../src/core/text-overflow/pptx-text.mjs';
function fixture(sizeAttr,masterSize,spacing=100000){
 const entries=[
  {name:'ppt/presentation.xml',data:'<p:presentation><p:sldSz cx="12192000" cy="6858000"/><p:sldIdLst><p:sldId id="256" r:id="r1"/></p:sldIdLst></p:presentation>'},
  {name:'ppt/_rels/presentation.xml.rels',data:'<Relationships><Relationship Id="r1" Type="x/slide" Target="slides/slide1.xml"/></Relationships>'},
  {name:'ppt/slides/_rels/slide1.xml.rels',data:'<Relationships><Relationship Id="l1" Type="x/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>'},
  {name:'ppt/slideLayouts/_rels/slideLayout1.xml.rels',data:'<Relationships><Relationship Id="m1" Type="x/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>'},
  {name:'ppt/slideMasters/slideMaster1.xml',data:`<p:sldMaster><p:txStyles><p:otherStyle><a:lvl1pPr><a:defRPr ${masterSize==null?'':`sz="${masterSize}"`}/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>`},
  {name:'ppt/slides/slide1.xml',data:`<p:sld><p:cSld><p:spTree><p:sp><p:nvSpPr><p:cNvPr id="4" name="test"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="1016000" y="4826000"/><a:ext cx="6350000" cy="1016000"/></a:xfrm></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr>${spacing==null?'':`<a:lnSpc><a:spcPct val="${spacing}"/></a:lnSpc>`}</a:pPr><a:r><a:rPr ${sizeAttr}/><a:t>本文</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`}
 ];
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pptstack-text-'));const p=path.join(dir,'actual.pptx');fs.writeFileSync(p,zipWrite(entries));return inspectTextDeck(p).slides[0].objects[0];
}
test('saved ZIP extracts frame, explicit font and single-line spacing',()=>{
 const o=fixture('sz="2000"',1800);assert.deepEqual(o.bounds_pt,{x:80,y:380,w:500,h:80});
 const tb=o.text_bodies[0];assert.equal(tb.paragraphs[0].runs[0].effective_size_pt,20);assert.equal(tb.paragraphs[0].line_spacing.value,100000);
});
test('master font inheritance has provenance; missing font stays unresolved',()=>{
 const good=fixture('',1800).text_bodies[0].paragraphs[0].runs[0];assert.equal(good.effective_size_pt,18);assert.match(good.size_source,/slideMaster1.xml/);
 const bad=fixture('',null).text_bodies[0].paragraphs[0].runs[0];assert.equal(bad.effective_size_pt,null);assert.equal(bad.size_source,'unresolved');
});
test('line spacing is not inferred as zero from an absent element',()=>{
 const normal=fixture('',1800,null).text_bodies[0].paragraphs[0];
 assert.equal(isSingleLineSpacing(normal),true);
 const actualZero=fixture('',1800,0).text_bodies[0].paragraphs[0];
 assert.equal(isSingleLineSpacing(actualZero),false);
 assert.deepEqual(actualZero.effective_line_spacing,{kind:'pct',value:0,source:'paragraph.lnSpc'});
});
