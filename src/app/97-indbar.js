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
