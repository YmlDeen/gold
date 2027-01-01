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

