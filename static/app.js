;(()=>{
 const grid=document.getElementById("dgrid");if(!grid)return;
 grid.querySelectorAll('.dsub[data-sub="wave"]').forEach(n=>n.remove());
 const sub=t=>{const d=document.createElement("div");d.className="dsub";d.dataset.sub="wave";d.textContent=t;grid.append(d)};
 const add=(tool,name)=>{let b=grid.querySelector('[data-tool="'+tool+'"]');if(!b){b=document.createElement("button");b.dataset.cat="wave";b.dataset.tool=tool}b.textContent=name;grid.append(b)};
 const fib=(tool,name,preset)=>{const b=document.createElement("button");b.dataset.cat="wave";b.dataset.tool=tool;b.dataset.key=preset+"_"+tool;b.dataset.fib=preset;b.textContent=name;grid.append(b)};
 const opt=document.createElement("option");opt.value="ew";opt.textContent="Principle Hit";document.getElementById("dpreset").append(opt);
 grid.addEventListener("click",e=>{const b=e.target.closest("[data-fib]");if(b)document.getElementById("dpreset").value=b.dataset.fib},true);
 const o2=document.createElement("option");o2.value="nw";o2.textContent="NeoWave Hit";document.getElementById("dpreset").append(o2);
 sub("Principle");add("wavePImpulse","Impulse 1-5");add("waveDiagL","Leading Diagonal");add("waveDiagE","Ending Diagonal");add("wavePABC","Correction ABC");add("waveWXY","Double WXY");add("waveWXYXZ","Triple WXYXZ");add("wavePTri","Triangle ABCDE");add("ewAB","Principle B");add("ewABC","Principle C");
 sub("NeoWave");add("elliott","Impulse 1-5");add("waveABC","Correction ABC");add("waveABCDE","Triangle ABCDE");add("waveDiametric","Diametric A-G");add("waveSymmetrical","Symmetrical A-I");add("neoA","NeoWave A");add("neoAB","NeoWave B");add("neoABC","NeoWave C");
 const tab=document.querySelector('[data-tab="wave"]');if(tab)tab.textContent="Elliott Wave";
})();
const FONT="'Choco cooky','IBM Plex Sans Thai',sans-serif";
if(typeof ResizeObserver!=="undefined"){
 const observe=ResizeObserver.prototype.observe;
 ResizeObserver.prototype.observe=function(el,opt){
  if(opt&&opt.box==="device-pixel-content-box")throw new Error("off");
  return observe.call(this,el,opt);
 };
}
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
function neoImpulse(v){
 const n=v.length,d=Math.sign(v[1]-v[0]),len=i=>Math.abs(v[i]-v[i-1]),pct=(a,b)=>b?(a/b*100).toFixed(1)+"%":"-",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 add(n>2?(v[2]-v[0])*d>0:null,"2 ไม่หลุดจุดเริ่ม",n>2?"ย้อน "+pct(len(2),len(1)):"",2);
 add(n>3?(v[3]-v[1])*d>0:null,"3 ผ่านปลาย 1",n>3?"3/1 "+pct(len(3),len(1)):"",3);
 add(n>4?(v[4]-v[1])*d>0:null,"4 ไม่ทับเขต 1",n>4?"ย้อน "+pct(len(4),len(3)):"",4);
 add(n>5?!(len(3)<len(1)&&len(3)<len(5)):n>3&&len(3)>=len(1)?true:null,"3 ไม่สั้นสุด",n>5?"3/5 "+pct(len(3),len(5)):"",3);
 let kind="";
 if(n>5){
  const m=[1,3,5].sort((a,b)=>len(b)-len(a)),r=len(m[0])/len(m[1]);
  add(r>=1.618,"ขยาย ≥161.8%","คลื่น "+m[0]+" = "+pct(len(m[0]),len(m[1])),0);
  if(r>=1.618)kind={1:"1st",3:"3rd",5:"5th"}[m[0]]+" ext";
  if((v[5]-v[3])*d<=0)kind+=" 5th failure";
 }else add(null,"ขยาย ≥161.8%","",0);
 if(n>4&&(v[4]-v[1])*d<=0)kind+=" อาจเป็น Terminal";
 return {rows,kind:kind.trim()};
}
function neoCorr(v){
 const n=v.length,d=Math.sign(v[1]-v[0]),len=i=>Math.abs(v[i]-v[i-1]),pct=r=>(r*100).toFixed(1)+"%",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 const b=n>2?len(2)/len(1):0,zz=b<.618;
 add(n>2?(v[2]-v[1])*d<0:null,"B สวนทาง A",n>2?"B/A "+pct(b):"",2);
 add(n>3?(v[3]-v[2])*d>0:null,"C ทางเดียวกับ A","",3);
 add(n>3?len(3)/len(1)>=.382:null,"C ≥38.2% ของ A",n>3?"C/A "+pct(len(3)/len(1)):"",3);
 let kind=n>2?(zz?"Zigzag":"Flat"):"";
 if(n>3&&rows.every(r=>r.ok)){
  const a=len(3)/len(1),m=len(3)/len(2);
  kind+=" · "+(zz?(a<.618?"Truncated":a<=1.618?"Normal":"Elongated"):b<=.8?(m<1?"Double failure":m<=1.382?"B-failure":"Elongated"):b<=1?(m<1?"C-failure":m<=1.382?"Common":"Elongated"):b<=1.236?(m<1?"Irregular failure":"Irregular"):(m<1?"Running":"ไม่ใช่ Running"));
 }
 return {title:"แก้ตัว ABC",rows,kind};
}
function neoTri(v){
 const n=v.length,len=i=>Math.abs(v[i]-v[i-1]),pct=r=>(r*100).toFixed(1)+"%",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 let turn=true,half=0;
 for(let i=2;i<n;i++){if((v[i]-v[i-1])*(v[i-1]-v[i-2])>=0)turn=false;if(len(i)/len(i-1)>=.5)half++}
 const done=Math.max(0,n-2),b=n>2?len(2)/len(1):0;
 add(n>2?turn:null,"ขาสลับทิศ","",0);
 add(n>2?b>=.382&&b<=2.618:null,"B 38.2-261.8% ของ A",n>2?"B/A "+pct(b):"",2);
 add(half>=3?true:half+4-done<3?false:null,"ย้อน ≥50% อย่างน้อย 3 ขา",half+"/"+done,0);
 let kind="";
 if(n>5){
  const [a,B,c,D,e]=[1,2,3,4,5].map(len),max=Math.max(a,B,c,D,e),min=Math.min(a,B,c,D,e);
  if(c===max)kind="Neutral";
  else if(e===max&&(a===min||B===min))kind="Expanding";
  else if(e<D){
   if(B<a&&c<B&&D<c)kind="Contracting Horizontal";
   else if(B>a&&c<B&&D<c)kind="Contracting Irregular";
   else if(B>a&&c<B&&D>c)kind="Contracting Running";
  }
  add(!!kind,"เข้ารูปสามเหลี่ยม",kind||"ไม่เข้าแบบใด",0);
 }else add(null,"เข้ารูปสามเหลี่ยม","",0);
 return {title:"สามเหลี่ยม",rows,kind};
}
function neoNext(v,t){
 const n=v.length;if(n<2||n>5)return null;
 const d=Math.sign(v[1]-v[0]),P=i=>Math.abs(v[i]-v[i-1]),T=i=>t[i]-t[i-1];
 if(!d||T(1)<=0||(n===4&&(v[3]-v[1])*d<=0))return null;
 let a,b,from,to;
 if(n===2){a=v[1]-d*P(1)*.382;b=v[1]-d*P(1)*.618;from=T(1);to=T(1)*1.618}
 else if(n===3){a=v[2]+d*P(1)*1.618;b=v[2]+d*P(1)*2.618;from=T(1);to=T(1)*1.618}
 else if(n===4){const lim=x=>d>0?Math.max(x,v[1]):Math.min(x,v[1]);a=lim(v[3]-d*P(3)*.236);b=lim(v[3]-d*P(3)*.5);from=T(2);to=T(2)*1.618}
 else{const short=P(3)<P(1),lo=(short?P(3):P(1))*.618,hi=short?P(3):Math.max(P(1),Math.abs(v[3]-v[0])*.618);a=v[4]+d*lo;b=v[4]+d*hi;from=T(1)*.618;to=T(1)*1.618}
 return {wave:n,lo:Math.min(a,b),hi:Math.max(a,b),from:t[n-1]+Math.round(from),to:t[n-1]+Math.round(to)};
}
function neoTiming(v,t){
 const n=v.length,P=i=>Math.abs(v[i]-v[i-1]),T=i=>t[i]-t[i-1],rt=(a,b)=>Math.min(a,b)/Math.max(a,b),rows=[];
 const add=(ok,name,info="")=>rows.push({ok,name,info});
 if(n>2)add(T(2)>=T(1),"เวลา 2 ≥ 1",T(2)+"/"+T(1)+" แท่ง");
 for(let i=2;i<n;i++)add(rt(P(i),P(i-1))>=1/3||rt(T(i),T(i-1))>=1/3,"สมดุล "+(i-1)+"-"+i);
 if(n>4)add(Math.abs(T(4)/T(2)-1)>=.2,"เวลา 4 ต่างจาก 2",T(4)+"/"+T(2));
 if(n>5){
  const x=[T(1),T(3),T(5)],m=[1,3,5].sort((a,b)=>P(b)-P(a)),eq=q=>q>=.9||Math.abs(q-.618)<=.07;
  add(Math.max(...x)/Math.min(...x)>1.1,"เวลา 1 3 5 ไม่เท่ากันหมด",x.join("/"));
  add(eq(rt(P(m[1]),P(m[2])))||eq(rt(T(m[1]),T(m[2]))),"Equality "+m[1]+"-"+m[2]);
 }
 return rows;
}
function neoDia(v){
 const n=v.length,len=i=>Math.abs(v[i]-v[i-1]),rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 let turn=true,kind="";
 for(let i=2;i<n;i++)if((v[i]-v[i-1])*(v[i-1]-v[i-2])>=0)turn=false;
 add(n>2?turn:null,"ขาสลับทิศ","",0);
 if(n>5){
  const C=len(3),D=len(4),E=len(5);
  kind=D<C&&D<E?"Bow-Tie":D>C&&D>E?"Diamond":"";
  add(!!kind,"D เป็นจุดกลับความกว้าง",kind||"ไม่เข้าแบบ",4);
 }else add(null,"D เป็นจุดกลับความกว้าง","",4);
 return {title:"Diametric",rows,kind};
}
function neoDiaTiming(v,t){
 const n=v.length,P=i=>Math.abs(v[i]-v[i-1]),T=i=>t[i]-t[i-1],rt=(a,b)=>Math.min(a,b)/Math.max(a,b),rows=[];
 const add=(ok,name,info="")=>rows.push({ok,name,info}),L=" ABCDEFG";
 for(let i=2;i<n;i++){const q=T(i)/((t[i-1]-t[0])/(i-1));add(q>=.618&&q<=1.618,"เวลา "+L[i],(q*100).toFixed(0)+"% ของเฉลี่ย")}
 const eq=q=>q>=.9||Math.abs(q-.618)<=.07;
 [[5,3],[6,2],[7,1]].forEach(([a,b])=>{if(n>a)add(eq(rt(P(a),P(b)))||eq(rt(T(a),T(b))),"คู่ "+L[b]+"-"+L[a])});
 return rows;
}
function neoDiaNext(v,t){
 const n=v.length;if(n<2||n>7)return null;
 const P=i=>Math.abs(v[i]-v[i-1]),d=-Math.sign(v[n-1]-v[n-2]),avg=(t[n-1]-t[0])/(n-1);
 if(!d||avg<=0)return null;
 let lo,hi;
 if(n===2){lo=P(1)*.382;hi=P(1)}
 else if(n<5){lo=P(n-1)*.618;hi=P(n-1)*1.618}
 else if(n===5){lo=Math.max(P(3)*.618,P(4)<P(3)?P(4):0);hi=P(3)}
 else{const m=P(8-n);lo=m*.618;hi=m}
 const a=v[n-1]+d*lo,b=v[n-1]+d*hi;
 return {name:"ABCDEFG"[n-1],lo:Math.min(a,b),hi:Math.max(a,b),from:t[n-1]+Math.round(avg*.8),to:t[n-1]+Math.round(avg*1.25)};
}
function neoSym(v){
 const n=v.length,len=i=>Math.abs(v[i]-v[i-1]),pct=(a,b)=>b?(a/b*100).toFixed(1)+"%":"-",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 let turn=true;
 for(let i=2;i<n;i++)if((v[i]-v[i-1])*(v[i-1]-v[i-2])>=0)turn=false;
 add(n>2?turn:null,"ขาสลับทิศ","",0);
 if(n>4)add(len(2)/len(1)>=.382&&len(2)/len(1)<=2.618,"B 38.2-261.8% ของ A",n>4?"B/A "+pct(len(2),len(1)):"",2);
 if(n>6)add(len(4)/len(3)>=.382&&len(4)/len(3)<=2.618,"D 38.2-261.8% ของ C",n>6?"D/C "+pct(len(4),len(3)):"",4);
 if(n>8)add(len(6)/len(5)>=.382&&len(6)/len(5)<=2.618,"F 38.2-261.8% ของ E",n>8?"F/E "+pct(len(6),len(5)):"",6);
 if(n>9)add(len(8)/len(7)>=.382&&len(8)/len(7)<=2.618,"H 38.2-261.8% ของ G",n>9?"H/G "+pct(len(8),len(7)):"",8);
 let kind="";
 if(n===10){
  const sym=[[1,9],[2,8],[3,7],[4,6]].map(([a,b])=>len(a)/len(b));
  const allSym=sym.every(r=>r>=.618&&r<=1.618);
  add(allSym,"คลื่นคู่สมมาตร A≈I B≈H C≈G D≡F",sym.map(r=>pct(r,1)).join("/"),0);
  kind=allSym?"สมมาตร":"ไม่สมมาตรสมบูรณ์";
 }
 return {title:"Symmetrical A-I",rows,kind};
}
function neoSymTiming(v,t){
 const n=v.length,T=i=>t[i]-t[i-1],rt=(a,b)=>Math.min(a,b)/Math.max(a,b),rows=[];
 const add=(ok,name,info="")=>rows.push({ok,name,info});
 for(let i=2;i<n;i++)add(rt(T(i),T(i-1))>=1/3,"สมดุล "+(i-1)+"-"+i);
 if(n>4)add(rt(T(2),T(1))>=.5&&rt(T(2),T(1))<=2,"เวลา B ≈ A (50%-200%)");
 if(n>6)add(rt(T(4),T(3))>=.5&&rt(T(4),T(3))<=2,"เวลา D ≈ C (50%-200%)");
 if(n>8)add(rt(T(6),T(5))>=.5&&rt(T(6),T(5))<=2,"เวลา F ≈ E (50%-200%)");
 if(n>10)add(rt(T(8),T(7))>=.5&&rt(T(8),T(7))<=2,"เวลา H ≈ G (50%-200%)");
 return rows;
}
function neoSymNext(v,t){
 const n=v.length;if(n<2||n>10)return null;
 const d=-Math.sign(v[n-1]-v[n-2]);
 if(!d)return null;
 const len=i=>Math.abs(v[i]-v[i-1]),avg=(t[n-1]-t[0])/(n-1);
 const base=len(n-1);
 const a=v[n-1]+d*base*.618,b=v[n-1]+d*base*1.618;
 return {name:"J",lo:Math.min(a,b),hi:Math.max(a,b),from:t[n-1]+Math.round(avg*.618),to:t[n-1]+Math.round(avg*1.618)};
}
function registerRuler(){
 const ink=o=>o.styles?.line?.color||String.fromCharCode(35)+"c9a7ff";
 const label=(x,y,text,o,base="bottom")=>({type:"text",ignoreEvent:true,attrs:{x,y,text,align:"center",baseline:base},styles:{color:"rgb(19,19,19)",backgroundColor:ink(o)}});
 const shape=(name,steps,figures)=>klinecharts.registerOverlay({name,totalStep:steps,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,createPointFigures:figures});
 const plain=(x,y,text,color,size=11)=>({type:"text",ignoreEvent:true,attrs:{x,y,text,align:"center",baseline:"middle"},styles:{color,size,family:FONT,backgroundColor:"transparent",borderSize:0,paddingLeft:0,paddingRight:0,paddingTop:0,paddingBottom:0}});
 const wave=(l,rules)=>({coordinates:c,overlay:o,bounding,yAxis})=>{
  const raw=o.styles?.line?.color,col=!raw||raw.toLowerCase()===String.fromCharCode(35)+"c9a7ff"?"rgb(242,193,78)":raw;
  const v=o.points.map(p=>p.value),bad={},red="rgb(214,69,106)";
  const [dg,nl]=String(o.extendData||"").split("|"),D=GDEG.find(d=>d[0]===dg)||GDEG[8];
  const tag=i=>{let t=String(l[i]);if(t==="0")return t;if(/^\d$/.test(t)){if(D[2]!=="1"){t=["0","I","II","III","IV","V"][+t]||t;if(D[2]==="r")t=t.toLowerCase()}}else if(D[3]==="l")t=t.toLowerCase();return D[4]?D[4][0]+t+D[4][1]:t};
  const side=i=>c.length>1&&c[i].y<c[i?i-1:1].y?-1:1;
  const neo5=c.length<2?null:rules===true?neoImpulse(v):l==="0ABCDEFG"?neoDia(v):l==="0ABCDEFGHI"?neoSym(v):rules?null:l==="0ABC"?neoCorr(v):l==="0ABCDE"?neoTri(v):null;
  if(neo5)neo5.rows.forEach(r=>{if(r.ok===false&&r.at)bad[r.at]="✗"});
  if((rules==="classic"||rules==="diag")&&c.length>2){
   const d=Math.sign(v[1]-v[0]),len=i=>Math.abs(v[i]-v[i-1]);
   if((v[2]-v[0])*d<=0)bad[2]="✗";
   if(c.length>5&&len(3)<len(1)&&len(3)<len(5))bad[3]="✗";
   if(rules==="classic"&&c.length>4&&(v[4]-v[1])*d<=0)bad[4]="✗";
  }
  const out=c.length>1?[{type:"line",attrs:{coordinates:c},styles:{color:nl?"rgba(0,0,0,0)":col,size:o.styles?.line?.size||1.5}}]:[];
  if(rules==="diag")[[1,3],[2,4]].forEach(([a,b])=>{if(c[b])out.push({type:"line",attrs:{coordinates:[c[a],c[b]]},styles:{style:"dashed",color:nl?"rgba(0,0,0,0)":col,size:1}})});
  c.forEach((p,i)=>{
   const s=side(i),mark=bad[i]?red:col;
   out.push({type:"circle",ignoreEvent:true,attrs:{x:p.x,y:p.y+s*15,r:Math.max(9,tag(i).length*3+2)},styles:{style:"stroke_fill",color:"rgb(23,23,23)",borderColor:mark,borderSize:1}},plain(p.x,p.y+s*15,tag(i),mark));
   if(D[5])out.push({type:"circle",ignoreEvent:true,attrs:{x:p.x,y:p.y+s*15,r:Math.max(9,tag(i).length*3+2)+3},styles:{style:"stroke",borderColor:mark,borderSize:1}});
   if(bad[i])out.push(plain(p.x,p.y+s*34,bad[i],red));
   const base=i>1?Math.abs(v[i-1]-v[i-2]):0;
   if(base)out.push(plain((p.x+c[i-1].x)/2+22,(p.y+c[i-1].y)/2,(Math.abs(v[i]-v[i-1])/base*100).toFixed(1)+"%","rgb(166,166,166)",10));
  });
  if(neo5){
   const R=neo5.rows,count=k=>R.filter(r=>r.ok===k).length;
   const list=[{text:(neo5.title||"อิมพัลส์")+" ✓"+count(true)+" ✗"+count(false)+" รอ"+count(null)+(neo5.kind?" · "+neo5.kind:""),color:col}];
   R.forEach(r=>list.push({text:(r.ok===null?"รอ ":r.ok?"✓ ":"✗ ")+r.name+(r.info?" · "+r.info:""),color:r.ok===null?"rgb(166,166,166)":r.ok?"rgb(45,192,142)":red}));
   if(rules===true&&c.length>4){const q=(i,j)=>(Math.abs(v[i]-v[i-1])/Math.abs(v[j]-v[j-1])*100).toFixed(0)+"%";
    list.push({text:"Alternation 2/4 ย้อน "+q(2,1)+"/"+q(4,3)+" · เวลา 4 = "+((c[4].x-c[3].x)/(c[2].x-c[1].x)*100).toFixed(0)+"% ของ 2",color:"rgb(166,166,166)"})}
   if(rules===true||l==="0ABCDEFG"||l==="0ABCDEFGHI"){
    const dia=l==="0ABCDEFG",sym=l==="0ABCDEFGHI";
    const k=window.gKc,t=o.points.map(p=>p.dataIndex);
    if(k&&t.every(n=>n!==undefined)){
     const w=(sym?neoSymTiming:dia?neoDiaTiming:neoTiming)(v,t),miss=w.filter(r=>!r.ok),z=(sym?neoSymNext:dia?neoDiaNext:neoNext)(v,t);
     if(w.length)list.push({text:"เวลา ✓"+(w.length-miss.length)+" △"+miss.length,color:"rgb(166,166,166)"});
     miss.slice(0,4).forEach(r=>list.push({text:"△ "+r.name+(r.info?" · "+r.info:""),color:"rgb(242,193,78)"}));
     if(z){
      const px=i=>k.convertToPixel({dataIndex:i},{paneId:"candle_pane"}).x,x0=px(z.from),x1=px(z.to),y0=yAxis.convertToPixel(z.hi),y1=yAxis.convertToPixel(z.lo);
      out.push({type:"rect",ignoreEvent:true,attrs:{x:x0,y:Math.min(y0,y1),width:Math.max(2,x1-x0),height:Math.max(2,Math.abs(y1-y0))},styles:{style:"stroke_fill",color:"rgba(66,165,245,.14)",borderColor:"rgb(66,165,245)",borderSize:1,borderStyle:"dashed",borderDashedValue:[4,4]}},
       {type:"text",ignoreEvent:true,attrs:{x:x0,y:Math.min(y0,y1)-2,text:(z.name||"W"+z.wave)+" · "+z.lo.toFixed(0)+"-"+z.hi.toFixed(0)+" · "+(z.from-t[t.length-1])+"-"+(z.to-t[t.length-1])+" แท่ง",align:"left",baseline:"bottom"},styles:{color:"rgb(66,165,245)",size:11,family:FONT,backgroundColor:"rgba(23,23,23,.88)"}});
     }
    }
   }
   const ys=c.map(p=>p.y),h=list.length*19,x=Math.max(4,Math.min(c[0].x,bounding.width-230));
   let y=Math.max(...ys)+48;if(y+h>bounding.height)y=Math.max(4,Math.min(...ys)-48-h);
   list.forEach((r,i)=>out.push({type:"text",ignoreEvent:true,attrs:{x,y:y+i*19,text:r.text,align:"left",baseline:"top"},styles:{color:r.color,size:11,family:FONT,backgroundColor:"rgba(23,23,23,.88)",borderSize:0,borderRadius:4,paddingLeft:5,paddingRight:5,paddingTop:3,paddingBottom:3}}));
  }
  return out;
 };
 klinecharts.registerOverlay({name:"elliott",totalStep:7,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,createPointFigures:wave("012345",true)});
 [["waveABC","0ABC"],["waveWXY","0WXY"],["waveWXYXZ",["0","W","X","Y","X","Z"]],["waveABCDE","0ABCDE"]].forEach(([name,l])=>shape(name,l.length+1,wave(l)));
 [["elliott","012345"],["waveABC","0ABC"],["waveWXY","0WXY"],["waveWXYXZ",["0","W","X","Y","X","Z"]],["waveABCDE","0ABCDE"]].forEach(([name,l])=>{for(let n=2;n<l.length;n++)shape(name+"_"+n,n+1,wave(l,name==="elliott"))});
  [["wavePImpulse","012345","classic"],["waveDiagL","012345","diag"],["waveDiagE","012345","diag"],["wavePABC","0ABC","plain"],["wavePTri","0ABCDE","plain"],["waveDiametric","0ABCDEFG","plain"],["waveSymmetrical","0ABCDEFGHI","plain"]].forEach(([name,l,r])=>{shape(name,l.length+1,wave(l,r));for(let n=2;n<l.length;n++)shape(name+"_"+n,n+1,wave(l,r))});
  const pathFig=({coordinates:c})=>{
   if(c.length<2)return [];
   const a=c[c.length-2],b=c[c.length-1],g=Math.atan2(b.y-a.y,b.x-a.x),tip=s=>({x:b.x-12*Math.cos(g+s),y:b.y-12*Math.sin(g+s)});
   return [{type:"line",attrs:{coordinates:c}},{type:"line",attrs:{coordinates:[tip(.5),b,tip(-.5)]}}]};
 for(let n=2;n<100;n++)shape("path_"+n,n+1,pathFig);
 shape("path",101,pathFig);
  shape("circle",3,({coordinates:c,overlay:o})=>c.length<2?[]:[{type:"circle",attrs:{x:c[0].x,y:c[0].y,r:Math.hypot(c[1].x-c[0].x,c[1].y-c[0].y)},styles:{style:"stroke",borderColor:ink(o),borderSize:o.styles?.line?.size||2}}]);
  shape("hray",2,({coordinates:c,bounding})=>c.length?[{type:"line",attrs:{coordinates:[c[0],{x:bounding.width,y:c[0].y}]}}]:[]);
  shape("note",2,({coordinates:c,overlay:o})=>c.length?[{...label(c[0].x,c[0].y-4,o.extendData||"Text",o),ignoreEvent:false}]:[]);
  const neo=(c,o,w,full)=>{
   if(c.length<2)return [];
   const P=o.points,d=kc.getDataList(),a0=P[0].value,a1=P[1].value,A=Math.abs(a1-a0),up=a1>a0?1:-1;
   const out=[{type:"line",attrs:{coordinates:c},styles:{style:"dashed"}}];
   if(!A||!d.length)return out;
    const yOf=v=>c[0].y+(v-a0)*(c[1].y-c[0].y)/(a1-a0),last=d[d.length-1].close;
    const reach=(from,dir,base)=>{let m=0;for(let i=Math.max(0,Math.round(from)+1);i<d.length;i++)m=Math.max(m,dir>0?d[i].high-base:base-d[i].low);return m};
    const pct=r=>(r*100).toFixed(1)+"%",kind=b=>b<.618?"Zigzag":b<=.8?"Weak B":b<=1?"Normal B":"Strong B";
    const col=ink(o),grey="rgb(166,166,166)",fills=["rgba(166,166,166,.06)","rgba(66,165,245,.10)","rgba(45,192,142,.12)","rgba(242,193,78,.12)"];
    const lab=(x,y,text,color,align="center",baseline="middle")=>({type:"text",ignoreEvent:true,attrs:{x,y,text,align,baseline},styles:{color,size:11,family:FONT,backgroundColor:"rgba(23,23,23,.82)",borderSize:0,borderRadius:4,paddingLeft:5,paddingRight:5,paddingTop:3,paddingBottom:3}});
    const zone=(x,v0,v1,i,name)=>{const y0=yOf(v0),y1=yOf(v1),h=Math.abs(y1-y0);out.push({type:"rect",ignoreEvent:true,attrs:{x,y:Math.min(y0,y1),width:Math.max(0,w-x),height:h},styles:{style:"fill",color:fills[i%4]}});if(h>18)out.push(lab(x+4,(y0+y1)/2,name,grey,"left"))};
    const ray=(x,v,r,done)=>out.push({type:"line",attrs:{coordinates:[{x,y:yOf(v)},{x:w,y:yOf(v)}]},styles:{style:done?"solid":"dashed",dashedValue:[4,4],size:1,color:done?col:grey}},
     lab(w-2,yOf(v),pct(r)+" · "+v.toFixed(0)+(done?" ✓":" อีก "+Math.abs(v-last).toFixed(0)),done?"white":grey,"right","bottom"));
    const side=i=>c[i].y>c[i-1].y?1:-1;
    const badge=(i,t)=>{const y=c[i].y+side(i)*14;out.push({type:"circle",ignoreEvent:true,attrs:{x:c[i].x,y,r:9},styles:{style:"stroke_fill",color:"rgb(23,23,23)",borderColor:col,borderSize:1}},plain(c[i].x,y,t,col))};
    const card=(i,text)=>out.push(lab(Math.max(115,Math.min(w-115,c[i].x)),c[i].y+side(i)*38,text,"white"));
    if(!full){
     const b=reach(P[1].dataIndex??d.length,-up,a1)/A,R=[.618,.8,1,1.236],at=r=>a1-up*r*A;
     ["Zigzag","Weak B","Normal B","Strong B"].forEach((n,i)=>zone(c[1].x,at(i?R[i-1]:0),at(R[i]),i,n));
     R.forEach(r=>ray(c[1].x,at(r),r,b>=r));
     badge(1,"A");card(1,"B สูงสุด "+pct(b)+" · "+kind(b));
     return out;
    }
    if(c.length<3){badge(1,"A");return out}
    out.push({type:"line",attrs:{coordinates:[c[1],c[2]]},styles:{style:"dashed",color:col}});
    const e=P[2].value,B=(a1-e)*up;
    if(B<=0){out.push(lab(c[2].x,c[2].y,"จุดที่ 3 ต้องย้อนกลับจาก A","white"));return out}
    const b=B/A,zz=b<.618,base=zz?A:B,m=reach(P[2].dataIndex??d.length,up,e)/base;
    const R=zz?[.618,1.618]:b<=.8?[1,1.382]:b<=1?[1,1.382]:[1];
    const Z=zz?["Truncated","Normal ZZ"]:b<=.8?["Double failure","B-failure"]:b<=1?["C-failure","Common flat"]:b<=1.236?["Irregular failure"]:["Running"];
    const now=zz?(m<.618?"Truncated ZZ":m<=1.618?"Normal ZZ":"Elongated ZZ"):b<=.8?(m<1?"Double failure":m<=1.382?"B-failure":"Elongated"):b<=1?(m<1?"C-failure":m<=1.382?"Common flat":"Elongated"):b<=1.236?(m<1?"Irregular failure":"Irregular"):(m<1?"Running":"ไม่ใช่ Running");
    Z.forEach((n,i)=>zone(c[2].x,e+up*(i?R[i-1]:0)*base,e+up*R[i]*base,i+1,n));
    R.forEach(r=>ray(c[2].x,e+up*r*base,r,m>=r));
    badge(1,"A");badge(2,"B");card(2,"B "+pct(b)+" "+kind(b)+" · C "+pct(m)+" "+now);
    return out;
   };
   [["ewAB","pb",2],["ewABC","pc",3]].forEach(([name,set,n])=>klinecharts.registerOverlay({name,totalStep:n+1,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
    createPointFigures:({coordinates:c,overlay:o,bounding,yAxis})=>c.length<2?[]:c.length<n?[{type:"line",attrs:{coordinates:c}}]:fibHit(set,n===3,c,o.points.map(p=>p.value),bounding.width,yAxis,o)}));
   const neoTime=(kind,o,h,w,yAxis)=>{
    const k=window.gKc,i=o.points.map(p=>p.dataIndex),v=o.points.map(p=>p.value);
    if(!k||i.length<2||i.some(n=>n===undefined))return [];
    const now=k.getDataList().length-1,px=n=>k.convertToPixel({dataIndex:Math.round(n)},{paneId:"candle_pane"}).x,out=[];
    const text=(x,y,t,color,align="left")=>out.push({type:"text",ignoreEvent:true,attrs:{x,y,text:t,align,baseline:"bottom"},styles:{color,size:10,backgroundColor:"rgba(23,23,23,.85)"}});
    const mark=(n,t,row)=>{const done=now>=n,color=done?"#f2c14e":"rgba(156,156,156,.7)",x=px(n);
      out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x,y:0},{x,y:h}]},styles:{style:done?"solid":"dashed",dashedValue:[3,4],size:1,color}});
      text(x+3,h-8-row*18,(done?"✓ ":"")+t+" · "+Math.round(n-i[i.length-1])+" แท่ง",color)};
    const tA=i[1]-i[0];if(tA<=0)return out;
    if(kind==="A")[.382,.618,1,1.618].forEach((r,n)=>mark(i[1]+tA*r,"A "+(r*100).toFixed(1)+"%",n));
    if(kind==="B")[[1,"B ขั้นต่ำ"],[1.618,"B 1.618"],[2.618,"B 2.618"]].forEach(([r,t],n)=>mark(i[1]+tA*r,t,n));
    if(kind==="C"&&i.length>2){
      const tB=i[2]-i[1],q=tB/tA,all=tA+tB;
      mark(i[2]+tA,"C ต้องนานกว่า",0);
      if(q>=1.618)mark(i[2]+all/2,"C เป้า (A+B)/2",1);
      mark(i[2]+all,q>=.8&&q<=1.25?"C เป้า=เพดาน A+B":"C เพดาน A+B",2);
      const cap=v[2]+Math.sign(v[1]-v[0])*1.618*Math.max(Math.abs(v[1]-v[0]),Math.abs(v[2]-v[1])),y=yAxis.convertToPixel(cap);
      out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x:px(i[2]),y},{x:w,y}]},styles:{size:2,color:"#f92855"}});
      text(w-4,y,"เพดานราคา C · "+cap.toFixed(2),"#f92855","right");
      text(px(i[2]),h-62,(q>=1?"✓":"✗")+" เวลา B = "+(q*100).toFixed(0)+"% ของ A",q>=1?"#2dc08e":"#f92855");
    }
    return out;
   };
   klinecharts.registerOverlay({name:"neoA",totalStep:3,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
    createPointFigures:({coordinates:c,overlay:o,bounding,yAxis})=>c.length<2?[]:fibHit("na",false,c,o.points.map(p=>p.value),bounding.width,yAxis,o).concat(neoTime("A",o,bounding.height))});
   shape("neoAB",3,({coordinates:c,overlay:o,bounding})=>neo(c,o,bounding.width,false).concat(neoTime("B",o,bounding.height)));
  shape("neoABC",4,({coordinates:c,overlay:o,bounding,yAxis})=>neo(c,o,bounding.width,true).concat(neoTime("C",o,bounding.height,bounding.width,yAxis)));
  klinecharts.registerOverlay({name:"ruler",totalStep:3,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay:o})=>{
   if(c.length<2)return [];
   const [a,b]=o.points,d=b.value-a.value,color=d>=0?"#2dc08e":"#f92855";
   const bars=Math.round((b.dataIndex??0)-(a.dataIndex??0));
   return [
    {type:"rect",attrs:{x:Math.min(c[0].x,c[1].x),y:Math.min(c[0].y,c[1].y),width:Math.abs(c[1].x-c[0].x),height:Math.abs(c[1].y-c[0].y)},styles:{style:"fill",color:d>=0?"rgba(45,192,142,.16)":"rgba(249,40,85,.16)"}},
    {type:"line",attrs:{coordinates:c},styles:{color}},
    {type:"text",attrs:{x:c[1].x,y:c[1].y+(d>=0?-6:6),text:(d>=0?"+":"")+d.toFixed(2)+" ("+(d/a.value*100).toFixed(2)+"%) "+bars+" แท่ง"+(a.timestamp&&b.timestamp?" · "+(Math.abs(b.timestamp-a.timestamp)/864e5).toFixed(1)+" วัน":""),align:"center",baseline:d>=0?"bottom":"top"},styles:{color:"#fff",backgroundColor:color},ignoreEvent:true}]
  }})
}
;(()=>{
const grid=document.getElementById("dgrid");
if(grid){
 const sub=t=>{const d=document.createElement("div");d.className="dsub";d.dataset.sub="harm";d.textContent=t;grid.append(d)};
 const add=(t,n)=>{const b=document.createElement("button");b.dataset.cat="harm";b.dataset.tool=t;b.textContent=n;grid.append(b)};
 sub("Auto · X A B C");add("waveHarm","Auto Harmonic");add("waveABCD","AB=CD");
 sub("Pattern · X A B C");["Gartley","Bat","Butterfly","Crab","Cypher"].forEach(n=>add("wave"+n,n));
}
const PAT={Gartley:{b:[.618,.618],d:.786,s:1},Bat:{b:[.382,.5],d:.886,s:1},Butterfly:{b:[.786,.786],d:1.27,s:1.414},Crab:{b:[.382,.618],d:1.618,s:2},Cypher:{b:[.382,.618],c:[1.272,1.414],d:.786,s:1}};
const off=(x,r)=>Math.max(r[0]-x,x-r[1],0);
const score=(n,v)=>{const p=PAT[n],[X,A,B,C]=v;let e=off(Math.abs((A-B)/(A-X)),p.b);
 if(C!==undefined)e+=p.c?off((C-X)/(A-X),p.c):off(Math.abs((C-B)/(A-B)),[.382,.886]);
 return Math.max(0,Math.round(100-e*300))};
const GRAY="rgb(126,126,126)",GOLD="rgb(242,193,78)",RED="rgb(242,54,69)";
const fig=(type)=>({coordinates:c,overlay:o,bounding,yAxis})=>{
 if(c.length<2)return [];
 const v=o.points.slice(0,c.length).map(p=>p.value),abcd=type==="ABCD";
 const out=[{type:"line",attrs:{coordinates:c},styles:{color:o.styles?.line?.color||GOLD,size:1.5}}];
 const text=(x,y,t,color)=>out.push({type:"text",ignoreEvent:true,attrs:{x,y,text:t,align:"left",baseline:"bottom"},styles:{color,size:11,family:FONT,backgroundColor:"rgba(23,23,23,.88)"}});
 c.forEach((p,i)=>text(p.x+3,p.y-3,(abcd?"ABC":"XABC")[i]||"",GOLD));
 if(c.length<3)return out;
 const data=window.gKc?.getDataList()||[],from=o.points[c.length-1].dataIndex;
 const ratio=(i,j,r)=>{out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[c[i],c[j]]},styles:{color:GRAY,style:"dashed",dashedValue:[3,3]}});
  text((c[i].x+c[j].x)/2,(c[i].y+c[j].y)/2,r.toFixed(3),GOLD)};
 ratio(0,2,Math.abs((v[1]-v[2])/(v[1]-v[0])));
 if(!abcd&&c.length>3){ratio(1,3,Math.abs((v[3]-v[2])/(v[1]-v[2])));ratio(0,3,Math.abs((v[3]-v[0])/(v[1]-v[0])))}
 const hit=(lo,hi)=>from!==undefined&&data.slice(from+1).some(k=>k.low<=hi&&k.high>=lo);
 const x=c[c.length-1].x,w=Math.max(80,bounding.width-x);
 const zone=(price,half,label)=>{const on=hit(price-half,price+half),col=on?GOLD:GRAY,y=yAxis.convertToPixel(price+half),h=Math.max(3,yAxis.convertToPixel(price-half)-y);
  out.push({type:"rect",ignoreEvent:true,attrs:{x,y,width:w,height:h},styles:{style:"stroke_fill",color:on?"rgba(242,193,78,.25)":"rgba(126,126,126,.15)",borderColor:col,borderSize:1}});
  text(x+4,y,label+" "+price.toFixed(2)+(on?" · แตะแล้ว":""),col)};
 if(abcd){const [A,B,C]=v;[1,1.272,1.618].forEach(r=>zone(C+(B-A)*r,Math.abs(B-A)*.02,"D "+r*100+"%"));return out}
 const [X,A,B,C]=v,rank=(type?[type]:Object.keys(PAT)).map(n=>[n,score(n,v)]).sort((a,b)=>b[1]-a[1]),[n,s]=rank[0],p=PAT[n];
 if(!type&&s<80){text(x+4,c[c.length-1].y,"ยังไม่เข้าแพทเทิร์น",GRAY);return out}
 if(n==="Cypher"&&C===undefined){text(x+4,c[c.length-1].y,"Cypher รอจุด C",GRAY);return out}
 const base=n==="Cypher"?C:A,D=base+(X-base)*p.d,stop=n==="Cypher"?X:p.s===1?X:A+(X-A)*p.s;
 [[0,"#e8e8e8"],[.382,"#9c27b0"],[.5,"#ff6ea8"],[.618,"#3fae5a"],[.786,"#00bcd4"],[.886,"#448aff"],[1,"#e8e8e8"],[1.272,"#ff9800"],[1.414,"#ff6ea8"],[1.618,"#ff1744"]].forEach(([r,color])=>{
  const price=base+(X-base)*r,py=yAxis.convertToPixel(price);
  out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x,y:py},{x:x+w,y:py}]},styles:{style:"dashed",size:1,color}});
  out.push({type:"text",ignoreEvent:true,attrs:{x:x+w-4,y:py,text:r+" ("+price.toFixed(2)+")",align:"right",baseline:"bottom"},styles:{color,size:10,family:FONT,backgroundColor:"transparent"}})});
 zone(D,Math.abs(A-X)*.02,n+" "+s+"%"+(!type&&rank[1][1]>=80?" (หรือ "+rank[1][0]+")":"")+" · PRZ");
 const y=yAxis.convertToPixel(stop);
 out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x,y},{x:x+w,y}]},styles:{color:RED,style:"dashed",dashedValue:[4,4]}});
 text(x+4,y,"ยกเลิกแผน "+stop.toFixed(2),RED);
 return out};
[["Harm",null,4],["ABCD","ABCD",3],...Object.keys(PAT).map(n=>[n,n,4])].forEach(([n,t,k])=>{
 ["",...Array.from({length:k-2},(_,i)=>"_"+(i+2))].forEach(s=>klinecharts.registerOverlay({name:"wave"+n+s,totalStep:(s?+s.slice(1):k)+1,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,createPointFigures:fig(t)}));
});
})();
/* Adapted from SiMahfud/klinechartpro (longPosition.ts), Apache-2.0.
   Modified: ported to JS, long and short merged, USD distance instead of pips.
   License: licenses/klinechartpro-LICENSE */
;(()=>{
const GREEN="rgb(8,153,129)",RED="rgb(242,54,69)",GRAY="rgb(90,90,90)";
const line=(a,b,y,color,style)=>({type:"line",attrs:{coordinates:[{x:a,y},{x:b,y}]},styles:{color,size:1.5,style:style||"solid",dashedValue:[5,3]}});
const zone=(a,b,y1,y2,color)=>({type:"polygon",attrs:{coordinates:[{x:a,y:y1},{x:b,y:y1},{x:b,y:y2},{x:a,y:y2}]},styles:{style:"fill",color}});
const label=(x,y,text,bg)=>({type:"text",ignoreEvent:true,attrs:{x,y,text},styles:{color:"white",size:11,backgroundColor:bg,paddingLeft:6,paddingRight:6,paddingTop:3,paddingBottom:3,borderRadius:3}});
const make=(name,side)=>({
 name,totalStep:4,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:true,
 createPointFigures:({overlay,coordinates:c})=>{
  if(!c.length)return [];
  const p=overlay.points,entry=p[0].value,a=c[0].x,y=c[0].y,b=c[1]?Math.max(a+20,c[1].x):a+150;
  const f=[line(a,b,y,GRAY)],text=(i,tag,color,fill)=>{
   if(!c[i]||p[i].value===undefined||entry===undefined)return;
   const v=p[i].value,d=Math.abs(v-entry);
   f.push(zone(a,b,y,c[i].y,fill),line(a,b,c[i].y,color,"dashed"),label(a+6,c[i].y+4,tag+" "+v.toFixed(2)+"  ("+d.toFixed(2)+" / "+(d/entry*100).toFixed(2)+"%)",color));
  };
  text(1,"TP",GREEN,"rgba(8,153,129,0.15)");
  text(2,"SL",RED,"rgba(242,54,69,0.15)");
  if(entry!==undefined){
   let t=side+" "+entry.toFixed(2);
   if(c[2]){const risk=Math.abs(entry-p[2].value);t+="  R:R 1:"+(risk?(Math.abs(p[1].value-entry)/risk).toFixed(2):"∞")}
   f.push(label(a+6,y+4,t,GRAY));
  }
  return f;
 },
 performEventMoveForDrawing:({currentStep,points,performPoint})=>{
  if(currentStep===3&&points[2]&&points[1]){points[2].dataIndex=points[1].dataIndex;points[2].timestamp=points[1].timestamp}
 },
 performEventPressedMove:({points,performPointIndex,performPoint})=>{
  if(performPointIndex>0)[points[1],points[2]].forEach(q=>{if(q){q.dataIndex=performPoint.dataIndex;q.timestamp=performPoint.timestamp}});
 }
});
klinecharts.registerOverlay(make("longPos","LONG"));
klinecharts.registerOverlay(make("shortPos","SHORT"));
})();
;/* fibgann-v1 */(()=>{
const TAU=Math.PI*2,G="#cccccc",L=[.236,.382,.5,.618,1];
const P=(x,y)=>({x,y}),at=(a,b,k)=>P(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k),len=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const draw=(name,n,label,hint,icon,fn)=>({name,n,label,hint,icon,fn});
const tools=[
draw("fgChannel",3,"Fib Channel","หัวเทรนด์, ท้ายเทรนด์, ความกว้าง","M3 17L17 5M7 20L21 8",([a,b,c],s)=>{
 const o=c.y-(a.y+(b.y-a.y)*((c.x-a.x)/((b.x-a.x)||1)));[0,.382,.5,.618,1,1.618].forEach(r=>{s.line(P(a.x,a.y+o*r),P(b.x,b.y+o*r));s.text(b.x,b.y+o*r,r)})}),
draw("fgTimeZone",2,"Fib Time Zone","จุดเริ่ม แล้วความยาว 1 หน่วย","M4 3V21M8 3V21M13 3V21M21 3V21",([a,b],s,h)=>{
 [0,1,2,3,5,8,13,21,34,55].forEach(n=>{const x=a.x+(b.x-a.x)*n;s.line(P(x,0),P(x,h));s.text(x+3,h-2,n)})}),
draw("fgFan",2,"Speed Fan","จุดเริ่ม แล้วจุดปลายเทรนด์","M3 20L20 3M3 20L21 11M3 20L12 3",([a,b],s)=>{
 [.382,.5,.618,1].forEach(r=>{const q=P(b.x,a.y+(b.y-a.y)*r);s.ray(a,q);s.text(q.x,q.y,r);if(r<1)s.ray(a,P(a.x+(b.x-a.x)*r,b.y))})}),
draw("fgTime",3,"Trend Fib Time","หัวเทรนด์, ท้ายเทรนด์, จุดเริ่มนับ","M3 5L9 19H13M16 3V21M21 3V21",([a,b,c],s,h)=>{
 s.line(a,b);s.line(b,c);[0,.382,.618,1,1.618,2,2.618].forEach(r=>{const x=c.x+(b.x-a.x)*r;s.line(P(x,0),P(x,h));s.text(x+3,h-2,r)})}),
draw("fgCircles",2,"Fib Circles","จุดศูนย์กลาง แล้วรัศมี","M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0",([a,b],s)=>{
 [...L,1.618].forEach(r=>{const R=len(a,b)*r;s.arc(a,R,0,TAU);s.text(a.x,a.y-R,r)})}),
draw("fgSpiral",2,"Fib Spiral","จุดศูนย์กลาง แล้วจุดบนก้นหอย","M12 12a2 2 0 1 1 2 2a5 5 0 1 1 3-6a8 8 0 1 1-8-4",([a,b],s)=>{
 const R=len(a,b),t0=ang(a,b),q=[];for(let t=-4*Math.PI;t<=3*Math.PI;t+=.1){const r=R*Math.pow(1.618,t/(Math.PI/2));q.push(P(a.x+r*Math.cos(t0+t),a.y+r*Math.sin(t0+t)))}s.poly(q);s.line(a,b)}),
draw("fgArcs",2,"Fib Arcs","หัวเทรนด์ แล้วท้ายเทรนด์","M3 9a9 9 0 0 0 18 0M7 9a5 5 0 0 0 10 0",([a,b],s)=>{
 const t=a.y<b.y?Math.PI:0;s.line(a,b);[.382,.5,.618,1].forEach(r=>{const R=len(a,b)*r;s.arc(b,R,t,t+Math.PI);s.text(b.x,b.y+(t?-R:R),r)})}),
draw("fgWedge",3,"Fib Wedge","มุม, ปลายขาแรก, ปลายขาสอง","M4 4V20H20M4 11a9 9 0 0 1 9 9",([a,b,c],s)=>{
 const t=ang(a,b);let d=ang(a,c)-t;d=Math.atan2(Math.sin(d),Math.cos(d));const R=len(a,b);s.line(a,b);s.line(a,P(a.x+R*Math.cos(t+d),a.y+R*Math.sin(t+d)));L.forEach(r=>{s.arc(a,R*r,t,t+d);s.text(a.x+R*r*Math.cos(t),a.y+R*r*Math.sin(t),r)})}),
draw("fgPitchfan",3,"Pitchfan","จุดเริ่ม แล้วอีก 2 จุดสวิง","M3 20L21 6M3 20L18 3M3 20L21 14M18 3L21 14",([a,b,c],s)=>{
 s.line(b,c);[0,.25,.382,.5,.618,.75,1].forEach(r=>{const q=at(b,c,r);s.ray(a,q);s.text(q.x,q.y,r)})}),
draw("fgBox",2,"Gann Box","มุมแรก แล้วมุมตรงข้าม","M4 4H20V20H4ZM12 4V20M4 12H20",([a,b],s)=>{
 [0,.25,.382,.5,.618,.75,1].forEach(r=>{const q=at(a,b,r);s.line(P(q.x,a.y),P(q.x,b.y));s.line(P(a.x,q.y),P(b.x,q.y));s.text(a.x,q.y,r)})}),
draw("fgFixed",2,"Gann Fixed","มุมแรก แล้วขนาดสี่เหลี่ยม","M4 4H20V20H4ZM4 20L20 4M4 4a16 16 0 0 1 16 16",([a,b],s)=>{
 const R=Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y)),sx=b.x<a.x?-1:1,sy=b.y<a.y?-1:1,e=P(a.x+R*sx,a.y+R*sy);
 [0,.25,.5,.75,1].forEach(r=>{const q=at(a,e,r);s.line(P(q.x,a.y),P(q.x,e.y));s.line(P(a.x,q.y),P(e.x,q.y))});
 s.line(a,e);s.line(a,P(e.x,a.y+R*sy/2));s.line(a,P(a.x+R*sx/2,e.y));
 const t=Math.atan2(sy,0),d=Math.atan2(Math.sin(Math.atan2(0,sx)-t),Math.cos(Math.atan2(0,sx)-t));[.5,1].forEach(r=>s.arc(a,R*r,t,t+d))}),
draw("fgSquare",2,"Gann Square","มุมแรก แล้วมุมตรงข้าม","M4 4H20V20H4ZM4 20L20 4M4 20L20 12M4 20L12 4",([a,b],s)=>{
 [0,.2,.4,.6,.8,1].forEach(r=>{const q=at(a,b,r);s.line(P(q.x,a.y),P(q.x,b.y));s.line(P(a.x,q.y),P(b.x,q.y))});
 s.line(a,b);[.2,.4,.6].forEach(r=>{const q=at(a,b,r);s.line(a,P(b.x,q.y));s.line(a,P(q.x,b.y))})}),
draw("fgGannFan",2,"Gann Fan","จุดเริ่ม แล้วแนวเส้น 1x1","M3 20L21 4M3 20L21 13M3 20L10 3M3 20L21 18",([a,b],s)=>{
 [[1,8],[1,4],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[8,1]].forEach(([p,t])=>{const q=P(b.x,a.y+(b.y-a.y)*p/t);s.ray(a,q);s.text(q.x,q.y,p+"x"+t)})})];

const H={
fgChannel:["ดูกรอบของเทรนด์","ราคามักเด้งหรือติดตามเส้นคู่ขนาน"],
fgTimeZone:["หาจังหวะเวลาที่อาจกลับตัว","เส้นตั้งคือช่วงเวลาที่ควรจับตา ไม่ได้บอกทิศ"],
fgFan:["แนวรับต้านแบบเอียง","หลุดเส้นหนึ่ง มักลองเส้นถัดไป"],
fgTime:["เทียบเวลากับเทรนด์ก่อน","จับตาราคาเมื่อถึงเส้นตั้ง"],
fgCircles:["รวมระยะราคาและเวลา","จับตาเมื่อราคาแตะขอบวง"],
fgSpiral:["หาจุดหมุนแบบก้นหอย","จับตาเมื่อราคาแตะเส้นโค้ง"],
fgArcs:["แนวรับต้านแบบโค้ง","วงโค้งคือโซนที่ราคาอาจชะลอ"],
fgWedge:["ดูการบีบตัวในมุมสองด้าน","เส้นโค้งคือระดับระหว่างทาง"],
fgPitchfan:["พัดแนวโน้มจาก 3 จุดสวิง","ดูว่าราคาเคารพเส้นไหน"],
fgBox:["แบ่งช่วงราคาและเวลา","จับตาจุดตัดและระดับ 0.5 กับ 0.618"],
fgFixed:["สี่เหลี่ยมจัตุรัสบนจอ","ดูจุดตัดเส้นทแยงกับวงโค้ง รูปเทียบแท่งเทียนเปลี่ยนตามซูม"],
fgSquare:["ตารางราคากับเวลา","เส้นทแยงคือแนวรับต้านที่อาจเกิด"],
fgGannFan:["วัดความแรงของเทรนด์","ยืนเหนือหรือใต้ 1x1 ใช้ดูว่าฝั่งไหนคุมอยู่"]};
const flag=k=>{try{return localStorage[k]!=="0"}catch(e){return true}};
const opt={gold_fg_help:flag("gold_fg_help"),gold_fg_text:flag("gold_fg_text")};
const card=document.createElement("div"),body=document.createElement("div"),x=document.createElement("button");
card.hidden=true;card.style.cssText="position:fixed;left:8px;right:8px;bottom:96px;z-index:20;display:flex;gap:8px;padding:10px 12px;border-radius:14px;background:rgba(26,26,26,.94);border:1px solid #414141;color:#e8e8e8;font-size:13px;line-height:1.6;pointer-events:none";
const css=document.createElement("style");css.textContent='#dgrid button[data-tool^="fg"]:not([hidden]){display:flex!important;flex-direction:column!important;align-items:center;justify-content:center!important;gap:2px!important;padding:0!important;line-height:14px!important}#dgrid button[data-tool^="fg"] svg{margin:0!important}#dgrid button[data-tool^="fg"] svg:not(:last-of-type),#dgrid button.fgopt svg{display:none!important}';
body.style.cssText="flex:1;white-space:pre-line";x.textContent="✕";x.style.cssText="pointer-events:auto;align-self:flex-start;width:36px;height:36px;border:0;border-radius:10px;background:#292929;color:#e8e8e8";
let cur=null,step=1,left=0;
const hide=()=>{card.hidden=true;cur=null};x.onclick=hide;card.append(body,x);document.body.append(card,css);
const show=(t,n)=>{if(!opt.gold_fg_help)return;if(cur!==t||step!==n){cur=t;step=n;const p=t.hint.split(/, | แล้ว/).map(v=>v.trim()).filter(Boolean);
 body.textContent=t.label+" · "+H[t.name][0]+"\n👉 ขั้นที่ "+n+"/"+t.n+": แตะ"+(p[n-1]||t.hint)}card.hidden=false};
setInterval(()=>{if(!cur||(window.gPending&&window.gPending()))return;
 if(step>=cur.n){body.textContent="✓ "+cur.label+" เสร็จแล้ว\nวิธีอ่าน: "+H[cur.name][1]+"\nลากจุดสีน้ำเงินเพื่อปรับได้";step=0;left=30}
 else if(step||--left<0)hide()},300);
const grid=document.getElementById("dgrid");window.gFgHint={};
tools.forEach(t=>{
 window.gFgHint[t.name]="แตะ "+t.n+" จุด: "+t.hint;
 klinecharts.registerOverlay({name:t.name,totalStep:t.n+1,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay,bounding})=>{
   if(c.length<2)return[];
   const own=overlay.styles&&overlay.styles.line&&overlay.styles.line.color,color=own&&own!=="#c9a7ff"?own:G,out=[];
   const s={poly:q=>out.push({type:"line",attrs:{coordinates:q},styles:{style:"solid",size:1,color}}),
    line:(a,b)=>s.poly([a,b]),ray:(a,b)=>s.line(a,at(a,b,5000/(len(a,b)||1))),
    arc:(o,R,from,to)=>s.poly(Array.from({length:49},(_,i)=>{const v=from+(to-from)*i/48;return P(o.x+R*Math.cos(v),o.y+R*Math.sin(v))})),
    text:(x,y,v)=>opt.gold_fg_text&&out.push({type:"text",ignoreEvent:true,attrs:{x,y,text:String(v),baseline:"bottom"},styles:{color,size:10,backgroundColor:"transparent"}})};
   if(c.length<t.n)s.poly(c);else t.fn(c,s,bounding.height);
   const k=overlay.currentStep;
   if(k>0){show(t,Math.min(k,t.n));c.forEach((p,i)=>{if(i)out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[c[i-1],p]},styles:{style:"dashed",dashedValue:[4,4],size:1,color:"#f2c14e"}});
    out.push({type:"text",ignoreEvent:true,attrs:{x:p.x+8,y:p.y-8,text:String(i+1),baseline:"bottom"},styles:{color:"#171717",size:12,backgroundColor:"#f2c14e"}})})}
   return out}});
 if(grid){const b=document.createElement("button");b.dataset.cat="fib";b.dataset.tool=t.name;
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="'+t.icon+'"/></svg>'+t.label;b.addEventListener("click",()=>setTimeout(()=>{if(window.gPending&&window.gPending()){cur=null;show(t,1)}},0));grid.append(b)}
});
if(grid)[["gold_fg_text","ตัวเลขบนเส้น"],["gold_fg_help","คู่มือ"]].forEach(([k,label])=>{const b=document.createElement("button");b.dataset.cat="fib";b.className="fgopt";const sp=document.createElement("span");b.append(sp);
 const paint=()=>{sp.textContent=label+": "+(opt[k]?"เปิด":"ปิด");b.style.color=opt[k]?"#f2c14e":""};
 b.onclick=()=>{opt[k]=!opt[k];try{localStorage[k]=opt[k]?"1":"0"}catch(e){}paint();hide();if(window.gKc)window.gKc.setStyles({})};paint();grid.prepend(b)});
})();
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

function atrOf(d,i){let s=0,c=0;for(let k=Math.max(1,i-13);k<=i;k++){s+=Math.max(d[k].high-d[k].low,Math.abs(d[k].high-d[k-1].close),Math.abs(d[k].low-d[k-1].close));c++}return c?s/c:0}
function sdAll(d){
 const n=d.length-1,out=[];
 for(let i=3;i<n-3;i++){
  const a=atrOf(d,i),b=d[i],near=d.slice(i-3,i+4),next=d.slice(i+1,Math.min(i+7,n));
  if(near.every(q=>q.low>=b.low)&&Math.max(...next.map(q=>q.close))-b.low>=2*a)
   out.push({i,side:1,known:Math.max(i+3,i+1+next.findIndex(q=>q.close-b.low>=2*a)),bottom:b.low,top:Math.max(Math.min(b.open,b.close),b.low+.5*a)});
  if(near.every(q=>q.high<=b.high)&&b.high-Math.min(...next.map(q=>q.close))>=2*a)
   out.push({i,side:-1,known:Math.max(i+3,i+1+next.findIndex(q=>b.high-q.close>=2*a)),top:b.high,bottom:Math.min(Math.max(b.open,b.close),b.high-.5*a)});
 }
 out.forEach(z=>{const k=d.findIndex((q,j)=>j>z.i&&(z.side>0?q.close<z.bottom:q.close>z.top));z.dead=k<0?Infinity:k});
 return out;
}
function sdPick(all,t){return [1,-1].flatMap(s=>all.filter(z=>z.side===s&&z.known<t&&z.dead>=t).slice(-2))}
function patterns(d,zones){
 const n=d.length-1,out=[],body=k=>Math.abs(k.close-k.open);
 for(let i=10;i<n;i++){
  const c=d[i],p=d[i-1],q=d[i-2],a=atrOf(d,i),r=c.high-c.low,b=body(c),pb=body(p),qb=body(q);
  if(!a||r<.6*a)continue;
  const up=c.high-Math.max(c.open,c.close),dn=Math.min(c.open,c.close)-c.low,prior=d.slice(i-10,i-1);
  let best=null;
  for(const side of [1,-1]){
   const g=k=>side*(k.close-k.open)>0,low=k=>side>0?k.low:-k.high;
   const ext=Math.min(low(c),low(p))<=Math.min(...prior.map(low));
   const trend=side*(prior[0].close-p.close)>a;
   const zone=sdPick(zones,i+1).some(z=>z.side===side&&z.i+3<i&&c.low<=z.top&&c.high>=z.bottom);
   let name="",w=0;
   if(g(c)&&g(p)&&g(q)&&Math.min(b,pb,qb)>.5*a&&side*(c.close-p.close)>0&&side*(p.close-q.close)>0){name=side>0?"3 Soldiers":"3 Crows";w=2}
   else if(g(c)&&!g(q)&&qb>.5*a&&pb<.4*qb&&side*(c.close-(q.open+q.close)/2)>0){name=side>0?"Morning Star":"Evening Star";w=3}
   else if(g(c)&&!g(p)&&b>pb&&side*(c.close-p.open)>=0&&side*(p.close-c.open)>=-.1*a){name=side>0?"Bull Engulfing":"Bear Engulfing";w=2}
   else if((side>0?dn:up)>=.6*r&&(side>0?up:dn)<=.2*r){name=side>0?"Hammer":"Shooting Star";w=2}
   else if(g(c)&&!g(p)&&pb>.6*a&&side*(c.close-(p.open+p.close)/2)>0){name=side>0?"Piercing":"Dark Cloud";w=1}
   else if(ext&&Math.abs(low(c)-low(p))<=.1*a&&g(c)&&!g(p)){name=side>0?"Tweezer Bottom":"Tweezer Top";w=1}
   if(!name||(!ext&&!zone)||(!trend&&!zone&&w<3))continue;
   const next=i<n-1?d[i+1]:null,ok=next&&side*(next.close-(side>0?c.high:c.low))>0;
   const score=w+(ext?1:0)+(trend?1:0)+(zone?2:0)+(ok?1:0)+(r>1.3*a?1:0);
   if(score<4||(next&&!ok&&score<6))continue;
   if(!best||score>best.score)best={i,side,score,name:name+(next?"":" ?"),p:side>0?c.low:c.high};
  }
  if(!best)continue;
  const last=out[out.length-1];
  if(last&&i-last.i<4){if(best.score>last.score)out[out.length-1]=best}else out.push(best);
 }
 return out;
}
function structure(d,mult){
 const n=d.length-1,swings=[],breaks=[];
 let dir=1,h=0,l=0,hi=null,lo=null,trend=0,guard=null;
 const push=(i,up,known)=>{
  const p=up?d[i].high:d[i].low,prev=up?hi:lo,near=prev&&Math.abs(p-prev.p)<=.2*atrOf(d,i);
  const s={i,p,up,known,text:!prev?"":near?(up?"EQH":"EQL"):up?(p>prev.p?"HH":"LH"):(p>prev.p?"HL":"LL")};
  swings.push(s);if(up)hi=s;else lo=s;
 };
 const extreme=(from,to,side)=>{let m=from;for(let k=from;k<=to;k++)if(side>0?d[k].low<d[m].low:d[k].high>d[m].high)m=k;return{i:m,p:side>0?d[m].low:d[m].high}};
 const broke=(s,j,side,name)=>{breaks.push({from:s.i,to:j,p:s.p,side,name});trend=side;guard=extreme(s.i,j,side)};
 for(let j=1;j<n;j++){
  const k=d[j],c=k.close;
  if(trend&&guard&&trend*(c-guard.p)<0){broke(guard,j,-trend,"CHoCH");if(hi&&c>hi.p)hi.done=1;if(lo&&c<lo.p)lo.done=1}
  else{
   if(trend>=0&&hi&&!hi.done&&c>hi.p){hi.done=1;broke(hi,j,1,"BOS")}
   if(trend<=0&&lo&&!lo.done&&c<lo.p){lo.done=1;broke(lo,j,-1,"BOS")}
  }
  const need=mult*atrOf(d,j);
  if(dir>0){if(k.high>=d[h].high)h=j;else if(d[h].high-k.low>=need){push(h,true,j);dir=-1;l=j}}
  else{if(k.low<=d[l].low)l=j;else if(k.high-d[l].low>=need){push(l,false,j);dir=1;h=j}}
 }
 return{swings,breaks,trend,guard};
}
function blocks(d){
 const n=d.length-1,r=structure(d,2),ob=[],brk=[],fvg=[];
 r.breaks.forEach(b=>{
  let m=b.from;for(let k=b.from;k<=b.to;k++)if(b.side>0?d[k].low<d[m].low:d[k].high>d[m].high)m=k;
  for(let k=m;k>=Math.max(0,m-5);k--){const c=d[k];if(b.side*(c.close-c.open)>=0)continue;
   let z={i:k,side:b.side,top:c.high,bottom:c.low},flip=false,dead=false;
   for(let j=b.to+1;j<n&&!dead;j++){const q=d[j],lost=z.side>0?q.close<z.bottom:q.close>z.top;
    if(lost){if(flip)dead=true;else{flip=true;z={i:j,side:-z.side,top:z.top,bottom:z.bottom}}}
    else if(z.side>0?q.low<=z.top:q.high>=z.bottom)z.hit=true}
   if(!dead)(flip?brk:ob).push(z);
   break}
 });
 for(let j=2;j<n;j++){
  const a=d[j-2],c=d[j],min=.25*atrOf(d,j);
  const side=c.low-a.high>min?1:a.low-c.high>min?-1:0;
  if(!side)continue;
  const z={i:j-2,side,top:side>0?c.low:a.low,bottom:side>0?a.high:c.high};
  for(let k=j+1;k<n&&z.top>z.bottom;k++){
   if(side>0&&d[k].low<z.top){z.top=d[k].low;z.hit=true}
   if(side<0&&d[k].high>z.bottom){z.bottom=d[k].high;z.hit=true}}
  if(z.top>z.bottom)fvg.push(z);
 }
 const now=d[n].close,dist=z=>Math.abs((z.top+z.bottom)/2-now);
 const near=l=>[1,-1].flatMap(v=>l.filter(z=>z.side===v).sort((x,y)=>dist(x)-dist(y)).slice(0,2));
 return{ob:near(ob),brk:near(brk),fvg:near(fvg)};
}
function findAMD(d,len){
 const n=d.length-1,out=[];
 for(const side of[1,-1]){
  const q=side>0?d:d.map(b=>({open:-b.open,high:-b.low,low:-b.high,close:-b.close}));
  for(let s=14;s+len<n;s++){
   let hi=-Infinity,lo=Infinity;
   for(let k=s;k<s+len;k++){hi=Math.max(hi,q[k].high);lo=Math.min(lo,q[k].low)}
   const e=s+len-1,atr=atrOf(d,e);
   if(hi-lo>(len>12?5:3)*atr)continue;
   let k=e+1;while(k<n&&k<=e+len&&q[k].low>=lo&&q[k].close<=hi)k++;
   if(k>=n||k>e+len||q[k].low>=lo)continue;
   let tip=q[k].low,at=k,back=-1;
   for(let j=k;j<Math.min(n,k+4);j++){if(q[j].low<tip){tip=q[j].low;at=j}if(q[j].close>lo){back=j;break}}
   if(back<0)continue;
   let g=null;
   for(let j=at+2;j<Math.min(n,back+7)&&!g;j++){
    if(q[j].low<=tip)break;
    if(q[j].low-q[j-2].high>.25*atr)g={known:j,top:q[j].low,bottom:q[j-2].high}}
   if(!g)continue;
   let j=g.known+1,entry=null;
   for(;j<n&&j<=g.known+20;j++){
    if(q[j].low<=g.top){entry=Math.min(q[j].open,g.top);break}}
   if(entry!==null&&entry<=tip)entry=null;
   if(entry===null&&(j<n||q.slice(g.known+1,n).some(b=>b.low<=g.top)))continue;
   const v=x=>side*x;
   out.push({side,from:s,to:e,hi:v(side>0?hi:lo),lo:v(side>0?lo:hi),at,tip:v(tip),known:g.known,top:v(side>0?g.top:g.bottom),bottom:v(side>0?g.bottom:g.top),
    j:entry===null?null:j,entry:entry===null?null:v(entry),sl:v(tip),tp:entry===null?null:v(entry+2*(entry-tip))});
   s=entry===null?g.known:j;
  }
 }
 let end=-1;return out.sort((a,b)=>a.known-b.known).filter(a=>{if(a.from<=end)return false;end=a.known;return true});
}
/* SuperTrend ATR + RSI (J.Dow) */
function superRsi(d,factor=3,an=7,rn=7){
 let atr=0,up=0,dn=0,auc=0,adc=0,trend=1;
 return d.map((b,i)=>{
  const p=i?d[i-1].close:b.close,c=b.close,tr=Math.max(b.high-b.low,Math.abs(b.high-p),Math.abs(b.low-p));
  atr+=(tr-atr)/Math.min(i+1,an);
  const u=(b.high+b.low)/2-factor*atr,l=(b.high+b.low)/2+factor*atr,pu=i?up:u,pd=i?dn:l;
  up=i&&p>pu?Math.max(u,pu):u;dn=i&&p<pd?Math.min(l,pd):l;
  trend=c>pd?1:c<pu?-1:trend;
  auc+=(Math.max(c-p,0)-auc)/rn;adc+=(Math.max(p-c,0)-adc)/rn;
  const x1=(rn-1)*(adc*7/3-auc),x2=(rn-1)*(adc*3/7-auc);
  const ub=c+(x1>=0?x1:x1*3/7),lb=c+(x2>=0?x2:x2*7/3);
  return{trend,line:trend===1?up:dn,mid:(ub+lb)/2};
 });
}
function findSweeps(d){
 const n=d.length-1,out=[];
 structure(d,2).swings.forEach(w=>{
  for(let k=w.known+1;k<n;k++){const b=d[k],over=w.up?b.high>w.p:b.low<w.p;
   if(!over)continue;
   if(w.up?b.close<w.p:b.close>w.p)out.push({from:w.i,to:k,p:w.p,up:w.up,tip:w.up?b.high:b.low});
   break}
 });
 return out.sort((a,b)=>a.to-b.to);
}
function registerExtra(){
 const memo=fn=>{let k,v;return d=>{const b=d[d.length-1],n=[d.length,d[0].timestamp,d[0].close,b.timestamp,b.high,b.low,b.close].join();if(n!==k){k=n;v=fn(d)}return v}};
 const cPat=memo(d=>patterns(d,sdAll(d))),cStr=memo(d=>structure(d,2));
 const UP="rgb(45,192,142)",DOWN="rgb(249,40,85)";
 const used=[],put=(ctx,t,x,y,dir)=>{const w=ctx.measureText(t).width;for(let k=0;k<5&&used.some(u=>Math.abs(u.x-x)<(u.w+w)/2+2&&Math.abs(u.y-y)<12);k++)y+=12*dir;used.push({x,y,w});ctx.fillText(t,x,y)};
 const painter=paint=>({ctx,kLineDataList:d,xAxis,yAxis,bounding})=>{
  if(d.length<10)return true;
  ctx.save();ctx.font="11px "+FONT;ctx.textAlign="center";ctx.lineWidth=1;used.length=0;
  paint(ctx,null,i=>xAxis.convertToPixel(i),v=>yAxis.convertToPixel(v),bounding.width,d);
  ctx.restore();return true
 };
 const add=(name,paint)=>klinecharts.registerIndicator({name,shortName:name,figures:[],calc:d=>d.map(()=>({})),draw:painter(paint)});
 add("STRUCT",(ctx,a,x,y,width,d)=>{
  ctx.textBaseline="alphabetic";
  const r=cStr(d),col=side=>side>0?UP:DOWN;
  ctx.strokeStyle="rgba(176,176,176,.55)";ctx.beginPath();
  r.swings.forEach((m,k)=>k?ctx.lineTo(x(m.i),y(m.p)):ctx.moveTo(x(m.i),y(m.p)));ctx.stroke();
  r.swings.forEach(m=>{ctx.fillStyle=m.up?DOWN:UP;put(ctx,m.text,x(m.i),y(m.p)+(m.up?-7:15),m.up?-1:1)});
  r.breaks.slice(-4).forEach(b=>{ctx.strokeStyle=ctx.fillStyle=col(b.side);ctx.setLineDash(b.name==="BOS"?[4,3]:[]);ctx.lineWidth=b.name==="BOS"?1:2;
   ctx.beginPath();ctx.moveTo(x(b.from),y(b.p));ctx.lineTo(x(b.to),y(b.p));ctx.stroke();
   put(ctx,b.name,(x(b.from)+x(b.to))/2,y(b.p)+(b.side>0?-5:13),b.side>0?-1:1)});
  if(!r.trend||!r.guard)return;
  const gy=y(r.guard.p);ctx.setLineDash([2,3]);ctx.lineWidth=1.5;ctx.strokeStyle=ctx.fillStyle=col(-r.trend);
  ctx.beginPath();ctx.moveTo(Math.max(0,x(r.guard.i)),gy);ctx.lineTo(width,gy);ctx.stroke();ctx.textAlign="right";
  ctx.fillText((r.trend>0?"ขาขึ้น · เปลี่ยนเมื่อปิดใต้ ":"ขาลง · เปลี่ยนเมื่อปิดเหนือ ")+r.guard.p.toFixed(2),width-4,gy+(r.trend>0?14:-6));
 });
 add("SD",(ctx,a,x,y,width,d)=>{
  const n=d.length-1,list=[];
  sdAll(d).filter(z=>z.known<n&&z.dead>=n).forEach(z=>{
   const next=d.slice(z.i+1,z.i+7).map(b=>b.close),power=z.side*((z.side>0?Math.max(...next):Math.min(...next))-(z.side>0?z.bottom:z.top))/atrOf(d,z.i);
   const m=list.find(o=>o.side===z.side&&z.bottom<=o.top&&z.top>=o.bottom);
   if(m){m.top=Math.max(m.top,z.top);m.bottom=Math.min(m.bottom,z.bottom);m.power=Math.max(m.power,power);m.i=Math.min(m.i,z.i);m.known=Math.max(m.known,z.known)}
   else list.push({...z,power})});
  list.forEach(z=>{let inside=true;z.tests=0;
   for(let k=z.known+1;k<=n;k++){const now=d[k].low<=z.top&&d[k].high>=z.bottom;if(now&&!inside)z.tests++;inside=now}});
  const price=d[n].close,dist=z=>Math.abs((z.top+z.bottom)/2-price),used=[];
  ctx.font="10px "+FONT;ctx.textBaseline="middle";ctx.textAlign="right";ctx.lineWidth=1;
  [1,-1].flatMap(v=>list.filter(z=>z.side===v).sort((p,q)=>dist(p)-dist(q)).slice(0,2)).forEach(z=>{
   const c=z.side>0?"45,192,142":"249,70,110",left=Math.max(0,x(z.i)),top=y(z.top),h=Math.max(3,y(z.bottom)-top);
   ctx.fillStyle="rgba("+c+","+(z.tests?.09:.2)+")";ctx.fillRect(left,top,width-left,h);
   ctx.fillStyle="rgb("+c+")";ctx.fillRect(left,z.side>0?top:top+h-2,width-left,2);
   let ty=top+h/2;while(used.some(u=>Math.abs(u-ty)<13))ty+=13;used.push(ty);
   const stars="★".repeat(z.power>=4?3:z.power>=3?2:1);
   ctx.fillText((z.side>0?"Demand ":"Supply ")+stars+(z.tests?" · ทดสอบ "+z.tests:" · สด")+"  "+z.bottom.toFixed(1)+"–"+z.top.toFixed(1),width-4,ty)});
 });
 add("PAT",(ctx,r,x,y,width,d)=>{
  const taken=[];ctx.font="10px "+FONT;ctx.textBaseline="middle";
  cPat(d).filter(m=>{const px=x(m.i);return px>0&&px<width}).sort((a,b)=>b.score-a.score||b.i-a.i).forEach(m=>{
   if(taken.length>=8)return;
   const text=m.name+(m.score>=7?" ★★★":m.score>=6?" ★★":" ★"),w=ctx.measureText(text).width+10;
   const px=x(m.i),tip=y(m.p)+m.side*4,cx=Math.min(Math.max(px,w/2+2),width-w/2-2),cy=tip+m.side*20;
   if(taken.some(t=>Math.abs(t.x-cx)<(t.w+w)/2+4&&Math.abs(t.y-cy)<20))return;
   taken.push({x:cx,y:cy,w});
   const c=m.side>0?"rgb(45,192,142)":"rgb(249,40,85)";
   ctx.strokeStyle=ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(px,tip);ctx.lineTo(cx,cy-m.side*8);ctx.stroke();
   ctx.beginPath();ctx.arc(px,tip,2.5,0,7);ctx.fill();
   ctx.fillStyle="rgba(19,19,19,.85)";ctx.fillRect(cx-w/2,cy-8,w,16);ctx.strokeRect(cx-w/2,cy-8,w,16);ctx.fillStyle=c;ctx.fillText(text,cx,cy);
  });
 });
 const fibDraw=(x,width,yAxis,base,range,levels,tag)=>levels.flatMap(r=>{
  const v=base+range*r,y=yAxis.convertToPixel(v);
  return [{type:"line",attrs:{coordinates:[{x,y},{x:width,y}]},styles:{style:"dashed",size:1}},
   {type:"text",ignoreEvent:true,attrs:{x:width-4,y:y+2,text:tag+(r*100).toFixed(1)+"  "+v.toFixed(2),align:"right",baseline:"top"},styles:{color:"rgb(201,167,255)",backgroundColor:"transparent"}}]
 });
 const fibAdd=(name,steps,figures)=>klinecharts.registerOverlay({name,totalStep:steps,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay:o,yAxis,bounding})=>{
   if(c.length<2)return [];
   const guide={type:"line",attrs:{coordinates:c},styles:{style:"dashed",size:1}};
   return [guide,...figures(c,o.points.map(q=>q.value),bounding.width,yAxis,o)]
  }});
 const W="#e8e8e8",G="#00e676",R="#ff1744";
  const pair=k=>[0,.382,.5,.618,.707,.786,.886,1,1.13,1.272,1.414,1.618,2,2.618].map((r,i)=>[r,k[[0,1,2,3,4,5,6,0,6,5,4,3,2,1][i]]]);
  const SETS={ew:[0,.236,.382,.5,.618,.786,1,1.618].map(r=>[r,r===.618?G:r===1.618?R:W]),neo:[0,.333,.382,.5,.618,.81,1,1.236,1.382,1.618].map(r=>[r,r===.618?G:r===1.618?R:W]),
   harm:pair([W,"#9c27b0","#ff6ea8","#ff1744","#3fae5a","#00ff41","#448aff"]),
   abcd:pair([W,"#ff1744","#ff9800","#4caf50","#00bcd4","#7e57c2","#ec407a"])};
  const preset=(set,c,v,w,y)=>set.flatMap(([r,color])=>{
   const price=v[1]+(v[0]-v[1])*r,py=y.convertToPixel(price),x=Math.min(c[0].x,c[1].x);
   return [{type:"line",attrs:{coordinates:[{x,y:py},{x:w,y:py}]},styles:{style:"dashed",size:1,color}},
    {type:"text",ignoreEvent:true,attrs:{x:w-4,y:py,text:r+" ("+price.toFixed(2)+")",align:"right",baseline:"bottom"},styles:{color,backgroundColor:"transparent"}}]});
  fibAdd("fibonacciLine",3,(c,v,w,y,o)=>/^(ew|nw)$/.test(o.extendData)?fibHit(o.extendData,false,c,v,w,y,o):(o.extendData||"neo")==="neo"?fibFigures("ret",c,v,w,y,o):SETS[o.extendData]?preset(SETS[o.extendData],c,v,w,y):fibDraw(Math.min(c[0].x,c[1].x),w,y,v[0],v[1]-v[0],[0,0.333,0.382,0.5,0.618,0.809,1,1.236,1.382,1.618,2,2.618],""));
  fibAdd("fibExt",4,(c,v,w,y,o)=>c.length<3?[]:/^(ew|nw)$/.test(o?.extendData)?fibHit(o.extendData,true,c,v,w,y,o):fibFigures("ext",c,v,w,y,o));
 klinecharts.registerOverlay({name:"rect",totalStep:3,needDefaultPointFigure:false,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay:o})=>{
   if(c.length<2)return [];
   const line=o.styles?.line?.color,base=line?.length===7?line:null,solid=o.extendData==="solid";
   const out=[{type:"rect",attrs:{x:Math.min(c[0].x,c[1].x),y:Math.min(c[0].y,c[1].y),width:Math.abs(c[1].x-c[0].x),height:Math.abs(c[1].y-c[0].y)},
    styles:{style:o.extendData==="none"?"stroke":"stroke_fill",color:base?base+(solid?"88":"26"):"rgba(201,167,255,"+(solid?".55)":".15)"),borderColor:line||"rgb(201,167,255)",borderSize:o.styles?.line?.size||1}}];
   if(o.id===window.gPick&&!o.lock){const my=(c[0].y+c[1].y)/2;
    [[c[0].x,c[0].y],[c[0].x,c[1].y],[c[1].x,c[0].y],[c[1].x,c[1].y],[c[0].x,my],[c[1].x,my]].forEach(([x,y])=>out.push({type:"circle",ignoreEvent:true,attrs:{x,y,r:7},styles:{style:"stroke_fill",color:"white",borderColor:"dodgerblue",borderSize:2}}))}
   return out}});
}

document.querySelectorAll("[data-tool],[data-role]").forEach(b=>b.addEventListener("click",()=>{$("tbox").hidden=true;$("tmain").classList.remove("on")}));

function magMode(){try{return localStorage.gold_mag||"normal"}catch(e){return "normal"}}
(()=>{
 const names={normal:"Magnet: Off",weak_magnet:"Magnet: Weak",strong_magnet:"Magnet: Strong"},order=Object.keys(names);
 const mag=$("magnet"),btn=$("loupe"),box=$("chart");
 const paintMag=()=>{const m=magMode();mag.textContent=names[m];mag.classList.toggle("on",m!=="normal")};
 mag.onclick=()=>{try{localStorage.gold_mag=order[(order.indexOf(magMode())+1)%3]}catch(e){}paintMag()};
 paintMag();
 let on=false;try{on=localStorage.gold_loupe==="1"}catch(e){}
 const S=130,Z=2.5,lens=document.createElement("canvas");
 lens.width=lens.height=S*2;
 lens.style.cssText="display:none;position:absolute;top:84px;box-sizing:border-box;width:"+S+"px;height:"+S+"px;border-radius:50%;border:2px solid rgb(139,116,214);z-index:30;pointer-events:none";
 const g=lens.getContext("2d");
 let raf=0;
 const hide=()=>{cancelAnimationFrame(raf);raf=0;window.gLoupeAt=null;lens.style.display="none"};
 const draw=()=>{
  raf=requestAnimationFrame(draw);
  let at=window.gLoupeAt,c0;
  if(at)c0=kc.convertToPixel(at,{paneId:"candle_pane"});
  else if(window.gGrab&&moved){c0={x:fx,y:fy};try{const v=kc.convertFromPixel([c0],{paneId:"candle_pane"});at={value:(Array.isArray(v)?v[0]:v).value}}catch(e){at={}}}
  else return;
  
  if(!Number.isFinite(c0.x)||!Number.isFinite(c0.y))return;
  if(!lens.isConnected)box.appendChild(lens);
  const b=box.getBoundingClientRect(),w=S/Z,left=c0.x<b.width/2;
  lens.style.display="block";
  lens.style.left=left?"auto":"8px";lens.style.right=left?"60px":"auto";
  g.fillStyle="rgb(23,23,23)";g.fillRect(0,0,S*2,S*2);
  box.querySelectorAll("canvas").forEach(c=>{
   const r=c.getBoundingClientRect();if(c===lens||!c.width||!r.width)return;
   const k=c.width/r.width;
   g.drawImage(c,(c0.x-(r.left-b.left)-w/2)*k,(c0.y-(r.top-b.top)-w/2)*k,w*k,w*k,0,0,S*2,S*2);
  });
  g.strokeStyle="white";g.lineWidth=2;g.beginPath();g.moveTo(S-24,S);g.lineTo(S-5,S);g.moveTo(S+5,S);g.lineTo(S+24,S);g.moveTo(S,S-24);g.lineTo(S,S-5);g.moveTo(S,S+5);g.lineTo(S,S+24);g.stroke();
  if(Number.isFinite(at.value)){g.fillStyle="rgba(0,0,0,.75)";g.fillRect(S-60,S*2-58,120,30);g.fillStyle="white";g.font="22px sans-serif";g.textAlign="center";g.fillText(at.value.toFixed(2),S,S*2-35)}
 };
 btn.classList.toggle("on",on);
 btn.onclick=()=>{on=!on;btn.classList.toggle("on",on);try{localStorage.gold_loupe=on?"1":"0"}catch(e){}hide()};
 const opt={capture:true,passive:true};
 let fx=0,fy=0,sx=0,sy=0,moved=false;
 const track=e=>{const t=e.touches[0],b=box.getBoundingClientRect();fx=t.clientX-b.left;fy=t.clientY-b.top};
 window.addEventListener("touchmove",e=>{if(!raf)return;track(e);if(Math.hypot(fx-sx,fy-sy)>6)moved=true},opt);
 window.addEventListener("touchstart",e=>{
  hide();moved=false;if(on&&e.touches.length===1&&box.contains(e.target)&&!e.target.closest("#tools")){track(e);sx=fx;sy=fy;draw()}
 },opt);
 ["touchend","touchcancel"].forEach(n=>window.addEventListener(n,hide,opt));
})();


;/* aim-v1 */(()=>{
let pos=null,d=null,live=false;
const opt={capture:true,passive:false};
const pending=()=>!!(window.gPending&&window.gPending());
const area=()=>{const m=kc&&kc.getDom("candle_pane","main");return m&&m.getBoundingClientRect()};
const ev=r=>{const c=document.getElementById("chart").getBoundingClientRect();return{x:r.left-c.left+pos.x,y:r.top-c.top+pos.y,pageX:r.left+pos.x+scrollX,pageY:r.top+pos.y+scrollY}};
const move=(x,y)=>{const r=area();if(!r)return;pos={x:Math.max(0,Math.min(r.width-1,x)),y:Math.max(0,Math.min(r.height-1,y))};kc.setStyles({crosshair:{show:true}});if(kc._chartEvent._touchCrosshair)kc._chartEvent._touchCrosshair=null;kc._chartEvent.mouseMoveEvent(ev(r))};
const block=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()};
setInterval(()=>{const p=pending();if(p===live)return;live=p;const r=area();if(!r)return;if(p)move(r.width/2,r.height/2);else{d=null;kc.setStyles({crosshair:{show:false}})}},150);
addEventListener("touchstart",e=>{
 d=null;const r=area(),t=e.touches[0],c=document.getElementById("chart");
 if(!pending()||!r||e.touches.length!==1||!c.contains(e.target)||e.target.closest("button,[id=tools]"))return;
 if(t.clientX<r.left||t.clientX>r.right||t.clientY<r.top||t.clientY>r.bottom)return;
 if(!pos)move(r.width/2,r.height/2);
 block(e);d={x:t.clientX,y:t.clientY,px:pos.x,py:pos.y,moved:false,at:Date.now()};
},opt);
addEventListener("touchmove",e=>{
 if(!d)return;if(e.touches.length!==1){d=null;return}
 block(e);const t=e.touches[0],dx=t.clientX-d.x,dy=t.clientY-d.y;
 if(Math.hypot(dx,dy)>8)d.moved=true;if(d.moved)move(d.px+dx,d.py+dy);
},opt);
addEventListener("touchend",e=>{
 if(!d)return;block(e);const tap=!d.moved&&Date.now()-d.at<500;d=null;
 const r=area();if(!tap||!r)return;move(pos.x,pos.y);kc._chartEvent.mouseClickEvent(ev(r));
},opt);
addEventListener("touchcancel",()=>{d=null},opt);
const msg=document.getElementById("msg");let timer=0;
if(msg)new MutationObserver(()=>{clearTimeout(timer);if(!msg.textContent||pending())return;timer=setTimeout(()=>{if(!pending())msg.textContent=""},3000)}).observe(msg,{childList:true,characterData:true,subtree:true});
})();
function dragPlan(){
 const d=kc?kc.getDataList():[];
 if(!d.length){say("รอกราฟโหลดก่อน");return}
 closeSheet();
 const last=d[d.length-1].close,a=atrOf(d,d.length-1)||5,v={e:last,s:last-2*a,t:last+4*a};
 const card=()=>{
  const dist=Math.abs(v.e-v.s),gain=Math.abs(v.t-v.e),buy=v.t>v.e,ok=buy?v.s<v.e:v.s>v.e;
  const money=(window.gReplay?window.gReplayBalance():parseFloat(cfg.bal)||0)*(parseFloat(cfg.risk)||0)/100;
  const lot=ok&&dist>0?Math.floor(money/(dist*100)*100+1e-9)/100:0;
  sheet(ok?(buy?"BUY":"SELL")+" · lot "+(lot>=.01?lot.toFixed(2):"-"):"SL กับ TP อยู่ฝั่งเดียวกัน",
   [["R:R",ok&&dist>0?"1 : "+(gain/dist).toFixed(2):"-"],["Loss / Profit",lot>=.01?"$"+(lot*dist*100).toFixed(2)+" / $"+(lot*gain*100).toFixed(2):"-"]],
   [ok&&lot<.01?"ทุนและ % เสี่ยงไม่พอสำหรับ 0.01 lot":"ลากเส้นเพื่อปรับ · 1 lot = 100 oz · ไม่รวม spread"],(ok&&lot>=.01?[[window.gReplay?"Open in Replay":"Open Paper Trade",()=>{if(window.gReplay)window.gReplayOpen({...v,lot,buy});else openPaper({...v,lot,buy});closeSheet()}]]:[]).concat([["Close",closeSheet]]));
  $("sheet").className="mini"};
 [["e","Entry","rgb(109,79,194)"],["s","SL","rgb(179,38,30)"],["t","TP","rgb(11,122,117)"]].forEach(([k,name,color])=>{
  const read=o=>setTimeout(()=>{if($("sheet").hidden)return;v[k]=o.points[0].value;card()},0);
  kc.createOverlay({name:"planLine",groupId:"plan",extendData:name,points:[{value:v[k]}],styles:{line:{color,size:2}},
   onRightClick:()=>true,onPressedMoving:e=>{read(e.overlay);return false},onPressedMoveEnd:e=>{read(e.overlay);return false}})});
 card()
}
$("planbtn").onclick=()=>{$("tbox").hidden=true;$("tmain").classList.remove("on");dragPlan()};
function openPage(name,title){
 panel(true);[["set","menu"],["scan","scanbtn"],["trade","tradebtn"]].forEach(([n,i])=>$(i).classList.toggle("on",n===name));document.querySelector(".top b").textContent=title;
 document.querySelectorAll("[data-page]").forEach(p=>p.hidden=p.dataset.page!==name);$("panel").scrollTop=0}
const barTap=(id,name,title)=>$(id).onclick=()=>!$("panel").hidden&&$(id).classList.contains("on")?panel(false):openPage(name,title);
barTap("menu","set","Settings");barTap("scanbtn","scan","Indicators");barTap("tradebtn","trade","Trade Plan");
$("planbtn").addEventListener("click",()=>panel(false));

let alerts=[],audio=null;
try{alerts=JSON.parse(localStorage.gold_alerts)||[]}catch(e){}
function saveAlerts(){try{localStorage.gold_alerts=JSON.stringify(alerts)}catch(e){}drawAlerts()}
function drawAlerts(){
 $("allist").textContent=alerts.length?"":"ยังไม่มีรายการ";
 alerts.forEach((a,i)=>{const b=document.createElement("button");b.textContent="🔔 "+a.p.toFixed(2)+"  ✕";
  b.onclick=()=>{alerts.splice(i,1);saveAlerts()};$("allist").append(b)})}
function wake(){try{audio=audio||new AudioContext();audio.resume()}catch(e){}}
function beep(){try{[0,.35,.7].forEach(t=>{const o=audio.createOscillator();o.frequency.value=880;o.connect(audio.destination);
 o.start(audio.currentTime+t);o.stop(audio.currentTime+t+.2)})}catch(e){}
 try{navigator.vibrate([300,150,300])}catch(e){}}
let paper=[];
try{paper=JSON.parse(localStorage.gold_paper)||[]}catch(e){}
function notify(body){try{if(Notification.permission==="granted")navigator.serviceWorker.ready.then(r=>r.showNotification("gold",{body}))}catch(e){}}
function askNotify(){try{if(Notification.permission==="default")Notification.requestPermission()}catch(e){}}
function savePaper(){try{localStorage.gold_paper=JSON.stringify(paper)}catch(e){}drawPaper()}
function rText(list){
 const r=list.filter(Number.isFinite);
 return r.length?" · Avg R "+(r.reduce((x,y)=>x+y,0)/r.length).toFixed(2)+" ("+r.length+" ไม้)":""}
function drawPaper(){
 const done=paper.filter(x=>x.pl!==undefined),win=done.filter(x=>x.pl>0).length,sum=done.reduce((a,x)=>a+x.pl,0);
 $("paper").textContent=done.length?"Win "+win+"/"+done.length+" ("+Math.round(win/done.length*100)+"%) · Total $"+sum.toFixed(2)+rText(done.map(x=>x.pl/(Math.abs(x.e-x.s)*x.lot*100))):paper.length?"":"ยังไม่มีไม้ เปิดได้จาก Lot Calc";
 paper.slice().reverse().forEach(x=>{const b=document.createElement("button");
  b.textContent=(x.buy?"BUY ":"SELL ")+x.lot.toFixed(2)+" @ "+x.e.toFixed(2)+" · "+(x.pl!==undefined?"$"+x.pl.toFixed(2):(x.open?"Open":"Pending ✕"))+(x.gap?" · ตรวจไม่ครบ":"");
  b.onclick=()=>{if(x.pl!==undefined)return;if(x.open){say("ไม้ที่ถืออยู่ลบไม่ได้");return}if(confirm("ยกเลิกไม้ที่รอราคา?")){paper=paper.filter(y=>y!==x);savePaper()}};$("paper").append(b)})}
function openPaper(p){
 askNotify();
 const live=now&&!off&&!priceFail&&!closed(new Date());
 paper.push({...p,open:!!live&&Math.abs(p.e-now)<.5,up:live?p.e>now:null,at:Date.now(),chk:Date.now()});savePaper();say("เปิดไม้ทดลองแล้ว ✓")}
function paperTick(){
 let changed=false;
 paper.forEach(x=>{
  if(x.pl!==undefined)return;
  if(!x.open){if(x.up===null)x.up=x.e>now;if(x.up?now>=x.e:now<=x.e){x.open=true;x.at=x.chk=Date.now();changed=true}return}
  if(!(Date.now()-x.chk<300000))return;
  const dir=x.buy?1:-1,exit=(now-x.s)*dir<=0?x.s:(now-x.t)*dir>=0?x.t:null;
  if(exit!==null){x.pl=(exit-x.e)*dir*x.lot*100;changed=true;notify("ไม้ทดลองปิดแล้ว $"+x.pl.toFixed(2))}});
 if(changed)savePaper()}
drawPaper();
async function paperBack(){
 if(off||!paper.some(x=>x.pl===undefined))return;
 try{const r=await api("/api/bars?tf=1min");
  if(r.warning||!r.bars||!r.bars.length)return;
  const first=ts(r.bars[0].datetime),last=ts(r.bars[r.bars.length-1].datetime);
  paper.forEach(x=>{
   if(x.pl!==undefined)return;
   if(!x.at){x.at=x.chk=Date.now();x.gap=true;return}
   if(first>x.chk)x.gap=true;
   for(const b of r.bars){
    const t=ts(b.datetime);
    if(t<=x.at||t<x.chk-60000)continue;
    const hi=+b.high+offset,lo=+b.low+offset;
    if(!keepBar("1min",{timestamp:t,high:hi,low:lo}))continue;
    if(!x.open){
     if(x.up===null||!(x.up?hi>=x.e:lo<=x.e))continue;
     x.open=true;x.at=t;
     if(x.buy?lo<=x.s:hi>=x.s){x.pl=(x.s-x.e)*(x.buy?1:-1)*x.lot*100;notify("ไม้ทดลองปิดแล้ว $"+x.pl.toFixed(2));break}
     continue;
    }
    const exit=(x.buy?lo<=x.s:hi>=x.s)?x.s:(x.buy?hi>=x.t:lo<=x.t)?x.t:null;
    if(exit!==null){x.pl=(exit-x.e)*(x.buy?1:-1)*x.lot*100;notify("ไม้ทดลองปิดแล้ว $"+x.pl.toFixed(2));break}
   }
   x.chk=Math.max(x.chk,last)});
  savePaper()}catch(e){say(e.message)}
}
setTimeout(paperBack,5000);setInterval(paperBack,240000);
function checkAlerts(){
 if(off||priceFail||!now||closed(new Date())||Date.now()/1000-priceAt>180)return;
 paperTick();
 const hit=[];
 alerts=alerts.filter(a=>{if(a.up===null)a.up=a.p>now;
  if(a.up?now>=a.p:now<=a.p){hit.push(a.p.toFixed(2));return false}return true});
 saveAlerts();
 if(hit.length){$("alhit").textContent="🔔 ถึงราคา "+hit.join(", ")+" (ตอนนี้ "+now.toFixed(2)+") · แตะเพื่อปิด";$("alhit").hidden=false;beep();notify("ถึงราคา "+hit.join(", "))}
}
$("aladd").onclick=()=>{
 const p=parseFloat($("alprice").value.replace(/,/g,""));
 if(!(p>0)){$("alprice").focus();return}
 wake();askNotify();alerts.push({p,up:!off&&!priceFail&&now?p>now:null});$("alprice").value="";saveAlerts();checkAlerts()};
addEventListener("pointerdown",wake,{once:true});
$("alhit").onclick=()=>$("alhit").hidden=true;
drawAlerts();

;(()=>{
const el=document.createElement("span");el.id="chg";document.querySelector(".price").append(el);
const day=t=>new Date(t+7*36e5).toISOString().slice(0,10);
const paint=()=>{
  el.textContent="";
  if(!kc)return;
  const d=kc.getDataList();if(!d.length)return;
  const last=d[d.length-1],today=day(last.timestamp);
  let i=d.length-1;while(i>=0&&day(d[i].timestamp)===today)i--;
  if(i<0)return;
  const day1=hist&&[...hist.bars].reverse().find(b=>b.datetime.slice(0,10)<today);
  const base=day1?+day1.close+offset:d[i].close,q=parseFloat($("px").textContent),diff=(q||last.close)-base,sign=diff>=0?"+":"";
  el.textContent=sign+diff.toFixed(2)+"  ("+sign+(diff/base*100).toFixed(2)+"%)";
  el.style.color=diff>=0?"rgb(45,192,142)":"rgb(249,70,110)";
};
setInterval(paint,2000);
const font=()=>{
  if(!kc){setTimeout(font,500);return}
  const t={family:FONT};
  kc.setStyles({xAxis:{tickText:t},yAxis:{tickText:t},candle:{tooltip:{text:t},priceMark:{high:{textFamily:FONT},low:{textFamily:FONT},last:{text:t}}},indicator:{lastValueMark:{text:t},tooltip:{text:t}},crosshair:{horizontal:{text:t},vertical:{text:t}},overlay:{text:t,rectText:t}});
  kc.resize();
};
font();
if(document.fonts)Promise.all([400,500,600].map(w=>document.fonts.load(w+" 12px "+FONT,"กขA0"))).then(font).catch(()=>{});
})();

/* ui-v4 */
;(()=>{
const F=FONT,run=()=>{
  if(!kc){setTimeout(run,500);return}
  const text={family:F,size:11,marginLeft:8,marginRight:0,marginTop:6,marginBottom:0};
  kc.setStyles({candle:{tooltip:{text,custom:[{title:"O ",value:"{open}"},{title:"H ",value:"{high}"},{title:"L ",value:"{low}"},{title:"C ",value:"{close}"}]},
    priceMark:{high:{textFamily:F},low:{textFamily:F}}},indicator:{tooltip:{text}}});
  try{kc.setPaneOptions({id:"candle_pane",gap:{bottom:.2}})}catch(e){}
};
run();
})();

if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});

;(() => {
  const box = document.createElement('div');
  box.id = 'gsplash';
  box.style.cssText = 'position:fixed;inset:0;z-index:100;background:#101010;transition:opacity .4s';
  const c = document.createElement('canvas');
  const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1;
  c.width = w * d;
  c.height = h * d;
  c.style.cssText = 'width:100%;height:100%;display:block';
  const t = document.createElement('div');
  t.textContent = 'XAU/USD';
  t.style.cssText = 'position:absolute;top:45%;left:50%;transform:translateX(-50%);padding:10px 22px;border-radius:14px;background:rgba(16,16,16,.9);color:#f2c14e;font-size:28px;font-weight:600';
  box.append(c, t);
  document.body.append(box);
  const g = c.getContext('2d');
  g.scale(d, d);
  g.lineCap = 'round';
  const s = 6, k = Math.PI * 2 / 110;
  for (let n = 0; n < 16; n++) {
    const u = n / 15, z = u * 1.6, lift = -n * 2;
    const f = (x, y) => Math.sin(x * k) * Math.cos(y * k) + Math.sin(y * k) * Math.cos(z) + Math.sin(z) * Math.cos(x * k);
    g.beginPath();
    for (let y = -s; y < h + 40; y += s) {
      for (let x = -s; x < w + s; x += s) {
        const p = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
        const v = p.map(q => f(q[0], q[1]));
        const hit = [];
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          if ((v[i] > 0) !== (v[j] > 0)) {
            const r = v[i] / (v[i] - v[j]);
            hit.push([p[i][0] + (p[j][0] - p[i][0]) * r, p[i][1] + (p[j][1] - p[i][1]) * r + lift]);
          }
        }
        for (let i = 0; i + 1 < hit.length; i += 2) {
          g.moveTo(...hit[i]);
          g.lineTo(...hit[i + 1]);
        }
      }
    }
    g.strokeStyle = `hsl(42 75% ${10 + u * u * 40}%)`;
    g.lineWidth = 7;
    g.stroke();
  }
  setTimeout(() => {
    box.style.opacity = 0;
    setTimeout(() => box.remove(), 400);
  }, 1200);
})();

/* easy-drag */
;(() => {
  if (!kc) return;
  const REACH = 24;
  const ids = new Set();
  const make = kc.createOverlay.bind(kc);
  kc.createOverlay = (conf, pane) => {
    const id = make(conf, pane);
    [].concat(id).forEach(x => x && ids.add(x));
    return id;
  };

  const overlays = () => {
    const out = [];
    ids.forEach(id => {
      const o = kc.getOverlayById(id);
      if (o) out.push(o);
      else ids.delete(id);
    });
    return out;
  };

  const flat = ['horizontalStraightLine', 'planLine', 'zoneBand'];

  const find = (x, y) => {
    const list = overlays();
    let best = null, tap = null, off = false, oid = null;
    const offer = (d, tx, ty, rank) => {
      if (d > REACH) return;
      const cur = off ? tap : best;
      if (cur && !(rank < cur.rank || (rank === cur.rank && d < cur.d))) return;
      const c = { d, x: tx, y: ty, rank, off, id: oid };
      if (off) tap = c; else best = c;
    };
    list.forEach(o => {
      if (o.currentStep !== undefined && o.currentStep !== -1) return;
      if (o.visible === false || (o.lock && !o.gActive)) return;
      oid = o.id;
      off = !!o.gActive && !o.gActive();
      const points = o.points.map(p => kc.convertToPixel(p, { paneId: 'candle_pane', absolute: true }));
      if (flat.includes(o.name)) {
        points.forEach(p => offer(Math.abs(p.y - y), x, p.y, 1));
        return;
      }
      points.forEach(p => offer(Math.hypot(p.x - x, p.y - y), p.x, p.y, 0));
      const pairs = points.slice(1).map((p, i) => [points[i], p]);
      if (o.name === 'rect' && points.length === 2) {
        const [a, b] = points;
        pairs.length = 0;
        pairs.push([a, { x: b.x, y: a.y }], [{ x: b.x, y: a.y }, b], [b, { x: a.x, y: b.y }], [{ x: a.x, y: b.y }, a]);
      }
      pairs.forEach(([a, b]) => {
        let dx = b.x - a.x, dy = b.y - a.y;
        const length = dx * dx + dy * dy;
        if (!length) return;
        let k = ((x - a.x) * dx + (y - a.y) * dy) / length;
        k = o.name === 'rayLine' ? Math.max(0, k) : Math.max(0, Math.min(1, k));
        const tx = a.x + k * dx, ty = a.y + k * dy;
        offer(Math.hypot(tx - x, ty - y), tx, ty, 1);
      });
    });
    return best || tap;
  };

  const chart = $('chart');
  let grab = null, pick = null;
  const PANE = { paneId: 'candle_pane', absolute: true };

  const rectHandle = q => {
    const list = overlays();
    let best = null;
    list.forEach(o => {
      if (o.currentStep !== undefined && o.currentStep !== -1) return;
      if (o.lock || o.visible === false || (o.gActive && !o.gActive())) return;
      if (o.name === 'note') {
        const t = kc.convertToPixel(o.points[0], PANE), w = String(o.extendData || '').length * 9 + 48;
        if (Math.abs(q.x - t.x) <= w / 2 && q.y >= t.y - 40 && q.y <= t.y + 22) best = { id: o.id, i: 0, j: 0, d: 0, dx: t.x - q.x, dy: t.y - q.y, start: q, moved: false };
        return;
      }
      if (o.name !== 'rect' || o.points.length !== 2) return;
      const p = o.points.map(v => kc.convertToPixel(v, PANE));
      [[0, 0], [0, 1], [1, 0], [1, 1], [0, null], [1, null]].forEach(([i, j]) => {
        const x = p[i].x, y = j === null ? (p[0].y + p[1].y) / 2 : p[j].y, d = Math.hypot(x - q.x, y - q.y);
        if (d <= REACH && (!best || d < best.d)) best = { id: o.id, i, j, d, dx: x - q.x, dy: y - q.y, start: q, moved: false };
      });
    });
    return best;
  };
  const moveRect = (h, q) => {
    const o = kc.getOverlayById(h.id);
    if (!o || (!h.moved && Math.hypot(q.x - h.start.x, q.y - h.start.y) < 4)) return;
    h.moved = true;
    const r = kc.convertFromPixel([{ x: q.x + h.dx, y: q.y + h.dy }], PANE)[0];
    const points = o.points.map(p => ({ ...p }));
    if (r.dataIndex !== undefined) { points[h.i].dataIndex = r.dataIndex; delete points[h.i].timestamp; }
    if (h.j !== null && r.value !== undefined) points[h.j].value = r.value;
    window.gLoupeAt={...points[h.i],value:points[h.j===null?h.i:h.j].value};
    kc.overrideOverlay({ id: h.id, points });
  };

  const at = t => {
    const r = chart.getBoundingClientRect();
    return { x: t.clientX - r.left, y: t.clientY - r.top, pageX: t.pageX, pageY: t.pageY };
  };
  const shifted = q => ({ x: q.x + grab.dx, y: q.y + grab.dy, pageX: q.pageX + grab.dx, pageY: q.pageY + grab.dy });
  const block = e => {
    e.stopImmediatePropagation();
    if (e.cancelable) e.preventDefault();
  };
  const release = q => {
    const end = shifted(q); const id = grab.id; if (!grab.moved && id) setTimeout(() => { const o = kc.getOverlayById(id); if (o && o.onSelected) o.onSelected({ overlay: o }); }, 0);
    if (kc._chartEvent.mouseUpEvent) kc._chartEvent.mouseUpEvent(end);
    if (!grab.moved && kc._chartEvent.mouseClickEvent) kc._chartEvent.mouseClickEvent(end);
    grab = null;
    window.gGrab = false;
  };

  window.addEventListener('touchstart', e => {
    pick = null;
    if (grab || e.touches.length !== 1 || !chart.contains(e.target) || e.target.closest('#tools')) return;
    const bad = overlays().filter(o => o.currentStep !== undefined && o.currentStep !== -1);
    if (bad.length) say('ค้าง: ' + bad.map(o => o.name + ' ' + o.points.length + (o.id === window.gPendingId ? ' (pending)' : '')).join(', '));
    const q = at(e.touches[0]);
    const main = kc.getDom('candle_pane', 'main');
    if (!main || e.touches[0].clientX > main.getBoundingClientRect().right) return;
    const handle = rectHandle(q);
    if (handle) { grab = { handle }; window.gGrab = true; block(e); return; }
    const hit = find(q.x, q.y);
    if (!hit) return;
    if (window.gPending && window.gPending()) window.gCancel?.();
    if (hit.off) {
      pick = { id: hit.id, x: hit.x, y: hit.y, pageX: q.pageX + hit.x - q.x, pageY: q.pageY + hit.y - q.y, start: q };
      return;
    }
    grab = { id: hit.id, dx: hit.x - q.x, dy: hit.y - q.y, start: q, last: q, moved: false };
    window.gGrab = true;
    block(e);
    kc._chartEvent.mouseDownEvent(shifted(q));
  }, { capture: true, passive: false });

  window.addEventListener('touchmove', e => {
    if (pick) {
      const m = at(e.touches[0]);
      if (Math.hypot(m.x - pick.start.x, m.y - pick.start.y) > 8) pick = null;
    }
    if (!grab) return;
    block(e);
    const q = at(e.touches[0]);
    if (grab.handle) return moveRect(grab.handle, q);
    grab.last = q;
    if (!grab.moved && Math.hypot(q.x - grab.start.x, q.y - grab.start.y) < 4) return;
    grab.moved = true;
    kc._chartEvent.pressedMouseMoveEvent(shifted(q));
  }, { capture: true, passive: false });

  ['touchend', 'touchcancel'].forEach(name => window.addEventListener(name, e => {
    if (pick) {
      const t = pick;
      pick = null;
      if (name === 'touchend') setTimeout(() => {
        kc._chartEvent.mouseClickEvent(t);
        const o = kc.getOverlayById(t.id);
        if (o && o.onSelected) o.onSelected({ overlay: o });
      }, 0);
    }
    if (!grab) return;
    block(e);
    if (!grab.handle) return release(grab.last);
    const h = grab.handle, o = kc.getOverlayById(h.id);
    grab = null;
    window.gGrab = false;
    if (o && h.moved) o.onPressedMoveEnd({ overlay: o });
    else if (o && o.onSelected) o.onSelected({ overlay: o });
  }, { capture: true, passive: false }));
})();

/* bar-replay */
;(() => {
  const el = (tag, css, parent) => {
    const e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (parent) parent.append(e);
    return e;
  };
  const button = (parent, text, fn) => {
    const b = el('button', '', parent);
    b.textContent = text;
    b.onclick = fn;
    return b;
  };
  const bar = el('div', 'display:flex;flex-direction:column;gap:5px;max-height:52vh;overflow:auto;flex-shrink:0');
  bar.hidden = true;
  const info = el('div', 'font-size:13px;text-align:center;color:#f2c14e;white-space:pre-line', bar);
  const list = el('div', 'display:flex;flex-direction:column;gap:4px;max-height:100px;overflow:auto;flex-shrink:0', bar);
  const hint = el('div', 'font-size:13px;text-align:center;color:#f2c14e;min-height:18px;flex-shrink:0', bar);
  const tell = text => { hint.textContent = text; };
  const rows = [0, 1, 2, 3].map(() => {
    const r = el('div', 'flex-shrink:0', bar);
    r.className = 'seg';
    return r;
  });
  $('home').insertBefore(bar, $('tfbar'));
  info.style.cssText += ';flex:1;text-align:left;font-size:12px';
  info.hidden = true;
  $('mode').before(info);

  const SPEEDS = [[2000, '0.5x'], [1000, '1x'], [500, '2x'], [200, '5x'], [100, '10x']];
  const SPREADS = [0, 0.2, 0.5];
  let data = [], i = 0, timer = null, speed = 1, spread = 1;
  let orders = [], trades = [], selected = null, serial = 0;
  let lot = 0.01, auto = false, waiting = false, balance = 1000, startBalance = 1000;

  let history = [], session = [], showAll = false, focus = null, note = '';
  try { history = JSON.parse(localStorage.gold_trades) || []; } catch (e) {}
  const saveHistory = () => {
    try { localStorage.gold_trades = JSON.stringify(history.slice(-300)); } catch (e) {}
  };
  const BLUE = '#2f86ff', RED = '#ef5350';

  [['tradeMark', 3], ['tradeOpen', 2]].forEach(([name, totalStep]) => klinecharts.registerOverlay({
    name, totalStep, needDefaultPointFigure: false, needDefaultXAxisFigure: false, needDefaultYAxisFigure: false,
    createPointFigures: ({ coordinates: c, overlay: o }) => {
      if (!c.length) return [];
      const buy = o.extendData.buy;
      const arrow = (p, up) => {
        const d = up ? 1 : -1;
        const pts = [[0, 0], [8, 8], [4, 8], [4, 15], [-4, 15], [-4, 8], [-8, 8]];
        return {
          type: 'polygon', ignoreEvent: true,
          attrs: { coordinates: pts.map(q => ({ x: p.x + q[0], y: p.y + d * q[1] })) },
          styles: { style: 'stroke_fill', color: up ? BLUE : RED, borderColor: '#fff', borderSize: 1 }
        };
      };
      const out = [];
      if (c.length > 1) {
        out.push({ type: 'line', ignoreEvent: true, attrs: { coordinates: [c[0], c[1]] }, styles: { style: 'dashed', dashedValue: [4, 4], color: buy ? BLUE : RED } });
        out.push(arrow(c[1], !buy));
      }
      out.push(arrow(c[0], buy));
      return out;
    }
  }));

  const mark = (t, open) => kc.createOverlay({
    name: open ? 'tradeOpen' : 'tradeMark', groupId: 'marks', lock: true, extendData: { buy: t.buy },
    points: open ? [{ timestamp: t.te, value: t.e }] : [{ timestamp: t.te, value: t.e }, { timestamp: t.tx, value: t.x }]
  });

  const marks = () => {
    if (!kc) return;
    kc.removeOverlay({ groupId: 'marks' });
    const d = kc.getDataList();
    if (!d.length) return;
    const first = d[0].timestamp, last = window.gReplay ? clock : d[d.length - 1].timestamp + 1;
    const inside = t => t.te >= first && t.te < last;
    if (window.gReplay) {
      session.filter(t => inside(t) && t.tx < last).forEach(t => mark(t));
      orders.filter(o => !o.pending).forEach(o => mark(o, true));
    } else {
      (focus ? [focus] : showAll ? history : []).filter(inside).forEach(t => mark(t));
    }
  };

  const STEP = { '1min': 60, '5min': 300, '15min': 900, '30min': 1800, '1h': 3600, '4h': 14400, '132': 86400, '1week': 604800, '1month': 2678400, '3month': 7948800, '6month': 15811200, '12month': 31622400 };
  const stepOf = v => STEP[v] * 1000;
  let tf = '15min', clock = 0, loading = false, picking = false, token = 0;
  const busy = () => loading || picking;

  const unique = list => [...new Map(list.map(b => [b.timestamp, b])).values()].sort((a, b) => a.timestamp - b.timestamp);

  const fetchAt = async (v, at, ahead = 200 * stepOf(v)) => {
    const name = v === '132' ? '1day' : v;
    const shape = raw => raw.map(b => ({ timestamp: ts(b.datetime), open: +b.open + offset, high: +b.high + offset, low: +b.low + offset, close: +b.close + offset }))
      .filter(x => !/(min|[0-9]h)$/.test(v) || !closed(new Date(x.timestamp)) || (x.high - x.low >= 3 && !holiday(new Date(x.timestamp))));
    let old = [], recent = [];
    if (!/^(3|6|12)month$/.test(v)) {
      const before = new Date(at + ahead + 25200000).toISOString().slice(0, 19).replace('T', ' ');
      try { old = shape((await api('/api/old?tf=' + name + '&before=' + encodeURIComponent(before))).bars); } catch (e) {}
    }
    try {
      recent = shape(v === '132' ? (hist ? hist.bars : []) : (await api('/api/bars?tf=' + v + '&offline=1')).bars);
    } catch (e) {}
    old = unique(old);
    recent = unique(recent);
    if (!old.length) return recent;
    if (recent.length && old[old.length - 1].timestamp >= recent[0].timestamp) return unique([...old, ...recent]);
    return old;
  };

  const SINCE = { '1min': '2026-09-29', '5min': '2026-06-29', '15min': '2023-12-29', '30min': '2020-01-24', '1h': '2020-01-24', '4h': '2020-01-24', '132': '1970-01-05', '1week': '1970-01-05', '1month': '1970-01-01' };
  let extending = false;

  const extend = async () => {
    if (extending || !SINCE[tf]) return;
    extending = true;
    const mine = token, v = tf;
    try {
      const lastTime = data[data.length - 1].timestamp;
      for (let n = 1; n <= 8; n++) {
        const fresh = await fetchAt(v, lastTime, n * 1500 * stepOf(v));
        if (mine !== token || v !== tf || !window.gReplay || data[data.length - 1].timestamp !== lastTime) break;
        const more = fresh.filter(x => x.timestamp > lastTime);
        if (more.length) {
          data = data.concat(more);
          break;
        }
      }
    } finally {
      extending = false;
    }
  };

  const close = () => data[i - 1].close;
  const dirOf = o => o.buy ? 1 : -1;
  const exitPrice = (o, price) => price + (o.buy ? 0 : SPREADS[spread]);
  const profit = (o, price, size) => (price - o.e) * dirOf(o) * size * 100;
  const live = () => orders.filter(o => !o.pending);
  const floating = () => live().reduce((a, o) => a + profit(o, exitPrice(o, close()), o.lot), 0);
  const money = v => (v >= 0 ? '+$' : '-$') + Math.abs(v).toFixed(2);

  const settle = (o, price, size) => {
    const pl = profit(o, price, size);
    balance += pl;
    trades.push(pl);
    const record = { buy: o.buy, lot: size, e: o.e, x: price, te: o.te, tx: data[i - 1].timestamp, pl, tf: view, r: pl / (o.risk * size * 100) };
    history.push(record);
    session.push(record);
    saveHistory();
    o.lot = Math.round((o.lot - size) * 100) / 100;
    if (o.lot < 0.01) {
      orders = orders.filter(x => x !== o);
      if (selected === o) selected = orders[orders.length - 1] || null;
    }
  };

  const lines = () => {
    kc.removeOverlay({ groupId: 'replay' });
    const line = (o, key, name, color, movable) => {
      const conf = {
        name: 'planLine', groupId: 'replay', extendData: '#' + o.id + ' ' + name, lock: !movable,
        points: [{ value: o[key] }], styles: { line: { color, size: movable ? 2 : 1 } },
        onRightClick: () => true,
        onSelected: () => false
      };
      if (movable) {
        conf.onPressedMoveStart = () => { pause(); return false; };
        conf.onPressedMoveEnd = e => {
          const value = e.overlay.points[0].value;
          setTimeout(() => move(o, key, value), 0);
          return false;
        };
      }
      kc.createOverlay(conf);
    };
    orders.forEach(o => {
      const on = o === selected;
      line(o, 'e', (o.pending ? 'Pending ' : '') + (o.buy ? 'BUY' : 'SELL'), '#6d4fc2', on && o.pending);
      if (!on) return;
      line(o, 's', 'SL', '#b3261e', true);
      line(o, 't', 'TP', '#0b7a75', true);
    });
    marks();
  };

  const move = (o, key, value) => {
    if (!orders.includes(o)) return;
    if (key === 'e') {
      const shift = value - o.e;
      o.e = value;
      o.s += shift;
      o.t += shift;
      o.up = value > close();
    } else {
      const base = o.pending ? o.e : close();
      const side = (value - base) * dirOf(o);
      if (key === 's' ? side < 0 : side > 0) o[key] = value;
      else tell(key === 's' ? 'SL ต้องอยู่ฝั่งขาดทุน' : 'TP ต้องอยู่ฝั่งกำไร');
      if (o.pending) o.risk = Math.abs(o.e - o.s);
    }
    lines();
    paint();
  };

  const paint = () => {
    const f = floating();
    info.textContent = 'Balance $' + balance.toFixed(2) + ' · Floating ' + money(f) + '\n' + (tfs.find(b => b.dataset.v === tf)?.textContent || tf) + ' · ' + new Date(data[i - 1].timestamp).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' });
    if (note) {
      tell(note);
      note = '';
    }
    sellButton.textContent = 'SELL ' + close().toFixed(2);
    buyButton.textContent = 'BUY ' + (close() + SPREADS[spread]).toFixed(2);
    list.textContent = '';
    orders.forEach(o => {
      const row = el('div', 'display:flex;gap:4px;flex-shrink:0', list);
      const pl = o.pending ? 0 : profit(o, exitPrice(o, close()), o.lot);
      const b = button(row, '#' + o.id + (o.buy ? ' BUY ' : ' SELL ') + o.lot.toFixed(2) + ' @' + o.e.toFixed(2) + ' · ' + (o.pending ? 'รอราคา' : money(pl)), () => {
        selected = o;
        lines();
        paint();
      });
      b.style.cssText = 'flex:1;min-height:44px;font-size:12px;color:' + (o.pending ? '#a3a3a3' : pl >= 0 ? '#2dc08e' : '#f92855') + (o === selected ? ';box-shadow:inset 0 0 0 1px #f2c14e' : '');
      if (!o.pending && o.lot >= 0.02) {
        button(row, '½', () => {
          settle(o, exitPrice(o, close()), Math.floor(o.lot * 50) / 100);
          lines();
          paint();
        }).style.cssText = 'width:44px;min-height:44px';
      }
      button(row, '✕', () => {
        if (o.pending) {
          orders = orders.filter(x => x !== o);
          if (selected === o) selected = orders[orders.length - 1] || null;
        } else settle(o, exitPrice(o, close()), o.lot);
        lines();
        paint();
      }).style.cssText = 'width:44px;min-height:44px';
    });
    lotButton.textContent = auto ? 'lot Auto Risk' : 'lot ' + lot.toFixed(2);
    spreadButton.textContent = 'spread ' + SPREADS[spread];
    waitButton.classList.toggle('on', waiting);
  };

  const pause = () => {
    clearInterval(timer);
    timer = null;
    playButton.textContent = '▶';
  };

  const next = () => {
    if (busy()) return;
    if (data.length - i < 50) extend();
    if (i >= data.length) {
      if (extending) return;
      pause();
      tell('หมดข้อมูลแล้ว');
      return;
    }
    const c = data[i++];
    clock = Math.max(clock, c.timestamp + stepOf(tf));
    kc.updateData(c);
    let changed = false;
    orders.slice().forEach(o => {
      let fresh = false;
      if (o.pending) {
        if (!(o.up ? c.high >= o.e : c.low <= o.e)) return;
        const fill = o.up ? Math.max(c.open, o.e) : Math.min(c.open, o.e);
        const shift = fill - o.e;
        o.e = fill;
        o.s += shift;
        o.t += shift;
        o.pending = false;
        o.te = c.timestamp;
        fresh = changed = true;
      }
      const ask = o.buy ? 0 : SPREADS[spread];
      const sl = o.buy ? c.low <= o.s : c.high + ask >= o.s;
      const tp = !fresh && (o.buy ? c.high >= o.t : c.low + ask <= o.t);
      if (sl) {
        const price = fresh ? o.s : o.buy ? Math.min(c.open, o.s) : Math.max(c.open + ask, o.s);
        note = '#' + o.id + ' ชน SL';
        settle(o, price, o.lot);
        changed = true;
      } else if (tp) {
        const price = o.buy ? Math.max(c.open, o.t) : Math.min(c.open + ask, o.t);
        note = '#' + o.id + ' ชน TP';
        settle(o, price, o.lot);
        changed = true;
      }
    });
    if (changed) lines();
    paint();
  };

  const trade = buy => {
    if (busy()) return;
    const d = buy ? 1 : -1;
    const a = atrOf(data.slice(0, i), i - 1) || 5;
    const e = waiting ? close() - d * a : close() + (buy ? SPREADS[spread] : 0);
    let size = lot;
    if (auto) {
      const risk = balance * (parseFloat(cfg.risk) || 1) / 100;
      size = Math.floor(risk / (2 * a * 100) * 100) / 100;
      if (size < 0.01) {
        tell('ทุนไม่พอสำหรับ 0.01 lot ตาม % เสี่ยง');
        return;
      }
    }
    const o = { id: ++serial, buy, e, s: e - d * 2 * a, t: e + d * 4 * a, lot: size, pending: waiting, up: e > close(), te: data[i - 1].timestamp };
    o.risk = Math.abs(o.e - o.s);
    orders.push(o);
    selected = o;
    waiting = false;
    lines();
    paint();
  };

  window.gReplayBalance = () => balance;

  window.gReplayOpen = p => {
    if (busy()) return;
    const market = close() + (p.buy ? SPREADS[spread] : 0);
    const pending = Math.abs(p.e - market) >= 0.5;
    const e = pending ? p.e : market;
    if (p.buy ? !(p.s < e && e < p.t) : !(p.t < e && e < p.s)) {
      tell('SL หรือ TP อยู่ผิดฝั่งของราคาเข้า');
      return;
    }
    const o = { id: ++serial, buy: p.buy, e, s: p.s, t: p.t, lot: p.lot, pending, up: e > close(), te: data[i - 1].timestamp };
    o.risk = Math.abs(o.e - o.s);
    orders.push(o);
    selected = o;
    lines();
    paint();
  };

  const closeAll = () => {
    live().forEach(o => settle(o, exitPrice(o, close()), o.lot));
    orders = [];
    selected = null;
    lines();
  };

  const report = save => {
    const wins = trades.filter(v => v > 0), losses = trades.filter(v => v <= 0);
    const sum = a => a.reduce((x, y) => x + y, 0);
    let peak = startBalance, equity = startBalance, drop = 0;
    trades.forEach(v => {
      equity += v;
      peak = Math.max(peak, equity);
      drop = Math.max(drop, peak - equity);
    });
    let past = [];
    try { past = JSON.parse(localStorage.gold_replay) || []; } catch (e) {}
    sheet('Session Summary', [
      ['Net P/L', money(sum(trades))],
      ['Closed Trades', String(trades.length)],
      ['Win rate', trades.length ? Math.round(wins.length / trades.length * 100) + '%' : '-'],
      ['Avg Win', wins.length ? money(sum(wins) / wins.length) : '-'],
      ['Avg Loss', losses.length ? money(sum(losses) / losses.length) : '-'],
      ['Profit factor', sum(losses) < 0 ? (sum(wins) / -sum(losses)).toFixed(2) : '-'],
      ['Max Drawdown', '$' + drop.toFixed(2)]
    ], past.length ? ['Previous: ' + past.slice(-5).map(money).join(' , ')] : [], [['Close', closeSheet]]);
    if (!save) return;
    try { localStorage.gold_replay = JSON.stringify([...past, sum(trades)].slice(-20)); } catch (e) {}
  };

  function stop() {
    if (!window.gReplay) return;
    pause();
    orders = [];
    selected = null;
    kc.removeOverlay({ groupId: 'replay' });
    window.gReplay = false;
    kc.removeOverlay({ groupId: 'rpcut' });
    window.gDrawSandbox(false);
    bar.hidden = true;
    picker(false);
    startPage.style.display = 'none';
    focus = null;
    redraw();
    document.querySelector('.price').style.display = '';
    info.hidden = true;
    loading = picking = false;
    token++;
    shown = '';
    zones();
  }

  const exit = () => {
    closeSheet();
    closeAll();
    stop();
    loadBars();
    if (trades.length) report(true);
    trades = [];
  };

  const jump = at => {
    pause();
    data = unique(data);
    i = Math.min(data.length, Math.max(1, at));
    clock = data[i - 1].timestamp + stepOf(tf);
    kc.applyNewData(data.slice(0, i), false);
    redraw();
    lines();
    paint();
  };

  const switchTf = async v => {
    if (v === tf) return;
    pause();
    cut(null);
    const mine = ++token, from = tf;
    loading = true;
    tell('กำลังโหลด...');
    const fresh = await fetchAt(v, clock);
    if (mine !== token || !window.gReplay) return;
    loading = false;
    let k = 0;
    while (k < fresh.length && fresh[k].timestamp + stepOf(v) <= clock) k++;
    if (k < 30 || fresh[fresh.length - 1].timestamp + 345600000 + stepOf(v) < clock) {
      tell('TF นี้ไม่มีข้อมูลช่วงเวลานี้');
      const tab = document.querySelector('[data-v="' + from + '"]');
      if (tab) tab.click();
      return;
    }
    const parts = unique(data.slice(0, i)).filter(x => fresh[k] && x.timestamp >= fresh[k].timestamp && x.timestamp < clock);
    if (parts.length) {
      fresh.splice(k, 0, {
        timestamp: fresh[k].timestamp, open: parts[0].open, close: parts[parts.length - 1].close,
        high: Math.max(...parts.map(x => x.high)), low: Math.min(...parts.map(x => x.low))
      });
      k++;
    }
    tf = v;
    data = fresh;
    i = k;
    kc.applyNewData(data.slice(0, i), false);
    redraw();
    lines();
    paint();
    tell('');
  };

  const goDate = async value => {
    const at = Date.parse(value + ':00+07:00');
    if (!at) {
      tell('เลือกวันเวลาก่อน');
      return false;
    }
    if (orders.length) {
      tell('ปิดไม้ก่อน');
      return false;
    }
    pause();
    const mine = ++token;
    loading = true;
    picking = false;
    tell('กำลังโหลด...');
    const fresh = await fetchAt(tf, at);
    if (mine !== token || !window.gReplay) return;
    loading = false;
    const k = fresh.filter(x => x.timestamp <= at).length;
    if (k < 30 || at - fresh[k - 1].timestamp > 345600000 + stepOf(tf)) {
      tell('ไม่มีข้อมูลช่วงนั้น');
      return false;
    }
    data = fresh;
    note = '';
    session = [];
    jump(k);
    tell('');
    return true;
  };

  const randomStart = async () => {
    picker(false);
    note = '';
    if (!SINCE[tf]) {
      jump(30 + Math.floor(Math.random() * Math.max(1, data.length - 90)));
      return;
    }
    const from = Date.parse(SINCE[tf] + 'T00:00:00+07:00') + 200 * stepOf(tf);
    const to = Date.now() - 500 * stepOf(tf);
    for (let n = 0; n < 5 && window.gReplay; n++) {
      const at = from + Math.random() * Math.max(0, to - from);
      if (await goDate(new Date(at + 25200000).toISOString().slice(0, 16))) return;
    }
  };

  const pick = () => {
    if (orders.length) {
      tell('ปิดไม้ก่อน');
      return;
    }
    if (loading) return;
    pause();
    data = unique(data);
    kc.applyNewData(data, false);
    kc.setBarSpace(8);
    redraw();
    picker(true);
  };

  let tap = null;
  $('chart').addEventListener('pointerdown', e => { tap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  $('chart').addEventListener('pointerup', e => {
    if (!window.gReplay || !picking || !tap) return;
    if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10 || Date.now() - tap.t > 600) return;
    const rect = kc.getDom('candle_pane', 'main').getBoundingClientRect();
    if (e.clientX > rect.right || e.clientY > rect.bottom) return;
    const found = kc.convertFromPixel([{ x: e.clientX - rect.left, y: e.clientY - rect.top }], { paneId: 'candle_pane' });
    const index = (Array.isArray(found) ? found[0] : found).dataIndex;
    if (index === undefined) return;
    cut(Math.max(29, Math.min(data.length - 1, index)));
    tell('แตะแท่งอื่นเพื่อเปลี่ยน หรือกด Start Here');
  }, true);

  const start = () => {
    stop();
    const all = kc ? kc.getDataList().slice() : [];
    if (all.length < 60) {
      tell('แท่งกราฟยังไม่พอ');
      return;
    }
    const right = kc.getVisibleRange ? kc.getVisibleRange().to : all.length;
    data = all;
    tf = view;
    loading = picking = false;
    token++;
    orders = [];
    trades = [];
    selected = null;
    serial = 0;
    waiting = false;
    session = [];
    note = '';
    focus = null;
    startBalance = balance = parseFloat(cfg.bal) || 1000;
    window.gReplay = true;
    window.gDrawSandbox(true);
    closeSheet();
    $('panel').hidden = true;
    $('menu').classList.remove('on');
    kc.removeOverlay({ groupId: 'zone' });
    document.querySelector('.price').style.display = 'none';
    info.hidden = false;
    bar.hidden = false;
    jump(right < all.length - 1 ? Math.max(30, right) : Math.max(30, all.length - 100));
  };

  const sellButton = button(rows[0], 'SELL', () => trade(false));
  button(rows[0], '−', () => { auto = false; lot = Math.max(0.01, Math.round((lot - 0.01) * 100) / 100); paint(); });
  const lotButton = button(rows[0], 'lot 0.01', () => { auto = !auto; paint(); });
  button(rows[0], '+', () => { auto = false; lot = Math.round((lot + 0.01) * 100) / 100; paint(); });
  const buyButton = button(rows[0], 'BUY', () => trade(true));
  sellButton.style.cssText = 'flex:2;background:#ef5350;color:#fff';
  buyButton.style.cssText = 'flex:2;background:#2f86ff;color:#fff';

  rows[0].classList.add('rp-trade');
  rows[1].classList.add('rp-ctl');
  bar.classList.add('rp-bar');
  rows[2].classList.add('rp-more');
  rows[3].classList.add('rp-more');
  button(rows[1], '◀', () => {
    if (orders.length || trades.length) {
      tell('มีไม้แล้ว ถอยไม่ได้');
      return;
    }
    if (loading) return;
    pause();
    tell('');
    jump(Math.max(30, i - 1));
  });
  const playButton = button(rows[1], '▶', () => {
    if (timer) {
      pause();
      return;
    }
    tell('');
    playButton.textContent = '⏸';
    timer = setInterval(next, SPEEDS[speed][0]);
  });
  button(rows[1], '+1', () => { pause(); tell(''); next(); });
  const speedButton = button(rows[1], '1x', () => {
    speed = (speed + 1) % SPEEDS.length;
    speedButton.textContent = SPEEDS[speed][1];
    if (timer) {
      pause();
      playButton.onclick();
    }
  });
  const moreButton = button(rows[1], 'More', () => {
    rows[2].hidden = rows[3].hidden = !rows[2].hidden;
    moreButton.classList.toggle('on', !rows[2].hidden);
  });
  button(rows[1], 'Exit', exit);

  const waitButton = button(rows[2], 'Pending', () => {
    waiting = !waiting;
    tell(waiting ? 'กด BUY หรือ SELL แล้วลากเส้นไปราคาที่ต้องการ' : '');
    paint();
  });
  button(rows[2], 'Break Even', () => {
    const o = selected;
    if (!o || o.pending) {
      tell('เลือกไม้ที่ถืออยู่ก่อน');
      return;
    }
    move(o, 's', o.e);
  });
  button(rows[2], 'Close All', () => { closeAll(); paint(); });
  const spreadButton = button(rows[3], 'spread 0.2', () => { spread = (spread + 1) % SPREADS.length; paint(); });
  button(rows[3], 'History', () => { pause(); openHistory(); });
  button(rows[3], 'Start Point', () => openStart());
  rows[2].hidden = rows[3].hidden = true;

  const banner = el('div', 'flex-shrink:0', bar);
  banner.className = 'seg';
  banner.hidden = true;

  const picker = on => {
    picking = on;
    cut(null);
    banner.hidden = !on;
    list.hidden = rows[0].hidden = rows[1].hidden = on;
    rows[2].hidden = rows[3].hidden = true;
    moreButton.classList.toggle('on', false);
    tell(on ? 'เลื่อนกราฟ แล้วแตะแท่งที่จะเริ่ม' : '');
  };
  button(banner, 'Cancel', () => {
    picker(false);
    jump(i);
  });

  klinecharts.registerOverlay({
    name: 'rpCut', totalStep: 2, needDefaultPointFigure: false, needDefaultXAxisFigure: false, needDefaultYAxisFigure: false,
    createPointFigures: ({ coordinates: c, bounding: b }) => {
      if (!c.length) return [];
      const x = c[0].x + 4;
      return [
        { type: 'rect', ignoreEvent: true, attrs: { x, y: 0, width: Math.max(0, b.width - x), height: b.height }, styles: { style: 'fill', color: 'rgba(16,16,16,.72)' } },
        { type: 'line', ignoreEvent: true, attrs: { coordinates: [{ x, y: 0 }, { x, y: b.height }] }, styles: { color: 'rgb(242,193,78)', size: 2 } }
      ];
    }
  });
  let chosen = null;
  const goButton = button(banner, 'Start Here', () => {
    const k = chosen;
    if (k === null) return;
    picker(false);
    note = '';
    session = [];
    jump(k + 1);
    tell('');
  });
  const cut = k => {
    chosen = k;
    goButton.disabled = k === null;
    goButton.style.opacity = k === null ? .4 : 1;
    kc.removeOverlay({ groupId: 'rpcut' });
    if (k !== null) kc.createOverlay({ name: 'rpCut', groupId: 'rpcut', lock: true, points: [{ timestamp: data[k].timestamp, value: data[k].close }] });
  };
  banner.classList.add('rp-go');

  const startPage = el('div', 'position:fixed;left:0;right:0;bottom:0;z-index:40;background:#1a1a1a;border-radius:16px 16px 0 0;padding:14px;display:none;flex-direction:column;gap:8px', document.body);
  const closeStart = () => { startPage.style.display = 'none'; };
  el('div', 'font-size:18px;font-weight:600', startPage).textContent = 'Replay Start Point';
  button(startPage, 'Pick on Chart', () => { closeStart(); pick(); });
  button(startPage, 'Random Date', () => { closeStart(); randomStart(); });
  el('div', 'font-size:13px;color:#a3a3a3', startPage).textContent = 'หรือระบุวันเวลา (เวลาไทย)';
  const dateInput = el('input', 'width:100%;min-height:48px;font-size:16px', startPage);
  dateInput.type = 'datetime-local';
  button(startPage, 'Go to Date', () => { closeStart(); goDate(dateInput.value); });
  button(startPage, 'Close', closeStart);
  const range = el('div', 'font-size:12px;color:#a3a3a3;text-align:center', startPage);

  const openStart = () => {
    if (orders.length) {
      tell('ปิดไม้ให้หมดก่อน');
      return;
    }
    if (loading) return;
    pause();
    range.textContent = SINCE[tf] ? 'TF นี้มีข้อมูลตั้งแต่ ' + SINCE[tf] : '';
    dateInput.min = SINCE[tf] ? SINCE[tf] + 'T00:00' : '';
    startPage.style.display = 'flex';
  };

  const page = el('div', 'position:fixed;inset:0;z-index:40;background:#101010;overflow:auto;padding:10px;display:none', document.body);

  const hidePage = () => { page.style.display = 'none'; };

  const stamp = t => new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

  const openHistory = () => {
    page.textContent = '';
    page.style.display = 'block';
    const total = history.reduce((a, t) => a + t.pl, 0);
    el('div', 'font-size:18px;font-weight:600;margin-bottom:4px', page).textContent = 'Order History';
    el('div', 'color:#f2c14e;margin-bottom:8px', page).textContent = history.length + ' trades · Total ' + money(total) + (history.length ? ' · Win ' + Math.round(history.filter(t => t.pl > 0).length / history.length * 100) + '%' : '') + rText(history.map(t => t.r));
    const top = el('div', 'margin-bottom:8px', page);
    top.className = 'seg';
    button(top, 'Close', hidePage);
    if (window.gReplay) {
      button(top, 'Session Summary', () => { hidePage(); report(false); });
    } else {
      button(top, showAll ? 'Hide Arrows' : 'Show All', () => { showAll = !showAll; focus = null; marks(); hidePage(); });
    }
    button(top, 'Clear History', () => {
      if (!confirm('ลบประวัติทั้งหมด?')) return;
      history = [];
      session = [];
      focus = null;
      saveHistory();
      marks();
      openHistory();
    });
    history.slice().reverse().forEach(t => {
      const row = button(page, '', () => show(t));
      row.style.cssText = 'display:flex;justify-content:space-between;gap:8px;text-align:left;margin-bottom:4px;min-height:52px;font-size:13px';
      const left = el('span', 'white-space:pre-line', row);
      left.textContent = 'XAUUSD ' + (t.buy ? 'buy ' : 'sell ') + t.lot.toFixed(2) + '\n' + t.e.toFixed(2) + ' → ' + t.x.toFixed(2);
      const right = el('span', 'text-align:right;white-space:pre-line;color:' + (t.pl >= 0 ? BLUE : RED), row);
      right.textContent = money(t.pl) + '\n' + stamp(t.tx);
    });
  };

  const show = t => {
    hidePage();
    closeSheet();
    $('panel').hidden = true;
    $('menu').classList.remove('on');
    const go = () => {
      marks();
      kc.scrollToTimestamp(t.tx);
    };
    if (window.gReplay) {
      if (t.tx > data[i - 1].timestamp) {
        tell('จุดนี้อยู่หลังเวลาที่กำลังเล่น');
        return;
      }
      if (!session.includes(t)) session.push(t);
      go();
      return;
    }
    focus = t;
    const tab = document.querySelector('[data-v="' + t.tf + '"]');
    if (tab && view !== t.tf) tab.click();
    setTimeout(go, 1200);
  };

  const baseRedraw = redraw;
  redraw = () => {
    baseRedraw();
    marks();
  };

  const historyButton = document.createElement('button');
  historyButton.textContent = 'Order History';
  historyButton.onclick = openHistory;
  $('levelsbtn').after(historyButton);

  const entry = document.createElement('button');
  entry.textContent = 'Replay';
  entry.onclick = start;
  $('levelsbtn').after(entry);

  document.querySelectorAll('[data-v]').forEach(t => t.addEventListener('click', () => {
    if (window.gReplay) switchTf(t.dataset.v);
  }, true));
  $('mode').addEventListener('click', () => {
    if (!window.gReplay) return;
    closeAll();
    stop();
    trades = [];
  }, true);
})();

(()=>{
 const box=$("tbox"),grid=$("dgrid");document.body.append(box);
 const I={waveABCD:"M3 19l6-10 5 5 7-10",waveHarm:"M2 18l5-12 4 8 5-9 6 13M2 18h20",waveGartley:"M2 19l5-13 4 8 4-6 7 8",waveBat:"M2 19l5-13 4 6 4-4 7 9",waveButterfly:"M2 15l5-10 4 8 4-6 7 14",waveCrab:"M2 14l5-10 4 6 4-5 7 16",waveCypher:"M2 18l5-9 4 5 5-11 6 11",horizontalStraightLine:"M2 12h20",hray:"M5 12h17M5 10v4",segment:"M5 19L19 5",rayLine:"M4 20L22 2M9 15v.1",priceChannelLine:"M3 15L15 3M9 21L21 9",
  fibonacciLine:"M4 5h16M4 10h16M4 14h16M4 19h16",fibExt:"M4 9l6-5M4 13h16M4 17h16M4 21h16",elliott:"M2 19l5-8 4 4 5-10 6 6",waveABC:"M3 6l6 12 5-8 7 10",
  waveWXY:"M3 7l6 10 6-7 6 9",ewAB:"M3 4l8 14M11 9h10M11 13h10",ewABC:"M2 5l6 13 6-8M14 15h8M14 19h8",neoA:"M3 20L11 4M11 4l5 9M16 13h5",neoAB:"M3 4l8 14M11 9h10M11 13h10",neoABC:"M2 5l6 13 6-8M14 15h8M14 19h8",waveWXYXZ:"M2 6l4 9 4-5 4 8 3-4 5 6",wavePImpulse:"M2 19l5-8 4 4 5-10 6 6",wavePABC:"M3 6l6 12 5-8 7 10",wavePTri:"M2 4l5 16 5-13 4 10 4-6 2 3",waveDiagL:"M3 20l5-11 2 6 5-9 1 5 5-7",waveDiagE:"M3 20l5-13 2 8 5-9 1 5 4-5",waveDiametric:"M2 14l3-5 3 7 3-12 3 15 3-11 3 8 2-4",waveSymmetrical:"M2 15l2-7 3 9 2-9 3 9 2-9 3 9 2-9 3 7",waveABCDE:"M2 4l5 16 5-13 4 10 4-6 2 3",path:"M3 18l6-7 5 4 7-10M15 5h6v6",
  rect:"M4 6h16v12H4z",circle:"M12 3a9 9 0 100 18 9 9 0 100-18M12 12v.1",ruler:"M4 4h16v16H4zM12 17V7M9 10l3-3 3 3",longPos:"M4 4h16v16H4zM4 15h16M12 12V7M9 10l3-3 3 3",shortPos:"M4 4h16v16H4zM4 9h16M12 12v5M9 14l3 3 3-3",note:"M5 5h14M12 5v14",
  stop:"M3 17h18M12 4v9M8 9l4 4 4-4",tp:"M3 19h18M12 15V4M8 8l4-4 4 4",sr:"M3 7h18M3 17h18",zone:"M3 8h18v8H3z"};
 let fav=["horizontalStraightLine","segment","fibonacciLine","elliott","rect"],tab="fav";
 try{fav=JSON.parse(localStorage.gold_drawfav)||fav}catch(e){}
 const cards=[...grid.querySelectorAll("button")],subs=[...grid.querySelectorAll(".dsub")],key=b=>b.dataset.key||b.dataset.tool||b.dataset.role;
 const show=()=>{const st=box.querySelector(".dstyle");st.hidden=!["style","fib","wave"].includes(tab);[...st.children].forEach(n=>n.hidden=!(n.id==="dpreset"?tab==="fib":n.id==="ddeg"?tab==="wave":n.id==="dapply"?tab==="style"||tab==="fib":tab==="style"));cards.forEach(b=>{const on=fav.includes(key(b));b.hidden=tab==="fav"?!on:b.dataset.cat!==tab;b.querySelector("i").textContent=on?"★":""});subs.forEach(s=>s.hidden=tab!==s.dataset.sub);let run=[];const flush=()=>{if(run.length%2)run[run.length-1].classList.add("wide");run=[]};[...grid.children].forEach(n=>{n.classList.remove("wide");if(n.hidden)return;if(n.tagName==="BUTTON")run.push(n);else flush()});flush();
  box.querySelectorAll("[data-tab]").forEach(t=>t.classList.toggle("sel",t.dataset.tab===tab))};
 let held=false,timer=0;
 const drop=()=>clearTimeout(timer);
 ["pointerup","pointercancel","pointerleave"].forEach(n=>cards.forEach(b=>b.addEventListener(n,drop)));
 grid.addEventListener("scroll",drop);box.addEventListener("scroll",drop);
 grid.addEventListener("click",e=>{if(held){held=false;e.stopPropagation()}},true);
 grid.addEventListener("contextmenu",e=>e.preventDefault());
 cards.forEach(b=>{
  b.addEventListener("pointerdown",()=>{held=false;drop();timer=setTimeout(()=>{held=true;const k=key(b);fav=fav.includes(k)?fav.filter(x=>x!==k):[...fav,k];try{localStorage.gold_drawfav=JSON.stringify(fav)}catch(x){}show()},550)});
  b.insertAdjacentHTML("afterbegin",'<i></i><svg viewBox="0 0 24 24"><path d="'+I[b.dataset.tool||b.dataset.role]+'"/></svg>');
 });
 box.querySelectorAll("[data-tab]").forEach(t=>t.onclick=()=>{tab=t.dataset.tab;show()});
 $("dclose").onclick=()=>$("tmain").click();
 $("dapply").onclick=()=>window.gDrawStyle&&window.gDrawStyle();
 show();
})();

function fibCfg(k){
  const on=k==="ext"?[0,.328,.618,1,1.414,1.618,2,3]:[0,.333,.382,.5,.618,.81,1,1.236,1.382,1.618];
  const def={line:"dotted",extend:true,price:true,level:true,left:false,flip:false,size:12,
    levels:(k==="ext"?on:[0,.236,.333,.382,.5,.618,.786,.81,.886,.942,1,1.236,1.382,1.618,2,2.618,3,3.618,4]).map(r=>
      [r,k==="ext"?"#ffffff":r===.618?"#00ff00":r===1.618&&k==="ret"?"#ff1744":"#ffffff",on.includes(r)])};
  try{return{...def,...JSON.parse(localStorage[(k==="ext"?"gold_fib2_":"gold_fib_")+k])}}catch(e){return def}
}
function fibHit(set,ext,c,v,w,y,o){
  const pb=set==="pb",pc=set==="pc",nw=set==="nw",na=set==="na",lv=na?[.236,.382,.5,.618,1]:pb?[.382,.5,.618,.786,.9,1,1.236,1.382]:pc?[.618,1,1.236,1.618]:ext?(nw?[.618,1,1.382,1.618,2.618]:[1,1.618,2.618]):(nw?[.382,.618,.81,1,1.236,1.382,1.618,2.618]:[.236,.382,.5,.618,.786]);
  const col={.236:"#80deea",.382:"#42a5f5",.5:"#ab47bc",.618:"#f2c14e",.786:"#ff9800",.81:"#ff9800",.9:"#2dc08e",1:"#2dc08e",1.236:"#ec407a",1.382:"#ff7043",1.618:"#f92855",2.618:"#d500f9"};
  const note=pb?{.382:" Zigzag",.786:" Zigzag max",.9:" Flat",1.236:" Expanded"}:pc?{.618:" สั้น",1:" C=A",1.618:" ยาว"}:nw&&!ext?{.618:" Weak B",.81:" Normal B",1:" Strong B",1.382:" Running"}:nw?{.618:" Failure C",1:" Equal C",1.382:" Strong C",1.618:" Extended C",2.618:" Elongated C"}:{};
  const d=window.gKc?window.gKc.getDataList():[],last=o.points[ext?2:1]?.dataIndex??d.length;
  const x=ext?c[2].x:Math.min(c[0].x,c[1].x),base=ext?v[2]:v[1],size=ext?v[1]-v[0]:v[0]-v[1],up=size>0;
  let count=0;
  const out=lv.flatMap(r=>{
    const price=base+size*r,py=y.convertToPixel(price);
    let hit=-1;for(let i=Math.max(0,Math.round(last)+1);i<d.length;i++)if(up?d[i].high>=price:d[i].low<=price){hit=i;break}
    const done=hit>=0,color=done?col[r]:"rgba(156,156,156,.6)";if(done)count++;
    const f=[{type:"line",attrs:{coordinates:[{x,y:py},{x:w,y:py}]},styles:{style:done?"solid":"dashed",dashedValue:[3,4],size:done?2:1,color}},
      {type:"text",ignoreEvent:true,attrs:{x:w-4,y:py,text:(done?"✓ ":"")+(r*100).toFixed(1)+(note[r]||"")+" · "+price.toFixed(2),align:"right",baseline:"bottom"},styles:{color,size:11,backgroundColor:"transparent"}}];
    if(done)f.push({type:"circle",ignoreEvent:true,attrs:{x:window.gKc.convertToPixel({dataIndex:hit},{paneId:"candle_pane"}).x,y:py,r:5},styles:{style:"stroke_fill",color,borderColor:"white",borderSize:1}});
    return f;
  });
  const kind=b=>b<=.786?"Zigzag":b<.9?"ก้ำกึ่ง":b<=1.05?"Regular Flat":"Expanded/Running";
  let info="";
  if(pb){let m=0;for(let i=Math.max(0,Math.round(last)+1);i<d.length;i++)m=Math.max(m,(up?d[i].high-base:base-d[i].low)/Math.abs(size));info=" · B สูงสุด "+(m*100).toFixed(1)+"% "+kind(m)}
  if(pc){const b=(v[1]-v[2])/(v[1]-v[0]);info=" · B "+(b*100).toFixed(1)+"% "+kind(b)}
  out.push({type:"line",attrs:{coordinates:c},styles:{style:"dashed",size:1,color:"rgba(156,156,156,.8)"}},
    {type:"text",ignoreEvent:true,attrs:{x:c[0].x,y:c[0].y,text:({pb:"Principle B",pc:"Principle C",na:"NeoWave A"}[set]||(nw?"NeoWave Hit":"Principle Hit"))+" · ชนแล้ว "+count+"/"+lv.length+info,align:"center",baseline:"bottom"},styles:{color:"white",size:11,backgroundColor:"rgba(23,23,23,.85)"}});
  return out;
}
function fibFigures(k,c,v,w,y,o){
  const g=fibCfg(k),ext=k==="ext";
  const x=ext?c[0].x:Math.min(c[0].x,c[1].x),end=g.extend?w:Math.max(...c.map(q=>q.x));
  const d=window.gKc?window.gKc.getDataList():[],last=o?.points?.[ext?2:1]?.dataIndex??d.length,up=ext?v[1]>v[0]:v[0]>v[1];
  return g.levels.filter(l=>l[2]).flatMap(([r,color])=>{
    const t=g.flip?1-r:r;
    const price=ext?v[2]+(v[1]-v[0])*t:v[1]+(v[0]-v[1])*t,py=y.convertToPixel(price);
    const text=[g.level?String(r):"",g.price?"("+price.toFixed(2)+")":""].filter(Boolean).join(" ");
    let hit=-1;if(t!==0)for(let i=Math.max(0,Math.round(last)+1);i<d.length;i++)if(up?d[i].high>=price:d[i].low<=price){hit=i;break}
    const seg=(a,b,col)=>({type:"line",attrs:{coordinates:[{x:a,y:py},{x:b,y:py}]},
      styles:{style:g.line==="solid"?"solid":"dashed",dashedValue:g.line==="dotted"?[2,3]:[6,4],size:1,color:col}});
    let f=[seg(x,end,color)];
    if(hit>=0){
      const hx=window.gKc.convertToPixel({dataIndex:hit},{paneId:"candle_pane"}).x,cut=Math.max(x,Math.min(end,hx));
      f=[seg(x,cut,color),seg(cut,end,color+"40")];
      if(hx<=end)f.push({type:"circle",ignoreEvent:true,attrs:{x:hx,y:py,r:4},styles:{style:"stroke_fill",color,borderColor:"white",borderSize:1}});
    }
    if(text)f.push({type:"text",ignoreEvent:true,attrs:{x:g.left?x+4:end-4,y:py,text,align:g.left?"left":"right",baseline:"bottom"},
      styles:{color:hit<0?color:color+"80",size:g.size,backgroundColor:"transparent"}});
    return f;
  });
}
function fibSettings(k){
  const g=fibCfg(k),el=(tag,css,parent)=>{const n=document.createElement(tag);n.style.cssText=css;parent.append(n);return n};
  const box=el("div","position:fixed;inset:0;z-index:999;background:#101010;color:#e8e8e8;overflow:auto;padding:16px;font:15px sans-serif",document.body);
  el("h3","margin:0 0 12px",box).textContent=k==="ext"?"Fib Extension":"Fib Retracement";
  const field="min-height:40px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px;padding:0 10px";
  const row=()=>el("label","display:flex;align-items:center;gap:12px;min-height:48px",box);
  const check=(parent,val)=>{const i=el("input","width:22px;height:22px",parent);i.type="checkbox";i.checked=val;return i};
  const select=(label,opts,val)=>{const r=row();el("span","width:110px",r).textContent=label;const n=el("select",field,r);
    opts.forEach(([v,t])=>n.add(new Option(t,v)));n.value=String(val);return n};
  const line=select("Level Line",[["solid","Solid"],["dashed","Dashed"],["dotted","Dotted"]],g.line);
  const size=select("Font Size",[10,12,14,16].map(n=>[n,n]),g.size);
  const side=select("Label",[["","Right"],["1","Left"]],g.left?"1":"");
  const flags=[["extend","Extend Right"],["price","Price"],["level","Level"],["flip","Reverse"]].map(([n,t])=>{
    const r=row(),i=check(r,g[n]);el("span","",r).textContent=t;return[n,i]});
  const addRow=([r,color,on])=>{const d=row(),a=check(d,on),b=el("input",field+";width:110px",d),c=el("input","width:56px;height:40px",d);
    b.type="number";b.step="0.001";b.value=r;c.type="color";c.value=color;return[a,b,c]};
  const levels=g.levels.map(addRow);
  const add=el("button",field+";width:100%;margin-top:8px",box);add.textContent="+ เพิ่มเส้น";
  add.onclick=()=>{const l=addRow(["","#ffffff",true]);box.insertBefore(l[0].parentElement,add);levels.push(l);l[1].focus()};
  const bar=el("div","position:sticky;bottom:0;display:flex;gap:8px;background:#101010;padding:12px 0",box);
  const btn=(t,fn)=>{const b=el("button",field+";flex:1",bar);b.textContent=t;b.onclick=fn};
  btn("Default",()=>{delete localStorage[(k==="ext"?"gold_fib2_":"gold_fib_")+k];box.remove();window.gKc.setStyles({})});
  btn("Cancel",()=>box.remove());
  btn("OK",()=>{
    const out={line:line.value,size:+size.value,left:!!side.value,
      levels:levels.filter(([a,b])=>b.value!=="").map(([a,b,c])=>[+b.value,c.value,a.checked])};
    flags.forEach(([n,i])=>out[n]=i.checked);
    localStorage[(k==="ext"?"gold_fib2_":"gold_fib_")+k]=JSON.stringify(out);box.remove();window.gKc.setStyles({})});
}

/* RSI_Div & SMA & ADX & Stochastic: ported from Pine, original by tone#4695 (FOR DISCORD SRISIAM), not for sale */
const SR_DEF={show:true,rsiOn:true,len:14,maLen:50,adxOn:false,adxLen:14,th:40,stoOn:false,k:5,d:3,sRsi:14,sLen:14,
  divOn:true,dLen:14,lbL:5,lbR:5,max:60,min:5,bull:true,hbull:true,bear:true,hbear:true};
function srCfg(){try{return{...SR_DEF,...JSON.parse(localStorage.gold_super)}}catch(e){return{...SR_DEF}}}
function srRma(a,n){let prev=null,buf=[];return a.map(x=>{if(x==null)return null;
  if(prev==null){buf.push(x);if(buf.length<n)return null;return prev=buf.reduce((s,v)=>s+v,0)/n}
  return prev=(prev*(n-1)+x)/n})}
function srSma(a,n){return a.map((_,i)=>{if(i<n-1)return null;let s=0;for(let j=i-n+1;j<=i;j++){if(a[j]==null)return null;s+=a[j]}return s/n})}
function srRsi(c,n){const up=srRma(c.map((x,i)=>i?Math.max(x-c[i-1],0):null),n),dn=srRma(c.map((x,i)=>i?Math.max(c[i-1]-x,0):null),n);
  return up.map((u,i)=>u==null?null:dn[i]===0?100:u===0?0:100-100/(1+u/dn[i]))}
function srCalc(data,g){
  const close=data.map(b=>b.close),out=data.map(()=>({divs:[]})),put=(key,a)=>a.forEach((v,i)=>{if(v!=null&&isFinite(v))out[i][key]=v});
  const rsi=srRsi(close,g.len);
  if(g.rsiOn){put("rsi",rsi);put("ma",srSma(rsi,g.maLen))}
  if(g.adxOn){
    let tr=0,pm=0,mm=0;const dip=[],dim=[],dx=[];
    data.forEach((b,i)=>{const q=data[i-1]||{high:0,low:0,close:0},upm=b.high-q.high,dnm=q.low-b.low,n=g.adxLen;
      tr=tr-tr/n+Math.max(b.high-b.low,Math.abs(b.high-q.close),Math.abs(b.low-q.close));
      pm=pm-pm/n+(i&&upm>dnm?Math.max(upm,0):0);mm=mm-mm/n+(i&&dnm>upm?Math.max(dnm,0):0);
      dip[i]=pm/tr*100;dim[i]=mm/tr*100;dx[i]=dip[i]+dim[i]?Math.abs(dip[i]-dim[i])/(dip[i]+dim[i])*100:0});
    put("dip",dip);put("dim",dim);put("adx",srSma(dx,g.adxLen));
  }
  if(g.stoOn){
    const r=srRsi(close,g.sRsi),raw=r.map((x,i)=>{const w=r.slice(Math.max(0,i-g.sLen+1),i+1);
      if(w.length<g.sLen||w.some(v=>v==null))return null;const lo=Math.min(...w),hi=Math.max(...w);return hi>lo?100*(x-lo)/(hi-lo):null});
    const k=srSma(raw,g.k);put("k",k);put("d",srSma(k,g.d));
  }
  if(g.divOn){
    const osc=srRsi(close,g.dLen),last={};
    data.forEach((_,i)=>{const p=i-g.lbR;if(p<g.lbL||osc[p-g.lbL]==null)return;
      [true,false].forEach(isLow=>{
        for(let j=p-g.lbL;j<=i;j++){if(j===p)continue;const diff=(osc[j]-osc[p])*(isLow?1:-1);if(diff<0||(j>p&&diff===0))return}
        const now={i,p,o:osc[p],price:isLow?data[p].low:data[p].high},old=last[isLow];last[isLow]=now;
        if(!old)return;const bars=i-old.i-1;if(bars<g.min||bars>g.max)return;
        const oUp=now.o>old.o,oDn=now.o<old.o,pUp=now.price>old.price,pDn=now.price<old.price;
        const add=(on,type)=>{if(on)out[i].divs.push({type,a:old.p,b:p,va:old.o,vb:now.o})};
        if(isLow){add(g.bull&&pDn&&oUp,"Bull");add(g.hbull&&pUp&&oDn,"H Bull")}
        else{add(g.bear&&pUp&&oDn,"Bear");add(g.hbear&&pDn&&oUp,"H Bear")}
      });
    });
  }
  return out;
}
function srDraw({ctx,indicator,visibleRange,bounding,xAxis,yAxis}){
  const g=srCfg(),r=indicator.result,y=v=>yAxis.convertToPixel(v),x=i=>xAxis.convertToPixel(i);
  const from=Math.max(0,visibleRange.from-1),to=Math.min(r.length,visibleRange.to+1);
  const seg=(x1,y1,x2,y2,color,w)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
  const line=(key,color,w)=>{for(let i=from+1;i<to;i++){const a=r[i-1][key],b=r[i][key];
    if(a!=null&&b!=null)seg(x(i-1),y(a),x(i),y(b),typeof color==="function"?color(a,b):color,w)}};
  ctx.save();
  [[70,"#e53935",[]],[50,"#7b7b7b",[6,4]],[30,"#2962ff",[]]].forEach(([v,c,dash])=>{ctx.setLineDash(dash);seg(0,y(v),bounding.width,y(v),c,1)});
  ctx.setLineDash([]);
  line("dip","#2fbf71",1);line("dim","#ef2d56",1);line("adx",(a,b)=>b>g.th?"#121212":"#fdca40",1);
  line("k","#2196f3",1);line("d","#ff5252",1);
  line("ma",(a,b)=>b>=a?"#26a65b":"#a83232",3);line("rsi","#ffffff",1.5);
  const style={"Bull":["#00ff40",3],"H Bull":["#2e8b47",1.5],"Bear":["#ff1020",3],"H Bear":["#b03a3a",1.5]};
  ctx.font="11px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";
  r.forEach(row=>row.divs.forEach(v=>{
    if(v.b<from||v.a>to)return;const [color,w]=style[v.type],low=v.type.endsWith("Bull"),px=x(v.b),py=y(v.vb)+(low?14:-14);
    seg(x(v.a),y(v.va),px,y(v.vb),color,w);
    const tw=ctx.measureText(v.type).width+8;ctx.fillStyle=low?"#242424":"#202020";ctx.fillRect(px-tw/2,py-8,tw,16);
    ctx.fillStyle="#fff";ctx.fillText(v.type,px,py);
  }));
  ctx.restore();return true;
}
function gSuper(kc){
  const reg=()=>klinecharts.registerIndicator({name:"SuperRSI",shortName:"RSI Div",precision:2,calcParams:[],minValue:0,maxValue:100,
    figures:[["rsi","RSI"],["ma","MA"],["dip","DI+"],["dim","DI-"],["adx","ADX"],["k","K"],["d","D"]].filter(([key])=>{const g=srCfg();return key==="rsi"||key==="ma"?g.rsiOn:key==="k"||key==="d"?g.stoOn:g.adxOn}).map(([key,t])=>({key,title:t+": ",type:"line"})),
    calc:data=>srCalc(data,srCfg()),draw:srDraw});
  const pane="super_pane",apply=()=>{try{kc.removeIndicator(pane,"SuperRSI")}catch(e){}
    reg();if(srCfg().show)kc.createIndicator("SuperRSI",false,{id:pane,height:+localStorage.gold_paneh||170})};
  window.gKc=kc;window.srApply=apply;const host=$("chart"),open=document.createElement("button");
  if(getComputedStyle(host).position==="static")host.style.position="relative";
  open.textContent="RSI ⚙";open.style.cssText="position:absolute;left:8px;top:32px;z-index:5;width:auto;padding:0 12px;display:none;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px";
  host.append(open);open.style.display="none";
  let hide;host.addEventListener("pointerup",e=>{const r=host.getBoundingClientRect(),y=e.clientY-r.top;
    if(e.target===open||!(y<30||y>r.height-200))return;
    clearTimeout(hide);hide=setTimeout(()=>open.style.display="none",3000)},true);
  open.onclick=()=>{
    const g=srCfg(),el=(tag,css,parent)=>{const n=document.createElement(tag);n.style.cssText=css;parent.append(n);return n};
    const box=el("div","position:fixed;inset:0;z-index:999;background:#101010;color:#e8e8e8;overflow:auto;padding:16px;font:15px sans-serif",document.body);
    const inputs={};
    [["show","Show Indicator"],["rsiOn","RSI + SMA"],["len","RSI Length"],["maLen","RSI MA Length"],
     ["adxOn","ADX + DI"],["adxLen","ADX Length"],["th","Threshold"],
     ["stoOn","Stochastic RSI"],["k","K"],["d","D"],["sRsi","RSI Length"],["sLen","Stochastic Length"],
     ["divOn","Divergence"],["dLen","RSI Period"],["lbL","Pivot Left"],["lbR","Pivot Right"],["max","Max Range"],["min","Min Range"],
     ["bull","Bull"],["hbull","Hidden Bull"],["bear","Bear"],["hbear","Hidden Bear"]].forEach(([key,t])=>{
      const row=el("label","display:flex;justify-content:space-between;align-items:center;min-height:46px",box);el("span","",row).textContent=t;
      const flag=typeof SR_DEF[key]==="boolean",i=el("input",flag?"width:22px;height:22px":"width:96px;min-height:38px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px;padding:0 10px",row);
      i.type=flag?"checkbox":"number";if(flag)i.checked=g[key];else{i.min=1;i.value=g[key]}inputs[key]=i});
    const bar=el("div","position:sticky;bottom:0;display:flex;gap:8px;background:#101010;padding:12px 0",box);
    const btn=(t,fn)=>{const b=el("button","flex:1;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px",bar);b.textContent=t;b.onclick=fn};
    btn("Default",()=>{delete localStorage.gold_super;box.remove();apply()});
    btn("Cancel",()=>box.remove());
    btn("OK",()=>{const o={};for(const key in inputs){const i=inputs[key];
        o[key]=i.type==="checkbox"?i.checked:Math.max(1,Math.round(+i.value)||SR_DEF[key])}
      localStorage.gold_super=JSON.stringify(o);box.remove();apply()});
  };
  void("RSI 14","RSI Div",srCfg,"gold_super",apply,open);
}

/* YmlDeen Super Indicator, ported from Pine. CDC ActionZone part: (c) piriya33, Mozilla Public License 2.0 https://mozilla.org/MPL/2.0/ */
const YM_LEN=[5,10,25,50,100,200];
const YM_DEF={show:true,emaOn:true,emaLabel:true,ema:YM_LEN.map(n=>[true,n]),stOn:true,stLen:10,stF:5,stRma:true,stSig:true,stFill:true,
  maOn:false,ma:YM_LEN.map(n=>[true,n]),bbOn:false,bbLen:20,bbDev:2,cdcOn:false,fast:12,slow:26,smooth:1,bars:true,fastOn:true,slowOn:true,sig:true};
function ymCfg(){try{return{...YM_DEF,...JSON.parse(localStorage.gold_ymsuper)}}catch(e){return{...YM_DEF}}}
function ymEma(a,n){let e=null;return a.map(x=>e=e==null?x:e+(x-e)*2/(n+1))}
function ymSma(a,n){let s=0;return a.map((x,i)=>{s+=x;if(i>=n)s-=a[i-n];return i<n-1?null:s/n})}
function ymCalc(data,g){
  const close=data.map(b=>b.close),out=data.map(b=>({bar:b}));
  const put=(key,a)=>a.forEach((v,i)=>out[i][key]=v);
  g.ema.forEach(([on,n],j)=>{if(g.emaOn&&on)put("e"+j,ymEma(close,n))});
  g.ma.forEach(([on,n],j)=>{if(g.maOn&&on)put("m"+j,ymSma(close,n))});
  if(g.stOn){
    const tr=data.map((b,i)=>i?Math.max(b.high-b.low,Math.abs(b.high-close[i-1]),Math.abs(b.low-close[i-1])):b.high-b.low);
    let atr;if(g.stRma){const seed=ymSma(tr,g.stLen);let r=null;atr=tr.map((x,i)=>r=r==null?seed[i]:(r*(g.stLen-1)+x)/g.stLen)}else atr=ymSma(tr,g.stLen);
    let up=null,dn=null,trend=1;
    data.forEach((b,i)=>{if(atr[i]==null)return;const mid=(b.high+b.low)/2;let u=mid-g.stF*atr[i],d=mid+g.stF*atr[i];
      const pu=up==null?u:up,pd=dn==null?d:dn,pc=i?close[i-1]:close[i],was=trend;
      if(pc>pu)u=Math.max(u,pu);if(pc<pd)d=Math.min(d,pd);
      trend=was===-1&&b.close>pd?1:was===1&&b.close<pu?-1:was;up=u;dn=d;
      Object.assign(out[i],{st:trend===1?u:d,dir:trend,flip:trend!==was})});
  }
  if(g.bbOn){const mid=ymSma(close,g.bbLen);mid.forEach((m,i)=>{if(m==null)return;
    const dev=g.bbDev*Math.sqrt(close.slice(i-g.bbLen+1,i+1).reduce((s,x)=>s+(x-m)**2,0)/g.bbLen);Object.assign(out[i],{bm:m,bu:m+dev,bl:m-dev})})}
  if(g.cdcOn){
    const x=ymEma(close,g.smooth),f=ymEma(x,g.fast),sl=ymEma(x,g.slow);let pg=false,pr=false,state=0;
    out.forEach((o,i)=>{const bull=f[i]>sl[i],bear=f[i]<sl[i],v=x[i],green=bull&&v>f[i],red=bear&&v<f[i];
      const col=green?"#4caf50":bear&&v>f[i]&&v>sl[i]?"#2196f3":bear&&v>f[i]&&v<sl[i]?"#00bcd4":red?"#ff5252":
        bull&&v<f[i]&&v<sl[i]?"#ff9800":bull&&v<f[i]&&v>sl[i]?"#ffeb3b":"#3a3a3a";
      const bc=green&&!pg,sc=red&&!pr;Object.assign(o,{fast:f[i],slow:sl[i],col,buy:bc&&state===-1,sell:sc&&state===1});
      if(bc)state=1;else if(sc)state=-1;pg=green;pr=red});
  }
  return out;
}
function ymDraw({ctx,indicator,visibleRange,barSpace,xAxis,yAxis}){
  const g=ymCfg(),r=indicator.result,y=v=>yAxis.convertToPixel(v),x=i=>xAxis.convertToPixel(i);
  const from=Math.max(0,visibleRange.from-1),to=Math.min(r.length,visibleRange.to+1),w=Math.max(1,barSpace.gapBar);
  const poly=(pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.fill()};
  const line=(key,color,size,ok)=>{ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();
    for(let i=from+1;i<to;i++){const a=r[i-1],b=r[i];if(a[key]==null||b[key]==null||(ok&&!ok(a,b)))continue;ctx.moveTo(x(i-1),y(a[key]));ctx.lineTo(x(i),y(b[key]))}ctx.stroke()};
  const band=(k1,k2,color)=>{for(let i=from+1;i<to;i++){const a=r[i-1],b=r[i];if(a[k1]==null||b[k1]==null)continue;
    poly([[x(i-1),y(a[k1])],[x(i),y(b[k1])],[x(i),y(b[k2])],[x(i-1),y(a[k2])]],typeof color==="function"?color(b):color)}};
  const tag=(i,v,text,color,below)=>{const px=x(i),py=y(v)+(below?16:-16);ctx.fillStyle=color;ctx.fillRect(px-14,py-8,28,16);ctx.fillStyle="#000";ctx.fillText(text,px,py)};
  const dot=(px,py,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,4,0,7);ctx.fill()};
  ctx.save();ctx.setLineDash([]);ctx.font="11px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";
  if(g.bbOn){band("bu","bl","rgba(194,234,252,.05)");line("bu","#1de9b6",1);line("bl","#1de9b6",1);line("bm","#00e5ff",1)}
  if(g.cdcOn){
    if(g.bars)for(let i=from;i<to;i++){const o=r[i],b=o.bar,px=x(i),top=y(Math.max(b.open,b.close)),bot=y(Math.min(b.open,b.close));
      ctx.fillStyle=o.col;ctx.fillRect(px-.5,y(b.high),1,y(b.low)-y(b.high));ctx.fillRect(px-w/2,top,w,Math.max(1,bot-top))}
    if(g.fastOn&&g.slowOn)band("fast","slow",o=>o.fast>o.slow?"rgba(76,175,80,.1)":"rgba(255,82,82,.1)");
    if(g.fastOn)line("fast","#ff5252",1);if(g.slowOn)line("slow","#2196f3",1);
    if(g.sig)for(let i=from;i<to;i++){const o=r[i];if(o.buy)dot(x(i),y(o.bar.low)+10,"#4caf50");if(o.sell)dot(x(i),y(o.bar.high)-10,"#ff5252")}
  }
  if(g.stOn){
    if(g.stFill)for(let i=from+1;i<to;i++){const a=r[i-1],b=r[i];if(a.st==null||a.dir!==b.dir)continue;const m=o=>(o.bar.open+o.bar.high+o.bar.low+o.bar.close)/4;
      poly([[x(i-1),y(m(a))],[x(i),y(m(b))],[x(i),y(b.st)],[x(i-1),y(a.st)]],b.dir===1?"rgba(76,175,80,.1)":"rgba(255,82,82,.1)")}
    line("st","#4caf50",2,(a,b)=>a.dir===1&&b.dir===1);line("st","#ff5252",2,(a,b)=>a.dir===-1&&b.dir===-1);
    for(let i=from;i<to;i++){const o=r[i];if(!o.flip)continue;dot(x(i),y(o.st),o.dir===1?"#4caf50":"#ff5252");
      if(g.stSig)tag(i,o.st,o.dir===1?"Buy":"Sell",o.dir===1?"#4caf50":"#ff5252",o.dir===1)}
  }
  const ec=["rgba(0,230,118,.7)","rgba(255,234,0,.7)","rgba(255,145,0,.7)","rgba(255,23,68,.7)","rgba(0,229,255,.7)","rgba(101,31,255,.7)"];
  const mc=["#4caf50","#ffeb3b","#ff9800","#ff5252","#00bcd4","#9c27b0"],last=r[r.length-1];
  for(let j=0;j<6;j++){line("e"+j,ec[j],2);line("m"+j,mc[j],2);
    if(g.emaLabel&&last&&last["e"+j]!=null){ctx.fillStyle=ec[j];ctx.fillText("EMA "+g.ema[j][1],x(r.length-1)+34,y(last["e"+j]))}}
  ctx.restore();return true;
}
function gYml(kc){
  klinecharts.registerIndicator({name:"YmlSuper",shortName:"Super",series:"price",calcParams:[],figures:[],calc:data=>ymCalc(data,ymCfg()),draw:ymDraw});
  const apply=()=>{try{kc.removeIndicator("candle_pane","YmlSuper")}catch(e){}
    if(ymCfg().show)kc.createIndicator("YmlSuper",true,{id:"candle_pane"})};
  window.ymApply=apply;const host=$("chart"),open=document.createElement("button");
  open.textContent="Super ⚙";open.style.cssText="position:absolute;left:96px;top:32px;z-index:5;width:auto;padding:0 12px;display:none;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px";
  host.append(open);open.style.display="none";
  let hide;host.addEventListener("pointerup",e=>{if(e.target===open||e.clientY-host.getBoundingClientRect().top>=30)return;
    clearTimeout(hide);hide=setTimeout(()=>open.style.display="none",3000)},true);
  open.onclick=()=>{
    const g=ymCfg(),el=(tag,css,parent)=>{const n=document.createElement(tag);n.style.cssText=css;parent.append(n);return n};
    const box=el("div","position:fixed;inset:0;z-index:999;background:#101010;color:#e8e8e8;overflow:auto;padding:16px;font:15px sans-serif",document.body),read=[];
    const num="width:96px;min-height:38px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px;padding:0 10px";
    const row=t=>{const n=el("label","display:flex;justify-content:space-between;align-items:center;min-height:46px",box);el("span","",n).textContent=t;return n};
    const input=(parent,v)=>{const i=el("input",typeof v==="boolean"?"width:22px;height:22px":num,parent);
      if(typeof v==="boolean"){i.type="checkbox";i.checked=v;return()=>i.checked}i.type="number";i.step="any";i.value=v;return()=>+i.value>0?+i.value:v};
    const field=(key,t)=>{const get=input(row(t),g[key]);read.push(o=>o[key]=typeof g[key]==="boolean"||key==="stF"||key==="bbDev"?get():Math.max(1,Math.round(get())))};
    const list=(key,t)=>{const gets=g[key].map(([on,n],j)=>{const line=row(t+" "+(j+1));return[input(line,on),input(line,n)]});
      read.push(o=>o[key]=gets.map(([a,b])=>[a(),Math.max(1,Math.round(b()))]))};
    field("show","Show Indicator");
    field("emaOn","[1] EMA");field("emaLabel","EMA Label");list("ema","EMA");
    field("stOn","[2] Supertrend");field("stLen","ATR Length");field("stF","Factor");field("stRma","ATR (RMA)");field("stSig","ป้าย Buy/Sell");field("stFill","ไฮไลต์พื้น");
    field("maOn","[3] MA");list("ma","MA");
    field("bbOn","[4] Bollinger Band");field("bbLen","BB Length");field("bbDev","StdDev");
    field("cdcOn","[5] CDC ActionZone");field("fast","Fast EMA");field("slow","Slow EMA");field("smooth","Smoothing");field("bars","ระบายสีแท่ง");field("fastOn","เส้น Fast");field("slowOn","เส้น Slow");field("sig","จุด Buy/Sell");
    const bar=el("div","position:sticky;bottom:0;display:flex;gap:8px;background:#101010;padding:12px 0",box);
    const btn=(t,fn)=>{const b=el("button","flex:1;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px",bar);b.textContent=t;b.onclick=fn};
    btn("Default",()=>{delete localStorage.gold_ymsuper;box.remove();apply()});
    btn("Cancel",()=>box.remove());
    btn("OK",()=>{const o={};read.forEach(f=>f(o));localStorage.gold_ymsuper=JSON.stringify(o);box.remove();apply()});
  };
  void("MA 20","Super",ymCfg,"gold_ymsuper",apply,open);
}

window.gSupers=want=>{
 [["gold_super",srCfg,"srApply"],["gold_ymsuper",ymCfg,"ymApply"]].forEach(([key,read,run],i)=>{
  localStorage[key]=JSON.stringify({...read(),show:want[i]});if(window[run])window[run]();
  const b=document.querySelector('[data-g="'+key+'"]');if(b){b.style.borderColor=want[i]?"\x23f2c14e":"";b.style.background=want[i]?"\x23423c2c":""}
 });
};
function gMenu(){
  [["RSI 14","RSI Div","gold_super","RSI ⚙"],["MA 20","Super","gold_ymsuper","Super ⚙"]].forEach(([near,label,key,gear])=>{
    const all=[...document.querySelectorAll("button")],by=t=>all.find(b=>b.textContent.trim()===t),ref=by(near),set=by(gear);
    if(!ref||!set||ref.parentElement.querySelector('[data-g="'+key+'"]'))return;
    const read=()=>{try{return JSON.parse(localStorage[key])}catch(e){return{}}};
    const add=(text,fn)=>{const b=document.createElement("button");b.type="button";b.className=ref.className;b.classList.remove("on","active","sel");b.dataset.g=key;b.textContent=text;b.onclick=fn;ref.parentElement.append(b);return b};
    const main=add(label,()=>{const g=read();g.show=g.show===false;localStorage[key]=JSON.stringify(g);(key==="gold_super"?window.srApply:window.ymApply)();main.style.borderColor=g.show?"\x23f2c14e":"";main.style.background=g.show?"\x23423c2c":""});
    if(read().show!==false){main.style.borderColor="\x23f2c14e";main.style.background="\x23423c2c"}
    add(label+" Settings",()=>set.click());
  });
}
setInterval(gMenu,1000);

let gMax=null;
const gGrips={};
function gPanes(){
  const kc=window.gKc,host=document.getElementById("chart");
  if(!kc||!host)return;
  const subs=()=>[...kc.getIndicatorByPaneId().keys()].filter(id=>id!=="candle_pane");
  const size=(id,height)=>kc.setPaneOptions({id,height,minHeight:1});
  if(!host.dataset.panes){
    host.dataset.panes=1;
    let down=null,last=null;
    host.addEventListener("pointerdown",e=>down={x:e.clientX,y:e.clientY},true);
    host.addEventListener("pointerup",e=>{
      if(e.target.closest("button,[data-grip]")||!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>10){last=null;return}
      const box=host.getBoundingClientRect(),m=kc.getSize("candle_pane","main"),onBar=e.clientY-box.top>host.clientHeight-32||(m&&e.clientX-box.left>m.width);if(onBar){last=null;return}
      const now={x:e.clientX,y:e.clientY,t:e.timeStamp};
      if(!last||now.t-last.t>350||Math.hypot(now.x-last.x,now.y-last.y)>30){last=now;return}
      last=null;
      const ids=subs();
      if(gMax){gMax.forEach(([id,h])=>{if(ids.includes(id))size(id,h)});gMax=null;return}
      if(!ids.length)return;
      const y=now.y-host.getBoundingClientRect().top;
      const hit=ids.find(id=>{const b=kc.getSize(id);return b&&y>=b.top&&y<b.top+b.height});
      gMax=ids.map(id=>[id,kc.getSize(id).height]);
      kc.setPaneOptions({id:"candle_pane",minHeight:1});
      ids.forEach(id=>size(id,id===hit?host.clientHeight-60:1));
    },true);
  }
  const ids=subs();
  Object.keys(gGrips).forEach(id=>{if(!ids.includes(id)){gGrips[id].remove();delete gGrips[id]}});
  ids.forEach(id=>{
    let g=gGrips[id];
    if(!g){
      g=gGrips[id]=document.createElement("div");g.dataset.grip=1;
      g.style.cssText="position:absolute;left:50%;width:72px;height:24px;margin:-12px 0 0 -36px;z-index:6;touch-action:none;display:flex;align-items:center;justify-content:center";
      g.innerHTML='<span style="width:44px;height:5px;border-radius:3px;background:rgb(126,126,126)"></span>';
      let from=null;
      g.onpointerdown=e=>{from={y:e.clientY,h:kc.getSize(id).height};g.setPointerCapture(e.pointerId);e.stopPropagation()};
      g.onpointermove=e=>{if(!from)return;const h=Math.round(Math.max(60,Math.min(host.clientHeight-160,from.h+from.y-e.clientY)));
        size(id,h);if(id==="super_pane")localStorage.gold_paneh=h;g.style.top=kc.getSize(id).top+"px"};
      g.onpointerup=g.onpointercancel=()=>from=null;
      host.append(g);
    }
    const b=kc.getSize(id);
    g.style.display=b&&!gMax?"flex":"none";
    if(b)g.style.top=b.top+"px";
  });
}
setInterval(gPanes,300);

let gStart=8,gWant=0,gFrame=0,gRestored=false;
function gSpace(kc){const b=kc.getBarSpace();return typeof b==="number"?b:b.bar}
function gZoomX(kc,dx){
  gWant=Math.max(1,Math.min(50,gStart*Math.exp(-dx/180)));
  if(!gFrame)gFrame=requestAnimationFrame(()=>{gFrame=0;kc.setBarSpace(gWant)});
}
setInterval(()=>{
  const kc=window.gKc;
  if(!kc||window.gReplay||!kc.getDataList().length)return;
  if(!gRestored){gRestored=true;const v=+localStorage.gold_space;if(v)kc.setBarSpace(v);return}
  localStorage.gold_space=gSpace(kc);
},800);
function gKeep(){
  const kc=window.gKc;
  if(!kc||!window.srApply||!window.ymApply||!kc.getDataList().length)return;
  const panes=kc.getIndicatorByPaneId(),has=(pane,name)=>!!panes.get(pane)?.has(name);
  if(srCfg().show&&!has("super_pane","SuperRSI"))window.srApply();
  if(ymCfg().show&&!has("candle_pane","YmlSuper"))window.ymApply();
}
setInterval(gKeep,700);
{
  const saved=localStorage.gold_view;
  document.addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(b)localStorage.gold_view=b.dataset.v},true);
  const wait=setInterval(()=>{
    if(!window.gKc||!window.gKc.getDataList().length)return;
    clearInterval(wait);
    const b=[...document.querySelectorAll("[data-v]")].find(x=>x.dataset.v===saved);
    if(b&&!b.classList.contains("on"))b.click();
  },300);
}

;/* head-v4 */(()=>{
const head=document.querySelector(".head"),mode=$("mode");
const age=s=>s<3600?Math.floor(s/60)+" น.":s<86400?Math.floor(s/3600)+" ชม.":Math.floor(s/86400)+" วัน";
const status=()=>{
 const s=priceAt?Math.max(0,Date.now()/1000-priceAt):0,old=off||priceFail||s>180;
 document.body.classList.toggle("stale",old);
};
new MutationObserver(status).observe(mode,{childList:true});
setInterval(status,15000);status();
})();

;/* mini-v1 */(()=>{
const bar=$("fbar"),all=[...bar.children],colors=all.slice(0,6);
colors.forEach(b=>{b.classList.add("sw");b.addEventListener("click",()=>bar.classList.remove("pick"))});
all[all.length-1].classList.add("x");
const main=document.createElement("button");main.className="swmain";main.setAttribute("aria-label","สี");
main.onclick=()=>bar.classList.toggle("pick");bar.prepend(main);
new MutationObserver(()=>{if(bar.hidden)bar.classList.remove("pick")}).observe(bar,{attributes:true,attributeFilter:["hidden"]});
})();

;/* drag-v1 */(()=>{
const drag=(el,ok)=>{
 let x=0,y=0,s=null,moved=false;
 el.style.touchAction="none";
 el.addEventListener("pointerdown",e=>{moved=false;if(ok())s={px:e.clientX,py:e.clientY,x,y,r:el.getBoundingClientRect()}});
 addEventListener("pointermove",e=>{
  if(!s)return;
  const dx=e.clientX-s.px,dy=e.clientY-s.py;
  if(!moved&&Math.hypot(dx,dy)<8)return;
  moved=true;
  x=s.x+Math.min(Math.max(dx,-s.r.left),innerWidth-s.r.right);
  y=s.y+Math.min(Math.max(dy,-s.r.top),innerHeight-s.r.bottom);
  el.style.translate=x+"px "+y+"px";
 });
 const end=()=>s=null;
 addEventListener("pointerup",end);addEventListener("pointercancel",end);
 el.addEventListener("click",e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
 const reset=()=>{x=y=0;s=null;el.style.translate=""};
 addEventListener("resize",reset);document.addEventListener("fullscreenchange",reset);
};
drag($("fbar"),()=>true);
drag($("bar"),()=>!!document.fullscreenElement);
})();

;/* tv-v1 */(()=>{
const bar=$("bar"),mode=$("mode"),price=document.querySelector(".price");
bar.insertBefore($("menu"),$("full"));
const show=()=>{
 const s=priceAt?Math.max(0,Date.now()/1000-priceAt):0;
 price.dataset.age=priceAt&&(off||priceFail||s>180)?"ราคาเมื่อ "+new Date(priceAt*1000).toLocaleString("th-TH",{day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit"}):"";
};
new MutationObserver(show).observe(mode,{childList:true});
setInterval(show,15000);show();
if(kc){
 const up="rgb(38,166,154)",dn="rgb(239,83,80)";
 kc.setStyles({candle:{bar:{upColor:up,downColor:dn,upBorderColor:up,downBorderColor:dn,upWickColor:up,downWickColor:dn},tooltip:{offsetTop:84}}});
 kc.setBarSpace(9);kc.resize();
}
})();

;/* hdr-v1 */(()=>{
const price=document.querySelector(".price"),mode=$("mode"),page=document.querySelector('[data-page="set"]');
price.firstChild.textContent="XAUUSD";
page.prepend(mode);
const make=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;price.append(e);return e};
const ohlc=make("span","ohlc"),news=make("button","news");
let hover=null,events=[],stale=false,failed=false,legendTop=-1;
const bar=()=>{
 price.dataset.on=priceFail?"2":off||closed(new Date())?"0":"1";
 let wanted=true;try{wanted=JSON.parse(localStorage.gold_show).ohlc!==0&&JSON.parse(localStorage.gold_show).ohlc!==false}catch(e){}
 const l=kc?kc.getDataList():[],k=window.gTouch&&hover||l[l.length-1];
 ohlc.hidden=!wanted||!k;
 if(k)ohlc.textContent="O "+k.open.toFixed(2)+"  H "+k.high.toFixed(2)+"  L "+k.low.toFixed(2)+"  C "+k.close.toFixed(2);
 const top=Math.max(0,Math.round(price.getBoundingClientRect().bottom-$("chart").getBoundingClientRect().top));
 if(kc&&top!==legendTop){legendTop=top;kc.setStyles({candle:{tooltip:{offsetTop:top}}})}
};
const count=()=>{
 const now=Date.now(),e=events.find(x=>(x.impact==="High"||x.impact==="Medium")&&Date.parse(x.date)>now);
 window.gNewsEl=news;if(!e){news.textContent=failed?"ดึงข่าวไม่ได้":"ไม่มีข่าวแดง/ส้มที่เหลือ"+(stale?" (ข้อมูลเก่า)":"");news.style.color="";return}
 const m=Math.ceil((Date.parse(e.date)-now)/60000),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
 const left=d?d+" วัน "+h+" ชม.":h?h+" ชม. "+m%60+" น.":m+" น.";
 news.textContent=(stale?"⚠ ":"● ")+e.title+" อีก "+left;
 news.style.color=d?"":e.impact==="High"?"rgb(229,72,77)":"rgb(240,140,46)";
};
const load=async()=>{
 try{const j=await api("/api/news");events=j.events.slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));stale=j.stale;failed=false}catch(e){failed=true}
 count();
};
news.onclick=()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent==="News Calendar");if(b)b.click()};
const quiet=()=>{if(kc)kc.setStyles({candle:{tooltip:{showRule:"none"}},indicator:{tooltip:{offsetTop:2}}})};
$("ohlc").addEventListener("click",()=>{quiet();bar()});
if(kc){quiet();kc.subscribeAction("onCrosshairChange",d=>{hover=d&&d.kLineData||null;bar()})}
setInterval(bar,1000);setInterval(count,30000);mode.addEventListener("click",()=>setTimeout(load,300));setInterval(load,600000);bar();load();
})();

;/* cd-v1 */(()=>{
const cd=document.createElement("span");cd.className="cd2";
const tick2=()=>{
 const news=document.querySelector(".price .news");
 try{if(news)news.hidden=localStorage.gold_newsline==="0"}catch(e){}
 const m=/^(\d+)(min|h|day|week|month)$/.exec(view==="132"?"1day":view),t=m?m[1]*{min:60,h:3600,day:86400,week:604800,month:2592000}[m[2]]:0;
 const list=kc?kc.getDataList():[],k=list[list.length-1];
 cd.hidden=window.gReplay||off||!t||!k||!$("timer").classList.contains("on")||closed(new Date());
 if(cd.hidden)return;
 const now=Math.floor(Date.now()/1000);let r=t-now%t;if(t>3600){let end=k.timestamp/1000+t;if(m[2]==="month"){const d=new Date(k.timestamp+252e5);d.setUTCMonth(d.getUTCMonth()+Number(m[1]),1);d.setUTCHours(0,0,0,0);end=d/1000-25200}if(end<=now)end+=Math.ceil((now-end+1)/t)*t;r=Math.floor(end-now)}
 const dd=Math.floor(r/86400),hh=Math.floor(r%86400/3600),z=n=>String(n).padStart(2,"0"),mm=z(Math.floor(r%3600/60));cd.textContent=dd?dd+"ว "+z(hh)+":"+mm:hh?hh+":"+mm+":"+z(r%60):mm+":"+z(r%60);
 let y,a;
 try{y=kc.convertToPixel({value:k.close},{paneId:"candle_pane",absolute:true}).y;a=kc.getSize("candle_pane","yAxis")}catch(e){}
 const onAxis=!!a&&y>=0&&y<=a.height;
 cd.classList.toggle("head2",!onAxis);
 const home=onAxis?$("chart"):document.querySelector(".price");
 if(cd.parentNode!==home)home.append(cd);
 if(onAxis){cd.style.left=a.left+"px";cd.style.width=a.width+"px";cd.style.top=(y+11)+"px"}
 else cd.style.left=cd.style.width=cd.style.top="";
};
setInterval(tick2,250);tick2();
})();

;/* ohlc-fix1 */(()=>{
if(!kc)return;
const set=kc.setStyles.bind(kc),hide=()=>set({candle:{tooltip:{showRule:"none"}}});
kc.setStyles=o=>{set(o);hide()};
hide();
})();

;/* touch-fix1 */(()=>{
const c=$("chart"),o={capture:true,passive:true};
c.addEventListener("touchstart",()=>window.gTouch=true,o);
["touchend","touchcancel"].forEach(n=>c.addEventListener(n,()=>window.gTouch=false,o));
})();

;/* wheel-v1 */(()=>{
const names={m:" นาที",h:" ชม.",D:" วัน",W:" สัปดาห์",M:" เดือน"};
const label=b=>b.textContent.slice(0,-1)+names[b.textContent.slice(-1)];
const wheel=document.createElement("div");wheel.className="wheel";
const items=tfs.map(b=>{const d=document.createElement("div");d.textContent=label(b);wheel.append(d);return d});
$("bar").insertBefore(wheel,$("tfbtn"));
const at=()=>Math.max(0,tfs.findIndex(b=>b.dataset.v==view));
let touching=false,moving=false,timer=0,shown=-1;
const sync=()=>{
 const i=at();
 if(touching||moving||!wheel.clientHeight)return;
 if(i!==shown||Math.abs(wheel.scrollTop-i*18)>2){shown=i;wheel.scrollTop=i*18}
 items.forEach((d,k)=>d.classList.toggle("sel",k===i));
};
const settle=()=>{
 clearTimeout(timer);
 timer=setTimeout(()=>{
  if(touching)return;
  moving=false;
  const i=Math.min(tfs.length-1,Math.max(0,Math.round(wheel.scrollTop/18)));
  if(i!==at()){shown=i;tfs[i].click()}
  sync();
 },160);
};
wheel.addEventListener("touchstart",()=>{touching=true;moving=true},{passive:true});
["touchend","touchcancel"].forEach(n=>wheel.addEventListener(n,()=>{touching=false;settle()},{passive:true}));
wheel.addEventListener("scroll",()=>{
 const i=Math.round(wheel.scrollTop/18);
 items.forEach((d,k)=>d.classList.toggle("sel",k===i));
 if(i!==at()){moving=true;settle()}
},{passive:true});
let back=null;
const close=()=>{if(back){back.remove();back=null}};
const open=()=>{
 close();
 back=document.createElement("div");back.className="tfback";
 const sheet=document.createElement("div");sheet.className="tfsheet";back.append(sheet);
 back.onclick=e=>{if(e.target===back)close()};
 const group=(title,list)=>{
  if(!list.length)return;
  const h=document.createElement("h4");h.textContent=title;sheet.append(h);
  list.forEach(b=>{
   const row=document.createElement("div"),pick=document.createElement("button"),star=document.createElement("button"),v=b.dataset.v;
   row.className="row";star.className="star";
   pick.textContent=label(b);pick.classList.toggle("on",v==view);
   star.textContent=fav.includes(v)?"★":"☆";
   pick.onclick=()=>{b.click();close();setTimeout(sync,0)};
   star.onclick=()=>{fav=fav.includes(v)?fav.filter(x=>x!==v):[...fav,v];try{localStorage.gold_fav=JSON.stringify(fav)}catch(e){}tfdraw();open()};
   row.append(pick,star);sheet.append(row);
  });
 };
 const by=s=>tfs.filter(b=>s.includes(b.textContent.slice(-1)));
 group("Favorites",tfs.filter(b=>fav.includes(b.dataset.v)));
 group("Minutes",by("m"));group("Hours",by("h"));group("Days+",by("DWM"));
 document.body.append(back);
};
wheel.onclick=open;
setInterval(sync,500);sync();
})();

;/* sheet-v1 */(()=>{
const box=$("tbox"),style=box.querySelector(".dstyle"),foot=box.querySelector(".dfoot");
const head=t=>{const h=document.createElement("h5");h.textContent=t;return h};
style.append($("dtext"),$("dcolor"),$("dwidth"),$("dapply"),$("dpreset"),$("ddeg"));
const row=ids=>{const d=document.createElement("div");d.className="drow";d.style.setProperty("--n",ids.length);d.append(...ids.map($));return d};
foot.append(head("Tools"),row(["magnet","loupe","lock"]),head("Edit"),row(["undo","redo","del","clear"]));
})();

;/* sheet-v2 */(()=>{
const page=n=>document.querySelector("[data-page="+n+"]");
const find=(p,re)=>[...p.querySelectorAll("button")].find(b=>re.test(b.textContent.trim()));
const scan=()=>{
 const p=page("scan"),sup=find(p,/^Super$/),cfg1=find(p,/^Super Settings$/),news=find(p,/^News$/),div=find(p,/^RSI Div$/),cfg2=find(p,/^RSI Div Settings$/);
 if(sup&&cfg1){sup.after(cfg1);if(news)cfg1.after(news)}
 if(div&&cfg2){div.after(cfg2);div.style.gridColumnStart="1"}
};
let done=false;
const trade=()=>{
 const p=page("trade"),mark=p.querySelector("h3");
 if(done||!mark)return;
 const group=(title,list)=>{
  list=list.filter(Boolean);if(!list.length)return;
  const h=document.createElement("h3"),d=document.createElement("div");
  h.textContent=title;d.className="trow";d.append(...list);mark.before(h,d)};
 const news=find(p,/News Calendar/),replay=find(p,/Replay/),hist=find(p,/Order History/);
 group("Lot Calc",[$("planbtn"),$("levelsbtn")]);
 group("Practice & History",[replay,hist]);
 group("News",[news]);
 done=true;
};
$("scanbtn").addEventListener("click",scan);
$("tradebtn").addEventListener("click",trade);
})();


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
document.addEventListener("pointerdown",e=>{from=e.target.closest("#chart")&&!e.target.closest("button,[data-grip],[id=tbox]")?{x:e.clientX,y:e.clientY}:null},true);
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
})();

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
el.style.cssText="order:2;flex-basis:100%;font-size:11px;white-space:pre;line-height:1.7;color:rgb(176,176,176);pointer-events:auto";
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
#gdock{position:fixed;left:0;top:0;z-index:4;touch-action:none;user-select:none;-webkit-user-select:none;width:max-content;max-width:min(300px,calc(100% - 70px));display:flex;flex-direction:row;align-items:center;gap:4px;padding:4px;background:rgba(26,26,26,.96);border:1px solid #313131;border-radius:13px}
#gdock[hidden],#gdock [hidden],body:has(#tbox:not([hidden])) #gdock,body:has(#home[hidden]) #gdock,body:has(#panel:not([hidden])) #gdock{display:none!important}
#gdock #gmain,#gdock #gmore,#gdock #gtools,#gdock #fbar{position:static!important;inset:auto!important;transform:none!important;translate:none!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;display:flex;flex-wrap:nowrap!important;align-items:center;justify-content:flex-start;gap:4px}
#gdock #gmore{flex:0 1 auto;min-width:0!important;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;overscroll-behavior:contain;scrollbar-width:none}
#gdock #gtools,#gdock #fbar{flex:none;width:max-content!important;max-width:none!important;overflow:visible!important}
#gdock button:not(.swmain),#gdock select{flex:none;width:auto!important;min-width:38px;height:36px!important;min-height:36px!important;margin:0!important;padding:0 8px!important;font-size:12px!important;color:#e8e8e8;background:#292929;border:1px solid transparent;border-radius:9px}
#gdock .swmain{flex:none;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;padding:0!important;margin:0 3px!important;border-radius:50%!important}
#gdock button[data-i]{font-size:0!important;padding:0 6px!important}
#gdock button[data-i]::before{content:none!important}
#gdock button[data-i]::after{content:attr(data-i)!important;position:static!important;font-size:17px;line-height:1}
#gdock #ggrip{min-width:40px;background:none;touch-action:none;opacity:.6}
#gdock button.on{border-color:#f2c14e}
#gdock button:disabled{opacity:.35}
`;
css.textContent+=`
#gdock #gmore{position:absolute!important;left:0;width:200px!important;max-width:200px!important;flex-direction:column;align-items:stretch;overflow-x:hidden;overflow-y:auto;touch-action:pan-y;padding:6px!important;background:rgba(26,26,26,.98)!important;border:1px solid #313131!important;border-radius:13px}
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
 t2.style.cssText="display:block;flex:none;width:calc(100% - 24px);margin:8px 12px;padding:10px;border:0;border-radius:12px;background:rgb(39,39,39);color:rgb(242,193,78);font:inherit";
 t2.onclick=()=>{$("tmain").click();tree.click()};
 box.querySelector(".dtabs").after(t2)}
icon(grip,"⠿","Move");icon(dots,"⋯","More");
main.append($("undo"),$("redo"),$("del"));
tools.append(deg);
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

;/* compact-v1 */(()=>{
const box=$("tbox"),tree=$("gtree2"),done=$("dclose");
if(tree){tree.textContent="☰";tree.title="Object Tree";tree.setAttribute("aria-label","Object Tree");tree.style.cssText="";done.before(tree)}
const page=document.querySelector("[data-page=scan]"),h=t=>[...page.querySelectorAll("h3")].find(e=>e.textContent.startsWith(t));
const pa=h("Price Action"),smc=h("SMC");
if(pa&&smc)smc.before(pa,pa.nextElementSibling);
const mh=[...document.querySelectorAll("[data-page=set] .seg button")].find(b=>b.textContent==="Market Hours");if(mh)mh.id="mhours";
const set=$("set"),head=set.previousElementSibling,d=document.createElement("details"),s=document.createElement("summary");
s.textContent="API & Risk";head.remove();set.before(d);d.append(s,set);
const fold=(title,match)=>{const h=[...document.querySelectorAll("[data-page=set] h3")].find(e=>e.textContent.startsWith(match));if(!h)return;const d=document.createElement("details"),s=document.createElement("summary");s.textContent=title;h.before(d);d.append(s);for(let e,p;(e=h.nextElementSibling)&&e!==p;)d.append(p=e);h.remove()};
fold("Data Transfer","Data Transfer");
})();

;/* head-tools */(()=>{
const head=document.querySelector("#tbox .dhead"),mag=document.getElementById("magnet"),loupe=document.getElementById("loupe"),ref=document.getElementById("gtree2")||document.getElementById("dclose");
if(!head||!mag||!loupe||!ref)return;
ref.before(mag,loupe);
const css=document.createElement("style");
css.textContent=`body [id=tbox] .dhead{position:sticky;top:-6px;z-index:5;background:rgb(33,33,33);padding:6px 0}
#tbox .dhead #magnet,#tbox .dhead #loupe{font-size:0!important;padding:0!important}
#tbox .dhead #magnet::after,#tbox .dhead #loupe::after{content:attr(data-i);font-size:17px}
#tbox .dhead #magnet,#tbox .dhead #loupe{border:1px solid #f2c14e!important}
#tbox .dhead #magnet[data-i$="–"],#tbox .dhead #loupe:not(.on){border-color:transparent!important;opacity:.45}`;
document.head.append(css);
mag.addEventListener("click",()=>say("แม่เหล็ก: "+(/Weak/.test(mag.textContent)?"อ่อน (ดูดเมื่ออยู่ใกล้)":/Strong/.test(mag.textContent)?"แรง (ดูดเข้าหาแท่งเทียนเสมอ)":"ปิด")));
loupe.addEventListener("click",()=>say("แว่นขยาย: "+(loupe.classList.contains("on")?"เปิด":"ปิด")));
})();
if(kc){
 const GROUPS={Price:["MA","EMA","BOLL","STRA","SAR","BBI","ICHI","DONCH","KELT","YmlSuper"],PA:["SRZ","PAT","SD"],SMC:["OB","BRK","FVG","STRUCT","LIQ","PD"],ICT:["KZ","SB","SWEEP","AMD","OTE","NYO","PDHL"]},OF={};
 Object.entries(GROUPS).forEach(([g,l])=>l.forEach(n=>OF[n]=g));
 const KEYS={MA:["ma20","ma50"],EMA:["ema"],BOLL:["boll"],ATR:["atr"],STRA:["stra"],SAR:["sar"],BBI:["bbi"],ICHI:["ichi"],DONCH:["donch"],KELT:["kelt"],KDJ:["kdj"],CCI:["cci"],DMI:["dmi"],WR:["wr"],ROC:["roc"],MTM:["mtm"],TRIX:["trix"],AO:["ao"],BIAS:["bias"],PSY:["psy"],SRZ:["zone"],PAT:["pat"],SD:["sd"],OB:["ob"],BRK:["brk"],FVG:["fvg"],STRUCT:["struct"],LIQ:["liq"],PD:["pdz"],KZ:["kz"],SB:["sbul"],SWEEP:["sweep"],AMD:["amd"],OTE:["ote"],NYO:["nyo"],PDHL:["pdhl"],RSI:["rsi"],MACD:["macd"]};
 const $id=i=>document.getElementById(i),isOn=i=>!!$id(i)&&$id(i).classList.contains("on");
 let saved=[];try{saved=JSON.parse(localStorage.gold_hidden)||[]}catch(e){}
 const hidden=new Set(saved),blank=()=>({name:"",calcParamsText:"",values:[],icons:[]});
 const make=kc.createIndicator.bind(kc);
 kc.createIndicator=(v,...a)=>{const o=typeof v==="string"?{name:v}:{...v};if(OF[o.name])o.createTooltipDataSource=blank;if(hidden.has(OF[o.name]||o.name))o.visible=false;return make(o,...a)};
 const box=document.createElement("div");
 box.style.cssText="position:absolute;inset:0;z-index:6;pointer-events:none";
 $id("chart").append(box);
 ["pointerdown","touchstart","mousedown"].forEach(n=>box.addEventListener(n,e=>e.stopPropagation(),{passive:true}));
 let folded=false,arm="",timer=0;
 try{folded=localStorage.gold_names==="0"}catch(e){}
 const btn="all:unset;pointer-events:auto;cursor:pointer;display:flex;align-items:center;justify-content:center;height:34px;";
 const chip=(w,c,body)=>'<span style="display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;height:24px;width:'+w+'px;border:1px solid #333333;border-radius:6px;background:rgba(23,23,23,.75);font-size:12px;color:'+c+'">'+body+'</span>';
 const row=(id,style)=>{
  const c=hidden.has(id)?"#ffffff":"#2ebd85",ask=arm===id;
  return '<div style="position:absolute;display:flex;gap:14px;'+style+'">'
   +'<button data-t="'+id+'" style="'+btn+'">'+chip(68,c,'<span style="width:6px;height:6px;border-radius:3px;background:'+c+'"></span>'+(id==="SuperRSI"?"RSI Div":id))+'</button>'
   +(id==="News"?'<button data-n="1" style="'+btn+'">'+chip(32,"#b0b0b0","ดู")+'</button>':"")
   +'<button data-x="'+id+'" style="'+btn+'">'+chip(32,ask?"#ff5252":"#808080",ask?"ลบ?":"✕")+'</button></div>';
 };
 const draw=()=>{
  const nh=hidden.has("News");
  if(window.gNewsPaint&&!!window.gNewsHide!==nh){window.gNewsHide=nh;window.gNewsPaint()}
  const sr=isOn("zone")&&!hidden.has("PA");
  if(showZone!==sr){showZone=sr;if(sr)zones();else{kc.removeOverlay({groupId:"zone"});zoneTags.length=0}}
  kc.getIndicatorByPaneId().forEach((m,pane)=>m.forEach((v,n)=>{if(v.visible&&hidden.has(OF[n]||n))kc.overrideIndicator({name:n,visible:false},pane)}));
  const panes=kc.getIndicatorByPaneId(),main=panes.get("candle_pane")||new Map();
  main.forEach((v,n)=>{if(OF[n]&&v.createTooltipDataSource!==blank)kc.overrideIndicator({name:n,createTooltipDataSource:blank},"candle_pane")});
  const groups=Object.keys(GROUPS).filter(g=>GROUPS[g].some(n=>n==="SRZ"?isOn("zone"):main.has(n)));
  const news=newsBtn();
  if(news&&news.classList.contains("on"))groups.push("News");
  const subs=[];
  panes.forEach((m,pane)=>{if(pane!=="candle_pane")m.forEach((v,n)=>subs.push([n,pane]))});
  let html="";
  if(isOn("ohlc")&&(groups.length||subs.length)){
   let top=kc.getStyles().candle.tooltip.offsetTop;
   const n=window.gNewsEl;
   if(n){
    [["min-height","0"],["height","auto"],["width","fit-content"],["padding","2px 8px"],["border-radius","6px"],["font-size","11px"]].forEach(([k,v])=>n.style.setProperty(k,v,"important"));
    const empty=n.textContent==="ไม่มีข่าวแดง/ส้มที่เหลือ";
    if(empty)n.style.setProperty("display","none","important");else n.style.removeProperty("display");
    if(!empty&&n.getClientRects().length)top=Math.max(top,n.getBoundingClientRect().bottom-box.getBoundingClientRect().top+4);
   }
   if(!folded){
    groups.forEach((g,i)=>html+=row(g,"left:8px;top:"+(top+i*34)+"px"));
    const axis=kc.getSize("candle_pane","yAxis").width;
    subs.forEach(([n,pane])=>html+=row(n,"right:"+(axis+6)+"px;top:"+(kc.getSize(pane).top+14)+"px"));
   }
   html+='<button data-f="1" style="'+btn+'position:absolute;left:8px;top:'+(top+(folded?0:groups.length*34))+'px">'+chip(40,"#b0b0b0",'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="'+(folded?"M6 9l6 6 6-6":"M6 15l6-6 6 6")+'"/></svg>'+(folded?groups.length+subs.length:""))+'</button>';
  }
  if(box.dataset.look!==html){box.dataset.look=html;box.innerHTML=html}
 };
 const newsBtn=()=>[...document.querySelectorAll("button")].find(b=>!box.contains(b)&&b.textContent==="News");
 const show=(id,on)=>{
  on?hidden.delete(id):hidden.add(id);
  try{localStorage.gold_hidden=JSON.stringify([...hidden])}catch(e){}
  kc.getIndicatorByPaneId().forEach((m,pane)=>m.forEach((v,n)=>{if((OF[n]||n)===id)kc.overrideIndicator({name:n,visible:on},pane)}));
 };
 const remove=id=>{
  show(id,true);
  if(id==="News"){const b=newsBtn();if(b&&b.classList.contains("on"))b.click();return}
  if(id==="SuperRSI")return window.gSupers([false,ymCfg().show!==false]);
  (GROUPS[id]||[id]).forEach(n=>{
   if(n==="YmlSuper")window.gSupers([srCfg().show!==false,false]);
   (KEYS[n]||[]).forEach(k=>{if(isOn(k))$id(k).click()});
  });
 };
 box.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const {t,x,f,n}=b.dataset;
  e.stopPropagation();
  if(n){const c=[...document.querySelectorAll("button")].find(q=>q.textContent==="News Calendar");if(c)c.click()}
  clearTimeout(timer);
  if(x&&arm!==x){arm=x;timer=setTimeout(()=>{arm="";draw()},3000)}
  else{
   arm="";
   if(x)remove(x);
   if(t)show(t,hidden.has(t));
   if(f){folded=!folded;try{localStorage.gold_names=folded?"0":"1"}catch(e){}}
  }
  draw();
 });
 draw();setInterval(draw,500);
}
;(() => {
  const btn = document.createElement('button');
  btn.textContent = '☁ สำรอง / กู้คืน';
  btn.style.cssText = 'display:block;width:100%;padding:12px;margin:8px 0';
  const run = async (path, token) => {
    const r = await (await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Gold': '1' }, body: JSON.stringify({ token }) })).json();
    if (r.need) {
      const t = (prompt('ใส่ GitHub token') || '').trim();
      if (t) await run(path, t);
      return;
    }
    alert(r.msg);
    if (r.ok && path === '/api/restore') setTimeout(() => location.reload(), 1000);
  };
  btn.onclick = () => {
    const c = prompt('พิมพ์ 1 = สำรอง, 2 = กู้คืน (ทับเส้นในเครื่อง)');
    const path = { 1: '/api/backup', 2: '/api/restore' }[c];
    if (path) run(path).catch(e => alert(e.message));
  };
  const place = () => {
    const h = [...document.querySelectorAll('summary')].find(e => e.textContent.includes('Data Transfer'));
    if (h) h.parentElement.append(btn); else setTimeout(place, 500);
  };
  place();
})();

;/* half-full sheet */(()=>{
const pairs=[[$("panel"),()=>$("close").click()],[$("tbox"),()=>$("tmain").click()]];
const bar=$("bar"),root=document.documentElement;
let state="half",closedAt=0;
const barH=()=>document.fullscreenElement?0:bar.getBoundingClientRect().height;
const heights=()=>{const full=innerHeight-barH();return{half:Math.min(full,Math.round(innerHeight*.5)),full}};
const fit=el=>{root.style.setProperty("--bar",barH()+"px");el.style.setProperty("--sh",heights()[state]+"px")};
pairs.forEach(([el,close],i)=>{
 new MutationObserver(()=>{
  if(el.hidden){closedAt=Date.now();return}
  const [other,shut]=pairs[1-i],switching=!other.hidden||Date.now()-closedAt<200;
  if(!other.hidden)shut();
  if(!switching)state="half";
  el.scrollTop=0;fit(el);
 }).observe(el,{attributes:true,attributeFilter:["hidden"]});
 let g=null;
 el.addEventListener("touchstart",e=>{
  g=null;
  if(e.touches.length!==1||e.target.closest("input,textarea,select"))return;
  const t=e.touches[0];
  g={x:t.clientX,y:t.clientY,t:Date.now(),h:el.getBoundingClientRect().height,top:el.scrollTop,head:t.clientY-el.getBoundingClientRect().top<64,on:false,d:0};
 },{passive:true});
 el.addEventListener("touchmove",e=>{
  if(!g)return;
  const t=e.touches[0],dx=t.clientX-g.x,d=t.clientY-g.y;
  if(!g.on){
   if(Math.hypot(dx,d)<8)return;
   if(Math.abs(dx)>Math.abs(d)||(state==="full"&&!g.head&&(d<0||g.top>0))){g=null;return}
   g.on=true;el.style.transition="none";
   e.target.dispatchEvent(new PointerEvent("pointercancel",{bubbles:true}));
  }
  e.preventDefault();g.d=d;
  el.style.setProperty("--sh",Math.max(80,Math.min(heights().full,g.h-d))+"px");
 },{passive:false});
 const end=e=>{
  if(!g||!g.on){g=null;return}
  if(e.cancelable)e.preventDefault();
  const h=heights(),now=g.h-g.d,fast=Math.abs(g.d)/(Date.now()-g.t)>.5;
  let shut=false;
  if(fast&&g.d<0)state="full";
  else if(fast&&state==="full")state="half";
  else if(fast||now<h.half*.65)shut=true;
  else state=now>(h.half+h.full)/2?"full":"half";
  g=null;el.style.transition="";
  if(shut)close();else fit(el);
 };
 el.addEventListener("touchend",end);
 el.addEventListener("touchcancel",end);
});
addEventListener("resize",()=>pairs.forEach(([el])=>{if(!el.hidden)fit(el)}));
})();

document.body.append(document.getElementById("full"));

;/* hold-slide */(()=>{
const bar=document.getElementById("bar"),bub=document.createElement("div");
bub.id="bub";document.body.append(bub);
const calm=matchMedia("(prefers-reduced-motion: reduce)");
let t,raf,on=false,block=false,hit=null,sx=0,sy=0,L=0,R=0,vL=0,vR=0,tL=0,tR=0;
const items=()=>[...["tmain","tradebtn","scanbtn","menu"].map(i=>document.getElementById(i)),bar.querySelector(".wheel")]
 .filter(b=>b&&b.offsetWidth).map(b=>{const r=b.getBoundingClientRect();return{b,r,c:r.left+r.width/2}}).sort((a,b)=>a.c-b.c);
const hover=b=>{if(b===hit)return;hit?.classList.remove("hov");hit=b;b?.classList.add("hov");if(b)navigator.vibrate?.(5)};
const aim=x=>{const l=items();if(!l.length)return;
 const c=Math.min(Math.max(x,l[0].c),l[l.length-1].c);
 let i=0;while(i<l.length-2&&c>l[i+1].c)i++;
 const a=l[i],z=l[i+1]||a,p=z===a?0:(c-a.c)/(z.c-a.c);
 const w=a.r.width+(z.r.width-a.r.width)*p+Math.sin(p*Math.PI)*36;
 tL=c-w/2;tR=c+w/2;hover((p<.5?a:z).b);
 bub.style.top=a.r.top-6+"px";bub.style.height=a.r.height+12+"px"};
const draw=()=>{const right=tL+tR>L+R;
 if(calm.matches){L=tL;R=tR}else{
  vL=(vL+(tL-L)*(right?.1:.3))*.66;vR=(vR+(tR-R)*(right?.3:.1))*.66;L+=vL;R+=vR}
 bub.style.left=L+"px";bub.style.width=Math.max(40,R-L)+"px";raf=requestAnimationFrame(draw)};
bar.addEventListener("pointerdown",e=>{if(document.fullscreenElement||e.target.closest(".wheel"))return;
 block=false;sx=e.clientX;sy=e.clientY;clearTimeout(t);
 t=setTimeout(()=>{on=true;aim(sx);L=tL;R=tR;vL=vR=0;cancelAnimationFrame(raf);draw();bub.classList.add("on")},230)});
addEventListener("pointermove",e=>{if(on)aim(e.clientX);else if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)clearTimeout(t)});
const end=ok=>{clearTimeout(t);if(!on)return;on=false;block=true;
 const b=hit;if(b){const r=b.getBoundingClientRect();tL=r.left;tR=r.right}
 setTimeout(()=>{bub.classList.remove("on");hover(null);block=false;if(ok&&b)b.click();
  setTimeout(()=>{if(!on)cancelAnimationFrame(raf)},250)},160)};
addEventListener("pointerup",()=>end(true));addEventListener("pointercancel",()=>end(false));
bar.addEventListener("click",e=>{if(block){e.stopPropagation();e.preventDefault()}},true);
bar.addEventListener("contextmenu",e=>e.preventDefault());
})();

;/* thaigold-v1 */(()=>{
const price=document.querySelector(".price"),line=document.createElement("button");
line.className="thai";line.textContent="ทองไทย ----";price.append(line);
let data=null,error="",shown=true;
try{shown=localStorage.gold_thai!=="0"}catch(e){}
const sw=document.createElement("button");sw.textContent="Thai Gold";$("ema").parentElement.append(sw);
const paint=()=>{line.hidden=!shown;sw.classList.toggle("on",shown)};
const baht=v=>v.toLocaleString("en-US",{maximumFractionDigits:2});
const clock=()=>(data.time.match(/\d{1,2}:\d{2}/)||[""])[0];
const show=()=>{
 line.textContent=data?(data.stale?"⚠ ":"")+"ทองไทย ขายออก "+baht(data.bar.sell)+" · "+data.date.slice(0,5)+" "+clock():"ทองไทย "+(error||"----");
};
const load=async()=>{
 if(!shown)return;
 try{data=await api("/api/thaigold"+(off?"?offline=1":""));error=""}catch(e){error=e.message;if(data)data.stale=true}
 show();
};
const text=()=>["🟡 ราคาทองไทย (บาทละ)",data.date+" "+data.time,"","ทองแท่ง","▸ ขายออก  "+baht(data.bar.sell),"▸ รับซื้อ  "+baht(data.bar.buy),"","ทองรูปพรรณ","▸ ขายออก  "+baht(data.orn.sell),"▸ รับซื้อ  "+baht(data.orn.buy),"",(data.stale?"⚠ ข้อมูลเก่า · ":"")+"ที่มา: สมาคมค้าทองคำ"].join("\n");
const send=async()=>{
 try{
  if(navigator.share)await navigator.share({text:text()});
  else{await navigator.clipboard.writeText(text());say("คัดลอกแล้ว ✓")}
 }catch(e){if(e.name!=="AbortError")say("ส่งข้อความไม่ได้")}
};
const open=()=>{
 if(!data){say(error||"กำลังดึงราคาทองไทย");load();return}
 closeSheet();
 sheet("ราคาทองไทย",[],[],[["ส่งราคา",send],["ปิด",closeSheet]]);
 const box=$("sheet"),el=document.createElement("div");
 el.className="tg";
 const row=(a,b,c)=>"<tr><th>"+a+"</th><td>"+b+"</td><td>"+c+"</td></tr>";
 el.innerHTML="<div class=pick><button data-k=bar>ทองแท่ง</button><button data-k=orn>รูปพรรณ</button></div><table><thead>"+row("น้ำหนัก","ซื้อจากร้าน","ขายให้ร้าน")+"</thead><tbody class=list></tbody></table><input inputmode=decimal placeholder='น้ำหนักอื่น (บาททอง)'><small></small><small class=src></small>";
 const input=el.querySelector("input"),list=el.querySelector(".list");
 let kind="bar";
 const fee=data.orn.sell-data.bar.sell;
 const line2=(name,n)=>row(name,baht(kind==="bar"?n*data.bar.sell:n*data.bar.sell+fee*Math.max(1,n)),baht(n*data[kind].buy));
 const draw=()=>{
  const sizes=[["ครึ่งสลึง",.125],["1 สลึง",.25],["2 สลึง",.5],["1 บาท",1],["2 บาท",2],["5 บาท",5],["10 บาท",10]];
  const n=parseFloat(input.value);
  if(n>0)sizes.unshift([n+" บาท",n]);
  list.innerHTML=sizes.map(s=>line2(s[0],s[1])).join("");
  el.querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===kind));
  el.querySelector("small").textContent=kind==="orn"?"ราคาซื้อรวมกำเหน็จประมาณ "+baht(fee)+" บาท ต่อบาททอง (ขั้นต่ำต่อชิ้น) แต่ละร้านคิดต่างกัน":"ไม่รวมค่าธรรมเนียมของร้าน";
 };
 el.querySelector(".src").textContent=(data.stale?"⚠ ข้อมูลเก่า · ":"")+"สมาคมค้าทองคำ "+data.date+" "+data.time+" · ดึงผ่าน api.chnwt.dev";
 el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{kind=b.dataset.k;draw()});
 input.oninput=draw;
 draw();
 let at=[...box.querySelectorAll("button")].find(b=>b.textContent==="ส่งราคา");
 while(at&&at.parentElement!==box)at=at.parentElement;
 box.insertBefore(el,at||null);
};
line.onclick=open;
sw.onclick=()=>{shown=!shown;try{localStorage.gold_thai=shown?"1":"0"}catch(e){}paint();if(shown)load()};
paint();
setInterval(load,300000);$("mode").addEventListener("click",()=>setTimeout(load,300));load();
})();
