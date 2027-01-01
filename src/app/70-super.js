/* YmlDeen Super Indicator, ported from Pine. CDC ActionZone part: (c) piriya33, Mozilla Public License 2.0 https://mozilla.org/MPL/2.0/ */
const YM_LEN=[5,10,25,50,100,200];
const YM_DEF={show:true,emaOn:true,emaLabel:true,ema:YM_LEN.map(n=>[true,n]),stOn:true,stLen:10,stF:5,stRma:true,stSig:true,stFill:true,
  maOn:false,ma:YM_LEN.map(n=>[true,n]),bbOn:false,bbLen:20,bbDev:2,cdcOn:false,fast:12,slow:26,smooth:1,bars:true,fastOn:true,slowOn:true,sig:true};
function ymCfg(){try{return{...YM_DEF,...JSON.parse(localStorage.gold_ymsuper)}}catch(e){return{...YM_DEF}}}
function ymEma(a,n){let e=null;return a.map(x=>e=e==null?x:e+(x-e)*2/(n+1))}
function ymSma(a,n){let s=0;return a.map((x,i)=>{s+=x;if(i>=n)s-=a[i-n];return i<n-1?null:s/n})}
function ymCalc(data,g){
  const close=data.map(b=>b.close),out=data.map(b=>({bar:b}));
  const put=(key,a)=>a.forEach((v,i)=>out[i][key]=v);
  g.ema.forEach(([on,n],j)=>{if(g.emaOn&&on)put("e"+j,ymEma(close,n))});
  g.ma.forEach(([on,n],j)=>{if(g.maOn&&on)put("m"+j,ymSma(close,n))});
  if(g.stOn){
    const tr=data.map((b,i)=>i?Math.max(b.high-b.low,Math.abs(b.high-close[i-1]),Math.abs(b.low-close[i-1])):b.high-b.low);
    let atr;if(g.stRma){const seed=ymSma(tr,g.stLen);let r=null;atr=tr.map((x,i)=>r=r==null?seed[i]:(r*(g.stLen-1)+x)/g.stLen)}else atr=ymSma(tr,g.stLen);
    let up=null,dn=null,trend=1;
    data.forEach((b,i)=>{if(atr[i]==null)return;const mid=(b.high+b.low)/2;let u=mid-g.stF*atr[i],d=mid+g.stF*atr[i];
      const pu=up==null?u:up,pd=dn==null?d:dn,pc=i?close[i-1]:close[i],was=trend;
      if(pc>pu)u=Math.max(u,pu);if(pc<pd)d=Math.min(d,pd);
      trend=was===-1&&b.close>pd?1:was===1&&b.close<pu?-1:was;up=u;dn=d;
      Object.assign(out[i],{st:trend===1?u:d,dir:trend,flip:trend!==was})});
  }
  if(g.bbOn){const mid=ymSma(close,g.bbLen);mid.forEach((m,i)=>{if(m==null)return;
    const dev=g.bbDev*Math.sqrt(close.slice(i-g.bbLen+1,i+1).reduce((s,x)=>s+(x-m)**2,0)/g.bbLen);Object.assign(out[i],{bm:m,bu:m+dev,bl:m-dev})})}
  if(g.cdcOn){
    const x=ymEma(close,g.smooth),f=ymEma(x,g.fast),sl=ymEma(x,g.slow);let pg=false,pr=false,state=0;
    out.forEach((o,i)=>{const bull=f[i]>sl[i],bear=f[i]<sl[i],v=x[i],green=bull&&v>f[i],red=bear&&v<f[i];
      const col=green?"#4caf50":bear&&v>f[i]&&v>sl[i]?"#2196f3":bear&&v>f[i]&&v<sl[i]?"#00bcd4":red?"#ff5252":
        bull&&v<f[i]&&v<sl[i]?"#ff9800":bull&&v<f[i]&&v>sl[i]?"#ffeb3b":"#3a3a3a";
      const bc=green&&!pg,sc=red&&!pr;Object.assign(o,{fast:f[i],slow:sl[i],col,buy:bc&&state===-1,sell:sc&&state===1});
      if(bc)state=1;else if(sc)state=-1;pg=green;pr=red});
  }
  return out;
}
function ymDraw({ctx,indicator,visibleRange,barSpace,xAxis,yAxis}){
  const g=ymCfg(),r=indicator.result,y=v=>yAxis.convertToPixel(v),x=i=>xAxis.convertToPixel(i);
  const from=Math.max(0,visibleRange.from-1),to=Math.min(r.length,visibleRange.to+1),w=Math.max(1,barSpace.gapBar);
  const poly=(pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.fill()};
  const line=(key,color,size,ok)=>{ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();
    for(let i=from+1;i<to;i++){const a=r[i-1],b=r[i];if(a[key]==null||b[key]==null||(ok&&!ok(a,b)))continue;ctx.moveTo(x(i-1),y(a[key]));ctx.lineTo(x(i),y(b[key]))}ctx.stroke()};
  const band=(k1,k2,color)=>{for(let i=from+1;i<to;i++){const a=r[i-1],b=r[i];if(a[k1]==null||b[k1]==null)continue;
    poly([[x(i-1),y(a[k1])],[x(i),y(b[k1])],[x(i),y(b[k2])],[x(i-1),y(a[k2])]],typeof color==="function"?color(b):color)}};
  const tag=(i,v,text,color,below)=>{const px=x(i),py=y(v)+(below?16:-16);ctx.fillStyle=color;ctx.fillRect(px-14,py-8,28,16);ctx.fillStyle="#000";ctx.fillText(text,px,py)};
  const dot=(px,py,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,4,0,7);ctx.fill()};
  ctx.save();ctx.setLineDash([]);ctx.font="11px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";
  if(g.bbOn){band("bu","bl","rgba(194,234,252,.05)");line("bu","#1de9b6",1);line("bl","#1de9b6",1);line("bm","#00e5ff",1)}
  if(g.cdcOn){
    if(g.bars)for(let i=from;i<to;i++){const o=r[i],b=o.bar,px=x(i),top=y(Math.max(b.open,b.close)),bot=y(Math.min(b.open,b.close));
      ctx.fillStyle=o.col;ctx.fillRect(px-.5,y(b.high),1,y(b.low)-y(b.high));ctx.fillRect(px-w/2,top,w,Math.max(1,bot-top))}
    if(g.fastOn&&g.slowOn)band("fast","slow",o=>o.fast>o.slow?"rgba(76,175,80,.1)":"rgba(255,82,82,.1)");
    if(g.fastOn)line("fast","#ff5252",1);if(g.slowOn)line("slow","#2196f3",1);
    if(g.sig)for(let i=from;i<to;i++){const o=r[i];if(o.buy)dot(x(i),y(o.bar.low)+10,"#4caf50");if(o.sell)dot(x(i),y(o.bar.high)-10,"#ff5252")}
  }
  if(g.stOn){
    if(g.stFill)for(let i=from+1;i<to;i++){const a=r[i-1],b=r[i];if(a.st==null||a.dir!==b.dir)continue;const m=o=>(o.bar.open+o.bar.high+o.bar.low+o.bar.close)/4;
      poly([[x(i-1),y(m(a))],[x(i),y(m(b))],[x(i),y(b.st)],[x(i-1),y(a.st)]],b.dir===1?"rgba(76,175,80,.1)":"rgba(255,82,82,.1)")}
    line("st","#4caf50",2,(a,b)=>a.dir===1&&b.dir===1);line("st","#ff5252",2,(a,b)=>a.dir===-1&&b.dir===-1);
    for(let i=from;i<to;i++){const o=r[i];if(!o.flip)continue;dot(x(i),y(o.st),o.dir===1?"#4caf50":"#ff5252");
      if(g.stSig)tag(i,o.st,o.dir===1?"Buy":"Sell",o.dir===1?"#4caf50":"#ff5252",o.dir===1)}
  }
  const ec=["rgba(0,230,118,.7)","rgba(255,234,0,.7)","rgba(255,145,0,.7)","rgba(255,23,68,.7)","rgba(0,229,255,.7)","rgba(101,31,255,.7)"];
  const mc=["#4caf50","#ffeb3b","#ff9800","#ff5252","#00bcd4","#9c27b0"],last=r[r.length-1];
  for(let j=0;j<6;j++){line("e"+j,ec[j],2);line("m"+j,mc[j],2);
    if(g.emaLabel&&last&&last["e"+j]!=null){ctx.fillStyle=ec[j];ctx.fillText("EMA "+g.ema[j][1],x(r.length-1)+34,y(last["e"+j]))}}
  ctx.restore();return true;
}
function gYml(kc){
  klinecharts.registerIndicator({name:"YmlSuper",shortName:"Super",series:"price",calcParams:[],figures:[],calc:data=>ymCalc(data,ymCfg()),draw:ymDraw});
  const apply=()=>{try{kc.removeIndicator("candle_pane","YmlSuper")}catch(e){}
    if(ymCfg().show)kc.createIndicator("YmlSuper",true,{id:"candle_pane"})};
  window.ymApply=apply;const host=$("chart"),open=document.createElement("button");
  open.textContent="Super ⚙";open.style.cssText="position:absolute;left:96px;top:32px;z-index:5;width:auto;padding:0 12px;display:none;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px";
  host.append(open);open.style.display="none";
  let hide;host.addEventListener("pointerup",e=>{if(e.target===open||e.clientY-host.getBoundingClientRect().top>=30)return;
    clearTimeout(hide);hide=setTimeout(()=>open.style.display="none",3000)},true);
  open.onclick=()=>{
    const g=ymCfg(),el=(tag,css,parent)=>{const n=document.createElement(tag);n.style.cssText=css;parent.append(n);return n};
    const box=el("div","position:fixed;inset:0;z-index:999;background:#101010;color:#e8e8e8;overflow:auto;padding:16px;font:15px sans-serif",document.body),read=[];
    const num="width:96px;min-height:38px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px;padding:0 10px";
    const row=t=>{const n=el("label","display:flex;justify-content:space-between;align-items:center;min-height:46px",box);el("span","",n).textContent=t;return n};
    const input=(parent,v)=>{const i=el("input",typeof v==="boolean"?"width:22px;height:22px":num,parent);
      if(typeof v==="boolean"){i.type="checkbox";i.checked=v;return()=>i.checked}i.type="number";i.step="any";i.value=v;return()=>+i.value>0?+i.value:v};
    const field=(key,t)=>{const get=input(row(t),g[key]);read.push(o=>o[key]=typeof g[key]==="boolean"||key==="stF"||key==="bbDev"?get():Math.max(1,Math.round(get())))};
    const list=(key,t)=>{const gets=g[key].map(([on,n],j)=>{const line=row(t+" "+(j+1));return[input(line,on),input(line,n)]});
      read.push(o=>o[key]=gets.map(([a,b])=>[a(),Math.max(1,Math.round(b()))]))};
    field("show","Show Indicator");
    field("emaOn","[1] EMA");field("emaLabel","EMA Label");list("ema","EMA");
    field("stOn","[2] Supertrend");field("stLen","ATR Length");field("stF","Factor");field("stRma","ATR (RMA)");field("stSig","ป้าย Buy/Sell");field("stFill","ไฮไลต์พื้น");
    field("maOn","[3] MA");list("ma","MA");
    field("bbOn","[4] Bollinger Band");field("bbLen","BB Length");field("bbDev","StdDev");
    field("cdcOn","[5] CDC ActionZone");field("fast","Fast EMA");field("slow","Slow EMA");field("smooth","Smoothing");field("bars","ระบายสีแท่ง");field("fastOn","เส้น Fast");field("slowOn","เส้น Slow");field("sig","จุด Buy/Sell");
    const bar=el("div","position:sticky;bottom:0;display:flex;gap:8px;background:#101010;padding:12px 0",box);
    const btn=(t,fn)=>{const b=el("button","flex:1;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px",bar);b.textContent=t;b.onclick=fn};
    btn("Default",()=>{delete localStorage.gold_ymsuper;box.remove();apply()});
    btn("Cancel",()=>box.remove());
    btn("OK",()=>{const o={};read.forEach(f=>f(o));localStorage.gold_ymsuper=JSON.stringify(o);box.remove();apply()});
  };
  void("MA 20","Super",ymCfg,"gold_ymsuper",apply,open);
}

