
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
