;(()=>{
const grid=document.getElementById("dgrid");
if(grid){
 const sub=t=>{const d=document.createElement("div");d.className="dsub";d.dataset.sub="harm";d.textContent=t;grid.append(d)};
 const add=(t,n)=>{const b=document.createElement("button");b.dataset.cat="harm";b.dataset.tool=t;b.textContent=n;grid.append(b)};
 sub("Auto · X A B C");add("waveHarm","Auto Harmonic");add("waveABCD","AB=CD");
 sub("Pattern · X A B C");["Gartley","Bat","Butterfly","Crab","Cypher"].forEach(n=>add("wave"+n,n));
}
const PAT={Gartley:{b:[.618,.618],d:.786,s:1},Bat:{b:[.382,.5],d:.886,s:1},Butterfly:{b:[.786,.786],d:1.27,s:1.414},Crab:{b:[.382,.618],d:1.618,s:2},Cypher:{b:[.382,.618],c:[1.272,1.414],d:.786,s:1}};
const off=(x,r)=>Math.max(r[0]-x,x-r[1],0);
const score=(n,v)=>{const p=PAT[n],[X,A,B,C]=v;let e=off(Math.abs((A-B)/(A-X)),p.b);
 if(C!==undefined)e+=p.c?off((C-X)/(A-X),p.c):off(Math.abs((C-B)/(A-B)),[.382,.886]);
 return Math.max(0,Math.round(100-e*300))};
const GRAY="rgb(120,126,140)",GOLD="rgb(242,193,78)",RED="rgb(242,54,69)";
const fig=(type)=>({coordinates:c,overlay:o,bounding,yAxis})=>{
 if(c.length<2)return [];
 const v=o.points.slice(0,c.length).map(p=>p.value),abcd=type==="ABCD";
 const out=[{type:"line",attrs:{coordinates:c},styles:{color:o.styles?.line?.color||GOLD,size:1.5}}];
 const text=(x,y,t,color)=>out.push({type:"text",ignoreEvent:true,attrs:{x,y,text:t,align:"left",baseline:"bottom"},styles:{color,size:11,family:FONT,backgroundColor:"rgba(19,23,34,.88)"}});
 c.forEach((p,i)=>text(p.x+3,p.y-3,(abcd?"ABC":"XABC")[i]||"",GOLD));
 if(c.length<3)return out;
 const data=window.gKc?.getDataList()||[],from=o.points[c.length-1].dataIndex;
 const ratio=(i,j,r)=>{out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[c[i],c[j]]},styles:{color:GRAY,style:"dashed",dashedValue:[3,3]}});
  text((c[i].x+c[j].x)/2,(c[i].y+c[j].y)/2,r.toFixed(3),GOLD)};
 ratio(0,2,Math.abs((v[1]-v[2])/(v[1]-v[0])));
 if(!abcd&&c.length>3){ratio(1,3,Math.abs((v[3]-v[2])/(v[1]-v[2])));ratio(0,3,Math.abs((v[3]-v[0])/(v[1]-v[0])))}
 const hit=(lo,hi)=>from!==undefined&&data.slice(from+1).some(k=>k.low<=hi&&k.high>=lo);
 const x=c[c.length-1].x,w=Math.max(80,bounding.width-x);
 const zone=(price,half,label)=>{const on=hit(price-half,price+half),col=on?GOLD:GRAY,y=yAxis.convertToPixel(price+half),h=Math.max(3,yAxis.convertToPixel(price-half)-y);
  out.push({type:"rect",ignoreEvent:true,attrs:{x,y,width:w,height:h},styles:{style:"stroke_fill",color:on?"rgba(242,193,78,.25)":"rgba(120,126,140,.15)",borderColor:col,borderSize:1}});
  text(x+4,y,label+" "+price.toFixed(2)+(on?" · แตะแล้ว":""),col)};
 if(abcd){const [A,B,C]=v;[1,1.272,1.618].forEach(r=>zone(C+(B-A)*r,Math.abs(B-A)*.02,"D "+r*100+"%"));return out}
 const [X,A,B,C]=v,rank=(type?[type]:Object.keys(PAT)).map(n=>[n,score(n,v)]).sort((a,b)=>b[1]-a[1]),[n,s]=rank[0],p=PAT[n];
 if(!type&&s<80){text(x+4,c[c.length-1].y,"ยังไม่เข้าแพทเทิร์น",GRAY);return out}
 if(n==="Cypher"&&C===undefined){text(x+4,c[c.length-1].y,"Cypher รอจุด C",GRAY);return out}
 const base=n==="Cypher"?C:A,D=base+(X-base)*p.d,stop=n==="Cypher"?X:p.s===1?X:A+(X-A)*p.s;
 [[0,"#e6e8ee"],[.382,"#9c27b0"],[.5,"#ff6ea8"],[.618,"#3fae5a"],[.786,"#00bcd4"],[.886,"#448aff"],[1,"#e6e8ee"],[1.272,"#ff9800"],[1.414,"#ff6ea8"],[1.618,"#ff1744"]].forEach(([r,color])=>{
  const price=base+(X-base)*r,py=yAxis.convertToPixel(price);
  out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x,y:py},{x:x+w,y:py}]},styles:{style:"dashed",size:1,color}});
  out.push({type:"text",ignoreEvent:true,attrs:{x:x+w-4,y:py,text:r+" ("+price.toFixed(2)+")",align:"right",baseline:"bottom"},styles:{color,size:10,family:FONT,backgroundColor:"transparent"}})});
 zone(D,Math.abs(A-X)*.02,n+" "+s+"%"+(!type&&rank[1][1]>=80?" (หรือ "+rank[1][0]+")":"")+" · PRZ");
 const y=yAxis.convertToPixel(stop);
 out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x,y},{x:x+w,y}]},styles:{color:RED,style:"dashed",dashedValue:[4,4]}});
 text(x+4,y,"ยกเลิกแผน "+stop.toFixed(2),RED);
 return out};
[["Harm",null,4],["ABCD","ABCD",3],...Object.keys(PAT).map(n=>[n,n,4])].forEach(([n,t,k])=>{
 ["",...Array.from({length:k-2},(_,i)=>"_"+(i+2))].forEach(s=>klinecharts.registerOverlay({name:"wave"+n+s,totalStep:(s?+s.slice(1):k)+1,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,createPointFigures:fig(t)}));
});
})();
