// Restricted synthetic OOXML reader. DTD/external entities are never resolved.
const decode=s=>s.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_,v)=>v[0]==='#'?String.fromCodePoint(v[1].toLowerCase()==='x'?parseInt(v.slice(2),16):parseInt(v.slice(1),10)):({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"})[v]);
export function parse(xml){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('DTD/entity declarations unsupported');
 const root={n:'#document',a:{},c:[]},stack=[root];
 for(const token of xml.match(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<[^>]+>|[^<]+/g)??[]){
  if(token.startsWith('<?')||token.startsWith('<!--'))continue;
  if(token.startsWith('</')){if(stack.length===1||stack.pop().n!==token.slice(2,-1).trim())throw Error('XML nesting');continue;}
  if(token.startsWith('<![CDATA[')){stack.at(-1).c.push(token.slice(9,-3));continue;}
  if(token.startsWith('<')){const m=token.match(/^<([^\s/>]+)/);if(!m)throw Error('XML token');const node={n:m[1],a:{},c:[]};for(const a of token.matchAll(/([^\s=<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))node.a[a[1]]=decode(a[2]??a[3]);stack.at(-1).c.push(node);if(!token.endsWith('/>'))stack.push(node);}
  else if(token.length)stack.at(-1).c.push(decode(token));
 }
 if(stack.length!==1)throw Error('Unclosed XML');return root.c.find(n=>typeof n==='object');
}
export const local=n=>n?.n?.split(':').at(-1);
export const children=(n,name)=>(n?.c??[]).filter(c=>typeof c==='object'&&(!name||local(c)===name));
export const child=(n,name)=>children(n,name)[0];
export function descendants(n,name){return children(n).flatMap(c=>[...(local(c)===name?[c]:[]),...descendants(c,name)]);}
export const text=n=>(n?.c??[]).map(c=>typeof c==='string'?c:text(c)).join('');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function serialize(n){if(typeof n==='string')return escape(n);return '<'+n.n+Object.entries(n.a).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('')+'>'+n.c.map(serialize).join('')+'</'+n.n+'>';}
export function canonical(n){if(!n)return null;if(typeof n==='string')return n;return {n:n.n,a:Object.fromEntries(Object.entries(n.a).filter(([k])=>!k.startsWith('xmlns')&&!['dirty','smtClean','lang','altLang'].includes(k)).sort(([a],[b])=>a.localeCompare(b))),c:n.c.filter(c=>typeof c!=='string'||c.trim()).map(canonical)};}
