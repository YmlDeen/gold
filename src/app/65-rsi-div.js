/* RSI_Div & SMA & ADX & Stochastic: ported from Pine, original by tone#4695 (FOR DISCORD SRISIAM), not for sale */
const SR_DEF={show:true,rsiOn:true,len:14,maLen:50,adxOn:false,adxLen:14,th:40,stoOn:false,k:5,d:3,sRsi:14,sLen:14,
  divOn:true,dLen:14,lbL:5,lbR:5,max:60,min:5,bull:true,hbull:true,bear:true,hbear:true};
function srCfg(){try{return{...SR_DEF,...JSON.parse(localStorage.gold_super)}}catch(e){return{...SR_DEF}}}
function srRma(a,n){let prev=null,buf=[];return a.map(x=>{if(x==null)return null;
  if(prev==null){buf.push(x);if(buf.length<n)return null;return prev=buf.reduce((s,v)=>s+v,0)/n}
  return prev=(prev*(n-1)+x)/n})}
function srSma(a,n){return a.map((_,i)=>{if(i<n-1)return null;let s=0;for(let j=i-n+1;j<=i;j++){if(a[j]==null)return null;s+=a[j]}return s/n})}
function srRsi(c,n){const up=srRma(c.map((x,i)=>i?Math.max(x-c[i-1],0):null),n),dn=srRma(c.map((x,i)=>i?Math.max(c[i-1]-x,0):null),n);
  return up.map((u,i)=>u==null?null:dn[i]===0?100:u===0?0:100-100/(1+u/dn[i]))}
function srCalc(data,g){
  const close=data.map(b=>b.close),out=data.map(()=>({divs:[]})),put=(key,a)=>a.forEach((v,i)=>{if(v!=null&&isFinite(v))out[i][key]=v});
  const rsi=srRsi(close,g.len);
  if(g.rsiOn){put("rsi",rsi);put("ma",srSma(rsi,g.maLen))}
  if(g.adxOn){
    let tr=0,pm=0,mm=0;const dip=[],dim=[],dx=[];
    data.forEach((b,i)=>{const q=data[i-1]||{high:0,low:0,close:0},upm=b.high-q.high,dnm=q.low-b.low,n=g.adxLen;
      tr=tr-tr/n+Math.max(b.high-b.low,Math.abs(b.high-q.close),Math.abs(b.low-q.close));
      pm=pm-pm/n+(i&&upm>dnm?Math.max(upm,0):0);mm=mm-mm/n+(i&&dnm>upm?Math.max(dnm,0):0);
      dip[i]=pm/tr*100;dim[i]=mm/tr*100;dx[i]=dip[i]+dim[i]?Math.abs(dip[i]-dim[i])/(dip[i]+dim[i])*100:0});
    put("dip",dip);put("dim",dim);put("adx",srSma(dx,g.adxLen));
  }
  if(g.stoOn){
    const r=srRsi(close,g.sRsi),raw=r.map((x,i)=>{const w=r.slice(Math.max(0,i-g.sLen+1),i+1);
      if(w.length<g.sLen||w.some(v=>v==null))return null;const lo=Math.min(...w),hi=Math.max(...w);return hi>lo?100*(x-lo)/(hi-lo):null});
    const k=srSma(raw,g.k);put("k",k);put("d",srSma(k,g.d));
  }
  if(g.divOn){
    const osc=srRsi(close,g.dLen),last={};
    data.forEach((_,i)=>{const p=i-g.lbR;if(p<g.lbL||osc[p-g.lbL]==null)return;
      [true,false].forEach(isLow=>{
        for(let j=p-g.lbL;j<=i;j++){if(j===p)continue;const diff=(osc[j]-osc[p])*(isLow?1:-1);if(diff<0||(j>p&&diff===0))return}
        const now={i,p,o:osc[p],price:isLow?data[p].low:data[p].high},old=last[isLow];last[isLow]=now;
        if(!old)return;const bars=i-old.i-1;if(bars<g.min||bars>g.max)return;
        const oUp=now.o>old.o,oDn=now.o<old.o,pUp=now.price>old.price,pDn=now.price<old.price;
        const add=(on,type)=>{if(on)out[i].divs.push({type,a:old.p,b:p,va:old.o,vb:now.o})};
        if(isLow){add(g.bull&&pDn&&oUp,"Bull");add(g.hbull&&pUp&&oDn,"H Bull")}
        else{add(g.bear&&pUp&&oDn,"Bear");add(g.hbear&&pDn&&oUp,"H Bear")}
      });
    });
  }
  return out;
}
function srDraw({ctx,indicator,visibleRange,bounding,xAxis,yAxis}){
  const g=srCfg(),r=indicator.result,y=v=>yAxis.convertToPixel(v),x=i=>xAxis.convertToPixel(i);
  const from=Math.max(0,visibleRange.from-1),to=Math.min(r.length,visibleRange.to+1);
  const seg=(x1,y1,x2,y2,color,w)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
  const line=(key,color,w)=>{for(let i=from+1;i<to;i++){const a=r[i-1][key],b=r[i][key];
    if(a!=null&&b!=null)seg(x(i-1),y(a),x(i),y(b),typeof color==="function"?color(a,b):color,w)}};
  ctx.save();
  [[70,"#e53935",[]],[50,"#7b7b7b",[6,4]],[30,"#2962ff",[]]].forEach(([v,c,dash])=>{ctx.setLineDash(dash);seg(0,y(v),bounding.width,y(v),c,1)});
  ctx.setLineDash([]);
  line("dip","#2fbf71",1);line("dim","#ef2d56",1);line("adx",(a,b)=>b>g.th?"#121212":"#fdca40",1);
  line("k","#2196f3",1);line("d","#ff5252",1);
  line("ma",(a,b)=>b>=a?"#26a65b":"#a83232",3);line("rsi","#ffffff",1.5);
  const style={"Bull":["#00ff40",3],"H Bull":["#2e8b47",1.5],"Bear":["#ff1020",3],"H Bear":["#b03a3a",1.5]};
  ctx.font="11px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";
  r.forEach(row=>row.divs.forEach(v=>{
    if(v.b<from||v.a>to)return;const [color,w]=style[v.type],low=v.type.endsWith("Bull"),px=x(v.b),py=y(v.vb)+(low?14:-14);
    seg(x(v.a),y(v.va),px,y(v.vb),color,w);
    const tw=ctx.measureText(v.type).width+8;ctx.fillStyle=low?"#242424":"#202020";ctx.fillRect(px-tw/2,py-8,tw,16);
    ctx.fillStyle="#fff";ctx.fillText(v.type,px,py);
  }));
  ctx.restore();return true;
}
function gSuper(kc){
  const reg=()=>klinecharts.registerIndicator({name:"SuperRSI",shortName:"RSI Div",precision:2,calcParams:[],minValue:0,maxValue:100,
    figures:[["rsi","RSI"],["ma","MA"],["dip","DI+"],["dim","DI-"],["adx","ADX"],["k","K"],["d","D"]].filter(([key])=>{const g=srCfg();return key==="rsi"||key==="ma"?g.rsiOn:key==="k"||key==="d"?g.stoOn:g.adxOn}).map(([key,t])=>({key,title:t+": ",type:"line"})),
    calc:data=>srCalc(data,srCfg()),draw:srDraw});
  const pane="super_pane",apply=()=>{try{kc.removeIndicator(pane,"SuperRSI")}catch(e){}
    reg();if(srCfg().show)kc.createIndicator("SuperRSI",false,{id:pane,height:+localStorage.gold_paneh||170})};
  window.gKc=kc;window.srApply=apply;const host=$("chart"),open=document.createElement("button");
  if(getComputedStyle(host).position==="static")host.style.position="relative";
  open.textContent="RSI ⚙";open.style.cssText="position:absolute;left:8px;top:32px;z-index:5;width:auto;padding:0 12px;display:none;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px";
  host.append(open);open.style.display="none";
  let hide;host.addEventListener("pointerup",e=>{const r=host.getBoundingClientRect(),y=e.clientY-r.top;
    if(e.target===open||!(y<30||y>r.height-200))return;
    clearTimeout(hide);hide=setTimeout(()=>open.style.display="none",3000)},true);
  open.onclick=()=>{
    const g=srCfg(),el=(tag,css,parent)=>{const n=document.createElement(tag);n.style.cssText=css;parent.append(n);return n};
    const box=el("div","position:fixed;inset:0;z-index:999;background:#101010;color:#e8e8e8;overflow:auto;padding:16px;font:15px sans-serif",document.body);
    const inputs={};
    [["show","Show Indicator"],["rsiOn","RSI + SMA"],["len","RSI Length"],["maLen","RSI MA Length"],
     ["adxOn","ADX + DI"],["adxLen","ADX Length"],["th","Threshold"],
     ["stoOn","Stochastic RSI"],["k","K"],["d","D"],["sRsi","RSI Length"],["sLen","Stochastic Length"],
     ["divOn","Divergence"],["dLen","RSI Period"],["lbL","Pivot Left"],["lbR","Pivot Right"],["max","Max Range"],["min","Min Range"],
     ["bull","Bull"],["hbull","Hidden Bull"],["bear","Bear"],["hbear","Hidden Bear"]].forEach(([key,t])=>{
      const row=el("label","display:flex;justify-content:space-between;align-items:center;min-height:46px",box);el("span","",row).textContent=t;
      const flag=typeof SR_DEF[key]==="boolean",i=el("input",flag?"width:22px;height:22px":"width:96px;min-height:38px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px;padding:0 10px",row);
      i.type=flag?"checkbox":"number";if(flag)i.checked=g[key];else{i.min=1;i.value=g[key]}inputs[key]=i});
    const bar=el("div","position:sticky;bottom:0;display:flex;gap:8px;background:#101010;padding:12px 0",box);
    const btn=(t,fn)=>{const b=el("button","flex:1;min-height:44px;background:#272727;color:#e8e8e8;border:1px solid #333333;border-radius:8px",bar);b.textContent=t;b.onclick=fn};
    btn("Default",()=>{delete localStorage.gold_super;box.remove();apply()});
    btn("Cancel",()=>box.remove());
    btn("OK",()=>{const o={};for(const key in inputs){const i=inputs[key];
        o[key]=i.type==="checkbox"?i.checked:Math.max(1,Math.round(+i.value)||SR_DEF[key])}
      localStorage.gold_super=JSON.stringify(o);box.remove();apply()});
  };
  void("RSI 14","RSI Div",srCfg,"gold_super",apply,open);
}

