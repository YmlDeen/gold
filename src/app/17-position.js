/* Adapted from SiMahfud/klinechartpro (longPosition.ts), Apache-2.0.
   Modified: ported to JS, long and short merged, USD distance instead of pips.
   License: licenses/klinechartpro-LICENSE */
;(()=>{
const GREEN="rgb(8,153,129)",RED="rgb(242,54,69)",GRAY="rgb(90,90,90)";
const line=(a,b,y,color,style)=>({type:"line",attrs:{coordinates:[{x:a,y},{x:b,y}]},styles:{color,size:1.5,style:style||"solid",dashedValue:[5,3]}});
const zone=(a,b,y1,y2,color)=>({type:"polygon",attrs:{coordinates:[{x:a,y:y1},{x:b,y:y1},{x:b,y:y2},{x:a,y:y2}]},styles:{style:"fill",color}});
const label=(x,y,text,bg)=>({type:"text",ignoreEvent:true,attrs:{x,y,text},styles:{color:"white",size:11,backgroundColor:bg,paddingLeft:6,paddingRight:6,paddingTop:3,paddingBottom:3,borderRadius:3}});
const make=(name,side)=>({
 name,totalStep:4,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:true,
 createPointFigures:({overlay,coordinates:c})=>{
  if(!c.length)return [];
  const p=overlay.points,entry=p[0].value,a=c[0].x,y=c[0].y,b=c[1]?Math.max(a+20,c[1].x):a+150;
  const f=[line(a,b,y,GRAY)],text=(i,tag,color,fill)=>{
   if(!c[i]||p[i].value===undefined||entry===undefined)return;
   const v=p[i].value,d=Math.abs(v-entry);
   f.push(zone(a,b,y,c[i].y,fill),line(a,b,c[i].y,color,"dashed"),label(a+6,c[i].y+4,tag+" "+v.toFixed(2)+"  ("+d.toFixed(2)+" / "+(d/entry*100).toFixed(2)+"%)",color));
  };
  text(1,"TP",GREEN,"rgba(8,153,129,0.15)");
  text(2,"SL",RED,"rgba(242,54,69,0.15)");
  if(entry!==undefined){
   let t=side+" "+entry.toFixed(2);
   if(c[2]){const risk=Math.abs(entry-p[2].value);t+="  R:R 1:"+(risk?(Math.abs(p[1].value-entry)/risk).toFixed(2):"∞")}
   f.push(label(a+6,y+4,t,GRAY));
  }
  return f;
 },
 performEventMoveForDrawing:({currentStep,points,performPoint})=>{
  if(currentStep===3&&points[2]&&points[1]){points[2].dataIndex=points[1].dataIndex;points[2].timestamp=points[1].timestamp}
 },
 performEventPressedMove:({points,performPointIndex,performPoint})=>{
  if(performPointIndex>0)[points[1],points[2]].forEach(q=>{if(q){q.dataIndex=performPoint.dataIndex;q.timestamp=performPoint.timestamp}});
 }
});
klinecharts.registerOverlay(make("longPos","LONG"));
klinecharts.registerOverlay(make("shortPos","SHORT"));
})();
