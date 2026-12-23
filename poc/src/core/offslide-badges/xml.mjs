// Minimal XML parser sufficient for Office-generated PPTX parts.
// Produces {tag, attrs, children, text}. Namespace prefixes kept literally.
export function parseXml(src){
 let i=0;const n=src.length;
 const skipMisc=()=>{while(i<n){const c=src[i];if(c===' '||c==='\t'||c==='\r'||c==='\n')i++;else if(src.startsWith('<?',i)){const e=src.indexOf('?>',i);i=e<0?n:e+2}else if(src.startsWith('<!--',i)){const e=src.indexOf('-->',i);i=e<0?n:e+3}else break}};
 function parseAttrs(s,end){const attrs={};let j=0;while(j<s.length){while(j<s.length&&/\s/.test(s[j]))j++;if(j>=s.length||s[j]==='/'||s[j]==='>')break;const eq=s.indexOf('=',j);if(eq<0)break;const name=s.slice(j,eq).trim();j=eq+1;while(j<s.length&&/\s/.test(s[j]))j++;const q=s[j];j++;const vEnd=s.indexOf(q,j);const val=s.slice(j,vEnd);attrs[name]=val;j=vEnd+1}return attrs}
 function parseNode(){
  skipMisc();if(i>=n||src[i]!=='<')return null;
  if(src.startsWith('</',i)){const e=src.indexOf('>',i);i=e+1;return {close:true}}
  if(src.startsWith('<!',i)||src.startsWith('<?',i)){const e=src.indexOf('>',i);i=e+1;return parseNode()}
  i++;const nameEnd=src.slice(i).search(/[\s\/>]/);if(nameEnd<0)return null;
  const tag=src.slice(i,i+nameEnd);i+=nameEnd;
  // gather until '>' respecting quotes
  let j=i,attrs='';let selfClose=false;
  while(j<n){const c=src[j];if(c==='"'||c==="'"){const q=c;j++;while(j<n&&src[j]!==q)j++;j++;continue}if(c==='>'){break}if(c==='/'&&src[j+1]==='>'){selfClose=true;break}j++}
  attrs=parseAttrs(src.slice(i,j));
  const gt=src.indexOf('>',j);i=gt+1;
  const node={tag,attrs,children:[],text:''};
  if(selfClose)return node;
  while(i<n){
   if(src.startsWith('</'+tag+'>',i)||src.startsWith('</'+tag+' ',i)){const e=src.indexOf('>',i);i=e+1;break}
   if(src[i]==='<'){const child=parseNode();if(child){if(child.close){}else node.children.push(child)}}
   else{const e=src.indexOf('<',i);const t=src.slice(i,e<0?n:e);node.text+=t;i=e<0?n:e}
  }
  return node;
 }
 const root=parseNode();
 return root;
}
export function parseXmlStrict(src){const d=parseXml(src);if(!d||!d.tag)throw new Error('xml parse failed');return d}
// helpers
export const kids=(node,name)=>node?(node.children||[]).filter(c=>c.tag===name):[];
export const first=(node,name)=>kids(node,name)[0]||null;
export const descendants=(node,pred,out=[])=>{if(!node)return out;if(pred(node))out.push(node);for(const c of node.children||[])descendants(c,pred,out);return out};
export const findAll=(node,name,out=[])=>{if(!node)return out;if(node.tag===name)out.push(node);for(const c of node.children||[])findAll(c,name,out);return out};
export function*walk(node){if(!node)return;if(node.tag)yield node;for(const c of node.children||[])yield*walk(c)}
export function textOf(node){let t='';for(const w of walk(node)){if(w.text)t+=w.text}return t}
export function parseEmu(v){const n=Number(v);return Number.isFinite(n)?n:null}
