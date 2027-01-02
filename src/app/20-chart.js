const ROLE={stop:"rgb(249,40,85)",tp:"rgb(45,192,142)",sr:"rgb(66,165,245)",zone:"rgb(255,255,255)"};
function registerZone(){
 klinecharts.registerOverlay({name:"planLine",totalStep:2,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:true,
  createPointFigures:({coordinates:c,bounding:b,overlay:o})=>!c.length?[]:[
   {type:"line",attrs:{coordinates:[{x:0,y:c[0].y},{x:b.width,y:c[0].y}]}},
   {type:"text",ignoreEvent:true,attrs:{x:4,y:c[0].y-2,text:o.extendData+" "+o.points[0].value.toFixed(2),baseline:"bottom"},styles:{color:"white",backgroundColor:o.styles.line.color}}]});
 klinecharts.registerOverlay({name:"zoneBand",totalStep:3,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:true,
  createPointFigures:({coordinates:c,bounding:b})=>{
   if(c.length<2)return [];
   const y=Math.min(c[0].y,c[1].y),h=Math.abs(c[1].y-c[0].y);
   return [{type:"rect",attrs:{x:0,y,width:b.width,height:h},styles:{style:"stroke_fill",color:"rgba(255,255,255,.12)",borderColor:ROLE.zone}}]
  }})
}
async function initChart(){
 if(!window.klinecharts){say("โหลดกราฟไม่ได้ เช็กอินเทอร์เน็ตแล้วรีเฟรช");return}
 registerRuler();registerExtra();registerZone();
 kc=klinecharts.init("chart");gMagnet(kc);kc.setTimezone("Asia/Bangkok");kc.setPriceVolumePrecision(2,0);kc.setStyles("dark");
 const keys=["struct","ob","fvg","brk","liq","pdz","ote","sbul","nyo","sd","pat","ema","macd","ma20","ma50","rsi","lines","ohlc","grid","mark","timer","tools_on","pdhl","sess","kz","sweep","amd","boll","atr","stra","sar","bbi","ichi","donch","kelt","kdj","cci","dmi","wr","roc","mtm","trix","ao","bias","psy"];
 let S={kz:0,sweep:0,amd:0,boll:0,atr:0,stra:0,sar:0,bbi:0,ichi:0,donch:0,kelt:0,kdj:0,cci:0,dmi:0,wr:0,roc:0,mtm:0,trix:0,ao:0,bias:0,psy:0,log:0,struct:0,ob:0,fvg:0,brk:0,liq:0,pdz:0,ote:0,sbul:0,nyo:0,sd:1,pat:1,line:0,ema:0,macd:0,ma20:1,ma50:1,rsi:0,lines:1,ohlc:1,grid:1,mark:1,card:1,timer:1,tools_on:1,axdrag:1,pdhl:1,sess:1},prev=null,pane=null,pane2=null,pane3=null,xp={};
 try{const v=JSON.parse(localStorage.gold_show);Object.keys(S).forEach(k=>{if(k in v)S[k]=v[k]});if(v.smc)S.ob=S.fvg=1}catch(e){}
 try{prev=JSON.parse(localStorage.gold_prev)}catch(e){}
 if(!localStorage.gold_rsi1){let sr={};try{sr=JSON.parse(localStorage.gold_super)||{}}catch(e){}if(sr.show!==false)S.rsi=0;localStorage.gold_rsi1="1"}
 const line=c=>({color:c,size:1,style:"solid",smooth:false,dashedValue:[2,2]});
 let items=[],ids=[],undo=[],redo=[],sel=-1,pending=null,loaded=false,stash=null;window.gPending=()=>!!pending;
 const step=()=>{const d=kc.getDataList(),n=d.length;let m=Infinity;for(let i=Math.max(1,n-20);i<n;i++)m=Math.min(m,d[i].timestamp-d[i-1].timestamp);return m<Infinity?m:60000};
 const toIndex=t=>{const d=kc.getDataList(),n=d.length;
  if(t>d[n-1].timestamp)return n-1+Math.round((t-d[n-1].timestamp)/step());
  if(t<d[0].timestamp)return Math.round((t-d[0].timestamp)/step());
  let lo=0,hi=n-1;while(lo<hi){const m=(lo+hi+1)>>1;if(d[m].timestamp<=t)lo=m;else hi=m-1}return lo};
 const toTime=p=>{const d=kc.getDataList(),n=d.length,i=p.dataIndex;
  if(p.timestamp!==undefined)return p.timestamp;
  if(i===undefined||!n)return null;
  if(i>=n)return d[n-1].timestamp+(i-n+1)*step();
  return i<0?d[0].timestamp+i*step():d[i].timestamp};
 const pts=o=>o.points.map(p=>({t:o.name==="horizontalStraightLine"||o.name==="zoneBand"?null:toTime(p),v:p.value}));
 const gate=(id,active)=>{const o=kc.getOverlayById(id);if(!o)return;if(active)o.gActive=active;const f=o.createPointFigures;if(!f)return;o.createPointFigures=q=>{const r=[].concat(f.call(o,q)||[]);return active&&active()?r:r.map(x=>x.ignoreEvent===true?x:{...x,ignoreEvent:["mouseDownEvent",...(x.ignoreEvent||[])]})}};
 const buttons=()=>{$("undo").disabled=!undo.length;$("redo").disabled=!redo.length};
 const save=()=>stash?null:loaded?api("/api/drawings",items).catch(e=>say(e.message)):say("ยังโหลดเส้นเดิมไม่สำเร็จ จึงไม่เซฟ");
 const options=(type,role,st={})=>({name:type,mode:"normal",magnet:true,extendData:/^(wave|elliott)/.test(type)?(st.preset||"")+(st.noline?"|n":""):(/^fib/.test(type)?st.preset:type==="rect"?st.fill:st.text)||"",styles:{line:{color:st.color||ROLE[role]||"#c9a7ff",size:st.width||2}},onRightClick:()=>true});
  const style=()=>{const s={},t=$("dtext").value.trim(),c=$("dcolor").value,w=+$("dwidth").value;if(t)s.text=t;if(c)s.color=c;if(w!==2)s.width=w;if($("dpreset").value)s.preset=$("dpreset").value;return s};
  let mem={};try{mem=JSON.parse(localStorage.gold_toolmem)||{}}catch(e){}
  const remember=(k,x)=>{const m={};["color","width","preset","fill"].forEach(n=>{if(x[n])m[n]=x[n]});mem[k]=m;try{localStorage.gold_toolmem=JSON.stringify(mem)}catch(e){}api("/api/toolmem",mem).catch(e=>say(e.message))};
  setTimeout(()=>api("/api/toolmem").then(r=>{const had=Object.keys(r.mem).length;Object.assign(mem,r.mem);if(!had&&Object.keys(mem).length)return api("/api/toolmem",mem)}).catch(e=>say(e.message)),0);
  window.gDrawStyle=()=>{cancel();if(!items.length)return;const i=sel>=0?sel:items.length-1;if(items[i].lock){say("เส้นนี้ล็อกอยู่");return}change(items.map((x,k)=>k===i?{type:x.type,role:x.role,pts:x.pts,preset:x.preset,noline:x.noline,fill:x.fill,group:x.group,hidden:x.hidden,name:x.name,...style()}:x));remember(items[i].role||items[i].type,items[i]);sel=i;paintLock()};
 const fl=document.createElement("div");fl.id="fbar";fl.hidden=true;document.body.append(fl);
  try{gSuper(kc)}catch(e){console.error(e)}
  try{gYml(kc)}catch(e){console.error(e)}
 const patch=f=>{const i=sel;if(i<0||!items[i])return;if(items[i].lock){say("เส้นนี้ล็อกอยู่");return}const it={...items[i]};f(it);remember(it.role||it.type,it);change(items.map((x,k)=>k===i?it:x));sel=i;paintLock()};
 const fbtn=(text,fn,color)=>{const b=document.createElement("button");b.textContent=text;if(color)b.style.background=color;b.onclick=fn;fl.append(b);return b};
 ["","#ffffff","#f2c14e","#2dc08e","#f92855","#42a5f5"].forEach(c=>fbtn(c?"":"Default",()=>patch(it=>{if(c)it.color=c;else delete it.color}),c));
 fbtn("Size",()=>patch(it=>{const w=(it.width||2)%4+1;if(w===2)delete it.width;else it.width=w}));
 const fset=fbtn("Fib Set",()=>patch(it=>{const k=it.type==="fibExt"?["neo","ew","nw"]:["neo","ew","nw","harm","abcd"];it.preset=k[(k.indexOf(it.preset||"neo")+1)%k.length]}));
 const fcfg=fbtn("Fib Settings",()=>fibSettings(items[sel].type==="fibExt"?"ext":"ret"));
  const ffill=fbtn("",()=>patch(it=>{const n={solid:"none",none:undefined}[it.fill||""];it.fill=it.fill?n:"solid"}));
  const fedit=fbtn("Edit Text",()=>{const t=(prompt("Edit Text",items[sel]?.text||"")||"").trim();if(t)patch(it=>{it.text=t})});
  const flock=fbtn("",()=>$("lock").onclick());
 fbtn("Delete",()=>$("del").onclick());
 fbtn("✕ Close",()=>{sel=-1;render()});
 /* pal-v1 */
 const cl=fbtn("Clone",()=>{
  const it=items[sel];if(!it)return;
  const q=kc.convertFromPixel([{x:0,y:100},{x:0,y:130}],{paneId:"candle_pane"}),d=Math.abs(q[0].value-q[1].value)||1;
  const c=JSON.parse(JSON.stringify(it));c.lock=false;c.pts.forEach(p=>p.v-=d);
  change([...items,c]);sel=items.length-1;paintLock();say("โคลนแล้ว ✓");
 });
 fl.insertBefore(cl,cl.previousSibling);
 const fline=fbtn("Wave Line",()=>patch(it=>{if(it.noline)delete it.noline;else it.noline=true}));
 const H=String.fromCharCode(35);
 const base=["ffffff fccbcd ffe0b2 fff9c4 c8e6c9 b2ebf2 bbd9fb e1bee7",
"b8b8b8 f77c80 ffb74d fff176 81c784 4dd0e1 5b9cf6 ba68c8",
"808080 f23645 ff9800 ffeb3b 4caf50 00bcd4 2962ff 9c27b0",
"464646 b22833 f57c00 fbc02d 388e3c 0097a7 1848cc 7b1fa2",
"000000 801922 e65100 f57f17 1b5e20 006064 0c3299 4a148c"].join(" ").split(" ");
 const pal=document.createElement("div");pal.className="pal";pal.hidden=true;document.body.append(pal);
 let mine=[],erase=false,palHex="d4af37";
 try{mine=JSON.parse(localStorage.gold_colors)||[]}catch(e){}
 const keep=()=>{try{localStorage.gold_colors=JSON.stringify(mine)}catch(e){}};
 const tag=(t,cls,text)=>{const e=document.createElement(t);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const use=c=>{pal.hidden=true;patch(it=>{if(c)it.color=H+c;else delete it.color})};
 const sw=(box,c,fn)=>{const b=tag("button");b.style.background=H+c;b.onclick=fn||(()=>use(c));box.append(b)};
 const paint=()=>{
  pal.textContent="";
  const g=tag("div","g"),m=tag("div","g"),t=tag("div","t"),inp=tag("input");
  base.forEach(c=>sw(g,c));
  mine.forEach(c=>sw(m,c,()=>{if(!erase)return use(c);mine=mine.filter(x=>x!==c);keep();paint()}));
  inp.type="color";inp.value=H+palHex;inp.oninput=()=>palHex=inp.value.slice(1);
  const add=tag("button","","Save Color");add.onclick=()=>{if(!mine.includes(palHex)){mine.push(palHex);keep()}erase=false;paint()};
  const del=tag("button","",erase?"Done":"Delete Color");del.onclick=()=>{erase=!erase;paint()};
  const def=tag("button","","Default");def.onclick=()=>use("");
  t.append(inp,add,del,def);
  pal.append(g,tag("hr"),m);
  if(erase)pal.append(tag("div","","แตะสีที่จะลบ"));
  pal.append(t);
 };
 const place=()=>{
  const r=fl.getBoundingClientRect(),below=innerHeight-r.bottom-12,above=r.top-12,h=pal.scrollHeight+2,down=below>=h||below>=above;
  pal.style.maxHeight=(down?below:above)+"px";
  pal.style.top=(down?r.bottom+6:Math.max(6,r.top-6-Math.min(h,above)))+"px";
  pal.style.left=Math.max(8,Math.min(r.left+r.width/2-pal.offsetWidth/2,innerWidth-pal.offsetWidth-8))+"px";
 };
 fl.addEventListener("click",e=>{
  if(!e.target.classList.contains("swmain")){pal.hidden=true;return}
  e.stopPropagation();pal.hidden=!pal.hidden;erase=false;
  if(!pal.hidden){paint();place()}
 },true);
 new MutationObserver(()=>{if(fl.hidden)pal.hidden=true}).observe(fl,{attributes:true,attributeFilter:["hidden"]});
 function paintFloat(){
  const it=items[sel];fl.hidden=!(sel>=0&&it);if(fl.hidden)return;
  fset.hidden=!/^fib(onacciLine|Ext)$/.test(it.type);fset.textContent={neo:"Normal",ew:"Principle Hit",nw:"NeoWave Hit",harm:"Harmonic",abcd:"AB=CD"}[it.preset]||"Normal";
  fedit.hidden=it.type!=="note";ffill.hidden=it.type!=="rect";ffill.textContent="Fill: "+({solid:"Solid",none:"None"}[it.fill]||"Clear");
   fcfg.hidden=!(it.type==="fibExt"||(it.type==="fibonacciLine"&&(it.preset||"neo")==="neo"));
   flock.textContent=it.lock?"Unlock":"Lock";
  fl.dataset.wave=/^(wave|elliott)/.test(it.type)?"1":"";
  fline.hidden=!fl.dataset.wave;fline.textContent="Wave Line: "+(it.noline?"Off":"On");
  {const d=$("ddeg");if(d&&fl.dataset.wave)d.value=it.preset||""}
  fl.style.top=($("chart").getBoundingClientRect().top+36)+"px";
 }
 function paintLock(){
  paintFloat();
  const b=$("lock"),picked=sel>=0&&!!items[sel],it=picked?items[sel]:items[items.length-1];
  b.disabled=!it;
  b.textContent=!it?"No Line":(it.lock?"🔒 Locked":"🔓 Unlocked")+(picked?" · Selected":" · Last");
  b.style.borderColor=it&&it.lock?"#a78bfa":"";
 }
 function render(){
  paintLock();
  window.gPick=null;ids.forEach(id=>kc.removeOverlay({id}));ids=[];
  const ready=kc.getDataList().length;
  items.forEach((it,i)=>{
   if(!ready&&it.type!=="horizontalStraightLine")return;
   const before=JSON.stringify(it);
   if(window.gPriceOn()&&/^(horizontalStraightLine|hray)$/.test(it.type)&&S.lines&&!it.hidden)ids.push(kc.createOverlay({name:"priceTag",lock:true,points:[{value:it.pts[0].v}],extendData:it.color||ROLE[it.role]||"#c9a7ff"}));
   ids.push(kc.createOverlay(Object.assign(options(it.type,it.role,it),{...(it.type==="path"&&it.pts.length<100||/^(wave|elliott)/.test(it.type)&&it.pts.length<({wavePImpulse:6,waveDiagL:6,waveDiagE:6,wavePABC:4,wavePTri:6,waveDiametric:8,waveSymmetrical:10,waveABCD:3}[it.type]||(/^elliott|XZ|ABCDE/.test(it.type)?6:4))?{name:it.type+"_"+it.pts.length}:{}),lock:!!it.lock,visible:!!S.lines&&!it.hidden,
    points:it.pts.map(p=>p.t===null?{value:p.v}:{dataIndex:toIndex(p.t),value:p.v}),
    onSelected:e=>{window.gSelAt=Date.now();sel=i;window.gPick=e.overlay.id;paintLock();return false},onDeselected:e=>{if(!ids.includes(e.overlay.id))return false;if(window.gPick!==e.overlay.id&&Date.now()-window.gSelAt<80)return false;if(window.gPick===e.overlay.id)window.gPick=null;if(sel===i)sel=-1;paintLock();return false},
    onPressedMoveEnd:e=>{
     const now=pts(e.overlay);
     it.pts.forEach((p,k)=>{const moved=e.overlay.points[k];if(p.t!==null&&moved.dataIndex===toIndex(p.t))now[k].t=p.t});
     if(now.length===it.pts.length&&now.every((p,k)=>p.t===it.pts[k].t&&p.v===it.pts[k].v))return false;
     undo.push(JSON.parse(JSON.stringify(items)));undo[undo.length-1][i]=JSON.parse(before);redo=[];
     it.pts=now;save();buttons();if(it.text||window.gPriceOn())setTimeout(render,0);return false}})));
     if(i===sel)window.gPick=ids[ids.length-1];
    gate(ids[ids.length-1],()=>sel===i&&!it.lock);
    if(it.text&&it.type!=="note"&&ready){const p=it.pts[it.pts.length-1];
     ids.push(kc.createOverlay(Object.assign(options("note",it.role,it),{lock:true,visible:!!S.lines&&!it.hidden,points:[{dataIndex:p.t===null?ready-4:toIndex(p.t),value:p.v}]})));gate(ids[ids.length-1])}
  })
 }
 redraw=render;window.gRender=render;
 const cancel=()=>{if(pending){kc.removeOverlay({id:pending});pending=null;window.gPendingId=null;hint="";pick();say("")}};
window.gCancel=cancel;
 const change=next=>{undo.push(items);if(undo.length>50)undo.shift();redo=[];items=next;sel=-1;render();save();buttons();window.gDockRecent&&window.gDockRecent()};
 const travel=(from,to)=>{cancel();if(!from.length)return;to.push(items);items=from.pop();sel=-1;render();save();buttons()};
 let waveEnd=null;
 const degSel=document.createElement("select");degSel.id="ddeg";degSel.style.gridColumn="1/-1";
 GDEG.map(([v,n])=>[v,"Wave: "+n]).forEach(([v,t])=>{const e=document.createElement("option");e.value=v;e.textContent=t;degSel.append(e)});
 $("dpreset").after(degSel);degSel.value="";
 degSel.onchange=()=>{const at=sel,it=items[at];if(!it||!/^(wave|elliott)/.test(it.type))return;const n={...it};delete n.preset;if(degSel.value)n.preset=degSel.value;change(items.map((x,i)=>i===at?n:x));sel=at;paintLock();say("เปลี่ยนระดับคลื่นแล้ว ✓")};
 const endBtn=document.createElement("button");endBtn.textContent="✓ Finish";endBtn.className="wave-done";endBtn.hidden=true;document.body.append(endBtn);
 setInterval(()=>{endBtn.hidden=!(waveEnd&&pending&&pending===waveEnd.id)},200);
 endBtn.onclick=()=>{const f=waveEnd,o=f&&kc.getOverlayById(pending);if(!o){say("จบเส้นไม่ได้");return}
  let got=o.points.slice(0,o.currentStep-1);
   if(f.type==="path"){const px=p=>kc.convertToPixel(p,{paneId:"candle_pane"});got=got.filter((p,i)=>!i||Math.hypot(px(p).x-px(got[i-1]).x,px(p).y-px(got[i-1]).y)>=24)}if(got.length<2){say("แตะอย่างน้อย 2 จุดก่อน");return}
  const made={type:f.type,role:f.role,pts:pts({name:f.type,points:got}),...f.st};
  kc.removeOverlay({id:pending});pending=null;window.gPendingId=null;waveEnd=null;hint="";pick();remember(f.k,made);change([...items,made]);say(stash?"":"บันทึกแล้ว ✓")};
 let tapFrom=null,lastTap=null;
  $("chart").addEventListener("touchstart",e=>{tapFrom=e.touches.length===1?e.touches[0]:null},{capture:true,passive:true});
  $("chart").addEventListener("touchend",e=>{
   const t=e.changedTouches[0],id=pending;
   if(!tapFrom||!waveEnd||waveEnd.type!=="path"||waveEnd.id!==id||Math.hypot(t.clientX-tapFrom.clientX,t.clientY-tapFrom.clientY)>10)return;
   const again=lastTap&&lastTap.id===id&&Math.hypot(t.clientX-lastTap.x,t.clientY-lastTap.y)<24;
   lastTap={id,x:t.clientX,y:t.clientY};
   if(again)setTimeout(()=>{if(pending===id)endBtn.onclick()},60);
  },{capture:true,passive:true});
  const tree=document.createElement("div");
  const names={horizontalStraightLine:"Horizontal Line",segment:"Trendline",rect:"Rectangle",priceChannelLine:"Channel",path:"Path",note:"Text",fibonacciLine:"Fib Retracement",fibExt:"Fib Extension",circle:"Circle",ruler:"Date & Price Range",rayLine:"Ray",hray:"Horizontal Ray",zoneBand:"Zone",longPos:"Long Position",shortPos:"Short Position"};
  const IC={grip:"M5 8h14M5 12h14M5 16h14",open:"M6 9l6 6 6-6",shut:"M9 6l6 6-6 6",eye:"M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 10a2 2 0 100 4 2 2 0 000-4",off:"M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM4 20L20 4",lock:"M6 11h12v9H6zM9 11V8a3 3 0 016 0v3",trash:"M5 7h14M10 4h4M7 7l1 13h8l1-13",undo:"M9 7L4 12l5 5M4 12h11a5 5 0 010 10",full:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",x:"M6 6l12 12M18 6L6 18"};
  const opened=new Set(),chosen=new Set();let full=false,rows=[];
  const node=(css,parent,text)=>{const e=document.createElement("div");e.style.cssText=css;if(text)e.textContent=text;if(parent)parent.append(e);return e};
  const tap=(parent,name,fn,dim)=>{const e=node("width:40px;height:44px;flex:none;display:flex;align-items:center;justify-content:center"+(dim?";opacity:.35":""),parent);e.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="'+IC[name]+'"/></svg>';e.onclick=ev=>{ev.stopPropagation();fn&&fn()};return e};
  const units=a=>{const u=[],m={};a.forEach(x=>{if(!x.group)u.push({it:x,kids:[x]});else if(m[x.group])m[x.group].kids.push(x);else u.push(m[x.group]={g:x.group,kids:[x]})});return u};
  const act=next=>{cancel();chosen.clear();change(units(next).flatMap(u=>u.kids));drawTree()};
  const ask=(title,value,done)=>{const back=node("position:fixed;inset:0;z-index:210;background:rgba(0,0,0,.6);padding:80px 24px",document.body),box=node("background:rgb(30,30,30);color:white;border-radius:14px;padding:16px",back,title),i=document.createElement("input");
   i.value=value||"";i.maxLength=40;i.style.cssText="width:100%;box-sizing:border-box;margin:12px 0;padding:10px;font-size:16px";box.append(i);
   const end=ok=>{const v=i.value.trim();i.blur();back.remove();if(ok&&v)done(v)},bar=node("display:flex;justify-content:flex-end;gap:32px;padding:6px",box);
   node("",bar,"Cancel").onclick=()=>end();node("color:rgb(66,165,245)",bar,"OK").onclick=()=>end(true);i.onkeydown=e=>{if(e.key==="Enter")end(true)};i.focus()};
  const drop=(src,x,y)=>{
   const r=rows.find(r=>{const b=r.el.getBoundingClientRect();return y>=b.top&&y<b.bottom});if(!r||src.kids.some(k=>r.kids.includes(k)))return;
   const b=r.el.getBoundingClientRect(),f=(y-b.top)/b.height,into=!src.g&&r.g&&f>.25,after=f>.5;
   const group=src.g?src.g:into?r.g:r.it.group;
   const moved=src.g?src.kids:[{...src.it,group}],rest=items.filter(k=>!src.kids.includes(k));
   let ref=r.kids;if(src.g&&r.it&&r.it.group)ref=rest.filter(k=>k.group===r.it.group);
   let at=rest.indexOf(ref[0]);if(into||after)at=rest.indexOf(ref[ref.length-1])+1;
   rest.splice(at,0,...moved);if(into)opened.add(r.g);act(rest)};
  const grip=(r,src)=>{const h=tap(r,"grip",null,true);h.style.touchAction="none";
   h.onpointerdown=e=>{e.preventDefault();h.setPointerCapture(e.pointerId);r.style.opacity=.5;let mark;
    h.onpointermove=ev=>{if(mark)mark.el.style.boxShadow="";mark=rows.find(q=>{const b=q.el.getBoundingClientRect();return ev.clientY>=b.top&&ev.clientY<b.bottom});if(mark)mark.el.style.boxShadow="inset 0 0 0 2px rgb(66,165,245)"};
    h.onpointerup=ev=>{r.style.opacity=1;h.onpointermove=null;if(mark)mark.el.style.boxShadow="";drop(src,ev.clientX,ev.clientY)};
    h.onpointercancel=()=>drawTree()}};
  function drawTree(){
   const old=tree.querySelector("[data-list]"),top=old?old.scrollTop:0;
   tree.textContent="";rows=[];
   tree.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:200;background:rgb(14,14,14);color:rgb(212,212,212);display:flex;flex-direction:column;font-size:15px;border-radius:14px 14px 0 0;height:"+(full?"100%":"50%");
   const head=node("display:flex;align-items:center;padding:4px 4px 4px 16px",tree);
   node("flex:1;font-size:19px",head,"Object Tree");
   const allHid=items.length>0&&items.every(x=>x.hidden);
   tap(head,allHid?"off":"eye",()=>act(items.map(x=>({...x,hidden:!allHid}))));
   tap(head,"undo",()=>{chosen.clear();$("undo").onclick();drawTree()},!undo.length);
   tap(head,"full",()=>{full=!full;drawTree()});
   tap(head,"x",()=>{chosen.clear();tree.remove()});
   const list=node("flex:1;overflow:auto",tree);list.dataset.list=1;
   const ca=node("padding:12px;text-align:center;color:rgb(255,120,140);border-top:1px solid rgb(51,51,51)",tree,"⌫ Clear All");ca.onclick=()=>{chosen.clear();$("clear").onclick();drawTree()};
   const row=(u,label,indent)=>{const on=u.kids.every(k=>chosen.has(k)),hid=u.kids.every(k=>k.hidden),set=o=>act(items.map(x=>u.kids.includes(x)?{...x,...o}:x));
    const r=node("display:flex;align-items:center;min-height:46px;padding-left:"+indent+"px"+(on?";background:rgb(20,45,95)":""),list);
    grip(r,u);if(u.g)tap(r,opened.has(u.g)?"open":"shut",()=>{opened.has(u.g)?opened.delete(u.g):opened.add(u.g);drawTree()});
    node("flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"+(hid?";opacity:.45":""),r,label);
    r.onclick=()=>{u.kids.forEach(k=>on?chosen.delete(k):chosen.add(k));drawTree()};
    if(u.kids.every(k=>k.lock))tap(r,"lock",()=>set({lock:false}));
    tap(r,hid?"off":"eye",()=>set({hidden:!hid}));
    tap(r,"trash",()=>act(items.filter(x=>!u.kids.includes(x))));
    rows.push({...u,el:r})};
   const name=it=>it.name||it.text||names[it.type]||it.type;
   units(items).forEach(u=>{if(!u.g)return row(u,name(u.it),4);
    row(u,"📁 "+u.g+" ("+u.kids.length+")",4);if(opened.has(u.g))u.kids.forEach(it=>row({it,kids:[it]},name(it),36))});
   list.scrollTop=top;
   const pick=items.filter(x=>chosen.has(x));if(!pick.length)return;
   const bar=node("display:flex;flex-wrap:wrap;gap:6px;padding:8px;background:rgb(30,30,30);max-height:40%;overflow:auto",tree);
   const opt=(text,fn)=>{node("padding:10px 12px;border-radius:10px;background:rgb(49,49,49)",bar,text).onclick=fn};
   const set=o=>act(items.map(x=>chosen.has(x)?{...x,...o}:x));
   const groups=[...new Set(items.map(x=>x.group).filter(Boolean))],g=pick[0].group,whole=g&&pick.every(x=>x.group===g)&&pick.length===items.filter(x=>x.group===g).length;
   opt("📁 New Group ("+pick.length+")",()=>ask("Group Name","",n=>{opened.add(n);set({group:n})}));
   groups.filter(n=>!pick.every(x=>x.group===n)).forEach(n=>opt("→ "+n,()=>set({group:n})));
   if(pick.some(x=>x.group))opt("Ungroup",()=>set({group:undefined}));
   if(whole)opt("Rename Group",()=>ask("Group Name",g,n=>{opened.add(n);set({group:n})}));
   else if(pick.length===1)opt("Rename",()=>ask("Line Name",name(pick[0]),n=>set({name:n})));
   opt("Hide",()=>set({hidden:true}));opt("Show",()=>set({hidden:false}));
   const lk=pick.every(x=>x.lock);opt(lk?"Unlock":"Lock",()=>set({lock:!lk}));
   opt("Duplicate",()=>act([...items,...pick.map(x=>({...x,pts:x.pts&&x.pts.map(q=>({...q})),lock:false,...(x.group?{group:x.group.slice(0,32)+" (สำเนา)"}:{})}))]));
   if(pick.length===1&&!pick[0].hidden)opt("Edit on Chart",()=>{sel=items.indexOf(pick[0]);chosen.clear();tree.remove();$("tbox").hidden=true;render()});
   opt("Delete",()=>act(items.filter(x=>!chosen.has(x))));
   opt("Deselect",()=>{chosen.clear();drawTree()});
  }
  const tbtn=document.createElement("button");tbtn.textContent="🗂 Object Tree";tbtn.onclick=()=>{if(stash||!loaded)return;document.body.append(tree);drawTree()};$("clear").after(tbtn);
  window.gDrawSandbox=on=>{
   if(on===!!stash)return;
   cancel();$("tbox").hidden=true;$("tmain").classList.remove("on");
   if(on){stash={items,undo,redo};items=[];undo=[];redo=[]}else{({items,undo,redo}=stash);stash=null}
   sel=-1;buttons();paintLock();
  };
  const startTool=(type,role)=>{
  cancel();
  if(!kc.getDataList().length){say("รอกราฟโหลดก่อน");return}
  if(!S.lines){S.lines=1;apply()}
  const k=role||type,st={...(k==="fibonacciLine"?{preset:"neo"}:{}),...(mem[k]||{}),...style()};["dcolor","dpreset"].forEach(n=>$(n).value="");$("dwidth").value="2";$("dtext").value="";if(type==="note"&&!st.text){st.text=(prompt("พิมพ์ข้อความ")||"").trim();if(!st.text)return}
   waveEnd=null;if(/^(wave|elliott)/.test(type)){delete st.preset;if($("ddeg").value)st.preset=$("ddeg").value;waveEnd={type,role,st,k}}if(type==="path")waveEnd={type,role,st,k};
   pending=kc.createOverlay(Object.assign(options(type,role,st),{onDrawEnd:e=>{
   const made={type,role,pts:pts(e.overlay),...st},id=e.overlay.id;pending=null;window.gPendingId=null;hint="";pick();say(stash?"":"บันทึกแล้ว ✓");
   setTimeout(()=>{kc.removeOverlay({id});remember(k,made);change([...items,made])},0);return false}}));window.gPendingId=pending;if(waveEnd)waveEnd.id=pending;
  hint=type==="path"?"แตะต่อได้เรื่อยๆ · แตะซ้ำจุดสุดท้ายหรือกด ✓ Finish":type==="ewABC"?"แตะ 3 จุด: หัว A, ท้าย A, ท้าย B":type==="ewAB"?"แตะ 2 จุด: หัว A และท้าย A":type==="neoA"?"แตะ 2 จุด: หัวและท้ายคลื่นก่อน A":type==="neoABC"?"แตะ 3 จุด: หัว A, ท้าย A, ท้าย B":type==="neoAB"?"แตะ 2 จุด: หัว A และท้าย A":/^wave|^path$/.test(type)?"แตะ "+({waveABC:4,waveWXY:4,path:5,wavePABC:4,waveDiametric:8,waveSymmetrical:10}[type]||6)+" จุดตามลำดับ":type==="hray"||type==="note"?"แตะ 1 จุดบนกราฟ":type==="elliott"?"แตะ 6 จุด: 0 ถึง 5":type==="zoneBand"?"แตะ 2 ครั้ง: ขอบบน และขอบล่าง":type.startsWith("fg")?window.gFgHint[type]:type==="fibExt"?"แตะ 3 จุด: A, B แล้ว C":/Pos$/.test(type)?"แตะ 3 จุด: Entry, TP แล้ว SL":type==="priceChannelLine"?"แตะ 3 จุด: เส้นหลัก 2 จุด แล้วความกว้าง":type==="horizontalStraightLine"?"แตะบนกราฟตรงราคาที่ต้องการ":"แตะจุดแรก แล้วแตะจุดที่สอง";pick(type);say(hint)
 };
 const memo={},zf={};
 const off=(t,tz)=>{const h=Math.floor(t/36e5),k=tz+h;
  if(!(k in memo)){const p={};
   (zf[tz]||(zf[tz]=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric"}))).formatToParts(h*36e5).forEach(x=>p[x.type]=+x.value);
   memo[k]=Date.UTC(p.year,p.month-1,p.day,p.hour)-h*36e5}
  return memo[k]};
 const gap=d=>{let m=Infinity;for(let i=Math.max(1,d.length-20);i<d.length;i++)m=Math.min(m,d[i].timestamp-d[i-1].timestamp);return m};
 klinecharts.registerIndicator({name:"PDHL",shortName:"",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,kLineDataList:d,bounding,xAxis,yAxis})=>{
  if(d.length<2||gap(d)>=864e5)return true;
  const day=t=>Math.floor((t+off(t,"America/New_York")+252e5)/864e5),week=t=>Math.floor((day(t)+3)/7);
  ctx.save();ctx.font="10px "+FONT;ctx.textAlign="right";ctx.lineWidth=1;ctx.setLineDash([4,3]);
  [[day,"PDH","PDL","deepskyblue"],[week,"PWH","PWL","orange"]].forEach(([id,hn,ln,color])=>{
   const cur=id(d[d.length-1].timestamp);let i=d.length-1;
   while(i>=0&&id(d[i].timestamp)===cur)i--;
   if(i<0)return;
   const start=i+1,prev=id(d[i].timestamp);let hi=-Infinity,lo=Infinity;
   while(i>=0&&id(d[i].timestamp)===prev){hi=Math.max(hi,d[i].high);lo=Math.min(lo,d[i].low);i--}
   if(i<0)return;
   const x=Math.max(0,xAxis.convertToPixel(start));
   [[hn,hi],[ln,lo]].forEach(([n,v])=>{const y=Math.round(yAxis.convertToPixel(v))+.5,t=n+"  "+v.toFixed(2);
    ctx.save();ctx.font="500 10px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";
    const w=Math.ceil(ctx.measureText(t).width)+12,left=bounding.width-w-4;
    ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=1;ctx.setLineDash([2,4]);ctx.globalAlpha=.6;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(left-4,y);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();(ctx.roundRect||ctx.rect).call(ctx,left,y-8,w,16,8);
    ctx.globalAlpha=1;ctx.fillStyle="rgb(23,23,23)";ctx.fill();ctx.globalAlpha=.6;ctx.stroke();
    ctx.globalAlpha=1;ctx.fillStyle=color;ctx.fillText(t,left+w/2,y+.5);ctx.restore()})});
  ctx.restore();return true}});
 klinecharts.registerIndicator({name:"SESS",shortName:"",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,kLineDataList:d,visibleRange,bounding,barSpace,xAxis})=>{
  if(d.length<2||gap(d)>36e5)return true;
  ctx.save();ctx.globalAlpha=.7;
  ctx.globalAlpha=1;ctx.font="500 10px "+FONT;ctx.textBaseline="middle";ctx.textAlign="left";
  const from=Math.max(0,visibleRange.from),to=Math.min(d.length,visibleRange.to),half=barSpace.bar/2;
  [["Asia/Tokyo",9,18,"242,193,78","Tokyo"],["Europe/London",8,17,"66,165,245","London"],["America/New_York",8,17,"255,112,88","นิวยอร์ก"]].forEach(([tz,a,b,rgb,name],k)=>{
   const y=bounding.height-46+k*15;let s=null,e=0;
   const flush=()=>{if(s===null)return;const x=xAxis.convertToPixel(s)-half,w=xAxis.convertToPixel(e)+half-x;
    ctx.fillStyle="rgba("+rgb+",.18)";ctx.fillRect(x,y,w,13);
    ctx.fillStyle="rgb("+rgb+")";ctx.fillRect(x,y,2,13);
    const tx=Math.max(x,0)+6;if(x+w-tx>ctx.measureText(name).width+2)ctx.fillText(name,tx,y+7);s=null};
   for(let i=from;i<to;i++){
    const t=d[i].timestamp,hr=Math.floor((t+off(t,tz))/36e5)%24;
    if(hr>=a&&hr<b){if(s===null)s=i;e=i}else flush()}
   flush()});
  ctx.restore();return true}});
 klinecharts.registerIndicator({name:"KZ",shortName:"KZ",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,kLineDataList:d,visibleRange,bounding,barSpace,xAxis})=>{
  if(d.length<2||gap(d)>36e5)return true;
  ctx.save();ctx.font="10px "+FONT;ctx.textBaseline="middle";ctx.textAlign="left";
  const from=Math.max(0,visibleRange.from),to=Math.min(d.length,visibleRange.to),half=barSpace.bar/2;
  [[20,24,"242,193,78","Asia KZ"],[2,5,"66,165,245","London KZ"],[7,10,"255,112,88","NY KZ"],[10,12,"170,176,190","LDN Close"]].forEach(([a,b,rgb,name])=>{
   let from0=null,e=0;
   const flush=()=>{if(from0===null)return;const x=xAxis.convertToPixel(from0)-half,w=xAxis.convertToPixel(e)+half-x;
    ctx.fillStyle="rgba("+rgb+",.07)";ctx.fillRect(x,0,w,bounding.height);ctx.fillStyle="rgb("+rgb+")";
    if(w>ctx.measureText(name).width+4)ctx.fillText(name,x+2,bounding.height-58);from0=null};
   for(let i=from;i<to;i++){const t=d[i].timestamp,hr=Math.floor((t+off(t,"America/New_York"))/36e5)%24;
    if(hr>=a&&hr<b){if(from0===null)from0=i;e=i}else flush()}
   flush()});
  ctx.restore();return true}});
 klinecharts.registerIndicator({name:"SWEEP",shortName:"Sweep",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,kLineDataList:d,xAxis,yAxis})=>{
  if(d.length<20)return true;
  ctx.save();ctx.font="10px "+FONT;ctx.textBaseline="middle";ctx.textAlign="center";ctx.setLineDash([2,3]);
  findSweeps(d).slice(-6).forEach(m=>{
   const y=yAxis.convertToPixel(m.p),x=xAxis.convertToPixel(m.to);
   ctx.strokeStyle=ctx.fillStyle=m.up?"rgb(249,70,110)":"rgb(45,192,142)";
   ctx.beginPath();ctx.moveTo(xAxis.convertToPixel(m.from),y);ctx.lineTo(x,y);ctx.stroke();
   ctx.fillText("✕ Sweep",x,yAxis.convertToPixel(m.tip)+(m.up?-9:10))});
  ctx.restore();return true}});
 const ind=(name,paint)=>klinecharts.registerIndicator({name,shortName:"",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,kLineDataList:d,bounding,xAxis,yAxis})=>{
  if(d.length<20)return true;
  ctx.save();ctx.font="10px "+FONT;ctx.textBaseline="middle";ctx.textAlign="right";ctx.lineWidth=1;
  paint(ctx,d,i=>xAxis.convertToPixel(i),v=>yAxis.convertToPixel(v),bounding.width,bounding.height);
  ctx.restore();return true}});
 ind("AMD",(ctx,d,x,y,w)=>{
  const g=gap(d);if(g!==9e5&&g!==36e5)return;
  const n=d.length-1,key=[g,d.length,d[0].timestamp,d[n].timestamp].join();
  if(findAMD.key!==key){findAMD.key=key;findAMD.list=findAMD(d,g===9e5?24:8)}
  const G="45,192,142",R="249,70,110",N="190,190,190",list=findAMD.list,last=list[list.length-1];
  const col=(c,a)=>"rgba("+c+","+a+")";
  const fill=(l,r,t,b,c,a)=>{ctx.fillStyle=col(c,a);ctx.fillRect(l,y(t),r-l,y(b)-y(t))};
  const line=(l,r,p,c,a,dash)=>{ctx.strokeStyle=col(c,a);ctx.setLineDash(dash||[]);ctx.beginPath();ctx.moveTo(l,y(p));ctx.lineTo(r,y(p));ctx.stroke();ctx.setLineDash([])};
  const text=(s,px,py,c,a,align)=>{ctx.textAlign=align||"center";ctx.lineWidth=3;ctx.strokeStyle="rgba(20,20,20,.85)";ctx.strokeText(s,px,py);ctx.fillStyle=col(c,a);ctx.fillText(s,px,py);ctx.lineWidth=1};
  list.forEach(a=>{
   const up=a.side>0,from=x(a.from),to=x(a.to);
   let end=a.j===null?n:Math.min(n,a.j+99),res=0;
   if(a.j!==null)for(let k=a.j;k<Math.min(d.length,a.j+100);k++){const b=d[k];
    if(up?b.low<=a.sl:b.high>=a.sl){res=-1;end=k;break}
    if(k>a.j&&(up?b.high>=a.tp:b.low<=a.tp)){res=2;end=k;break}}
   const live=a===last&&!res,right=a.j===null?x(a.known+8):x(Math.max(end,a.j+8));
   if(right<0||from>w)return;
   const dim=live?1:.55;
   fill(from,to,a.hi,a.lo,N,.05*dim);line(from,to,a.hi,N,.6*dim);line(from,to,a.lo,N,.6*dim);
   if(to-from>ctx.measureText("Accumulation").width)text("Accumulation",(from+to)/2,y(up?a.hi:a.lo)+(up?-8:8),N,dim);
   const mx=x(a.at),my=y(a.tip);
   ctx.fillStyle=col(up?G:R,dim);ctx.beginPath();ctx.arc(mx,my,2.5,0,7);ctx.fill();
   if(to-from>ctx.measureText("Accumulation").width)text("Manipulation",mx,my+(up?11:-11),N,dim);
   fill(x(a.known-2),a.j===null?right:x(a.j),a.top,a.bottom,"242,193,78",a.j===null?.22:.09);
   if(a.j===null){if(a===last)text("รอ retest",right,y(a.top)-8,N,1,"right");return}
   const ex=x(a.j),c=res<0?R:G;
   if(live){
    fill(ex,right,a.entry,a.tp,G,.09);fill(ex,right,a.entry,a.sl,R,.09);
    line(ex,right,a.entry,N,.9);
    [["TP ",a.tp,G],["Entry ",a.entry,N],["SL ",a.sl,R]].forEach(([s,p,k])=>{if(k!==N)line(ex,right,p,k,.9,[4,3]);text(s+p.toFixed(1),right-3,y(p)-8,k,1,"right")});
   }else{
    const out=res>0?a.tp:res<0?a.sl:d[end].close;
    line(ex,x(end),a.entry,N,.45);
    ctx.strokeStyle=col(res?c:N,.6);ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(ex,y(a.entry));ctx.lineTo(x(end),y(out));ctx.stroke();ctx.setLineDash([]);
    if(res)text(res>0?"+2R":"−1R",x(end),y(out)+((res>0)===up?-9:9),c,.9);
   }
   text(up?"▲":"▼",ex,y(a.entry)+(up?9:-9),up?G:R,live?1:.8);
  });
 });
 klinecharts.registerIndicator({name:"ATR",shortName:"ATR",precision:2,calcParams:[14],figures:[{key:"atr",title:"ATR: ",type:"line"}],calc:(d,{calcParams:[n]})=>{let a=0;return d.map((b,i)=>{const p=i?d[i-1].close:b.open,t=Math.max(b.high-b.low,Math.abs(b.high-p),Math.abs(b.low-p));a+=(t-a)/Math.min(i+1,n);return i<n-1?{}:{atr:a}})}});
 ind("STRA",(ctx,d,x,y,w)=>{
  const v=superRsi(d);ctx.setLineDash([]);ctx.lineWidth=1.5;
  const seg=(i,a,b,c)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x(i-1),y(a));ctx.lineTo(x(i),y(b));ctx.stroke()};
  for(let i=20;i<v.length;i++){
   if(x(i)<0||x(i-1)>w)continue;
   seg(i,v[i-1].mid,v[i].mid,"#b36bff");
   if(v[i].trend===v[i-1].trend)seg(i,v[i-1].line,v[i].line,v[i].trend===1?"#2dc08e":"#f9466e");
  }
 });
 const hl=(d,i,n)=>{let h=-1e99,l=1e99;for(let k=Math.max(0,i-n+1);k<=i;k++){h=Math.max(h,d[k].high);l=Math.min(l,d[k].low)}return[h,l]};
 const path=(ctx,x,y,w,v,c,off=0)=>{ctx.strokeStyle=c;ctx.beginPath();let on=0;v.forEach((p,i)=>{const px=x(i+off);if(p==null||px<-20||px>w+20){on=0;return}on?ctx.lineTo(px,y(p)):ctx.moveTo(px,y(p));on=1});ctx.stroke()};
 ind("ICHI",(ctx,d,x,y,w)=>{const mid=n=>d.map((b,i)=>{if(i<n-1)return null;const[h,l]=hl(d,i,n);return(h+l)/2}),t=mid(9),k=mid(26);
  ctx.setLineDash([]);path(ctx,x,y,w,t,"#4aa3ff");path(ctx,x,y,w,k,"#f2a14e");
  path(ctx,x,y,w,t.map((v,i)=>v==null||k[i]==null?null:(v+k[i])/2),"#2dc08e",26);path(ctx,x,y,w,mid(52),"#f9466e",26);
  path(ctx,x,y,w,d.map(b=>b.close),"#999",-26)});
 ind("DONCH",(ctx,d,x,y,w)=>{const v=d.map((b,i)=>i<19?null:hl(d,i,20));ctx.setLineDash([]);
  path(ctx,x,y,w,v.map(p=>p&&p[0]),"#4aa3ff");path(ctx,x,y,w,v.map(p=>p&&p[1]),"#4aa3ff");path(ctx,x,y,w,v.map(p=>p&&(p[0]+p[1])/2),"#777")});
 ind("KELT",(ctx,d,x,y,w)=>{let e=d[0].close,a=0;const m=[],u=[],l=[];
  d.forEach((b,i)=>{const p=i?d[i-1].close:b.open,tr=Math.max(b.high-b.low,Math.abs(b.high-p),Math.abs(b.low-p));e+=(b.close-e)*2/21;a+=(tr-a)/Math.min(i+1,10);m[i]=i<19?null:e;u[i]=i<19?null:e+2*a;l[i]=i<19?null:e-2*a});
  ctx.setLineDash([]);path(ctx,x,y,w,u,"#f2c14e");path(ctx,x,y,w,l,"#f2c14e");path(ctx,x,y,w,m,"#777")});
 const seg=(ctx,x1,x2,y,c,text,dash)=>{ctx.strokeStyle=ctx.fillStyle=c;ctx.setLineDash(dash||[4,3]);ctx.beginPath();ctx.moveTo(Math.max(0,x1),y);ctx.lineTo(x2,y);ctx.stroke();if(text)ctx.fillText(text,x2-2,y-7)};
 [["OB","ob","0,160,255","255,160,0",4],["FVG","fvg","45,192,142","249,70,110",90],["BRK","brk","201,167,255","201,167,255",176]].forEach(([name,key,up,dn,pad])=>ind(name,(ctx,d,x,y,w)=>{
  blocks(d)[key].forEach(z=>{const c=z.side>0?up:dn,left=Math.max(0,x(z.i)),top=y(z.top),h=Math.max(2,y(z.bottom)-top);
   ctx.fillStyle="rgba("+c+","+(z.hit?.08:.18)+")";ctx.fillRect(left,top,w-left,h);
   ctx.strokeStyle="rgba("+c+",.8)";ctx.setLineDash(z.hit?[4,3]:[]);ctx.strokeRect(left,top,w-left,h);
   ctx.fillStyle="rgb("+c+")";ctx.fillText((z.side>0?"▲ ":"▼ ")+name+(z.hit?" แตะแล้ว":""),w-pad,top+h/2)})}));
 ind("LIQ",(ctx,d,x,y,w)=>{
  /* eq-v2 */
  const sw=structure(d,1).swings,n=d.length-1,found=[];
  sw.forEach((m,k)=>{
   const tol=.35*atrOf(d,m.i);
   const prev=sw.slice(0,k).filter(q=>q.up===m.up&&m.i-q.i<=60).reverse().find(q=>Math.abs(q.p-m.p)<=tol);
   if(!prev)return;
   const p=m.up?Math.max(m.p,prev.p):Math.min(m.p,prev.p),past=b=>m.up?b.high>p:b.low<p;
   if(d.slice(prev.i+1,m.i).some(past))return;
   let end=m.i+1;while(end<n&&!past(d[end]))end++;
   found.push({from:prev.i,mid:m.i,end,p,up:m.up,taken:end<n});
  });
  const used=[];
  [true,false].flatMap(up=>{const l=found.filter(z=>z.up===up);return l.filter(z=>!z.taken).slice(-3).concat(l.filter(z=>z.taken).slice(-1))}).forEach(z=>{
   const c=z.up?"249,70,110":"45,192,142",py=y(z.p),x2=z.taken?x(z.end):w;
   if(x2<0||x(z.from)>w)return;
   ctx.strokeStyle=ctx.fillStyle="rgba("+c+","+(z.taken?.45:1)+")";ctx.lineWidth=z.taken?1:1.5;ctx.setLineDash(z.taken?[2,3]:[]);
   ctx.beginPath();ctx.moveTo(Math.max(0,x(z.from)),py);ctx.lineTo(x2,py);ctx.stroke();
   [z.from,z.mid].forEach(k=>{ctx.beginPath();ctx.arc(x(k),py,2.5,0,7);ctx.fill()});
   let ty=py+(z.up?-8:9);while(used.some(u=>Math.abs(u-ty)<11))ty+=z.up?-11:11;used.push(ty);
   ctx.fillText((z.up?"EQH ":"EQL ")+z.p.toFixed(1)+(z.taken?" กวาดแล้ว":" $$$"),Math.min(x2,w)-4,ty);
  });
 });
 ind("PD",(ctx,d,x,y,w)=>{
  const rev=[...structure(d,2).swings].reverse(),hi=rev.find(m=>m.up),lo=rev.find(m=>!m.up);
  if(!hi||!lo)return;
  const left=Math.max(0,x(Math.min(hi.i,lo.i))),top=y(hi.p),mid=y((hi.p+lo.p)/2),bot=y(lo.p);
  ctx.fillStyle="rgba(249,70,110,.07)";ctx.fillRect(left,top,w-left,mid-top);
  ctx.fillStyle="rgba(45,192,142,.07)";ctx.fillRect(left,mid,w-left,bot-mid);
  ctx.textAlign="left";ctx.fillStyle="rgb(249,70,110)";ctx.fillText("Premium",left+4,top+8);
  ctx.fillStyle="rgb(45,192,142)";ctx.fillText("Discount",left+4,bot-8);
  ctx.textAlign="right";seg(ctx,left,w,mid,"rgb(176,176,176)","EQ "+((hi.p+lo.p)/2).toFixed(1));
 });
 ind("OTE",(ctx,d,x,y,w)=>{
  const r=structure(d,2),n=d.length-1,g=r.guard,t=r.trend;
  if(!t||!g)return;
  let m=g.i;for(let k=g.i;k<n;k++)if(t>0?d[k].high>d[m].high:d[k].low<d[m].low)m=k;
  const end=t>0?d[m].high:d[m].low,at=f=>end-(end-g.p)*f,left=Math.max(0,x(g.i));
  ctx.fillStyle="rgba(242,193,78,.12)";ctx.fillRect(left,Math.min(y(at(.62)),y(at(.79))),w-left,Math.abs(y(at(.79))-y(at(.62))));
  [.62,.705,.79].forEach(f=>seg(ctx,left,w,y(at(f)),"rgb(242,193,78)","OTE "+(f*100)+"% "+at(f).toFixed(1)));
 });
 const hour=t=>Math.floor((t+off(t,"America/New_York"))/36e5)%24;
 ind("SB",(ctx,d,x,y,w,height)=>{
  if(gap(d)>36e5)return;
  d.forEach((b,i)=>{const hr=hour(b.timestamp),px=x(i);
   if((hr!==3&&hr!==10&&hr!==14)||px<0||px>w)return;
   const step=x(i+1)-px;ctx.fillStyle="rgba(201,167,255,.14)";ctx.fillRect(px-step/2,0,step,height);
   if(!i||hour(d[i-1].timestamp)!==hr){ctx.textAlign="left";ctx.fillStyle="rgb(201,167,255)";ctx.fillText("SB",px,height-72)}});
 });
 ind("NYO",(ctx,d,x,y,w)=>{
  if(gap(d)>36e5)return;
  const open=[];d.forEach((b,i)=>{if(hour(b.timestamp)===0&&(!i||hour(d[i-1].timestamp)!==0))open.push(i)});
  open.slice(-3).forEach((i,k,a)=>seg(ctx,x(i),k<a.length-1?x(a[k+1]):w,y(d[i].open),"rgb(176,176,176)","NY Open "+d[i].open.toFixed(1)));
 });
 const apply=()=>{
  kc.removeIndicator("candle_pane","MA");
  const n=[],c=[];
  if(S.ma20){n.push(20);c.push(line("orange"))}
  if(S.ma50){n.push(50);c.push(line("mediumpurple"))}
  if(n.length)kc.createIndicator({name:"MA",calcParams:n,styles:{lines:c}},true,{id:"candle_pane"});
  if(S.rsi&&!pane)pane=kc.createIndicator({name:"RSI",calcParams:[14]},false,{height:90});
  if(!S.rsi&&pane){kc.removeIndicator(pane,"RSI");pane=null}
  for(const n of ['SAR', 'BBI']){kc.removeIndicator("candle_pane",n);if(S[n.toLowerCase()])kc.createIndicator(n,true,{id:"candle_pane"})}
  for(const n of ['KDJ', 'CCI', 'DMI', 'WR', 'ROC', 'MTM', 'TRIX', 'AO', 'BIAS', 'PSY']){const on=S[n.toLowerCase()];if(on&&!xp[n])xp[n]=kc.createIndicator(n,false,{height:90});if(!on&&xp[n]){kc.removeIndicator(xp[n],n);delete xp[n]}}
  kc.removeIndicator("candle_pane","BOLL");if(S.boll)kc.createIndicator({name:"BOLL",calcParams:[20,2]},true,{id:"candle_pane"});
  if(S.atr&&!pane3)pane3=kc.createIndicator("ATR",false,{height:90});
  if(!S.atr&&pane3){kc.removeIndicator(pane3,"ATR");pane3=null}
  kc.removeIndicator("candle_pane","EMA");
  [["struct","STRUCT"],["ob","OB"],["fvg","FVG"],["brk","BRK"],["liq","LIQ"],["pdz","PD"],["ote","OTE"],["sbul","SB"],["nyo","NYO"],["sd","SD"],["pat","PAT"],["kz","KZ"],["sweep","SWEEP"],["amd","AMD"],["stra","STRA"],["ichi","ICHI"],["donch","DONCH"],["kelt","KELT"]].forEach(([k,name])=>{kc.removeIndicator("candle_pane",name);if(S[k])kc.createIndicator(name,true,{id:"candle_pane"})});
  if(S.ema)kc.createIndicator({name:"EMA",calcParams:[9,21],styles:{lines:[line("deepskyblue"),line("gold")]}},true,{id:"candle_pane"});
  if(S.macd&&!pane2)pane2=kc.createIndicator({name:"MACD",calcParams:[12,26,9]},false,{height:90});
  if(!S.macd&&pane2){kc.removeIndicator(pane2,"MACD");pane2=null}
  [["pdhl","PDHL"],["sess","SESS"]].forEach(([k,name])=>{kc.removeIndicator("candle_pane",name);if(S[k])kc.createIndicator(name,true,{id:"candle_pane"})});
  const tip=S.ohlc?"always":"none";
  kc.setStyles({yAxis:{type:S.log?"log":"normal"},grid:{show:!!S.grid},candle:{type:S.line?"area":"candle_solid",tooltip:{showRule:tip},priceMark:{show:!!S.mark,high:{show:!(S.struct||S.pat)},low:{show:!(S.struct||S.pat)}}},indicator:{tooltip:{showRule:tip}}});
  render();
  $("tmain").hidden=$("tools").hidden=!S.tools_on;
  document.querySelector(".price").hidden=!S.card;
  Object.keys(S).forEach(k=>$(k).classList.toggle("on",!!S[k]));
  try{localStorage.gold_show=JSON.stringify(S)}catch(e){}
 };
 $("tplsave").onclick=()=>{try{localStorage.gold_tpl=JSON.stringify(S);say("บันทึกชุดแล้ว ✓")}catch(e){say("บันทึกไม่ได้")}};
 $("tpluse").onclick=()=>{try{const v=JSON.parse(localStorage.gold_tpl);Object.keys(S).forEach(k=>{if(k in v)S[k]=v[k]});apply();say("ใช้ชุดแล้ว ✓")}catch(e){say("ยังไม่มีชุดที่บันทึก")}};
 Object.keys(S).forEach(k=>$(k).onclick=()=>{S[k]=S[k]?0:1;apply()});
 const space=kc.getBarSpace?kc.getBarSpace():6;
 const onAxis=p=>{
  const el=$("chart"),r=el.getBoundingClientRect(),main=kc.getDom("candle_pane","main"),xa=kc.getDom("x_axis_pane","main");
  if(!main||!xa||p.clientX<r.left||p.clientX>r.right||p.clientY<r.top||p.clientY>r.bottom)return "";
  if(p.clientY>=xa.getBoundingClientRect().top)return "x";
  return p.clientX>main.getBoundingClientRect().right?"y":""};
 let axis="",sx=0,sy=0,last=0;
 const ev=p=>{const r=$("chart").getBoundingClientRect();return{x:p.clientX-r.left,y:p.clientY-r.top,pageX:p.pageX,pageY:p.pageY}};
 const down=e=>{const p=e.touches?e.touches[0]:e;axis=$("chart").contains(e.target)?onAxis(p):"";sx=p.clientX;sy=p.clientY;
  if(axis==="x")gStart=gSpace(kc);if(axis==="y"&&e.touches&&S.axdrag)kc._chartEvent.mouseDownEvent(ev(p))};
 const move=e=>{
  if(!axis||!(e.touches||e.buttons))return;
  if(!S.axdrag){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();return}
  if(axis==="x"){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();if(!e.touches||e.touches.length===1)gZoomX(kc,(e.touches?e.touches[0]:e).clientX-sx);return}
  if(e.touches&&e.touches.length===1){kc._chartEvent.pressedMouseMoveEvent(ev(e.touches[0]));if(e.cancelable)e.preventDefault()}};
 const resetX=()=>{kc.setBarSpace(space);kc.scrollToRealTime()};
 ["touchstart","mousedown"].forEach(n=>window.addEventListener(n,down,{capture:true,passive:true}));
 ["touchmove","mousemove"].forEach(n=>window.addEventListener(n,move,{capture:true,passive:false}));
 window.addEventListener("touchend",e=>{
  const p=e.changedTouches[0];
  if(axis!=="x"||Math.hypot(p.clientX-sx,p.clientY-sy)>10){last=0;return}
  if(Date.now()-last<350){resetX();last=0}else last=Date.now()},{capture:true,passive:true});
 $("chart").addEventListener("dblclick",e=>{if(onAxis(e)==="x")resetX()});
 let free=false,pan=null;try{free=localStorage.gold_free==="1"}catch(e){}$("free").classList.toggle("on",free);
 const yc=()=>kc.getDrawPaneById("candle_pane").getAxisComponent();
 $("free").onclick=()=>{free=!free;try{localStorage.gold_free=free?"1":"0"}catch(e){}$("free").classList.toggle("on",free);if(!free){yc().setAutoCalcTickFlag(true);kc.setStyles({});kc.scrollToRealTime()}};
 window.addEventListener("touchstart",e=>{pan=null;
  if(!free||pending||e.touches.length!==1||!$("chart").contains(e.target)||e.target.closest("#tools")||onAxis(e.touches[0]))return;
  pan={p:ev(e.touches[0]),t:Date.now(),go:false}},{capture:true,passive:true});
 window.addEventListener("touchmove",e=>{
  if(!pan||window.gGrab)return;
  if(e.touches.length!==1){pan=null;return}
  const q=ev(e.touches[0]);
  if(!pan.go){
   if(Math.hypot(q.x-pan.p.x,q.y-pan.p.y)<8)return;
   if(Date.now()-pan.t>400){pan=null;return}
   pan.go=true;yc().setAutoCalcTickFlag(false);kc._chartEvent.mouseDownEvent(pan.p)}
  e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();
  kc._chartEvent.pressedMouseMoveEvent(q)},{capture:true,passive:false});
 window.addEventListener("touchend",e=>{if(pan&&pan.go&&kc._chartEvent.mouseUpEvent)kc._chartEvent.mouseUpEvent(ev(e.changedTouches[0]));pan=null},{capture:true,passive:true});
 $("bare").onclick=()=>{
  closeSheet();
  if(showZone||keys.some(k=>S[k])||srCfg().show||ymCfg().show){
   prev={zone:showZone,sup:[srCfg().show,ymCfg().show]};window.gSupers([false,false]);keys.forEach(k=>{prev[k]=S[k];S[k]=0});
   try{localStorage.gold_prev=JSON.stringify(prev)}catch(e){}
   if(showZone)$("zone").click();
  }else{
   keys.forEach(k=>S[k]=prev&&prev[k]!==undefined?prev[k]:(["rsi","ema","macd","struct","ob","fvg","brk","liq","pdz","ote","sbul","nyo","kz","sweep","amd","boll","atr","stra","sar","bbi","ichi","donch","kelt","kdj","cci","dmi","wr","roc","mtm","trix","ao","bias","psy"].includes(k)?0:1));
   if(!prev||prev.zone)$("zone").click();
   window.gSupers(prev&&prev.sup?prev.sup:[true,true]);
  }
  apply();
 };
 $("tmain").onclick=()=>{$("tbox").hidden=!$("tbox").hidden;$("tmain").classList.toggle("on",!$("tbox").hidden);if($("tbox").hidden)cancel()};
 document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>{
 if(b.classList.contains("on")&&window.gPending&&window.gPending()){window.gCancel();return}
 startTool(b.dataset.tool)});
 document.querySelectorAll("[data-role]").forEach(b=>b.onclick=()=>startTool(b.dataset.role==="zone"?"zoneBand":"horizontalStraightLine",b.dataset.role));
 $("undo").onclick=()=>travel(undo,redo);
 $("redo").onclick=()=>travel(redo,undo);
 $("del").onclick=()=>{cancel();if(!items.length)return;const i=sel>=0?sel:items.length-1;if(sel<0&&items[i].hidden)return;if(items[i].lock){say("เส้นนี้ล็อกอยู่");return}change(items.filter((_,k)=>k!==i))};
 $("lock").onclick=()=>{cancel();if(!items.length)return;const i=sel>=0?sel:items.length-1,on=!items[i].lock;if(sel<0&&items[i].hidden)return;change(items.map((x,k)=>k===i?{...x,lock:on}:x));sel=i;paintLock();say(on?"ล็อกแล้ว 🔒":"ปลดล็อกแล้ว")};
 $("clear").onclick=()=>{cancel();if(items.some(x=>!x.group)&&confirm("ลบเส้นที่ยังไม่ได้เก็บเป็นแผน?"))change(items.filter(x=>x.group))};
 $("levelsbtn").onclick=openLevels;
 buttons();apply();
 try{const got=(await api("/api/drawings")).items;if(!Array.isArray(got))throw new Error("โหลดเส้นไม่สำเร็จ");items=got;loaded=true;render()}catch(e){say(e.message)}

 zones();loadBars()
}
let hint="";
const say=t=>$("msg").textContent=t||hint;
const pick=type=>document.querySelectorAll("[data-tool]").forEach(b=>b.classList.toggle("on",b.dataset.tool===type));
async function api(path,body){
 if(off&&!body)path+=(path.includes("?")?"&":"?")+"offline=1";
 const o={headers:{"X-Gold":"1"}};
 if(body){o.method="POST";o.headers["Content-Type"]="application/json";o.body=JSON.stringify(body)}
 const r=await fetch(path,o),j=await r.json();
 if(j.error)throw new Error(j.error);return j
}
function show(h){
 hist=h;
 $("cards").textContent="";
 h.periods.forEach((p,i)=>{
  const c=document.createElement("div");c.className="card";c.style.background=COL[i];
  const t=document.createElement("h2");t.textContent=p.name;c.append(t);
  [["High",p.high],["Low",p.low],["Open",p.open],["Close",p.close]].forEach(([k,v])=>{
   const r=document.createElement("div");r.className="row";
   [k,(v+offset).toFixed(2)].forEach(x=>{const s=document.createElement("span");s.textContent=x;r.append(s)});c.append(r)});
  $("cards").append(c)});
 $("info").textContent="ข้อมูลถึง "+h.last+" | ดึงเมื่อ "+new Date(h.fetched*1000).toLocaleString("th-TH");
 say("");zones();if(!isNaN(view))loadBars()
}
async function history(force){
 say("กำลังดึงข้อมูล...");
 try{const h=await api("/api/history"+(force?"?force=1":""));show(h);if(h.warning)say(h.warning)}
 catch(e){say(e.message)}
}
function tick(){
 if(!kc||!now||off||window.gReplay||closed(new Date()))return;
 const l=kc.getDataList(),b=l[l.length-1];if(!b)return;
 const step=isNaN(view)?{"1min":60,"5min":300,"15min":900,"30min":1800,"1h":3600,"4h":14400,"1day":86400,"1week":604800,"1month":2678400}[view]:86400;
 const age=priceAt*1000-b.timestamp;
 if(!step||age<0||age>=step*1000)return;
 kc.updateData({...b,close:now,high:Math.max(b.high,now),low:Math.min(b.low,now)});
}
async function price(){
 try{const j=await api("/api/price");now=j.price+offset;priceAt=j.time;priceFail=false;label();$("px").textContent=now.toFixed(2);tick();zones();checkAlerts()}
 catch(e){now=0;priceFail=true;label();$("px").textContent="----";zones()}
}
async function config(){
 const c=await api("/api/config");cfg=c;F.forEach(k=>$(k).value=c[k]);
 offset=parseFloat(c.offset)||0;mine=c.levels;
 $("key").placeholder=c.has_key?"บันทึกแล้ว (เว้นว่าง = ใช้ค่าเดิม)":"<ใส่ API key>"
}
$("save").onclick=async()=>{
 const b={key:$("key").value.trim()};F.forEach(k=>b[k]=$(k).value);
 try{await api("/api/config",b);$("key").value="";await config();await history();price();say("บันทึกแล้ว ✓")}
 catch(e){say(e.message)}
};
$("upd").onclick=()=>history(true);
document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{view=b.dataset.v;document.querySelectorAll("[data-v]").forEach(x=>x.classList.toggle("on",x===b));loadBars()});
try{off=localStorage.gold_online!=="1"}catch(e){}
try{showZone=localStorage.gold_zone!=="0"}catch(e){}
$("zone").classList.toggle("on",showZone);
$("zone").onclick=()=>{showZone=$("zone").classList.toggle("on");try{localStorage.gold_zone=showZone?"1":"0"}catch(e){}zones()};
initChart();if(kc)kc.setLoadDataCallback(older);setInterval(loadBars,60000);new ResizeObserver(()=>{if(kc)kc.resize()}).observe($("chart"));
addEventListener("resize",()=>setTimeout(()=>{if(kc)kc.resize()},200));
$("full").onclick=async()=>{try{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 await document.documentElement.requestFullscreen()
}catch(e){if(location.port!=="8765")say("หมุนจอเองได้เลย")}};
const label=()=>{
 const f={hour:"2-digit",minute:"2-digit"};if(off){f.day="numeric";f.month="numeric"}
 const at=priceAt?" · "+new Date(priceAt*1000).toLocaleString("th-TH",f):"",shut=closed(new Date());
 $("mode").textContent="● "+(priceFail?"ดึงราคาไม่ได้":(off?"ออฟไลน์ (แตะต่อ)":shut?"ตลาดปิด":Date.now()/1000-priceAt>180?"ราคาเก่า":"ออนไลน์")+at);
 $("mode").style.color=priceFail?"rgb(255,120,140)":off||shut?"rgb(174,174,174)":"rgb(45,192,142)"};
$("mode").onclick=()=>{off=!off;try{localStorage.gold_online=off?"0":"1"}catch(e){}label();say("");shown="";price();history();loadBars()};label();
let fav=["1min","5min","15min","1h"];
try{fav=JSON.parse(localStorage.gold_fav)||fav}catch(e){}
const tfs=[...document.querySelectorAll("[data-v]")];
const tfdraw=()=>{const open=$("tfbar").classList.contains("open"),now=tfs.find(b=>b.dataset.v==view);$("tfbtn").textContent=(now?now.textContent:"TF")+(open?" ▴":" ▾");$("tfbtn").classList.toggle("on",open);tfs.forEach(b=>{b.classList.toggle("fav",fav.includes(b.dataset.v));b.classList.toggle("on",b.dataset.v==view);b.hidden=false})};
$("tfbtn").onclick=()=>{$("tfbar").classList.toggle("open");tfdraw()};
$("plus").onclick=()=>{$("tfbar").classList.toggle("open");tfdraw()};
tfs.forEach(b=>{
 b.addEventListener("click",()=>setTimeout(()=>{$("tfbar").classList.remove("open");tfdraw()},0));
 b.addEventListener("contextmenu",e=>{e.preventDefault();const v=b.dataset.v;fav=fav.includes(v)?fav.filter(x=>x!==v):[...fav,v];try{localStorage.gold_fav=JSON.stringify(fav)}catch(x){}tfdraw()});
});
tfdraw();
config().then(()=>{price();history()}).catch(e=>say(e.message));
setInterval(price,30000);

if(location.search.includes("debug")){
 const box=document.createElement("div");
 box.style.cssText="position:fixed;top:0;left:0;z-index:99;background:#000;color:#0f0;font:14px monospace;padding:6px;white-space:pre;pointer-events:none";
 document.body.append(box);
 let n=0,t0=performance.now(),last=t0,worst=0,down=false,idle="-",drag="-";
 addEventListener("touchstart",()=>down=true,{capture:true,passive:true});
 addEventListener("touchend",()=>down=false,{capture:true,passive:true});
 const tick=t=>{n++;worst=Math.max(worst,t-last);last=t;
  if(t-t0>=1000){const v=Math.round(n*1000/(t-t0))+" fps, ช้าสุด "+Math.round(worst)+" ms";if(down)drag=v;else idle=v;n=0;worst=0;t0=t;
   box.textContent="กว้าง "+innerWidth+" | DPR "+devicePixelRatio.toFixed(2)+"\nนิ่ง: "+idle+"\nลาก: "+drag}
  requestAnimationFrame(tick)};
 requestAnimationFrame(tick)
}

const panel=open=>{if(open)closeSheet();$("panel").hidden=!open;if(!open)["menu","scanbtn","tradebtn"].forEach(i=>$(i).classList.remove("on"))};
$("close").onclick=()=>panel(false);
$("levelsbtn").addEventListener("click",()=>panel(false));

