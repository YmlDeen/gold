function gMagnet(chart){
 const make=chart.createOverlay.bind(chart),at={paneId:"candle_pane"};
 const snap=p=>{
  const mode=magMode(),d=chart.getDataList(),i=p.dataIndex;
  if(mode==="normal"||i===undefined||!d.length)return;
  const px=(j,v)=>chart.convertToPixel({dataIndex:j,value:v},at),f=px(i,p.value);
  const gap=Math.abs(px(i+1,p.value).x-f.x)||8,n=Math.min(20,Math.floor(14/gap)),list=[];
  for(let j=Math.max(0,i-n);j<=Math.min(d.length-1,i+n);j++)["high","low","open","close"].forEach(k=>list.push({j,k,v:d[j][k]}));
  if(!list.length)return;
  const top=list.reduce((a,b)=>b.v>a.v?b:a),bot=list.reduce((a,b)=>b.v<a.v?b:a);
  const far=c=>{const q=px(c.j,c.v);return Math.hypot(q.x-f.x,q.y-f.y)};
  const best=p.value>=top.v?top:p.value<=bot.v?bot:list.reduce((a,b)=>far(b)<far(a)?b:a);
  if(mode==="weak_magnet"&&far(best)>16)return;
  p.dataIndex=best.j;p.timestamp=d[best.j].timestamp;p.value=best.v;
 };
 chart.createOverlay=(o,pane)=>{
  const id=make(o,pane);
  if(o&&o.magnet&&typeof id==="string"){
   const v=chart.getOverlayById(id);
   if(v)["performEventMoveForDrawing","performEventPressedMove"].forEach(n=>{const old=v[n];v[n]=a=>{snap(a.performPoint);window.gLoupeAt=a.performPoint;if(old)old(a)}});
  }
  return id;
 };
}

;/* mclock-v1 */(()=>{
const host=document.querySelector("main>.head .price"),ref=$("sess");
if(!host||!ref)return;
const el=document.createElement("span"),btn=document.createElement("button");
el.style.cssText="order:2;flex-basis:100%;font-size:11px;white-space:pre;line-height:1.7;color:rgb(170,176,190);pointer-events:auto";
btn.textContent="Market Hours";ref.after(btn);host.append(el);
let show=true,open=false;try{show=localStorage.gold_mclock!=="0"}catch(e){}
const list=[["Tokyo","Asia/Tokyo",9,18],["London","Europe/London",8,17],["New York","America/New_York",8,17]];
const fmts={},part=(t,tz)=>{const f=fmts[tz]||(fmts[tz]=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",weekday:"short",hour:"numeric",minute:"numeric",second:"numeric"})),p={};
 f.formatToParts(t).forEach(x=>p[x.type]=x.value);
 return {day:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday),h:+p.hour,s:p.hour*3600+p.minute*60+ +p.second}};
const thai=t=>new Date(t).toLocaleTimeString("en-GB",{timeZone:"Asia/Bangkok",hour:"2-digit",minute:"2-digit"});
const state=([name,tz,a,b],now)=>{
 const p=part(now,tz),work=d=>d>0&&d<6,on=work(p.day)&&p.h>=a&&p.h<b;
 let add=0;if(!on){if(p.s>=a*3600)add=1;while(!work((p.day+add)%7))add++}
 let at=now+((on?b:a)*3600-p.s+add*86400)*1000;
 at+=((on?b:a)-part(at,tz).h)*36e5;
 const m=Math.ceil((at-now)/60000);
 return {name,on,m,text:name+(on?" Close ":" Open ")+thai(at)+" · อีก "+Math.floor(m/60)+":"+String(m%60).padStart(2,"0")}};
const draw=()=>{
 btn.classList.toggle("on",show);el.hidden=!show;if(!show)return;
 const now=Date.now(),all=list.map(x=>state(x,now)),ny=part(now,"America/New_York");
 const shut=ny.day===6||ny.day===5&&ny.h>=17||ny.day===0&&ny.h<18;
 const next=all.slice().sort((x,y)=>x.m-y.m)[0],live=all.filter(x=>x.on).map(x=>x.name);
 el.style.color=all[1].on&&all[2].on?"rgb(242,193,78)":"";
 el.textContent=open?all.map(x=>(x.on?"🔵 ":"⚪ ")+x.text).join("\n")+(shut?"\nตลาดทองปิด (สุดสัปดาห์)":""):
  (shut?"ตลาดทองปิด · ":live.length?"● "+live.join("+")+" | ":"")+next.text+" ▾"};
el.onclick=e=>{e.stopPropagation();open=!open;draw()};
btn.onclick=()=>{show=!show;try{localStorage.gold_mclock=show?"1":"0"}catch(e){}draw()};
setInterval(draw,1000);draw();
})();

;/* dock-v1 */(()=>{try{
const chart=$("chart"),fl=$("fbar"),box=$("tbox"),deg=$("ddeg");
const tree=[...box.querySelectorAll("button")].find(b=>/Object Tree/.test(b.textContent));
const make=(tag,id)=>{const e=document.createElement(tag);e.id=id;return e};
const dock=make("div","gdock"),grip=make("button","ggrip"),main=make("div","gmain"),more=make("div","gmore"),tools=make("div","gtools"),dots=make("button","gdots"),css=make("style","gcss");
css.textContent=`
#tbox .dfoot{display:none!important}
#gdock{position:fixed;left:0;top:0;z-index:4;touch-action:none;user-select:none;-webkit-user-select:none;width:max-content;max-width:min(300px,calc(100% - 70px));display:flex;flex-direction:row;align-items:center;gap:4px;padding:4px;background:rgba(22,26,36,.96);border:1px solid #2a3142;border-radius:13px}
#gdock[hidden],#gdock [hidden],body:has(#tbox:not([hidden])) #gdock,body:has(#home[hidden]) #gdock,body:has(#panel:not([hidden])) #gdock{display:none!important}
#gdock #gmain,#gdock #gmore,#gdock #gtools,#gdock #fbar{position:static!important;inset:auto!important;transform:none!important;translate:none!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;display:flex;flex-wrap:nowrap!important;align-items:center;justify-content:flex-start;gap:4px}
#gdock #gmore{flex:0 1 auto;min-width:0!important;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;overscroll-behavior:contain;scrollbar-width:none}
#gdock #gtools,#gdock #fbar{flex:none;width:max-content!important;max-width:none!important;overflow:visible!important}
#gdock button:not(.swmain),#gdock select{flex:none;width:auto!important;min-width:38px;height:36px!important;min-height:36px!important;margin:0!important;padding:0 8px!important;font-size:12px!important;color:#e6e8ee;background:#232938;border:1px solid transparent;border-radius:9px}
#gdock .swmain{flex:none;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;padding:0!important;margin:0 3px!important;border-radius:50%!important}
#gdock button[data-i]{font-size:0!important;padding:0 6px!important}
#gdock button[data-i]::before{content:none!important}
#gdock button[data-i]::after{content:attr(data-i)!important;position:static!important;font-size:17px;line-height:1}
#gdock #ggrip{min-width:40px;background:none;touch-action:none;opacity:.6}
#gdock button.on{border-color:#f2c14e}
#gdock button:disabled{opacity:.35}
`;
css.textContent+=`
#gdock #gmore{position:absolute!important;left:0;width:200px!important;max-width:200px!important;flex-direction:column;align-items:stretch;overflow-x:hidden;overflow-y:auto;touch-action:pan-y;padding:6px!important;background:rgba(22,26,36,.98)!important;border:1px solid #2a3142!important;border-radius:13px}
#gdock #gtools,#gdock #fbar{flex-direction:column;align-items:stretch;width:100%!important}
#gdock #gmore button:not(.swmain),#gdock #gmore select{width:100%!important;height:40px!important;min-height:40px!important;text-align:left!important;padding:0 10px!important}
#gdock #gmore button[data-i]::after{content:attr(data-i) "  " attr(title)!important;white-space:pre;font-size:14px}
#gdock #gmore .swmain{align-self:center}
`;
document.head.append(css);
const icon=(b,i,label)=>{if(!b)return;b.dataset.i=i;b.title=label;b.setAttribute("aria-label",label)};
const kids=[...fl.children],by=t=>kids.find(b=>b.textContent===t);
const fdel=by("Delete"),lockB=fdel&&fdel.previousElementSibling,close=by("✕ Close");
if(fdel)fdel.style.display="none";
if(close)close.style.display="none";
icon(by("Size"),"≡","Size");icon(by("Clone"),"⧉","Clone");icon(by("Fib Settings"),"⚙","Fib Settings");icon(by("Edit Text"),"✎","Edit Text");
const watch=(b,f)=>{if(!b)return;const run=()=>f(b);new MutationObserver(run).observe(b,{childList:true});run()};
watch(lockB,b=>icon(b,/^Unlock$/.test(b.textContent)?"🔒":"🔓","Lock"));
watch($("magnet"),b=>icon(b,"🧲"+(/Weak/.test(b.textContent)?"W":/Strong/.test(b.textContent)?"S":"–"),"Magnet"));
icon($("undo"),"↶","Undo");icon($("redo"),"↷","Redo");icon($("del"),"🗑","Delete");icon($("loupe"),"🔍","Loupe");icon($("clear"),"⌫","Clear All");
if(tree){tree.id="gtree";icon(tree,"☰","Object Tree")}
if(tree){const t2=document.createElement("button");t2.id="gtree2";t2.textContent="☰ Object Tree";
 t2.style.cssText="display:block;flex:none;width:calc(100% - 24px);margin:8px 12px;padding:10px;border:0;border-radius:12px;background:rgb(35,39,51);color:rgb(242,193,78);font:inherit";
 t2.onclick=()=>{$("tmain").click();tree.click()};
 box.querySelector(".dtabs").after(t2)}
icon(grip,"⠿","Move");icon(dots,"⋯","More");
main.append($("undo"),$("redo"),$("del"));
tools.append(...(tree?[tree]:[]),$("clear"),deg);
const grid=$("dgrid"),wrap=make("div","gwrap"),probe=grid.querySelector('.dsub[data-sub="line"]');
wrap.append($("magnet"),$("loupe"));grid.append(wrap);
const pb=make("button","gprice"),ptxt=()=>{pb.textContent="Price on Lines: "+(window.gPriceOn()?"On":"Off");pb.classList.toggle("on",window.gPriceOn())};
pb.style.gridColumn="1/-1";pb.onclick=()=>{try{localStorage.gold_price=window.gPriceOn()?"0":"1"}catch(e){}ptxt();window.gRender&&window.gRender()};ptxt();wrap.append(pb);
css.textContent+=`
#gwrap{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
#gwrap[hidden]{display:none!important}
`;
const tabs=()=>{const off=!probe||probe.hidden||getComputedStyle(probe).display==="none";if(wrap.hidden!==off)wrap.hidden=off};
new MutationObserver(tabs).observe(box,{attributes:true,subtree:true,childList:true});
tabs();
more.append(fl,tools);
more.hidden=true;
dock.append(grip,main,more,dots);
document.body.append(dock);
let recent=false,open=false,pos=null,drag=null;
try{pos=JSON.parse(localStorage.gold_dockpos)}catch(e){}
const place=()=>{if(dock.hidden||!dock.offsetWidth)return;
 const r=chart.getBoundingClientRect(),w=r.width-dock.offsetWidth,h=r.height-dock.offsetHeight,q=pos||{x:(w-60)/2,y:52};
 dock.style.left=r.left+Math.max(0,Math.min(q.x,w))+"px";dock.style.top=r.top+Math.max(0,Math.min(q.y,h))+"px";
 if(more.hidden)return;
 const t=parseFloat(dock.style.top),l=parseFloat(dock.style.left),below=r.bottom-t-dock.offsetHeight-10,above=t-r.top-10,up=above>below,set=(k,v)=>more.style.setProperty(k,v,"important");
 set("max-height",Math.max(120,up?above:below)+"px");set("top",up?"auto":"calc(100% + 6px)");set("bottom",up?"calc(100% + 6px)":"auto");
 set("left",Math.min(0,innerWidth-l-208)+"px")};
const sync=()=>{const show=recent||!fl.hidden;if(!show)open=false;dock.hidden=!show;more.hidden=!open;main.hidden=false;deg.hidden=fl.hidden||!fl.dataset.wave;dots.classList.toggle("on",open);
 const pal=document.querySelector(".pal");if(pal&&!open)pal.hidden=true;place()};
let moved=false;
dock.addEventListener("pointerdown",e=>{moved=false;if(more.contains(e.target))return;const d=dock.getBoundingClientRect();drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:d.left,y:d.top}});
dock.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
 if(!moved){if(Math.hypot(dx,dy)<8)return;moved=true;dock.setPointerCapture(e.pointerId)}
 const r=chart.getBoundingClientRect();pos={x:drag.x+dx-r.left,y:drag.y+dy-r.top};place()});
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;if(!moved)return;
 const r=chart.getBoundingClientRect(),d=dock.getBoundingClientRect();pos={x:d.left-r.left,y:d.top-r.top};
 try{localStorage.gold_dockpos=JSON.stringify(pos)}catch(x){}};
dock.addEventListener("pointerup",drop);dock.addEventListener("pointercancel",drop);
dock.addEventListener("click",e=>{if(moved){moved=false;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("fullscreenchange",()=>{const f=document.fullscreenElement;(f&&f!==document.documentElement?f:document.body).append(dock);setTimeout(place,200)});
new ResizeObserver(place).observe(chart);
new MutationObserver(sync).observe(fl,{attributes:true,attributeFilter:["hidden","data-wave"]});
window.gDockRecent=()=>{recent=true;sync()};
dots.onclick=()=>{open=!open;more.scrollLeft=0;sync()};
chart.addEventListener("pointerdown",e=>{if(dock.contains(e.target)||box.contains(e.target))return;recent=false;open=false;sync()},true);
["pointerdown","mousedown","touchstart","touchmove","wheel"].forEach(n=>dock.addEventListener(n,e=>e.stopPropagation(),{passive:true}));
addEventListener("resize",place);
sync();
}catch(e){console.error("dock",e)}})();

;/* sheet-swipe */(()=>{
const box=$("tbox"),panel=$("panel"),scan=document.querySelector("[data-page=scan]");
const tabs=()=>[...box.querySelectorAll(".dtabs button")].filter(b=>b.offsetParent);
const current=list=>{const bg=list.map(b=>getComputedStyle(b).backgroundColor+getComputedStyle(b).color);
 return Math.max(0,bg.findIndex(x=>bg.indexOf(x)===bg.lastIndexOf(x)))};
const draw=last=>{$("close").click();if(box.hidden)$("tmain").click();const l=tabs();if(l.length)l[last?l.length-1:0].click()};
const analysis=()=>{if(!box.hidden)$("tmain").click();$("scanbtn").click()};
const swipe=(el,go)=>{let s=null;
 el.addEventListener("touchstart",e=>{s=e.touches.length===1&&!e.target.closest("input,textarea,select")?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null},{passive:true});
 el.addEventListener("touchend",e=>{if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y,quick=Date.now()-s.t<600;s=null;
  if(!quick||Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
  if(go(dx<0?1:-1)&&e.cancelable)e.preventDefault()},{passive:false});
 el.addEventListener("touchcancel",()=>s=null)};
swipe(box,d=>{const l=tabs();if(!l.length)return false;const n=current(l)+d;
 if(n<0||n>=l.length)analysis();else l[n].click();return true});
swipe(panel,d=>{if(!scan||!scan.offsetParent)return false;draw(d<0?false:true);return true});
})();
