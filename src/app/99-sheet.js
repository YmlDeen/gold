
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
