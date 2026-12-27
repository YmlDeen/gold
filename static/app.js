
const $=i=>document.getElementById(i),F=["bal","risk","buf","offset","levels"];
const COL=["#ffdde4","#dcecff","#dff5e3","#efe2fb","#ffe8d4"];
let offset=0,now=0,hist=null,mine="",view="15min",intra={},kc=null,shown="",lastTs=0,off=true,showZone=true,found=[],groups=[],cfg={},redraw=()=>{},picked=null;
function zones(){
 if(!hist||!now||!kc)return;
 const a=[],add=(p,n)=>a.push({p,n});
 hist.periods.forEach(x=>{add(x.high+offset,"สูงสุด "+x.name);add(x.low+offset,"ต่ำสุด "+x.name)});
 const y=hist.periods[0],P=(y.high+y.low+y.close)/3;
 [[P,"Pivot"],[2*P-y.low,"R1"],[2*P-y.high,"S1"],[P+y.high-y.low,"R2"],[P-y.high+y.low,"S2"]].forEach(x=>add(x[0]+offset,x[1]));
 const r=Math.floor(now/50)*50;[r-50,r,r+50,r+100].forEach(p=>add(p,"เลขกลม"));
 mine.split("\n").forEach(l=>{const m=l.trim().match(/^([\d.]+)\s*(.*)$/);if(m&&+m[1])add(+m[1],m[2]||"แนวของคุณ")});
 a.sort((x,z)=>x.p-z.p);
 const g=[];a.forEach(l=>{const z=g[g.length-1];
  if(z&&l.p-z.lo<=4){z.hi=l.p;if(!z.n.includes(l.n))z.n.push(l.n)}else g.push({lo:l.p,hi:l.p,n:[l.n]})});
 groups=g;
 found=[...g.filter(z=>z.lo>now).slice(0,2).map(z=>({side:"sell",price:z.lo,z})).reverse(),
        ...g.filter(z=>z.hi<now).slice(-2).map(z=>({side:"buy",price:z.hi,z})).reverse()];
 g.filter(z=>z.lo<=now&&now<=z.hi).forEach(z=>found.unshift({side:"buy",price:now,z,inside:true},{side:"sell",price:now,z,inside:true}));
 kc.removeOverlay({groupId:"zone"});
 if(!showZone)return;
 found.filter(l=>!l.inside||l.side==="buy").forEach(l=>tag("zone",l.price,(l.inside?"ในแนว ":l.side==="buy"?"รับ ":"ต้าน ")+l.price.toFixed(0),l.side==="buy"?"#1f8a55":"#d6456a",()=>{openPlan(l);return true}))
}
function tag(group,value,text,color,onClick){
 const o={name:"simpleTag",groupId:group,lock:true,points:[{value}],extendData:text,styles:{line:{color,style:"dashed"},text:{backgroundColor:color}}};
 if(onClick)o.onClick=onClick;
 kc.createOverlay(o)
}
function plan(l){
 const buy=l.side==="buy",dir=buy?1:-1,entry=l.price,buf=parseFloat(cfg.buf)||0;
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
 if(!(p.dist>0))notes.push("ระยะ SL เป็น 0 ใส่ค่า SL เลยแนว ในหน้าตั้งค่า");
 else if(p.lot<.01)notes.push("ทุนและ % เสี่ยงไม่พอแม้แต่ 0.01 lot (ถ้าเปิด 0.01 จะเสี่ยง $"+risk.toFixed(2)+(bal?" = "+(risk/bal*100).toFixed(1)+"% ของพอร์ต":"")+")");
 if(p.rr<1)notes.push("R:R ต่ำกว่า 1 : 1 คือระยะกำไรสั้นกว่าระยะขาดทุน");
 notes.push("คิดที่ 1 lot = 100 oz เช็กกับโบรกก่อน ไม่รวม spread/ค่าคอม","เป็นตัวช่วยคำนวณ ไม่ใช่สัญญาณเข้าเทรด");
 sheet((p.buy?"รับ (แผน BUY) ":"ต้าน (แผน SELL) ")+l.price.toFixed(2),
  [["Entry",p.entry.toFixed(2)],["SL",p.sl.toFixed(2)+"  (ห่าง "+p.dist.toFixed(2)+")"],["TP",p.tp.toFixed(2)+"  ("+p.from+")"],["R:R","1 : "+p.rr.toFixed(2)],
   ["Lot",p.lot>=.01?p.lot.toFixed(2):"-"],["เสี่ยงจริง",p.lot>=.01?"$"+risk.toFixed(2)+" (ตั้งไว้ $"+p.money.toFixed(2)+")":"-"]],
  notes,[["← ดูแนวทั้งหมด",openLevels],["ปิด",closeSheet]])
}
function openLevels(){
 closeSheet();
 if(!found.length){sheet("แนวรับ/ต้าน",[],["ยังไม่มีข้อมูล ต้องมีราคาและข้อมูลย้อนหลังก่อน"],[["ปิด",closeSheet]]);return}
 sheet("แนวรับ/ต้าน (ราคา "+now.toFixed(2)+")",[],[off?"ออฟไลน์: ใช้ราคาล่าสุดที่เก็บไว้":"แตะแนวเพื่อคิด Entry/SL/TP/lot"],
  [...found.map(l=>[(l.inside?"ในแนว "+(l.side==="buy"?"BUY ":"SELL "):l.side==="buy"?"รับ ":"ต้าน ")+l.price.toFixed(2)+" · "+l.z.n[0]+(l.z.n.length>1?" +"+(l.z.n.length-1):""),()=>openPlan(l)]),["ปิด",closeSheet]])
}
let priceAt=0,priceFail=false;
const closed=t=>{const day=t.getUTCDay(),h=t.getUTCHours(),md=t.toISOString().slice(5,10);
 return day===6||(day===0&&h<22)||(day===5&&h>=22)||md==="12-25"||md==="01-01"||(md==="12-24"&&h>=19)};
const holiday=t=>{const md=t.toISOString().slice(5,10);return t.getUTCDay()===6||md==="12-25"||md==="01-01"||(md==="12-24"&&t.getUTCHours()>=19)};
const ts=d=>Date.parse((d.length>10?d.replace(" ","T"):d+"T00:00:00")+"+07:00");
async function loadBars(){
 const v=view;if(!kc||document.hidden)return;
 try{
  let raw;
  if(isNaN(v)){const r=await api("/api/bars?tf="+v);if(r.warning)say(r.warning);raw=r.bars}else{if(!hist)return;raw=hist.bars}
  if(v!==view)return;
  const d=raw.map(b=>({timestamp:ts(b.datetime),open:+b.open+offset,high:+b.high+offset,low:+b.low+offset,close:+b.close+offset})).filter(x=>{
   return !/(min|[0-9]h)$/.test(v)||!closed(new Date(x.timestamp))||(x.high-x.low>=3&&!holiday(new Date(x.timestamp)))});
  const key=v+"|"+offset+"|"+off;
  if(shown!==key){kc.applyNewData(d);shown=key;redraw()}else d.filter(x=>x.timestamp>=lastTs).forEach(x=>kc.updateData(x));
  lastTs=d[d.length-1].timestamp;tick();say("")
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
   .filter(x=>x.timestamp<data.timestamp);
  callback(d,d.length>0);
 }catch(e){say(e.message);callback([],true)}
}
function registerRuler(){
 klinecharts.registerOverlay({name:"elliott",totalStep:7,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c})=>[...(c.length>1?[{type:"line",attrs:{coordinates:c}}]:[]),
   ...c.map((p,i)=>({type:"text",ignoreEvent:true,attrs:{x:p.x,y:i&&p.y<c[i-1].y?p.y-10:p.y+10,text:String(i),align:"center",baseline:"middle"}}))]});
 klinecharts.registerOverlay({name:"ruler",totalStep:3,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay:o})=>{
   if(c.length<2)return [];
   const [a,b]=o.points,d=b.value-a.value,color=d>=0?"#2dc08e":"#f92855";
   const bars=Math.round((b.dataIndex??0)-(a.dataIndex??0));
   return [
    {type:"rect",attrs:{x:Math.min(c[0].x,c[1].x),y:Math.min(c[0].y,c[1].y),width:Math.abs(c[1].x-c[0].x),height:Math.abs(c[1].y-c[0].y)},styles:{style:"fill",color:d>=0?"rgba(45,192,142,.16)":"rgba(249,40,85,.16)"}},
    {type:"line",attrs:{coordinates:c},styles:{color}},
    {type:"text",attrs:{x:c[1].x,y:c[1].y+(d>=0?-6:6),text:(d>=0?"+":"")+d.toFixed(2)+" ("+(d/a.value*100).toFixed(2)+"%) "+bars+" แท่ง",align:"center",baseline:d>=0?"bottom":"top"},styles:{color:"#fff",backgroundColor:color},ignoreEvent:true}]
  }})
}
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
 kc=klinecharts.init("chart");kc.setTimezone("Asia/Bangkok");kc.setPriceVolumePrecision(2,0);kc.setStyles("dark");
 const keys=["struct","smc","sd","pat","ema","macd","ma20","ma50","rsi","lines","ohlc","grid","mark","timer","tools_on","pdhl","sess"];
 let S={log:0,struct:0,smc:0,sd:1,pat:1,line:0,ema:0,macd:0,ma20:1,ma50:1,rsi:1,lines:1,ohlc:1,grid:1,mark:1,card:1,timer:1,tools_on:1,axdrag:1,pdhl:1,sess:1},prev=null,pane=null,pane2=null;
 try{const v=JSON.parse(localStorage.gold_show);Object.keys(S).forEach(k=>{if(k in v)S[k]=v[k]})}catch(e){}
 try{prev=JSON.parse(localStorage.gold_prev)}catch(e){}
 const line=c=>({color:c,size:1,style:"solid",smooth:false,dashedValue:[2,2]});
 let items=[],ids=[],undo=[],redo=[],sel=-1,pending=null,loaded=false;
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
 const buttons=()=>{$("undo").disabled=!undo.length;$("redo").disabled=!redo.length};
 const save=()=>loaded?api("/api/drawings",items).catch(e=>say(e.message)):say("ยังโหลดเส้นเดิมไม่สำเร็จ จึงไม่เซฟ");
 const options=(type,role)=>({name:type,mode:magMode(),styles:{line:{color:ROLE[role]||"#c9a7ff",size:2}},onRightClick:()=>true});
 function paintLock(){
  const b=$("lock"),picked=sel>=0&&!!items[sel],it=picked?items[sel]:items[items.length-1];
  b.disabled=!it;
  b.textContent=!it?"ไม่มีเส้น":(it.lock?"🔒 ล็อกอยู่":"🔓 ไม่ล็อก")+(picked?" · ที่เลือก":" · ล่าสุด");
  b.style.borderColor=it&&it.lock?"#a78bfa":"";
 }
 function render(){
  paintLock();
  ids.forEach(id=>kc.removeOverlay({id}));ids=[];
  const ready=kc.getDataList().length;
  items.forEach((it,i)=>{
   if(!ready&&it.type!=="horizontalStraightLine")return;
   const before=JSON.stringify(it);
   ids.push(kc.createOverlay(Object.assign(options(it.type,it.role),{lock:!!it.lock,visible:!!S.lines,
    points:it.pts.map(p=>p.t===null?{value:p.v}:{dataIndex:toIndex(p.t),value:p.v}),
    onSelected:()=>{sel=i;paintLock();return false},onDeselected:()=>{if(sel===i)sel=-1;paintLock();return false},
    onPressedMoveEnd:e=>{
     const now=pts(e.overlay);
     it.pts.forEach((p,k)=>{const moved=e.overlay.points[k];if(p.t!==null&&moved.dataIndex===toIndex(p.t))now[k].t=p.t});
     undo.push(JSON.parse(JSON.stringify(items)));undo[undo.length-1][i]=JSON.parse(before);redo=[];
     it.pts=now;save();buttons();return false}})))
  })
 }
 redraw=render;
 const cancel=()=>{if(pending){kc.removeOverlay({id:pending});pending=null;hint="";pick();say("")}};
 const change=next=>{undo.push(items);if(undo.length>50)undo.shift();redo=[];items=next;sel=-1;render();save();buttons()};
 const travel=(from,to)=>{cancel();if(!from.length)return;to.push(items);items=from.pop();sel=-1;render();save();buttons()};
 const startTool=(type,role)=>{
  cancel();
  if(!kc.getDataList().length){say("รอกราฟโหลดก่อน");return}
  if(!S.lines){S.lines=1;apply()}
  pending=kc.createOverlay(Object.assign(options(type,role),{onDrawEnd:e=>{
   const made={type,role,pts:pts(e.overlay)},id=e.overlay.id;pending=null;hint="";pick();say("บันทึกแล้ว ✓");
   setTimeout(()=>{kc.removeOverlay({id});change([...items,made])},0);return false}}));
  hint=type==="elliott"?"แตะ 6 จุด: 0 ถึง 5":type==="zoneBand"?"แตะ 2 ครั้ง: ขอบบน และขอบล่าง":type==="fibExt"?"แตะ 3 จุด: A, B แล้ว C":type==="priceChannelLine"?"แตะ 3 จุด: เส้นหลัก 2 จุด แล้วความกว้าง":type==="horizontalStraightLine"?"แตะบนกราฟตรงราคาที่ต้องการ":"แตะจุดแรก แล้วแตะจุดที่สอง";pick(type);say(hint)
 };
 const memo={},zf={};
 const off=(t,tz)=>{const h=Math.floor(t/36e5),k=tz+h;
  if(!(k in memo)){const p={};
   (zf[tz]||(zf[tz]=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric"}))).formatToParts(h*36e5).forEach(x=>p[x.type]=+x.value);
   memo[k]=Date.UTC(p.year,p.month-1,p.day,p.hour)-h*36e5}
  return memo[k]};
 const gap=d=>{let m=Infinity;for(let i=Math.max(1,d.length-20);i<d.length;i++)m=Math.min(m,d[i].timestamp-d[i-1].timestamp);return m};
 klinecharts.registerIndicator({name:"PDHL",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,kLineDataList:d,bounding,xAxis,yAxis})=>{
  if(d.length<2||gap(d)>=864e5)return true;
  const day=t=>Math.floor((t+off(t,"America/New_York")+252e5)/864e5),week=t=>Math.floor((day(t)+3)/7);
  ctx.save();ctx.font="10px sans-serif";ctx.textAlign="right";ctx.lineWidth=1;ctx.setLineDash([4,3]);
  [[day,"PDH","PDL","deepskyblue"],[week,"PWH","PWL","orange"]].forEach(([id,hn,ln,color])=>{
   const cur=id(d[d.length-1].timestamp);let i=d.length-1;
   while(i>=0&&id(d[i].timestamp)===cur)i--;
   if(i<0)return;
   const start=i+1,prev=id(d[i].timestamp);let hi=-Infinity,lo=Infinity;
   while(i>=0&&id(d[i].timestamp)===prev){hi=Math.max(hi,d[i].high);lo=Math.min(lo,d[i].low);i--}
   if(i<0)return;
   const x=Math.max(0,xAxis.convertToPixel(start));
   [[hn,hi],[ln,lo]].forEach(([n,v])=>{const y=yAxis.convertToPixel(v);ctx.strokeStyle=ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bounding.width,y);ctx.stroke();ctx.fillText(n+" "+v.toFixed(2),bounding.width-4,y-3)})});
  ctx.restore();return true}});
 klinecharts.registerIndicator({name:"SESS",shortName:"",figures:[],calc:d=>d.map(()=>({})),draw:({ctx,kLineDataList:d,visibleRange,bounding,barSpace,xAxis})=>{
  if(d.length<2||gap(d)>36e5)return true;
  ctx.save();ctx.globalAlpha=.7;
  ctx.globalAlpha=1;ctx.font="500 10px 'IBM Plex Sans Thai',sans-serif";ctx.textBaseline="middle";ctx.textAlign="left";
  const from=Math.max(0,visibleRange.from),to=Math.min(d.length,visibleRange.to),half=barSpace.bar/2;
  [["Asia/Tokyo",9,18,"242,193,78","โตเกียว"],["Europe/London",8,17,"66,165,245","ลอนดอน"],["America/New_York",8,17,"255,112,88","นิวยอร์ก"]].forEach(([tz,a,b,rgb,name],k)=>{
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
 const apply=()=>{
  kc.removeIndicator("candle_pane","MA");
  const n=[],c=[];
  if(S.ma20){n.push(20);c.push(line("orange"))}
  if(S.ma50){n.push(50);c.push(line("mediumpurple"))}
  if(n.length)kc.createIndicator({name:"MA",calcParams:n,styles:{lines:c}},true,{id:"candle_pane"});
  if(S.rsi&&!pane)pane=kc.createIndicator({name:"RSI",calcParams:[14]},false,{height:90});
  if(!S.rsi&&pane){kc.removeIndicator(pane,"RSI");pane=null}
  kc.removeIndicator("candle_pane","EMA");
  [["struct","STRUCT"],["smc","SMC"],["sd","SD"],["pat","PAT"]].forEach(([k,name])=>{kc.removeIndicator("candle_pane",name);if(S[k])kc.createIndicator(name,true,{id:"candle_pane"})});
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
  if(axis&&e.touches&&S.axdrag)kc._chartEvent.mouseDownEvent(ev(p))};
 const move=e=>{
  if(!axis||!(e.touches||e.buttons))return;
  if(!S.axdrag){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();return}
  if(e.touches&&e.touches.length===1){kc._chartEvent.pressedMouseMoveEvent(ev(e.touches[0]));if(e.cancelable)e.preventDefault()}};
 const resetX=()=>{kc.setBarSpace(space);kc.scrollToRealTime()};
 ["touchstart","mousedown"].forEach(n=>window.addEventListener(n,down,{capture:true,passive:true}));
 ["touchmove","mousemove"].forEach(n=>window.addEventListener(n,move,{capture:true,passive:false}));
 window.addEventListener("touchend",e=>{
  const p=e.changedTouches[0];
  if(axis!=="x"||Math.hypot(p.clientX-sx,p.clientY-sy)>10){last=0;return}
  if(Date.now()-last<350){resetX();last=0}else last=Date.now()},{capture:true,passive:true});
 $("chart").addEventListener("dblclick",e=>{if(onAxis(e)==="x")resetX()});
 let free=false,pan=null;
 const yc=()=>kc.getDrawPaneById("candle_pane").getAxisComponent();
 $("free").onclick=()=>{free=!free;$("free").classList.toggle("on",free);if(!free){yc().setAutoCalcTickFlag(true);kc.setStyles({});kc.scrollToRealTime()}};
 window.addEventListener("touchstart",e=>{pan=null;
  if(!free||pending||e.touches.length!==1||!$("chart").contains(e.target)||e.target.closest("#tools")||onAxis(e.touches[0]))return;
  pan={p:ev(e.touches[0]),t:Date.now(),go:false}},{capture:true,passive:true});
 window.addEventListener("touchmove",e=>{
  if(!pan)return;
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
  if(showZone||keys.some(k=>S[k])){
   prev={zone:showZone};keys.forEach(k=>{prev[k]=S[k];S[k]=0});
   try{localStorage.gold_prev=JSON.stringify(prev)}catch(e){}
   if(showZone)$("zone").click();
  }else{
   keys.forEach(k=>S[k]=prev&&prev[k]!==undefined?prev[k]:(["ema","macd","struct","smc"].includes(k)?0:1));
   if(!prev||prev.zone)$("zone").click();
  }
  apply();
 };
 $("tmain").onclick=()=>{$("tbox").hidden=!$("tbox").hidden;$("tmain").classList.toggle("on",!$("tbox").hidden);if($("tbox").hidden)cancel()};
 document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>startTool(b.dataset.tool));
 document.querySelectorAll("[data-role]").forEach(b=>b.onclick=()=>startTool(b.dataset.role==="zone"?"zoneBand":"horizontalStraightLine",b.dataset.role));
 $("undo").onclick=()=>travel(undo,redo);
 $("redo").onclick=()=>travel(redo,undo);
 $("del").onclick=()=>{cancel();if(!items.length)return;const i=sel>=0?sel:items.length-1;if(items[i].lock){say("เส้นนี้ล็อกอยู่");return}change(items.filter((_,k)=>k!==i))};
 $("lock").onclick=()=>{cancel();if(!items.length)return;const i=sel>=0?sel:items.length-1,on=!items[i].lock;change(items.map((x,k)=>k===i?{...x,lock:on}:x));sel=i;paintLock();say(on?"ล็อกแล้ว 🔒":"ปลดล็อกแล้ว")};
 $("clear").onclick=()=>{cancel();if(items.length&&confirm("ลบเส้นที่วาดทั้งหมด?"))change([])};
 $("levelsbtn").onclick=openLevels;
 buttons();apply();
 try{const got=(await api("/api/drawings")).items;if(!Array.isArray(got))throw new Error("โหลดเส้นไม่สำเร็จ");items=got;loaded=true;render()}catch(e){say(e.message)}

 setInterval(()=>{
  let e=$("cdbox");
  if(!e){e=document.createElement("div");e.id="cdbox";e.style.cssText="position:absolute;z-index:5;pointer-events:none;color:white;font:13px sans-serif;text-align:center;border-radius:0 0 4px 4px";$("chart").append(e)}
  const t={"1min":60,"5min":300,"15min":900,"30min":1800,"1h":3600}[view];
  const d=kc.getDataList(),k=d[d.length-1];
  e.hidden=off||!t||!S.timer||!k;
  if(e.hidden)return;
  const y=kc.convertToPixel({value:k.close},{paneId:"candle_pane",absolute:true}).y;
  const a=kc.getSize("candle_pane","yAxis");
  e.hidden=!a||!(y>=0&&y<=a.height);
  if(e.hidden)return;
  e.style.left=a.left+"px";e.style.width=a.width+"px";e.style.top=(y+10)+"px";
  e.style.background=k.close>=k.open?"rgb(45,192,142)":"rgb(249,40,85)";
  const r=t-Math.floor(Date.now()/1000)%t;
  e.textContent=String(Math.floor(r/60)).padStart(2,"0")+":"+String(r%60).padStart(2,"0");
 },100);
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
  [["สูงสุด",p.high],["ต่ำสุด",p.low],["เปิด",p.open],["ปิด",p.close]].forEach(([k,v])=>{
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
 if(!kc||!now||off||closed(new Date()))return;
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
 await document.documentElement.requestFullscreen();await screen.orientation.lock("landscape")
}catch(e){say("หมุนจอเองได้เลย")}};
const label=()=>{
 const f={hour:"2-digit",minute:"2-digit"};if(off){f.day="numeric";f.month="numeric"}
 const at=priceAt?" · "+new Date(priceAt*1000).toLocaleString("th-TH",f):"",shut=closed(new Date());
 $("mode").textContent="● "+(priceFail?"ดึงราคาไม่ได้":(off?"ออฟไลน์ (แตะต่อ)":shut?"ตลาดปิด":Date.now()/1000-priceAt>180?"ราคาเก่า":"ออนไลน์")+at);
 $("mode").style.color=priceFail?"rgb(255,120,140)":off||shut?"rgb(170,174,184)":"rgb(45,192,142)"};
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

const panel=open=>{if(open)closeSheet();$("panel").hidden=!open;$("menu").classList.toggle("on",open)};
$("close").onclick=()=>panel(false);
$("levelsbtn").addEventListener("click",()=>panel(false));

function analyze(d){
 const N=3,n=d.length-1,marks=[],breaks=[],obs=[],fvgs=[];
 let hi=null,lo=null,trend=0;
 const swing=(i,key,dir)=>{for(let k=1;k<=N;k++)if(!(dir*(d[i][key]-d[i-k][key])>0&&dir*(d[i][key]-d[i+k][key])>=0))return false;return true};
 const broke=(s,j,side)=>{
  breaks.push({from:s.i,to:j,p:s.p,side,name:trend===-side?"CHoCH":"BOS"});trend=side;s.done=true;
  let m=s.i;for(let k=s.i;k<j;k++)if(side>0?d[k].low<d[m].low:d[k].high>d[m].high)m=k;
  for(let k=m;k>=s.i;k--)if(side*(d[k].close-d[k].open)<0){obs.push({i:k,at:j,top:d[k].high,bottom:d[k].low,side});break}
 };
 for(let j=0;j<n;j++){
  const i=j-N;
  if(i>=N){
   if(swing(i,"high",1)){const p=d[i].high;if(hi)marks.push({i,p,text:p>hi.p?"HH":"LH",up:true});hi={i,p}}
   if(swing(i,"low",-1)){const p=d[i].low;if(lo)marks.push({i,p,text:p>lo.p?"HL":"LL",up:false});lo={i,p}}
  }
  if(hi&&!hi.done&&d[j].close>hi.p)broke(hi,j,1);
  if(lo&&!lo.done&&d[j].close<lo.p)broke(lo,j,-1);
  if(j>=2){
   if(d[j].low>d[j-2].high)fvgs.push({i:j-2,at:j,top:d[j].low,bottom:d[j-2].high,side:1});
   if(d[j].high<d[j-2].low)fvgs.push({i:j-2,at:j,top:d[j-2].low,bottom:d[j].high,side:-1});
  }
 }
 const after=(z,test)=>d.slice(z.at+1,n).some(test);
 return {marks,breaks,
  obs:[1,-1].flatMap(s=>obs.filter(z=>z.side===s&&!after(z,b=>s>0?b.close<z.bottom:b.close>z.top)).slice(-1)),
  fvgs:fvgs.filter(z=>!d.slice(z.at+1).some(b=>z.side>0?b.low<=z.bottom:b.high>=z.top)).slice(-5)}
}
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
function sdZones(d){return sdPick(sdAll(d),d.length-1)}
function patterns(d,zones){
 const n=d.length-1,out=[],last={"1":-9,"-1":-9};
 for(let i=8;i<n;i++){
  const c=d[i],p=d[i-1],q=d[i-2],a=atrOf(d,i),r=c.high-c.low,b=Math.abs(c.close-c.open);
  if(r<.6*a)continue;
  const up=c.high-Math.max(c.open,c.close),dn=Math.min(c.open,c.close)-c.low,prior=d.slice(i-8,i);
  for(const side of [1,-1]){
   const ext=side>0?Math.min(c.low,p.low)<=Math.min(...prior.map(k=>k.low)):Math.max(c.high,p.high)>=Math.max(...prior.map(k=>k.high));
   const inZone=sdPick(zones,i+1).some(z=>z.side===side&&z.i+3<i&&c.low<=z.top&&c.high>=z.bottom);
   if(!ext&&!inZone)continue;
   const green=side*(c.close-c.open)>0,pb=Math.abs(p.close-p.open),qb=Math.abs(q.close-q.open);
   let name="";
   if(side*(q.close-q.open)<0&&qb>.5*a&&pb<.4*qb&&green&&side*(c.close-(q.open+q.close)/2)>0)name=side>0?"Morning Star":"Evening Star";
   else if(green&&side*(p.close-p.open)<0&&b>pb&&side*(c.close-p.open)>=0&&side*(p.close-c.open)>=-.1*a)name=side>0?"Bull Engulfing":"Bear Engulfing";
   else if((side>0?dn:up)>=.55*r&&(side>0?up:dn)<=.25*r)name=side>0?"Hammer":"Shooting Star";
   else if(b<=.1*r)name="Doji";
   if(!name||i-last[side]<4)continue;
   if(i<n-1){if(!(side>0?d[i+1].close>c.high:d[i+1].close<c.low))continue}else name+=" ?";
   last[side]=i;out.push({i,side,name,p:side>0?c.low:c.high});
  }
 }
 return out;
}
function registerExtra(){
 const memo=fn=>{let k,v;return d=>{const b=d[d.length-1],n=[d.length,d[0].timestamp,d[0].close,b.timestamp,b.high,b.low,b.close].join();if(n!==k){k=n;v=fn(d)}return v}};
 const cAnalyze=memo(analyze),cSd=memo(sdZones),cPat=memo(d=>patterns(d,sdAll(d)));
 const UP="rgb(45,192,142)",DOWN="rgb(249,40,85)";
 const used=[],put=(ctx,t,x,y,dir)=>{const w=ctx.measureText(t).width;for(let k=0;k<5&&used.some(u=>Math.abs(u.x-x)<(u.w+w)/2+2&&Math.abs(u.y-y)<12);k++)y+=12*dir;used.push({x,y,w});ctx.fillText(t,x,y)};
 const painter=paint=>({ctx,kLineDataList:d,xAxis,yAxis,bounding})=>{
  if(d.length<10)return true;
  ctx.save();ctx.font="11px 'IBM Plex Sans Thai',sans-serif";ctx.textAlign="center";ctx.lineWidth=1;used.length=0;
  paint(ctx,cAnalyze(d),i=>xAxis.convertToPixel(i),v=>yAxis.convertToPixel(v),bounding.width,d);
  ctx.restore();return true
 };
 const add=(name,paint)=>klinecharts.registerIndicator({name,shortName:name,figures:[],calc:d=>d.map(()=>({})),draw:painter(paint)});
 add("STRUCT",(ctx,r,x,y)=>{
  r.marks.forEach(m=>{ctx.fillStyle=m.up?DOWN:UP;put(ctx,m.text,x(m.i),y(m.p)+(m.up?-6:14),m.up?-1:1)});
  ctx.setLineDash([4,3]);
  r.breaks.slice(-6).forEach(b=>{const c=b.side>0?UP:DOWN;ctx.strokeStyle=ctx.fillStyle=c;
   ctx.beginPath();ctx.moveTo(x(b.from),y(b.p));ctx.lineTo(x(b.to),y(b.p));ctx.stroke();
   put(ctx,b.name,(x(b.from)+x(b.to))/2,y(b.p)+(b.side>0?-4:12),b.side>0?-1:1)});
 });
 add("SMC",(ctx,r,x,y,width)=>{
  const used=[];
  const box=(z,fill,label)=>{const left=x(z.i),top=y(z.top),h=Math.max(1,y(z.bottom)-top);
   ctx.fillStyle=fill;ctx.fillRect(left,top,width-left,h);ctx.fillStyle="white";ctx.textAlign="right";let lx=width-4;const ty=top+h/2+4;while(used.some(u=>u[0]===lx&&Math.abs(u[1]-ty)<12))lx-=32;used.push([lx,ty]);ctx.fillText(label,lx,ty)};
  r.fvgs.forEach(z=>box(z,z.side>0?"rgba(45,192,142,.14)":"rgba(249,40,85,.14)","FVG"));
  r.obs.forEach(z=>box(z,z.side>0?"rgba(0,160,255,.14)":"rgba(255,160,0,.14)","OB"));
 });
 add("SD",(ctx,r,x,y,width,d)=>{
  cSd(d).forEach(z=>{const c=z.side>0?"45,192,142":"249,40,85",left=x(z.i),top=y(z.top),h=Math.max(1,y(z.bottom)-top);
   ctx.fillStyle="rgba("+c+",.12)";ctx.fillRect(left,top,width-left,h);
   ctx.strokeStyle="rgba("+c+",.7)";ctx.strokeRect(left,top,width-left,h);
   ctx.fillStyle="rgb("+c+")";ctx.textAlign="left";ctx.fillText(z.side>0?"Demand":"Supply",Math.max(left,4)+3,top+12)});
 });
 add("PAT",(ctx,r,x,y,width,d)=>{
  cPat(d).forEach(m=>{ctx.fillStyle=m.side>0?"rgb(45,192,142)":"rgb(249,40,85)";
   put(ctx,m.name,x(m.i),y(m.p)+(m.side>0?18:-10),m.side>0?1:-1)});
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
   return [guide,...figures(c,o.points.map(q=>q.value),bounding.width,yAxis)]
  }});
 fibAdd("fibonacciLine",3,(c,v,w,y)=>fibDraw(Math.min(c[0].x,c[1].x),w,y,v[0],v[1]-v[0],[0,0.333,0.382,0.5,0.618,0.809,1,1.236,1.382,1.618,2,2.618],""));
 fibAdd("fibExt",4,(c,v,w,y)=>c.length<3?[]:fibDraw(c[0].x,w,y,v[2],v[1]-v[0],[0,0.618,1,1.618,2.618],"FE "));
 klinecharts.registerOverlay({name:"rect",totalStep:3,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c})=>c.length<2?[]:[{type:"rect",attrs:{x:Math.min(c[0].x,c[1].x),y:Math.min(c[0].y,c[1].y),width:Math.abs(c[1].x-c[0].x),height:Math.abs(c[1].y-c[0].y)},
   styles:{style:"stroke_fill",color:"rgba(201,167,255,.15)",borderColor:"rgb(201,167,255)"}}]});
}

document.querySelectorAll("[data-tool],[data-role]").forEach(b=>b.addEventListener("click",()=>{$("tbox").hidden=true;$("tmain").classList.remove("on")}));

function magMode(){try{return localStorage.gold_mag||"normal"}catch(e){return "normal"}}
(()=>{
 const names={normal:"แม่เหล็ก: ปิด",weak_magnet:"แม่เหล็ก: อ่อน",strong_magnet:"แม่เหล็ก: แข็ง"},order=Object.keys(names);
 const mag=$("magnet"),btn=$("loupe"),box=$("chart");
 const paintMag=()=>{const m=magMode();mag.textContent=names[m];mag.classList.toggle("on",m!=="normal")};
 mag.onclick=()=>{try{localStorage.gold_mag=order[(order.indexOf(magMode())+1)%3]}catch(e){}kc.overrideOverlay({mode:magMode()});paintMag()};
 paintMag();
 let on=false;try{on=localStorage.gold_loupe==="1"}catch(e){}
 const S=130,Z=2.5,lens=document.createElement("canvas");
 lens.width=lens.height=S*2;lens.hidden=true;
 lens.style.cssText="position:absolute;top:8px;width:"+S+"px;height:"+S+"px;border-radius:50%;border:2px solid rgb(139,116,214);z-index:8;pointer-events:none";
 box.appendChild(lens);
 const g=lens.getContext("2d");
 btn.classList.toggle("on",on);
 btn.onclick=()=>{on=!on;btn.classList.toggle("on",on);try{localStorage.gold_loupe=on?"1":"0"}catch(e){}};
 const show=e=>{
  if(!on||e.target.closest("#tools"))return;
  const p=e.touches[0],b=box.getBoundingClientRect(),px=p.clientX-b.left,py=p.clientY-b.top;
  requestAnimationFrame(()=>{
   lens.hidden=false;
   lens.style.left=px<b.width/2?"auto":"8px";lens.style.right=px<b.width/2?"60px":"auto";
   g.fillStyle="rgb(19,23,34)";g.fillRect(0,0,S*2,S*2);
   box.querySelectorAll("canvas").forEach(c=>{
    const r=c.getBoundingClientRect();if(c===lens||!c.width||!r.width)return;
    const k=c.width/r.width,w=S/Z;
    g.drawImage(c,(px-(r.left-b.left)-w/2)*k,(py-(r.top-b.top)-w/2)*k,w*k,w*k,0,0,S*2,S*2);
   });
   g.strokeStyle="white";g.lineWidth=1;g.beginPath();g.moveTo(S-14,S);g.lineTo(S+14,S);g.moveTo(S,S-14);g.lineTo(S,S+14);g.stroke();
  });
 };
 const hide=()=>requestAnimationFrame(()=>lens.hidden=true);
 ["touchstart","touchmove"].forEach(n=>box.addEventListener(n,show,{capture:true,passive:true}));
 ["touchend","touchcancel"].forEach(n=>box.addEventListener(n,hide,{capture:true,passive:true}));
})();

function dragPlan(){
 const d=kc?kc.getDataList():[];
 if(!d.length){say("รอกราฟโหลดก่อน");return}
 closeSheet();
 const last=d[d.length-1].close,a=atrOf(d,d.length-1)||5,v={e:last,s:last-2*a,t:last+4*a};
 const card=()=>{
  const dist=Math.abs(v.e-v.s),gain=Math.abs(v.t-v.e),buy=v.t>v.e,ok=buy?v.s<v.e:v.s>v.e;
  const money=(parseFloat(cfg.bal)||0)*(parseFloat(cfg.risk)||0)/100;
  const lot=ok&&dist>0?Math.floor(money/(dist*100)*100+1e-9)/100:0;
  sheet(ok?(buy?"BUY":"SELL")+" · lot "+(lot>=.01?lot.toFixed(2):"-"):"SL กับ TP อยู่ฝั่งเดียวกัน",
   [["R:R",ok&&dist>0?"1 : "+(gain/dist).toFixed(2):"-"],["ขาดทุน / กำไร",lot>=.01?"$"+(lot*dist*100).toFixed(2)+" / $"+(lot*gain*100).toFixed(2):"-"]],
   [ok&&lot<.01?"ทุนและ % เสี่ยงไม่พอสำหรับ 0.01 lot":"ลากเส้นเพื่อปรับ · 1 lot = 100 oz · ไม่รวม spread"],(ok&&lot>=.01?[["เปิดไม้ทดลอง",()=>{openPaper({...v,lot,buy});closeSheet()}]]:[]).concat([["ปิด",closeSheet]]));
  $("sheet").className="mini"};
 [["e","Entry","rgb(109,79,194)"],["s","SL","rgb(179,38,30)"],["t","TP","rgb(11,122,117)"]].forEach(([k,name,color])=>{
  const read=o=>setTimeout(()=>{if($("sheet").hidden)return;v[k]=o.points[0].value;card()},0);
  kc.createOverlay({name:"planLine",groupId:"plan",extendData:name,points:[{value:v[k]}],styles:{line:{color,size:2}},
   onRightClick:()=>true,onPressedMoving:e=>{read(e.overlay);return false},onPressedMoveEnd:e=>{read(e.overlay);return false}})});
 card()
}
$("planbtn").onclick=()=>{$("tbox").hidden=true;$("tmain").classList.remove("on");dragPlan()};
function openPage(name,title){
 panel(true);document.querySelector(".top b").textContent=title;
 document.querySelectorAll("[data-page]").forEach(p=>p.hidden=p.dataset.page!==name);$("panel").scrollTop=0}
$("menu").onclick=()=>$("panel").hidden?openPage("set","ตั้งค่า"):panel(false);
$("scanbtn").onclick=()=>openPage("scan","วิเคราะห์");
$("tradebtn").onclick=()=>openPage("trade","แผนเทรด");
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
function drawPaper(){
 const done=paper.filter(x=>x.pl!==undefined),win=done.filter(x=>x.pl>0).length,sum=done.reduce((a,x)=>a+x.pl,0);
 $("paper").textContent=done.length?"ชนะ "+win+"/"+done.length+" ("+Math.round(win/done.length*100)+"%) · รวม $"+sum.toFixed(2):paper.length?"":"ยังไม่มีไม้ เปิดได้จากคิด lot";
 paper.slice().reverse().forEach(x=>{const b=document.createElement("button");
  b.textContent=(x.buy?"BUY ":"SELL ")+x.lot.toFixed(2)+" @ "+x.e.toFixed(2)+" · "+(x.pl!==undefined?"$"+x.pl.toFixed(2):(x.open?"ถืออยู่":"รอราคา ✕"))+(x.gap?" · ตรวจไม่ครบ":"");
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
 if(off||!paper.some(x=>x.open&&x.pl===undefined))return;
 try{const r=await api("/api/bars?tf=1min");
  if(r.warning||!r.bars||!r.bars.length)return;
  const first=ts(r.bars[0].datetime),last=ts(r.bars[r.bars.length-1].datetime);
  paper.forEach(x=>{
   if(!x.open||x.pl!==undefined)return;
   if(!x.at){x.at=x.chk=Date.now();x.gap=true;return}
   if(first>x.chk)x.gap=true;
   for(const b of r.bars){
    const t=ts(b.datetime);
    if(t<=x.at||t<x.chk-60000)continue;
    const hi=+b.high+offset,lo=+b.low+offset;
    const exit=(x.buy?lo<=x.s:hi>=x.s)?x.s:(x.buy?hi>=x.t:lo<=x.t)?x.t:null;
    if(exit!==null){x.pl=(exit-x.e)*(x.buy?1:-1)*x.lot*100;notify("ไม้ทดลองปิดแล้ว $"+x.pl.toFixed(2));break}
   }
   x.chk=Math.max(x.chk,last)});
  savePaper()}catch(e){say(e.message)}
}
setTimeout(paperBack,5000);setInterval(paperBack,120000);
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
  if(!kc)return;
  const t={family:"IBM Plex Sans Thai"};
  kc.setStyles({xAxis:{tickText:t},yAxis:{tickText:t},candle:{priceMark:{last:{text:t}}},crosshair:{horizontal:{text:t},vertical:{text:t}}});
};
document.fonts.load("12px 'IBM Plex Sans Thai'").then(()=>setTimeout(font,800));
})();

/* ui-v4 */
;(()=>{
const F="IBM Plex Sans Thai",run=()=>{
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
  box.style.cssText = 'position:fixed;inset:0;z-index:100;background:#0d1017;transition:opacity .4s';
  const c = document.createElement('canvas');
  const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1;
  c.width = w * d;
  c.height = h * d;
  c.style.cssText = 'width:100%;height:100%;display:block';
  const t = document.createElement('div');
  t.textContent = 'XAU/USD';
  t.style.cssText = 'position:absolute;top:45%;left:50%;transform:translateX(-50%);padding:10px 22px;border-radius:14px;background:rgba(13,16,23,.9);color:#f2c14e;font-size:28px;font-weight:600';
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
