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

