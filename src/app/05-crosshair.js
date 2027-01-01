;/* cross-v1 */(()=>{
 let wait=null,from=null,pos=null,drag=null,on=false,held=false;
 const opt={capture:true,passive:false};
 const area=()=>{const c=document.getElementById("chart"),m=kc.getDom("candle_pane","main"),x=kc.getDom("x_axis_pane","main");if(!m||!x)return null;const r=c.getBoundingClientRect();return{c,l:r.left,t:r.top,r:m.getBoundingClientRect().right,b:x.getBoundingClientRect().top}};
 const move=(a,x,y)=>{pos={x:Math.max(0,Math.min(a.r-a.l-1,x)),y:Math.max(0,Math.min(a.b-a.t-1,y))};kc._chartEvent.mouseMoveEvent({x:pos.x,y:pos.y,pageX:a.l+pos.x+scrollX,pageY:a.t+pos.y+scrollY})};
 const show=v=>{on=v;kc.setStyles({crosshair:{show:v}})};
 const reset=()=>{if(kc._chartEvent._touchCrosshair)kc._chartEvent._touchCrosshair=null};
 const stop=()=>{clearTimeout(wait);wait=null};
 const block=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()};
 addEventListener("touchstart",e=>{
  stop();
  if(window.gPending&&window.gPending()){if(on){show(false);reset()}drag=null;return}
  const a=area(),p=e.touches[0];
  if(!a||!a.c.contains(e.target)||e.target.closest("button,[id=tools],[data-grip]"))return;
  if(p.clientX<a.l||p.clientX>a.r||p.clientY<a.t||p.clientY>a.b)return;
  if(on){block(e);if(e.touches.length===1)drag={x:p.clientX,y:p.clientY,px:pos.x,py:pos.y,moved:false};return}
  if(e.touches.length!==1)return;
  from={x:p.clientX,y:p.clientY};
  wait=setTimeout(()=>{wait=null;if(window.gGrab)return;held=true;show(true);move(a,from.x-a.l,from.y-a.t);if(navigator.vibrate)navigator.vibrate(15)},400);
 },opt);
 addEventListener("touchmove",e=>{
  const p=e.touches[0];
  if(held){block(e);const a=area();move(a,p.clientX-a.l,p.clientY-a.t);return}
  if(drag){block(e);const a=area(),dx=p.clientX-drag.x,dy=p.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved)move(a,drag.px+dx,drag.py+dy);return}
  if(wait&&Math.hypot(p.clientX-from.x,p.clientY-from.y)>8)stop();
 },opt);
 ["touchend","touchcancel"].forEach(n=>addEventListener(n,e=>{
  stop();
  if(held){held=false;reset();return}
  if(!drag)return;
  block(e);
  if(!drag.moved){show(false);reset()}
  drag=null;
 },opt));
 setTimeout(()=>{try{show(false)}catch(e){}},0);
})();

const $=i=>document.getElementById(i),F=["bal","risk","buf","offset","levels"];
const COL=["#e8e8e8","#e9e9e9","#ececec","#e9e9e9","#ededed"];
let offset=0,now=0,hist=null,mine="",view="15min",kc=null,shown="",lastTs=0,off=true,showZone=true,found=[],groups=[],cfg={},redraw=()=>{},picked=null;
function zones(){
 if(!hist||!now||!kc||window.gReplay)return;
 const a=[],add=(p,n)=>a.push({p,n});
 hist.periods.forEach(x=>{add(x.high+offset,"สูงสุด "+x.name);add(x.low+offset,"ต่ำสุด "+x.name)});
 const y=hist.periods[0],P=(y.high+y.low+y.close)/3;
 [[P,"Pivot"],[2*P-y.low,"R1"],[2*P-y.high,"S1"],[P+y.high-y.low,"R2"],[P-y.high+y.low,"S2"]].forEach(x=>add(x[0]+offset,x[1]));
 const r=Math.floor(now/50)*50;[r-50,r,r+50,r+100].forEach(p=>add(p,"เลขกลม"));
 mine.split("\n").forEach(l=>{const m=l.trim().match(/^([\d.]+)\s*(.*)$/);if(m&&+m[1])add(+m[1],m[2]||"แนวของคุณ")});
 const bars=kc.getDataList().slice(-400),step=bars.length>30?Math.max(2,.5*atrOf(bars,bars.length-1)):4;
 if(bars.length>30)structure(bars,1.5).swings.forEach(w=>add(w.p,"สวิง"));
 a.sort((x,z)=>x.p-z.p);
 const g=[];a.forEach(l=>{const z=g[g.length-1];
  const hit=l.n==="สวิง"?1:0;if(z&&l.p-z.lo<=step){z.hi=l.p;z.t+=hit;if(!z.n.includes(l.n))z.n.push(l.n)}else g.push({lo:l.p,hi:l.p,t:hit,n:[l.n]})});
 g.forEach(z=>z.score=Math.min(z.t,4)+z.n.reduce((v,m)=>v+(m==="สวิง"?0:m==="เลขกลม"?.5:m==="Pivot"||/^[RS]\d$/.test(m)?1:2),0));
 groups=g;
 const strong=g.filter(z=>z.score>=2);
 found=[...strong.filter(z=>z.lo>now).slice(0,2).map(z=>({side:"sell",price:z.lo,z})).reverse(),
        ...strong.filter(z=>z.hi<now).slice(-2).map(z=>({side:"buy",price:z.hi,z})).reverse()];
 g.filter(z=>z.lo<=now&&now<=z.hi).forEach(z=>found.unshift({side:"buy",price:now,z,inside:true},{side:"sell",price:now,z,inside:true}));
 kc.removeOverlay({groupId:"zone"});
 if(!showZone)return;
 found.filter(l=>!l.inside||l.side==="buy").forEach((l,i)=>zoneTag(i,l.price,(l.inside?"ใน ":l.side==="buy"?"รับ ":"ต้าน ")+l.price.toFixed(0),l.side==="buy"?"#1f8a55":"#d6456a",()=>{openPlan(l);return true}))
}
var zoneTags=[];
function zoneSlots(ys,py){
 const taken=[[py-12,py+(document.querySelector(".cd2:not([hidden]):not(.head2)")?32:12)]],out=[];
 ys.map((y,i)=>i).sort((a,b)=>Math.abs(ys[a]-py)-Math.abs(ys[b]-py)).forEach(i=>{
  let y=ys[i];const dir=y<py?-1:1;
  for(let hit;(hit=taken.find(([a,b])=>y+11>a&&y-11<b));)y=dir<0?hit[0]-11:hit[1]+11;
  taken.push([y-11,y+11]);out[i]=y;
 });
 return out;
}
function zoneTag(i,value,text,color,onClick){
 zoneTags.length=i;zoneTags.push({value,text,color});
 kc.createOverlay({name:"zoneTag",groupId:"zone",lock:true,points:[{value}],extendData:i,onClick});
}
const GDEG=[["d4","Supermillennium","R","U","{}",1],["d5","Millennium","R","U","{}",0],["d6","Submillennium","R","U","[]",0],["d7","Grand Supercycle","R","l","",1],["d8","Supercycle","R","l","()",0],["d9","Cycle","R","l","",0],["d1","Primary","1","U","",1],["d2","Intermediate","1","U","()",0],["","Minor","1","U","",0],["d3","Minute","r","l","",1],["d10","Minuette","r","l","()",0],["d11","Subminuette","r","l","",0],["d12","Micro","1","U","[]",0],["d13","Submicro","r","l","[]",0],["d14","Minuscule","r","l","{}",0]];
window.gPriceOn=()=>{try{return localStorage.gold_price==="1"}catch(e){return false}};
klinecharts.registerOverlay({name:"priceTag",totalStep:2,needDefaultPointFigure:false,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,createPointFigures:()=>[],
 createYAxisFigures:({overlay:o,bounding:b,yAxis})=>{const v=o.points[0].value,left=yAxis.isFromZero();return{type:"text",ignoreEvent:true,attrs:{x:left?0:b.width,y:yAxis.convertToPixel(v),text:v.toFixed(2),align:left?"left":"right",baseline:"middle"},styles:{color:o.extendData==="#ffffff"?"#171717":"#ffffff",backgroundColor:o.extendData}}}});
klinecharts.registerOverlay({name:"zoneTag",totalStep:2,needDefaultPointFigure:false,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
 createPointFigures:({overlay,coordinates,bounding})=>{
  const t=zoneTags[overlay.extendData];
  return t?{type:"line",attrs:{coordinates:[{x:0,y:coordinates[0].y},{x:bounding.width,y:coordinates[0].y}]},styles:{style:"dashed",color:t.color}}:[];
 },
 createYAxisFigures:({overlay,bounding,yAxis})=>{
  const i=overlay.extendData,t=zoneTags[i],list=kc.getDataList(),last=list[list.length-1];
  if(!t||!last)return [];
  const y=zoneSlots(zoneTags.map(z=>yAxis.convertToPixel(z.value)),yAxis.convertToPixel(last.close))[i],left=yAxis.isFromZero();
  return {type:"text",attrs:{x:left?0:bounding.width,y,text:t.text,align:left?"left":"right",baseline:"middle"},styles:{color:"white",backgroundColor:t.color}};
 }
});
function tag(group,value,text,color,onClick){
 const o={name:"simpleTag",groupId:group,lock:true,points:[{value}],extendData:text,styles:{line:{color,style:"dashed"},text:{backgroundColor:color}}};
 if(onClick)o.onClick=onClick;
 kc.createOverlay(o)
}
function plan(l){
 const buy=l.side==="buy",dir=buy?1:-1,entry=l.price,buf=Math.max(0,parseFloat(cfg.buf)||0);
 const sl=buy?l.z.lo-buf:l.z.hi+buf,dist=Math.abs(entry-sl);
 const next=buy?groups.find(g=>g.lo>l.z.hi):[...groups].reverse().find(g=>g.hi<l.z.lo);
 const tp=next?(buy?next.lo:next.hi):entry+dir*2*dist;
 const money=(parseFloat(cfg.bal)||0)*(parseFloat(cfg.risk)||0)/100;
 const lot=dist>0?Math.floor(money/(dist*100)*100+1e-9)/100:0;
 return {buy,entry,sl,tp,dist,money,lot,rr:dist>0?Math.abs(tp-entry)/dist:0,from:next?"แนวถัดไป":"2 เท่าของ SL"}
}
function sheet(title,rows,notes,buttons){
 const box=$("sheet");box.textContent="";box.hidden=false;box.className="";
 const add=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;(parent||box).append(e);return e};
 add("h2",title);
 rows.forEach(([k,v])=>{const r=add("div","");r.className="row";add("span",k,r);add("span",v,r)});
 notes.forEach(n=>add("small",n));
 buttons.forEach(([text,fn])=>{add("button",text).onclick=fn})
}
function closeSheet(){$("sheet").hidden=true;picked=null;if(kc)kc.removeOverlay({groupId:"plan"})}
function openPlan(l){
 const p=plan(l);picked=l;
 kc.removeOverlay({groupId:"plan"});
 tag("plan",p.entry,"Entry "+p.entry.toFixed(2),"#6d4fc2");
 tag("plan",p.sl,"SL "+p.sl.toFixed(2),"#b3261e");
 tag("plan",p.tp,"TP "+p.tp.toFixed(2),"#0b7a75");
 const risk=p.lot>=.01?p.lot*p.dist*100:.01*p.dist*100,bal=parseFloat(cfg.bal)||0;
 const notes=["ที่มาของแนว: "+l.z.n.join(", ")];
 if(!(p.dist>0))notes.push("ระยะ SL เป็น 0 ใส่ค่า SL เลยแนว ในหน้า Settings");
 else if(p.lot<.01)notes.push("ทุนและ % เสี่ยงไม่พอแม้แต่ 0.01 lot (ถ้าเปิด 0.01 จะเสี่ยง $"+risk.toFixed(2)+(bal?" = "+(risk/bal*100).toFixed(1)+"% ของพอร์ต":"")+")");
 if(p.rr<1)notes.push("R:R ต่ำกว่า 1 : 1 คือระยะกำไรสั้นกว่าระยะขาดทุน");
 notes.push("คิดที่ 1 lot = 100 oz เช็กกับโบรกก่อน ไม่รวม spread/ค่าคอม","เป็นตัวช่วยคำนวณ ไม่ใช่สัญญาณเข้าเทรด");
 sheet((p.buy?"Support (BUY Plan) ":"Resistance (SELL Plan) ")+l.price.toFixed(2),
  [["Entry",p.entry.toFixed(2)],["SL",p.sl.toFixed(2)+"  (ห่าง "+p.dist.toFixed(2)+")"],["TP",p.tp.toFixed(2)+"  ("+p.from+")"],["R:R","1 : "+p.rr.toFixed(2)],
   ["Lot",p.lot>=.01?p.lot.toFixed(2):"-"],["Actual Risk",p.lot>=.01?"$"+risk.toFixed(2)+" (ตั้งไว้ $"+p.money.toFixed(2)+")":"-"]],
  notes,[["← All Levels",openLevels],["Close",closeSheet]])
}
function openLevels(){
 closeSheet();
 if(window.gReplay){sheet("S/R",[],["ใช้ไม่ได้ใน Replay เพราะคิดจากราคาปัจจุบัน ให้ใช้ Lot Calc (Manual)"],[["Close",closeSheet]]);return}
 if(!found.length){sheet("S/R",[],["ยังไม่มีข้อมูล ต้องมีราคาและข้อมูลย้อนหลังก่อน"],[["Close",closeSheet]]);return}
 sheet("S/R (Price "+now.toFixed(2)+")",[],[off?"ออฟไลน์: ใช้ราคาล่าสุดที่เก็บไว้":"แตะแนวเพื่อคิด Entry/SL/TP/lot"],
  [...found.map(l=>[(l.inside?"In Zone "+(l.side==="buy"?"BUY ":"SELL "):l.side==="buy"?"Support ":"Resistance ")+l.price.toFixed(2)+" · "+l.z.n[0]+(l.z.n.length>1?" +"+(l.z.n.length-1):""),()=>openPlan(l)]),["Close",closeSheet]])
}
let priceAt=0,priceFail=false;
const offDay=t=>{const md=t.toISOString().slice(5,10),c=window.CAL;return c.holidays.includes(md)||t.getUTCHours()>=(c.earlyClose[md]??24)};
const usDst=t=>{const y=t.getUTCFullYear(),sun=(m,n)=>1+(7-new Date(Date.UTC(y,m,1)).getUTCDay())%7+7*(n-1);
 return t>=Date.UTC(y,2,sun(2,2),7)&&t<Date.UTC(y,10,sun(10,1),6)};
const closed=t=>{const day=t.getUTCDay(),h=t.getUTCHours(),cut=usDst(t)?21:22;
 return day===6||(day===0&&h<cut+1)||(day===5&&h>=cut)||offDay(t)};
const keepBar=(v,x)=>!/(min|[0-9]h)$/.test(v)||!closed(new Date(x.timestamp))||(x.high-x.low>=3&&!holiday(new Date(x.timestamp)));
const holiday=t=>{return t.getUTCDay()===6||offDay(t)};
const ts=d=>Date.parse((d.length>10?d.replace(" ","T"):d+"T00:00:00")+"+07:00");
async function loadBars(){
 const v=view;if(!kc||document.hidden||window.gReplay)return;
 try{
  let raw,warn="";
  if(isNaN(v)){const r=await api("/api/bars?tf="+v);warn=r.warning||r.gap||"";raw=r.bars}else{if(!hist)return;raw=hist.bars}
  if(v!==view||window.gReplay)return;
  const d=raw.map(b=>({timestamp:ts(b.datetime),open:+b.open+offset,high:+b.high+offset,low:+b.low+offset,close:+b.close+offset})).filter(x=>{
   return !/(min|[0-9]h)$/.test(v)||!closed(new Date(x.timestamp))||(x.high-x.low>=3&&!holiday(new Date(x.timestamp)))});
  if(!d.length){say(warn||"ไม่มีข้อมูลแท่งราคา");return}
  const key=v+"|"+offset+"|"+off;
  if(shown!==key){kc.applyNewData(d);shown=key;redraw()}else d.filter(x=>x.timestamp>=lastTs).forEach(x=>kc.updateData(x));
  lastTs=d[d.length-1].timestamp;tick();say(warn)
 }catch(e){say(e.message)}
}
async function older({type,data,callback}){
 const v=view;
 if(type!=="forward"||!data||/^(3|6|12)month$/.test(v))return callback([],false);
 try{
  const before=new Date(data.timestamp+25200000).toISOString().slice(0,19).replace("T"," ");
  const r=await api("/api/old?tf="+(v==="132"?"1day":v)+"&before="+encodeURIComponent(before));
  if(v!==view)return callback([],true);
  const d=r.bars.map(b=>({timestamp:ts(b.datetime),open:+b.open+offset,high:+b.high+offset,low:+b.low+offset,close:+b.close+offset}))
   .filter(x=>x.timestamp<data.timestamp&&keepBar(v,x));
  callback(d,d.length>0);
 }catch(e){say(e.message);callback([],true)}
}
