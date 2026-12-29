(()=>{
let RULES=[];
fetch("/news_rules.json").then(r=>r.json()).then(list=>RULES=list.map(r=>[new RegExp(r.match,"i"),r.text,r.dir])).catch(()=>say("อ่าน news_rules.json ไม่ได้"));
const DOWN="ดอลลาร์มักแข็ง ทองมักถูกกด",UP="ดอลลาร์มักอ่อน ทองมักได้แรงหนุน";
function explain(title){
 const r=RULES.find(x=>x[0].test(title));
 if(!r)return["ยังไม่มีคำอธิบายของข่าวนี้"];
 if(!r[2])return[r[1]];
 const hi=r[2]==="up";
 return[r[1],"สูงกว่าคาด: "+(hi?DOWN:UP),"ตามคาด: มักแกว่งน้อย","ต่ำกว่าคาด: "+(hi?UP:DOWN),"แนวโน้มตามตำรา ไม่ใช่สัญญาณเทรด"];
}
const el=(tag,text,css)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(css)e.style.cssText=css;return e};
const box=el("div","","position:fixed;inset:0;z-index:50;background:var(--bg);overflow:auto;padding:8px;display:flex;flex-direction:column;gap:6px");
box.hidden=true;
let data={events:[],stale:false,fetched:0},all=false,busy=false,err="",past=null,low=false;
const IMPACT={High:["#e5484d","High"],Medium:["#f08c2e","Medium"],Low:["#f2d14e","Low"],Holiday:["#c9ced8","Holiday"]};
const fmt=(t,o)=>new Date(t).toLocaleString("th-TH",{timeZone:"Asia/Bangkok",...o});
async function load(force){
 busy=true;err="";draw();
 try{data=await api("/api/news"+(force?"?force=1":""));if(!data.events.length)err="ไม่มีข้อมูลข่าว"}catch(e){err=e.message}
 busy=false;draw();
}
async function showPast(){
 err="";
 try{past=(await api("/api/news?history=1")).events}catch(e){err=e.message;past=[]}
 draw();
}
const move=v=>v===undefined?"-":(v>0?"▲ +":v<0?"▼ ":"")+v.toFixed(2);
let mine={};
try{mine=JSON.parse(localStorage.gold_actual)||{}}catch(e){}
const keyOf=e=>e.title+"|"+Date.parse(e.date);
function actual(e){
 if(mine[keyOf(e)])return[mine[keyOf(e)],"กรอกเอง"];
 const t=Date.parse(e.date);
 const later=old.concat(week,data.events,past||[]).filter(x=>x.title===e.title&&x.previous&&Date.parse(x.date)>t&&Date.parse(x.date)-t<45*864e5).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))[0];
 return later?[later.previous,"จากครั้งก่อนของรอบถัดไป"]:null;
}
function numRow(e,b){
 if(e.impact==="Holiday"||!(e.forecast||e.previous))return;
 const past_=Date.parse(e.date)<=Date.now(),a=past_?actual(e):null,manual=!!mine[keyOf(e)];
 const grid=el("div");grid.className="news-nums";
 const cell=(label,value)=>{const c=el("div");c.append(el("small",label),el("span",value||"-"));grid.append(c);return c};
 cell("Forecast",e.forecast);cell("Previous",e.previous);
 const c=cell(a&&!manual?"Actual (ย้อน)":past_?"Actual ✎":"Actual",a?a[0]:past_?"-":"รอ");
 if(past_){c.className="edit";c.onclick=ev=>{
  ev.stopPropagation();
  const v=prompt("ค่าจริงของ "+e.title+" (เว้นว่างเพื่อลบ)",mine[keyOf(e)]||"");
  if(v===null)return;
  if(v.trim())mine[keyOf(e)]=v.trim();else delete mine[keyOf(e)];
  try{localStorage.gold_actual=JSON.stringify(mine)}catch(x){}
  const y=box.scrollTop;draw();box.scrollTop=y;
 }}
 b.append(grid);
}
function drawPast(){
 box.textContent="";
 const btn=(text,fn)=>{const b=el("button",text,"min-height:44px;flex:1");b.onclick=fn;return b};
 const bar=el("div","","display:flex;gap:6px;position:sticky;top:-8px;background:var(--bg);padding:8px 0;flex:none");
 bar.append(btn("← This Week",()=>{past=null;draw()}),btn(low?"Hide Low":"Show Low",()=>{low=!low;drawPast()}));
 box.append(bar,el("div","ทองขยับ (USD) หลังข่าว 15 นาที / 1 ชม. · ข่าวที่ออกเวลาเดียวกันได้ตัวเลขเดียวกัน","font-size:12px;color:#b7bfcc"));
 if(err)box.append(el("div",err,"color:#ffab66"));
 const list=past.filter(e=>low||e.impact!=="Low");
 if(!list.length)box.append(el("div","ยังไม่มีประวัติ จะเริ่มเก็บจากข่าวที่ออกแล้ว"+(low?"":" ลองกด Show Low")));
 list.forEach(e=>{
  const [color,label]=IMPACT[e.impact]||IMPACT.Holiday;
  const b=el("button","","text-align:left;flex:none"),info=el("div","","font-weight:400;font-size:13px;margin-top:8px");
  const top=el("div","","display:flex;justify-content:space-between;font-size:13px");
  top.append(el("span",fmt(e.date,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})),el("span",label,"padding:1px 10px;border-radius:6px;color:#14161c;background:"+color));
  b.append(top,el("div",e.title),el("div","15m "+move(e.m15)+"  ·  1h "+move(e.m60),"font-size:14px;color:#8fe3ef"));
  if(e.m60===undefined)b.append(el("div","ยังไม่มีแท่งราคาช่วงนั้น เปิดกราฟ 15m สักครั้ง","font-weight:400;font-size:12px;color:#ffab66"));
  explain(e.title).forEach(x=>info.append(el("div",x)));
  const same=past.filter(x=>x.title===e.title&&x.date<e.date).slice(0,6);
  if(same.length){info.append(el("div","Previous Releases","margin-top:6px;color:#f2c14e"));same.forEach(x=>info.append(el("div",fmt(x.date,{day:"numeric",month:"short"})+": "+move(x.m15)+" / "+move(x.m60))))}
  const st=past.filter(x=>x.title===e.title&&x.m60!==undefined);
  if(st.length)info.append(el("div","สถิติ 1h จาก "+st.length+" ครั้ง: ขึ้น "+st.filter(x=>x.m60>0).length+" ลง "+st.filter(x=>x.m60<0).length+" · ขยับเฉลี่ย "+(st.reduce((s,x)=>s+Math.abs(x.m60),0)/st.length).toFixed(2),"margin-top:6px;color:rgb(242,193,78)"));
  info.hidden=true;b.onclick=()=>info.hidden=!info.hidden;
  numRow(e,b);b.append(info);box.append(b);
 });
}
function draw(){
 if(past)return drawPast();
 box.textContent="";
 const btn=(text,fn)=>{const b=el("button",text,"min-height:44px;flex:1");b.onclick=fn;return b};
 const bar=el("div","","display:flex;gap:6px;position:sticky;top:-8px;background:var(--bg);padding:8px 0;flex:none");
 const upd=btn(busy?"กำลังอัปเดต...":"↻ Update",()=>load(true));upd.disabled=busy;
 bar.append(btn("✕ Close",()=>box.hidden=true),upd,btn("History",showPast));
 box.append(bar,el("div","ข่าว USD สัปดาห์นี้ · เวลาไทย"+(data.fetched?" · ดึงเมื่อ "+fmt(data.fetched*1000,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):""),"font-size:12px;color:#b7bfcc"));
 if(err)box.append(el("div",err,"color:#ffab66"));
 if(data.stale)box.append(el("div","⚠ ข้อมูลเก่า ดึงใหม่ไม่สำเร็จ","color:#ffab66"));
 const now=Date.now(),today=new Date(now+252e5).toISOString().slice(0,10);
 let day="";
 data.events.forEach(e=>{
  const key=e.date.slice(0,10);
  if(key!==day){
   day=key;
   box.append(el("div",(key===today?"Today · ":"")+fmt(e.date,{weekday:"long",day:"numeric",month:"short"}),"flex:none;margin-top:12px;padding:6px 10px;border-radius:8px;font-weight:700;"+(key===today?"background:#f2c14e;color:#14161c":"background:#343b4f")));
  }
  const [color,label]=IMPACT[e.impact]||IMPACT.Holiday;
  const b=el("button","","min-height:56px;text-align:left;flex:none"),info=el("div","","font-weight:400;font-size:13px;margin-top:8px;padding:8px 10px;border-radius:8px;border:1px solid #2f8f9d;background:#0f2a30;color:#8fe3ef");
  const top=el("div","","display:flex;justify-content:space-between;align-items:center;font-size:13px");
  top.append(el("span",e.impact==="Holiday"?"All Day":fmt(e.date,{hour:"2-digit",minute:"2-digit"})),el("span",label,"padding:1px 10px;border-radius:6px;color:#14161c;background:"+color));
  b.append(top,el("div",e.title));
  info.append(el("div","Explanation","font-weight:700;color:#f2c14e"));
  (e.impact==="Holiday"?["ธนาคารปิด สภาพคล่องต่ำ ราคาอาจแกว่งผิดปกติ"]:explain(e.title)).forEach(x=>info.append(el("div",x)));
  info.hidden=!all;
  b.onclick=()=>info.hidden=!info.hidden;
  if(e.impact!=="Holiday"&&new Date(e.date)<now)b.style.opacity=".75";
  numRow(e,b);b.append(info);box.append(b);
 });
}
const open=el("button","News Calendar");
open.onclick=()=>{box.hidden=false;past=null;load(false)};
$("levelsbtn").after(open);
document.body.append(box);
if(window.gDrag)window.gDrag(box,()=>box.hidden=true);
const big=e=>e.impact==="High"||e.impact==="Medium";
let showLine=true,week=[],old=[];
try{showLine=localStorage.gold_newsline!=="0"}catch(e){}
const next=el("button","","padding:6px 10px;font-size:13px;text-align:left;flex:none");
next.className="news-next";next.hidden=true;next.onclick=()=>open.onclick();
$("msg").after(next);
const sw=el("button","News");
$("ema").parentElement.append(sw);
sw.onclick=()=>{showLine=!showLine;try{localStorage.gold_newsline=showLine?"1":"0"}catch(e){}paint();if(showLine)refresh()};
let synced="";
function syncNews(){
 if(!window.GoldApp||!GoldApp.syncNews||(showLine&&!week.length))return;
 const s=JSON.stringify(showLine?week.filter(x=>x.impact==="High"&&Date.parse(x.date)>Date.now()).map(x=>({t:Date.parse(x.date),title:x.title})):[]);
 if(s!==synced){synced=s;GoldApp.syncNews(s)}
}
function paint(){
 syncNews();
 sw.classList.toggle("on",showLine);
 const now=Date.now(),e=showLine&&week.find(x=>big(x)&&Date.parse(x.date)>now);
 next.hidden=!e;
 if(e){
  const m=Math.ceil((Date.parse(e.date)-now)/6e4),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
  next.textContent="● "+e.title+" อีก "+(d?d+" วัน "+h+" ชม.":h?h+" ชม. "+m%60+" น.":m+" น.");
  next.style.color=IMPACT[e.impact][0];
 }
 if(!kc)return;
 kc.removeOverlay({groupId:"news"});
 const bars=kc.getDataList();
 if(!showLine||bars.length<2||bars[1].timestamp-bars[0].timestamp>=864e5)return;
 const seen=new Set();
 old.concat(week).filter(big).forEach(x=>{
  const t=Date.parse(x.date);
  if(t>now||t<bars[0].timestamp)return;
  let i=bars.length-1;while(i>0&&bars[i].timestamp>t)i--;
  const at=bars[i].timestamp;
  if(seen.has(at))return;
  seen.add(at);
  kc.createOverlay({name:"verticalStraightLine",groupId:"news",lock:true,points:[{timestamp:at,value:bars[i].close}],styles:{line:{style:"dashed",color:IMPACT[x.impact][0],size:1}}});
 });
}
async function refresh(){
 if(!showLine)return;
 try{week=(await api("/api/news")).events;old=(await api("/api/news?history=1")).events}catch(e){}
 paint();
}
setInterval(paint,15000);setInterval(refresh,600000);
setTimeout(refresh,2000);paint();
})();
