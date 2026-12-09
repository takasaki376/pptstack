const finite=v=>typeof v==='number'&&Number.isFinite(v);
const clone=v=>structuredClone(v);
export function validate(c,registry={masters:{}}){
 if(!c||typeof c.id!=='string'||!c.input||!c.region)throw Error('Invalid case contract');
 if(!['full','left-right','top-bottom','compound'].includes(c.layout))throw Error('Unsupported layout');
 if(!['table','paired','proscons','matrix','flow','swimlane','roadmap','gantt','cycle','branch','tree','pyramid','layers','causal','fishbone','network','system','dataflow','org','radial','sequence','chart','kpi','summary','annotated','registered','free','composite'].includes(c.family))throw Error('Unsupported diagram family');
 if(c.family==='registered'&&!registry.masters[c.master])throw Error('Unregistered master: '+c.master);
 function input(v){const ns=v.nodes??[],ids=new Set(ns.map(n=>n.id));if(ids.size!==ns.length)throw Error('Duplicate node IDs');for(const e of v.edges??[])if(!ids.has(e.from)||!ids.has(e.to))throw Error('Unknown edge endpoint');if(ns.some(n=>typeof n.label!=='string'))throw Error('Missing label');if(v.chart){const {categories,series}=v.chart;if(!Array.isArray(categories)||!categories.length||!series?.length||series.some(s=>s.values.length!==categories.length||s.values.some(x=>!finite(x))))throw Error('Invalid native chart values');}for(const p of v.panels??[])input(p.input);}
 input(c.input);return true;
}
export function compile(c,registry={masters:{}}){
 validate(c,registry);const out=[],warnings=[];const add=p=>{if(out.some(x=>x.id===p.id))throw Error('Duplicate primitive '+p.id);out.push(p);};
 const text=(id,value,x,y,w,h,size=11,extra={})=>add({type:'text',id,text:value,x,y,w,h,font:size,...extra});
 function render(family,v,r,prefix='',font=c.font,master=null){
  const ns=v.nodes??[],es=v.edges??[],positions=new Map(),n=ns.length,X=r.x,Y=r.y,W=r.w,H=r.h;
  if(family==='composite'){
   v.panels.forEach((p,i)=>{const slot=c.layout==='left-right'?{x:X+i*(W/2+10),y:Y,w:W/2-10,h:H}:{x:X,y:Y+i*(H/2+9),w:W,h:H/2-9};render(p.family,p.input,slot,prefix+p.id+'-',font);});return;
  }
  if(family==='table'){
   add({type:'table',id:prefix+v.table.id,x:X,y:Y,w:W,h:H,font:c.variant==='H'?11:12,data:clone(v.table)});return;
  }
  if(family==='chart'){
   add({type:'chart',id:prefix+v.chart.id,x:X,y:Y,w:W,h:H-18,font:9,data:clone(v.chart)});text(prefix+'CHART_UNIT','単位：'+v.chart.unit,X,Y+H-17,W,16,9);return;
  }
  if(family==='registered'){const m=registry.masters[c.master];render(m.family,v,r,prefix,font,m);return;}
  const nodeW=Math.min(180,Math.max(76,(W-24)/Math.max(3,n))),nodeH=Math.min(62,Math.max(36,H/4));
  const place=(id,x,y,w=nodeW,h=nodeH,extra={})=>positions.set(id,{x,y,w,h,...extra});
  if(['paired','proscons'].includes(family)){
   const rows=n/2,step=(H-34)/rows;for(const node of ns)place(node.id,X+(node.side==='right'?W*.56:0),Y+34+node.row*step,W*.44,step-6);
   (v.column_labels??['前','後']).forEach((s,i)=>text(prefix+'COLUMN_'+i,s,X+i*W*.56,Y,W*.44,26,14,{bold:true}));
  }else if(family==='matrix'){
   add({type:'line',id:prefix+'AXIS_X',x:X,y:Y+H/2,w:W,h:0});add({type:'line',id:prefix+'AXIS_Y',x:X+W/2,y:Y,w:0,h:H-22});
   for(const [i,node]of ns.entries()){const q=node.quadrant,extra=Math.floor(i/4);place(node.id,X+(q%2)*W/2+W*.1+extra*145,Y+Math.floor(q/2)*(H-24)/2+20,120,44);}
   (v.axes??[]).forEach((s,i)=>text(prefix+'AXIS_LABEL_'+i,s,X+i*W*.55,Y+H-20,W*.44,20,11));
  }else if(['tree','org'].includes(family)){
   for(let level=0;level<3;level++){const row=ns.filter(n=>n.level===level);row.forEach((node,i)=>{const w=Math.min(155,W/row.length-8);place(node.id,X+(i+.5)*W/row.length-w/2,Y+level*(H-50)/2,w,44);});}
  }else if(family==='branch'){
   const coords={START:[0,.38],DECIDE:[.31,.38],YES:[.64,.05],NO:[.64,.68],END:[.84,.05],VERIFY:[.84,.68]};for(const node of ns){const [x,y]=coords[node.id];place(node.id,X+x*W,Y+y*H,Math.min(130,W*.15),58,{shape:node.shape??'rect'});}
  }else if(['pyramid','layers'].includes(family)){
   const step=H/n;ns.forEach((node,i)=>{const w=family==='pyramid'?W*(i+1)/n:W;place(node.id,X+(W-w)/2,Y+i*step,w,step-4,{shape:family==='pyramid'?'trapezoid':'rect',tone:i%2?'light':'pale'});});
  }else if(family==='cycle'){
   ns.forEach((node,i)=>{const angle=-Math.PI/2+i*2*Math.PI/n;place(node.id,X+W/2+Math.cos(angle)*W*.35-65,Y+H/2+Math.sin(angle)*H*.34-24,130,48);});
  }else if(family==='swimlane'){
   for(let lane=0;lane<3;lane++){add({type:'shape',id:prefix+'LANE_'+lane,text:'',x:X,y:Y+lane*H/3,w:W,h:H/3-2,shape:'rect',tone:'pale',decorative:true});text(prefix+'LANE_TEXT_'+lane,['依頼','担当','承認'][lane],X+4,Y+lane*H/3+8,68,28,11);}
   ns.forEach((node,i)=>place(node.id,X+88+i*(W-90)/n,Y+node.lane*H/3+H/6-22,(W-100)/n-8,44));
  }else if(family==='roadmap'){
   const mid=Y+H*.5;add({type:'line',id:prefix+'TIME_AXIS',x:X+20,y:mid,w:W-40,h:0});ns.forEach((node,i)=>{const w=Math.min(140,W/n-12);place(node.id,X+(i+.5)*W/n-w/2,Y+(i%2?H*.62:H*.12),w,44);text(prefix+'PERIOD_'+i,'時点'+node.time,X+(i+.5)*W/n-32,mid-12,64,23,9);});
  }else if(family==='gantt'){
   const scale=(W-130)/12,step=(H-30)/n;for(let m=0;m<12;m++)text(prefix+'MONTH_'+m,String(m+1),X+130+m*scale,Y,scale,22,9);
   ns.forEach((node,i)=>{place(node.id,X+130+node.start*scale,Y+30+i*step,node.duration*scale,step-8,{displayText:''});text(prefix+'LABEL_'+node.id,node.label,X,Y+30+i*step,120,step-8,font);});
  }else if(['causal','fishbone'].includes(family)){
   const causes=ns.filter(n=>n.id!=='RESULT');place('RESULT',X+W-130,Y+H/2-30,130,60,{tone:'accent'});
   if(family==='fishbone')add({type:'line',id:prefix+'SPINE',x:X+50,y:Y+H/2,w:W-180,h:0});
   causes.forEach((node,i)=>family==='fishbone'?place(node.id,X+30+Math.floor(i/2)*(W-200)/Math.ceil(causes.length/2),Y+(i%2?H-54:4),130,50):place(node.id,X,Y+i*H/causes.length,Math.min(300,W*.4),H/causes.length-6));
  }else if(['network','dataflow','flow'].includes(family)){
   ns.forEach((node,i)=>place(node.id,X+i*W/n+4,Y+H/2-32,W/n-16,64));
  }else if(family==='system'){
   const layer=node=>({person:0,risk:0,server:1,ai:1,db:2,document:2})[node.icon]??node.layer??0;
   for(let l=0;l<3;l++){const row=ns.filter(n=>layer(n)===l);text(prefix+'TIER_'+l,['利用・統制','処理','保存・出力'][l],X,Y+l*H/3+6,115,22,11);row.forEach((node,i)=>place(node.id,X+125+i*(W-125)/row.length,Y+l*H/3+3,(W-135)/Math.max(row.length,1)-10,H/3-10));}
  }else if(['radial','summary','annotated'].includes(family)){
   const first=ns[0];place(first.id,X+W/2-85,Y+H/2-28,170,56,{tone:'accent'});const others=ns.slice(1);others.forEach((node,i)=>{const angle=-Math.PI/2+i*2*Math.PI/others.length;place(node.id,X+W/2+Math.cos(angle)*W*.36-62,Y+H/2+Math.sin(angle)*H*.36-22,124,44);});
  }else if(family==='sequence'){
   const header=35,margin=30;ns.forEach((node,i)=>{place(node.id,X+i*W/n+4,Y,W/n-8,header);add({type:'line',id:prefix+'LIFELINE_'+node.id,x:X+(i+.5)*W/n,y:Y+header,w:0,h:H-header,dashed:true});});
   (v.messages??[]).forEach((e,i)=>{const from=ns.findIndex(n=>n.id===e.from),to=ns.findIndex(n=>n.id===e.to),y=Y+header+margin+i*(H-header-margin)/(v.messages.length);add({type:'sequence_edge',id:prefix+e.id,from:prefix+e.from,to:prefix+e.to,x:X+(from+.5)*W/n,y,w:(to-from)*W/n,h:0,label:e.label,font:font});});
  }else if(family==='kpi'){
   const cols=n>3?3:n,rows=Math.ceil(n/cols);ns.forEach((node,i)=>place(node.id,X+(i%cols)*W/cols+4,Y+Math.floor(i/cols)*H/rows+4,W/cols-12,H/rows-12,{displayText:node.label+'\n'+node.value+' '+node.unit+'\n基準 '+node.baseline+' '+node.unit}));
  }else if(family==='free'){
   for(const node of ns){const pos=node.position??master?.positions?.[node.id];if(!pos)throw Error('Free node requires literal position');place(node.id,X+pos[0]*(W-135),Y+pos[1]*(H-64),130,60);}
   if(v.reference_image){const im=v.reference_image;add({type:'image',id:prefix+im.id,path:im.path,permission:im.permission,x:X+im.position[0]*W,y:Y+im.position[1]*H,w:im.size[0],h:im.size[1]});text(prefix+'REFERENCE_CAPTION','明示した参考素材',X+im.position[0]*W,Y+im.position[1]*H+im.size[1],170,18,9);}
  }else throw Error('Unsupported layout family '+family);
  for(const node of ns){const pos=positions.get(node.id);if(!pos)throw Error('Unplaced node '+node.id);add({type:node.icon?'icon':'shape',id:prefix+node.id,text:pos.displayText??node.label,label:node.label,icon:node.icon??null,shape:pos.shape??node.shape??'rect',tone:pos.tone??(node.role==='result'?'accent':'light'),x:pos.x,y:pos.y,w:pos.w,h:pos.h,font,paragraph_fonts:family==='kpi'?[14,24,11]:null});}
  if(family!=='sequence')for(const e of es){const a=positions.get(e.from),b=positions.get(e.to);if(!a||!b)throw Error('Missing endpoint');const dx=b.x+b.w/2-a.x-a.w/2,dy=b.y+b.h/2-a.y-a.h/2,vertical=Math.abs(dy)>Math.abs(dx),route=master?.edge_routes?.[e.id];if(route&&(![1,2,3,4].includes(route.begin_site)||![1,2,3,4].includes(route.end_site)||!Array.isArray(route.label_position)||route.label_position.length!==2||!route.label_position.every(x=>finite(x)&&x>=0&&x<=1)))throw Error('Invalid explicit edge route');add({type:'connector',id:prefix+e.id,from:prefix+e.from,to:prefix+e.to,label:e.label,font:9,begin_site:route?.begin_site??(vertical?(dy>0?3:1):(dx>0?4:2)),end_site:route?.end_site??(vertical?(dy>0?1:3):(dx>0?2:4)),connector:family==='cycle'?3:2,label_x:route?X+route.label_position[0]*W:(a.x+a.w/2+b.x+b.w/2)/2-30,label_y:route?Y+route.label_position[1]*H:(a.y+a.h/2+b.y+b.h/2)/2-14});}
 }
 render(c.family,c.input,c.region,'',c.font);
 const overflows=[];for(const p of out){if(['line','connector','sequence_edge'].includes(p.type))continue;if(![p.x,p.y,p.w,p.h].every(finite)||p.w<=0||p.h<=0||p.x<0||p.y<0||p.x+p.w>960||p.y+p.h>500)overflows.push({id:p.id,reason:'outside slide content bounds'});if((p.type==='shape'||p.type==='text')&&p.text){const lines=String(p.text).split('\n').reduce((sum,t)=>sum+Math.max(1,Math.ceil([...t].reduce((n,ch)=>n+(/[\x00-\x7f]/.test(ch)?0.55:1),0)*(p.font??11)/Math.max(1,p.w-8))),0);if(lines*(p.font??11)*1.2>p.h-4)overflows.push({id:p.id,reason:'estimated text capacity exceeded',lines});}}
 if(overflows.length)warnings.push({type:'capacity_rejected',details:overflows});
 return {case_id:c.id,title:c.title,head:c.head,legend:c.legend,source:c.source,notes:c.notes,font:c.font,layout:c.layout,primitives:out,capacity:{accepted:overflows.length===0,issues:overflows,input_retained:true},warnings,input:clone(c)};
}
