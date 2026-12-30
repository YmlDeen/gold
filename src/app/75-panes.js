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
      g.innerHTML='<span style="width:44px;height:5px;border-radius:3px;background:rgb(120,126,144)"></span>';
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

