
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
