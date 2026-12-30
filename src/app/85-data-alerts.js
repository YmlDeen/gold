;/* move-v1 */(()=>{
const page=document.querySelector('[data-page="set"]');
const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;page.append(e);return e};
make("h3","Data Transfer (เส้นวาด ไม้ทดลอง ประวัติ Replay)");
const area=make("textarea");area.rows=4;area.style.width="100%";area.placeholder="กด Exportเพื่อคัดลอก หรือวางข้อมูลที่นี่แล้วกดนำเข้า";
const read=k=>{try{return JSON.parse(localStorage[k])||[]}catch(e){return[]}};
const drawn=async()=>{const r=await fetch("/api/drawings",{headers:{"X-Gold":"1"}}),j=await r.json();if(j.error)throw new Error(j.error);return j.items};
const merge=(old,add,key)=>{const m=new Map(old.map(x=>[key(x),x]));add.forEach(x=>{const o=m.get(key(x));if(!o||(o.pl===undefined&&x.pl!==undefined))m.set(key(x),x)});return[...m.values()]};
const out=make("button","Export"),inn=make("button","Import (เพิ่มเข้า ไม่ลบของเดิม)");
[out,inn].forEach(b=>{b.style.cssText="width:100%;min-height:44px;margin-top:6px"});
out.onclick=async()=>{try{
 area.value=JSON.stringify({gold:1,drawings:await drawn(),paper:read("gold_paper"),trades:read("gold_trades")});
 area.select();
 try{await navigator.clipboard.writeText(area.value);say("คัดลอกแล้ว ✓")}catch(e){say("กดค้างในช่องแล้วคัดลอกเอง")}
}catch(e){say(e.message)}};
inn.onclick=async()=>{try{
 const d=JSON.parse(area.value);
 if(d.gold!==1||![d.drawings,d.paper,d.trades].every(Array.isArray))throw new Error("bad");
 if(!confirm("นำเข้าข้อมูลนี้?"))return;
 const lines=merge(await drawn(),d.drawings,x=>JSON.stringify([x.type,x.role,x.text,x.pts]));
 await api("/api/drawings",lines);
 localStorage.gold_paper=JSON.stringify(merge(read("gold_paper"),d.paper,x=>[x.buy,x.e,x.s,x.t,x.lot].join()));
 localStorage.gold_trades=JSON.stringify(merge(read("gold_trades"),d.trades,x=>[x.te,x.tx,x.e,x.x,x.lot].join()).sort((a,b)=>a.tx-b.tx).slice(-300));
 location.reload();
}catch(e){say("นำเข้าไม่ได้ ตรวจว่าวางข้อมูลครบ: "+e.message)}};
})();

;/* tapclose-v1 */(()=>{
let from=null;
document.addEventListener("pointerdown",e=>{from=e.target.closest("#chart")&&!e.target.closest("button,[data-grip]")?{x:e.clientX,y:e.clientY}:null},true);
document.addEventListener("pointerup",e=>{
 if(!from||Math.hypot(e.clientX-from.x,e.clientY-from.y)>10)return;
 from=null;
 if(!$("panel").hidden)$("close").click();
 if(!$("tbox").hidden)$("tmain").click();
},true);
})();

;/* bg-alert-v1 */(()=>{
if(!window.GoldApp)return;
let sent="";
const push=()=>{const s=JSON.stringify(alerts)+offset;if(s!==sent){sent=s;GoldApp.sync(JSON.stringify(alerts),offset)}};
window.goldFired=list=>{alerts=alerts.filter(a=>!list.includes(a.p));saveAlerts();push()};
document.addEventListener("click",()=>setTimeout(push,100),true);
setInterval(push,2000);
})();

;/* srz-v1 */(()=>{
if(!kc)return;
klinecharts.registerIndicator({name:"SRZ",shortName:"",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,bounding,yAxis})=>{
 if(!showZone||window.gReplay)return true;
 ctx.save();ctx.font="11px "+FONT;ctx.textAlign="left";ctx.textBaseline="alphabetic";
 let used=-99;
 found.filter(l=>!l.inside||l.side==="buy").sort((a,b)=>b.z.hi-a.z.hi).forEach(l=>{
  const z=l.z,top=yAxis.convertToPixel(z.hi),h=Math.max(6,yAxis.convertToPixel(z.lo)-top),c=l.side==="buy"?"45,192,142":"249,70,110";
  ctx.fillStyle="rgba("+c+","+Math.min(.1+z.score*.03,.3)+")";ctx.fillRect(0,top+(yAxis.convertToPixel(z.lo)-top-h)/2,bounding.width,h);
  ctx.fillStyle="rgb("+c+")";ctx.fillText("★".repeat(z.score>=6?3:z.score>=4?2:1)+(z.t?" สวิง "+z.t:" "+z.n[0]),6,used=Math.max(top-3,used+15));
 });
 ctx.restore();return true}});
kc.createIndicator("SRZ",true,{id:"candle_pane"});
})();

;/* ui-scan2 */(()=>{
const p=document.querySelector("[data-page=scan]"),b=document.createElement("button");
b.id="clrall";b.textContent="Hide All Indicators";
b.onclick=()=>{p.querySelectorAll(".seg button.on").forEach(x=>{if(x.id!=="line"&&x.id!=="log")x.click()});window.gSupers([false,false])};
p.append(b);
})();

;/* drag-close */(()=>{
window.gDrag=(el,close)=>{
 let x0,y0=null,t0,dy=0,on=false;
 const reset=()=>{el.style.transition=el.style.translate="";y0=null;on=false};
 el.addEventListener("touchstart",e=>{
  on=false;dy=0;y0=null;
  if(e.touches.length!==1||el.scrollTop>0||e.target.closest("input,textarea,select"))return;
  x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();
 },{passive:true});
 el.addEventListener("touchmove",e=>{
  if(y0===null)return;
  const mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;
  if(!on){
   if(Math.abs(mx)<8&&Math.abs(my)<8)return;
   if(my<=0||Math.abs(mx)>my){y0=null;return}
   on=true;el.style.transition="none";
   e.target.dispatchEvent(new PointerEvent("pointercancel",{bubbles:true}));
  }
  e.preventDefault();dy=Math.max(0,my);el.style.translate="0 "+dy+"px";
 },{passive:false});
 el.addEventListener("touchend",e=>{
  if(!on){y0=null;return}
  e.preventDefault();
  const fast=dy>40&&dy/(Date.now()-t0)>.6;
  el.style.transition="translate .18s ease-out";
  if(dy>110||fast){el.style.translate="0 100%";setTimeout(()=>{reset();close()},180)}
  else{el.style.translate="0 0";setTimeout(reset,180)}
  y0=null;on=false;
 });
 el.addEventListener("touchcancel",reset);
};
gDrag($("panel"),()=>$("close").click());
gDrag($("tbox"),()=>$("tmain").click());
})();

