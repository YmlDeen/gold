if(kc){
 const host=document.getElementById("chart"),btn=document.createElement("button");
 btn.type="button";
 btn.style.cssText="all:unset;position:absolute;left:12px;z-index:6;height:44px;min-width:44px;display:flex;align-items:center;cursor:pointer";
 host.append(btn);
 let hide=false,want=kc.getStyles().indicator.tooltip.showRule;
 try{hide=localStorage.gold_names==="0"}catch(e){}
 const set=kc.setStyles.bind(kc);
 kc.setStyles=s=>{
  const t=s&&s.indicator&&s.indicator.tooltip;
  if(t&&t.showRule){want=t.showRule;if(hide)s={...s,indicator:{...s.indicator,tooltip:{...t,showRule:"none"}}}}
  return set(s);
 };
 const draw=()=>{
  const panes=kc.getIndicatorByPaneId(),main=[...(panes.get("candle_pane")||new Map()).values()].filter(v=>v.shortName).length;
  let total=0;panes.forEach(m=>m.forEach((v,n)=>{if(v.shortName)total++}));
  btn.hidden=!total||want==="none";
  const svg='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(hide?"M6 9l6 6 6-6":"M6 15l6-6 6 6")+'"/></svg>';
  const look='<span style="display:flex;align-items:center;justify-content:center;gap:4px;height:24px;min-width:32px;padding:0 4px;border:1px solid #333333;border-radius:6px;background:rgba(23,23,23,.7);color:#b0b0b0;font-size:12px">'+svg+(hide?total:"")+"</span>";
  if(btn.dataset.look!==look){btn.dataset.look=look;btn.innerHTML=look}
  btn.style.top=(kc.getStyles().candle.tooltip.offsetTop+(hide?0:main*24-4))+"px";
 };
 btn.onclick=()=>{
  hide=!hide;
  try{localStorage.gold_names=hide?"0":"1"}catch(e){}
  set({indicator:{tooltip:{showRule:hide?"none":want}}});draw();
 };
 if(hide)set({indicator:{tooltip:{showRule:"none"}}});
 draw();setInterval(draw,500);
}
