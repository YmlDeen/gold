function registerExtra(){
 const memo=fn=>{let k,v;return d=>{const b=d[d.length-1],n=[d.length,d[0].timestamp,d[0].close,b.timestamp,b.high,b.low,b.close].join();if(n!==k){k=n;v=fn(d)}return v}};
 const cPat=memo(d=>patterns(d,sdAll(d))),cStr=memo(d=>structure(d,2));
 const UP="rgb(45,192,142)",DOWN="rgb(249,40,85)";
 const used=[],put=(ctx,t,x,y,dir)=>{const w=ctx.measureText(t).width;for(let k=0;k<5&&used.some(u=>Math.abs(u.x-x)<(u.w+w)/2+2&&Math.abs(u.y-y)<12);k++)y+=12*dir;used.push({x,y,w});ctx.fillText(t,x,y)};
 const painter=paint=>({ctx,kLineDataList:d,xAxis,yAxis,bounding})=>{
  if(d.length<10)return true;
  ctx.save();ctx.font="11px "+FONT;ctx.textAlign="center";ctx.lineWidth=1;used.length=0;
  paint(ctx,null,i=>xAxis.convertToPixel(i),v=>yAxis.convertToPixel(v),bounding.width,d);
  ctx.restore();return true
 };
 const add=(name,paint)=>klinecharts.registerIndicator({name,shortName:name,figures:[],calc:d=>d.map(()=>({})),draw:painter(paint)});
 add("STRUCT",(ctx,a,x,y,width,d)=>{
  ctx.textBaseline="alphabetic";
  const r=cStr(d),col=side=>side>0?UP:DOWN;
  ctx.strokeStyle="rgba(170,176,190,.55)";ctx.beginPath();
  r.swings.forEach((m,k)=>k?ctx.lineTo(x(m.i),y(m.p)):ctx.moveTo(x(m.i),y(m.p)));ctx.stroke();
  r.swings.forEach(m=>{ctx.fillStyle=m.up?DOWN:UP;put(ctx,m.text,x(m.i),y(m.p)+(m.up?-7:15),m.up?-1:1)});
  r.breaks.slice(-4).forEach(b=>{ctx.strokeStyle=ctx.fillStyle=col(b.side);ctx.setLineDash(b.name==="BOS"?[4,3]:[]);ctx.lineWidth=b.name==="BOS"?1:2;
   ctx.beginPath();ctx.moveTo(x(b.from),y(b.p));ctx.lineTo(x(b.to),y(b.p));ctx.stroke();
   put(ctx,b.name,(x(b.from)+x(b.to))/2,y(b.p)+(b.side>0?-5:13),b.side>0?-1:1)});
  if(!r.trend||!r.guard)return;
  const gy=y(r.guard.p);ctx.setLineDash([2,3]);ctx.lineWidth=1.5;ctx.strokeStyle=ctx.fillStyle=col(-r.trend);
  ctx.beginPath();ctx.moveTo(Math.max(0,x(r.guard.i)),gy);ctx.lineTo(width,gy);ctx.stroke();ctx.textAlign="right";
  ctx.fillText((r.trend>0?"ขาขึ้น · เปลี่ยนเมื่อปิดใต้ ":"ขาลง · เปลี่ยนเมื่อปิดเหนือ ")+r.guard.p.toFixed(2),width-4,gy+(r.trend>0?14:-6));
 });
 add("SD",(ctx,a,x,y,width,d)=>{
  const n=d.length-1,list=[];
  sdAll(d).filter(z=>z.known<n&&z.dead>=n).forEach(z=>{
   const next=d.slice(z.i+1,z.i+7).map(b=>b.close),power=z.side*((z.side>0?Math.max(...next):Math.min(...next))-(z.side>0?z.bottom:z.top))/atrOf(d,z.i);
   const m=list.find(o=>o.side===z.side&&z.bottom<=o.top&&z.top>=o.bottom);
   if(m){m.top=Math.max(m.top,z.top);m.bottom=Math.min(m.bottom,z.bottom);m.power=Math.max(m.power,power);m.i=Math.min(m.i,z.i);m.known=Math.max(m.known,z.known)}
   else list.push({...z,power})});
  list.forEach(z=>{let inside=true;z.tests=0;
   for(let k=z.known+1;k<=n;k++){const now=d[k].low<=z.top&&d[k].high>=z.bottom;if(now&&!inside)z.tests++;inside=now}});
  const price=d[n].close,dist=z=>Math.abs((z.top+z.bottom)/2-price),used=[];
  ctx.font="10px "+FONT;ctx.textBaseline="middle";ctx.textAlign="right";ctx.lineWidth=1;
  [1,-1].flatMap(v=>list.filter(z=>z.side===v).sort((p,q)=>dist(p)-dist(q)).slice(0,2)).forEach(z=>{
   const c=z.side>0?"45,192,142":"249,70,110",left=Math.max(0,x(z.i)),top=y(z.top),h=Math.max(3,y(z.bottom)-top);
   ctx.fillStyle="rgba("+c+","+(z.tests?.09:.2)+")";ctx.fillRect(left,top,width-left,h);
   ctx.fillStyle="rgb("+c+")";ctx.fillRect(left,z.side>0?top:top+h-2,width-left,2);
   let ty=top+h/2;while(used.some(u=>Math.abs(u-ty)<13))ty+=13;used.push(ty);
   const stars="★".repeat(z.power>=4?3:z.power>=3?2:1);
   ctx.fillText((z.side>0?"Demand ":"Supply ")+stars+(z.tests?" · ทดสอบ "+z.tests:" · สด")+"  "+z.bottom.toFixed(1)+"–"+z.top.toFixed(1),width-4,ty)});
 });
 add("PAT",(ctx,r,x,y,width,d)=>{
  const taken=[];ctx.font="10px "+FONT;ctx.textBaseline="middle";
  cPat(d).filter(m=>{const px=x(m.i);return px>0&&px<width}).sort((a,b)=>b.score-a.score||b.i-a.i).forEach(m=>{
   if(taken.length>=8)return;
   const text=m.name+(m.score>=7?" ★★★":m.score>=6?" ★★":" ★"),w=ctx.measureText(text).width+10;
   const px=x(m.i),tip=y(m.p)+m.side*4,cx=Math.min(Math.max(px,w/2+2),width-w/2-2),cy=tip+m.side*20;
   if(taken.some(t=>Math.abs(t.x-cx)<(t.w+w)/2+4&&Math.abs(t.y-cy)<20))return;
   taken.push({x:cx,y:cy,w});
   const c=m.side>0?"rgb(45,192,142)":"rgb(249,40,85)";
   ctx.strokeStyle=ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(px,tip);ctx.lineTo(cx,cy-m.side*8);ctx.stroke();
   ctx.beginPath();ctx.arc(px,tip,2.5,0,7);ctx.fill();
   ctx.fillStyle="rgba(17,19,26,.85)";ctx.fillRect(cx-w/2,cy-8,w,16);ctx.strokeRect(cx-w/2,cy-8,w,16);ctx.fillStyle=c;ctx.fillText(text,cx,cy);
  });
 });
 const fibDraw=(x,width,yAxis,base,range,levels,tag)=>levels.flatMap(r=>{
  const v=base+range*r,y=yAxis.convertToPixel(v);
  return [{type:"line",attrs:{coordinates:[{x,y},{x:width,y}]},styles:{style:"dashed",size:1}},
   {type:"text",ignoreEvent:true,attrs:{x:width-4,y:y+2,text:tag+(r*100).toFixed(1)+"  "+v.toFixed(2),align:"right",baseline:"top"},styles:{color:"rgb(201,167,255)",backgroundColor:"transparent"}}]
 });
 const fibAdd=(name,steps,figures)=>klinecharts.registerOverlay({name,totalStep:steps,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay:o,yAxis,bounding})=>{
   if(c.length<2)return [];
   const guide={type:"line",attrs:{coordinates:c},styles:{style:"dashed",size:1}};
   return [guide,...figures(c,o.points.map(q=>q.value),bounding.width,yAxis,o)]
  }});
 const W="#e6e8ee",G="#00e676",R="#ff1744";
  const pair=k=>[0,.382,.5,.618,.707,.786,.886,1,1.13,1.272,1.414,1.618,2,2.618].map((r,i)=>[r,k[[0,1,2,3,4,5,6,0,6,5,4,3,2,1][i]]]);
  const SETS={ew:[0,.236,.382,.5,.618,.786,1,1.618].map(r=>[r,r===.618?G:r===1.618?R:W]),neo:[0,.333,.382,.5,.618,.81,1,1.236,1.382,1.618].map(r=>[r,r===.618?G:r===1.618?R:W]),
   harm:pair([W,"#9c27b0","#ff6ea8","#ff1744","#3fae5a","#00ff41","#448aff"]),
   abcd:pair([W,"#ff1744","#ff9800","#4caf50","#00bcd4","#7e57c2","#ec407a"])};
  const preset=(set,c,v,w,y)=>set.flatMap(([r,color])=>{
   const price=v[1]+(v[0]-v[1])*r,py=y.convertToPixel(price),x=Math.min(c[0].x,c[1].x);
   return [{type:"line",attrs:{coordinates:[{x,y:py},{x:w,y:py}]},styles:{style:"dashed",size:1,color}},
    {type:"text",ignoreEvent:true,attrs:{x:w-4,y:py,text:r+" ("+price.toFixed(2)+")",align:"right",baseline:"bottom"},styles:{color,backgroundColor:"transparent"}}]});
  fibAdd("fibonacciLine",3,(c,v,w,y,o)=>/^(ew|nw)$/.test(o.extendData)?fibHit(o.extendData,false,c,v,w,y,o):(o.extendData||"neo")==="neo"?fibFigures("ret",c,v,w,y,o):SETS[o.extendData]?preset(SETS[o.extendData],c,v,w,y):fibDraw(Math.min(c[0].x,c[1].x),w,y,v[0],v[1]-v[0],[0,0.333,0.382,0.5,0.618,0.809,1,1.236,1.382,1.618,2,2.618],""));
  fibAdd("fibExt",4,(c,v,w,y,o)=>c.length<3?[]:/^(ew|nw)$/.test(o?.extendData)?fibHit(o.extendData,true,c,v,w,y,o):fibFigures("ext",c,v,w,y,o));
 klinecharts.registerOverlay({name:"rect",totalStep:3,needDefaultPointFigure:false,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay:o})=>{
   if(c.length<2)return [];
   const line=o.styles?.line?.color,base=line?.length===7?line:null,solid=o.extendData==="solid";
   const out=[{type:"rect",attrs:{x:Math.min(c[0].x,c[1].x),y:Math.min(c[0].y,c[1].y),width:Math.abs(c[1].x-c[0].x),height:Math.abs(c[1].y-c[0].y)},
    styles:{style:o.extendData==="none"?"stroke":"stroke_fill",color:base?base+(solid?"88":"26"):"rgba(201,167,255,"+(solid?".55)":".15)"),borderColor:line||"rgb(201,167,255)",borderSize:o.styles?.line?.size||1}}];
   if(o.id===window.gPick&&!o.lock){const my=(c[0].y+c[1].y)/2;
    [[c[0].x,c[0].y],[c[0].x,c[1].y],[c[1].x,c[0].y],[c[1].x,c[1].y],[c[0].x,my],[c[1].x,my]].forEach(([x,y])=>out.push({type:"circle",ignoreEvent:true,attrs:{x,y,r:7},styles:{style:"stroke_fill",color:"white",borderColor:"dodgerblue",borderSize:2}}))}
   return out}});
}

document.querySelectorAll("[data-tool],[data-role]").forEach(b=>b.addEventListener("click",()=>{$("tbox").hidden=true;$("tmain").classList.remove("on")}));

