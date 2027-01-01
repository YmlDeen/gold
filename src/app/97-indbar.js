if(kc){
 const KEYS={MA:["ma20","ma50"],EMA:["ema"],RSI:["rsi"],MACD:["macd"],STRUCT:["struct"],OB:["ob"],FVG:["fvg"],BRK:["brk"],LIQ:["liq"],PD:["pdz"],OTE:["ote"],SB:["sbul"],NYO:["nyo"],SD:["sd"],PAT:["pat"],KZ:["kz"],SWEEP:["sweep"],PDHL:["pdhl"],SESS:["sess"]};
 const hidden=new Set(),make=kc.createIndicator.bind(kc);
 kc.createIndicator=(v,...a)=>{const o=typeof v==="string"?{name:v}:{...v};if(hidden.has(o.name))o.visible=false;return make(o,...a)};
 const icon=(id,text,marginLeft)=>({id,icon:text,position:"middle",marginLeft,marginTop:1,marginRight:0,marginBottom:0,paddingLeft:6,paddingTop:2,paddingRight:6,paddingBottom:2,size:16,fontFamily:"sans-serif",color:"#b0b0b0",activeColor:"#ffffff",backgroundColor:"transparent",activeBackgroundColor:"#414141"});
 kc.setStyles({indicator:{tooltip:{icons:[icon("eye","◉",8),icon("del","✕",6)]}}});
 kc.subscribeAction("onTooltipIconClick",({paneId,indicatorName:name,iconId})=>{
  if(iconId==="eye"){
   const show=hidden.has(name);show?hidden.delete(name):hidden.add(name);
   kc.overrideIndicator({name,visible:show},paneId);return;
  }
  hidden.delete(name);
  if(name==="SuperRSI"||name==="YmlSuper"){
   window.gSupers([name!=="SuperRSI"&&srCfg().show!==false,name!=="YmlSuper"&&ymCfg().show!==false]);return;
  }
  (KEYS[name]||[]).forEach(k=>{const b=document.getElementById(k);if(b&&b.classList.contains("on"))b.click()});
 });
}
