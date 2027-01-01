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
