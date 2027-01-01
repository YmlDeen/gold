function registerRuler(){
 const ink=o=>o.styles?.line?.color||String.fromCharCode(35)+"c9a7ff";
 const label=(x,y,text,o,base="bottom")=>({type:"text",ignoreEvent:true,attrs:{x,y,text,align:"center",baseline:base},styles:{color:"rgb(19,19,19)",backgroundColor:ink(o)}});
 const shape=(name,steps,figures)=>klinecharts.registerOverlay({name,totalStep:steps,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,createPointFigures:figures});
 const plain=(x,y,text,color,size=11)=>({type:"text",ignoreEvent:true,attrs:{x,y,text,align:"center",baseline:"middle"},styles:{color,size,family:FONT,backgroundColor:"transparent",borderSize:0,paddingLeft:0,paddingRight:0,paddingTop:0,paddingBottom:0}});
 const wave=(l,rules)=>({coordinates:c,overlay:o,bounding,yAxis})=>{
  const raw=o.styles?.line?.color,col=!raw||raw.toLowerCase()===String.fromCharCode(35)+"c9a7ff"?"rgb(242,193,78)":raw;
  const v=o.points.map(p=>p.value),bad={},red="rgb(214,69,106)";
  const [dg,nl]=String(o.extendData||"").split("|"),D=GDEG.find(d=>d[0]===dg)||GDEG[8];
  const tag=i=>{let t=String(l[i]);if(t==="0")return t;if(/^\d$/.test(t)){if(D[2]!=="1"){t=["0","I","II","III","IV","V"][+t]||t;if(D[2]==="r")t=t.toLowerCase()}}else if(D[3]==="l")t=t.toLowerCase();return D[4]?D[4][0]+t+D[4][1]:t};
  const side=i=>c.length>1&&c[i].y<c[i?i-1:1].y?-1:1;
  const neo5=c.length<2?null:rules===true?neoImpulse(v):l==="0ABCDEFG"?neoDia(v):l==="0ABCDEFGHI"?neoSym(v):rules?null:l==="0ABC"?neoCorr(v):l==="0ABCDE"?neoTri(v):null;
  if(neo5)neo5.rows.forEach(r=>{if(r.ok===false&&r.at)bad[r.at]="✗"});
  if((rules==="classic"||rules==="diag")&&c.length>2){
   const d=Math.sign(v[1]-v[0]),len=i=>Math.abs(v[i]-v[i-1]);
   if((v[2]-v[0])*d<=0)bad[2]="✗";
   if(c.length>5&&len(3)<len(1)&&len(3)<len(5))bad[3]="✗";
   if(rules==="classic"&&c.length>4&&(v[4]-v[1])*d<=0)bad[4]="✗";
  }
  const out=c.length>1?[{type:"line",attrs:{coordinates:c},styles:{color:nl?"rgba(0,0,0,0)":col,size:o.styles?.line?.size||1.5}}]:[];
  if(rules==="diag")[[1,3],[2,4]].forEach(([a,b])=>{if(c[b])out.push({type:"line",attrs:{coordinates:[c[a],c[b]]},styles:{style:"dashed",color:nl?"rgba(0,0,0,0)":col,size:1}})});
  c.forEach((p,i)=>{
   const s=side(i),mark=bad[i]?red:col;
   out.push({type:"circle",ignoreEvent:true,attrs:{x:p.x,y:p.y+s*15,r:Math.max(9,tag(i).length*3+2)},styles:{style:"stroke_fill",color:"rgb(23,23,23)",borderColor:mark,borderSize:1}},plain(p.x,p.y+s*15,tag(i),mark));
   if(D[5])out.push({type:"circle",ignoreEvent:true,attrs:{x:p.x,y:p.y+s*15,r:Math.max(9,tag(i).length*3+2)+3},styles:{style:"stroke",borderColor:mark,borderSize:1}});
   if(bad[i])out.push(plain(p.x,p.y+s*34,bad[i],red));
   const base=i>1?Math.abs(v[i-1]-v[i-2]):0;
   if(base)out.push(plain((p.x+c[i-1].x)/2+22,(p.y+c[i-1].y)/2,(Math.abs(v[i]-v[i-1])/base*100).toFixed(1)+"%","rgb(166,166,166)",10));
  });
  if(neo5){
   const R=neo5.rows,count=k=>R.filter(r=>r.ok===k).length;
   const list=[{text:(neo5.title||"อิมพัลส์")+" ✓"+count(true)+" ✗"+count(false)+" รอ"+count(null)+(neo5.kind?" · "+neo5.kind:""),color:col}];
   R.forEach(r=>list.push({text:(r.ok===null?"รอ ":r.ok?"✓ ":"✗ ")+r.name+(r.info?" · "+r.info:""),color:r.ok===null?"rgb(166,166,166)":r.ok?"rgb(45,192,142)":red}));
   if(rules===true&&c.length>4){const q=(i,j)=>(Math.abs(v[i]-v[i-1])/Math.abs(v[j]-v[j-1])*100).toFixed(0)+"%";
    list.push({text:"Alternation 2/4 ย้อน "+q(2,1)+"/"+q(4,3)+" · เวลา 4 = "+((c[4].x-c[3].x)/(c[2].x-c[1].x)*100).toFixed(0)+"% ของ 2",color:"rgb(166,166,166)"})}
   if(rules===true||l==="0ABCDEFG"||l==="0ABCDEFGHI"){
    const dia=l==="0ABCDEFG",sym=l==="0ABCDEFGHI";
    const k=window.gKc,t=o.points.map(p=>p.dataIndex);
    if(k&&t.every(n=>n!==undefined)){
     const w=(sym?neoSymTiming:dia?neoDiaTiming:neoTiming)(v,t),miss=w.filter(r=>!r.ok),z=(sym?neoSymNext:dia?neoDiaNext:neoNext)(v,t);
     if(w.length)list.push({text:"เวลา ✓"+(w.length-miss.length)+" △"+miss.length,color:"rgb(166,166,166)"});
     miss.slice(0,4).forEach(r=>list.push({text:"△ "+r.name+(r.info?" · "+r.info:""),color:"rgb(242,193,78)"}));
     if(z){
      const px=i=>k.convertToPixel({dataIndex:i},{paneId:"candle_pane"}).x,x0=px(z.from),x1=px(z.to),y0=yAxis.convertToPixel(z.hi),y1=yAxis.convertToPixel(z.lo);
      out.push({type:"rect",ignoreEvent:true,attrs:{x:x0,y:Math.min(y0,y1),width:Math.max(2,x1-x0),height:Math.max(2,Math.abs(y1-y0))},styles:{style:"stroke_fill",color:"rgba(66,165,245,.14)",borderColor:"rgb(66,165,245)",borderSize:1,borderStyle:"dashed",borderDashedValue:[4,4]}},
       {type:"text",ignoreEvent:true,attrs:{x:x0,y:Math.min(y0,y1)-2,text:(z.name||"W"+z.wave)+" · "+z.lo.toFixed(0)+"-"+z.hi.toFixed(0)+" · "+(z.from-t[t.length-1])+"-"+(z.to-t[t.length-1])+" แท่ง",align:"left",baseline:"bottom"},styles:{color:"rgb(66,165,245)",size:11,family:FONT,backgroundColor:"rgba(23,23,23,.88)"}});
     }
    }
   }
   const ys=c.map(p=>p.y),h=list.length*19,x=Math.max(4,Math.min(c[0].x,bounding.width-230));
   let y=Math.max(...ys)+48;if(y+h>bounding.height)y=Math.max(4,Math.min(...ys)-48-h);
   list.forEach((r,i)=>out.push({type:"text",ignoreEvent:true,attrs:{x,y:y+i*19,text:r.text,align:"left",baseline:"top"},styles:{color:r.color,size:11,family:FONT,backgroundColor:"rgba(23,23,23,.88)",borderSize:0,borderRadius:4,paddingLeft:5,paddingRight:5,paddingTop:3,paddingBottom:3}}));
  }
  return out;
 };
 klinecharts.registerOverlay({name:"elliott",totalStep:7,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,createPointFigures:wave("012345",true)});
 [["waveABC","0ABC"],["waveWXY","0WXY"],["waveWXYXZ",["0","W","X","Y","X","Z"]],["waveABCDE","0ABCDE"]].forEach(([name,l])=>shape(name,l.length+1,wave(l)));
 [["elliott","012345"],["waveABC","0ABC"],["waveWXY","0WXY"],["waveWXYXZ",["0","W","X","Y","X","Z"]],["waveABCDE","0ABCDE"]].forEach(([name,l])=>{for(let n=2;n<l.length;n++)shape(name+"_"+n,n+1,wave(l,name==="elliott"))});
  [["wavePImpulse","012345","classic"],["waveDiagL","012345","diag"],["waveDiagE","012345","diag"],["wavePABC","0ABC","plain"],["wavePTri","0ABCDE","plain"],["waveDiametric","0ABCDEFG","plain"],["waveSymmetrical","0ABCDEFGHI","plain"]].forEach(([name,l,r])=>{shape(name,l.length+1,wave(l,r));for(let n=2;n<l.length;n++)shape(name+"_"+n,n+1,wave(l,r))});
  const pathFig=({coordinates:c})=>{
   if(c.length<2)return [];
   const a=c[c.length-2],b=c[c.length-1],g=Math.atan2(b.y-a.y,b.x-a.x),tip=s=>({x:b.x-12*Math.cos(g+s),y:b.y-12*Math.sin(g+s)});
   return [{type:"line",attrs:{coordinates:c}},{type:"line",attrs:{coordinates:[tip(.5),b,tip(-.5)]}}]};
 for(let n=2;n<100;n++)shape("path_"+n,n+1,pathFig);
 shape("path",101,pathFig);
  shape("circle",3,({coordinates:c,overlay:o})=>c.length<2?[]:[{type:"circle",attrs:{x:c[0].x,y:c[0].y,r:Math.hypot(c[1].x-c[0].x,c[1].y-c[0].y)},styles:{style:"stroke",borderColor:ink(o),borderSize:o.styles?.line?.size||2}}]);
  shape("hray",2,({coordinates:c,bounding})=>c.length?[{type:"line",attrs:{coordinates:[c[0],{x:bounding.width,y:c[0].y}]}}]:[]);
  shape("note",2,({coordinates:c,overlay:o})=>c.length?[{...label(c[0].x,c[0].y-4,o.extendData||"Text",o),ignoreEvent:false}]:[]);
  const neo=(c,o,w,full)=>{
   if(c.length<2)return [];
   const P=o.points,d=kc.getDataList(),a0=P[0].value,a1=P[1].value,A=Math.abs(a1-a0),up=a1>a0?1:-1;
   const out=[{type:"line",attrs:{coordinates:c},styles:{style:"dashed"}}];
   if(!A||!d.length)return out;
    const yOf=v=>c[0].y+(v-a0)*(c[1].y-c[0].y)/(a1-a0),last=d[d.length-1].close;
    const reach=(from,dir,base)=>{let m=0;for(let i=Math.max(0,Math.round(from)+1);i<d.length;i++)m=Math.max(m,dir>0?d[i].high-base:base-d[i].low);return m};
    const pct=r=>(r*100).toFixed(1)+"%",kind=b=>b<.618?"Zigzag":b<=.8?"Weak B":b<=1?"Normal B":"Strong B";
    const col=ink(o),grey="rgb(166,166,166)",fills=["rgba(166,166,166,.06)","rgba(66,165,245,.10)","rgba(45,192,142,.12)","rgba(242,193,78,.12)"];
    const lab=(x,y,text,color,align="center",baseline="middle")=>({type:"text",ignoreEvent:true,attrs:{x,y,text,align,baseline},styles:{color,size:11,family:FONT,backgroundColor:"rgba(23,23,23,.82)",borderSize:0,borderRadius:4,paddingLeft:5,paddingRight:5,paddingTop:3,paddingBottom:3}});
    const zone=(x,v0,v1,i,name)=>{const y0=yOf(v0),y1=yOf(v1),h=Math.abs(y1-y0);out.push({type:"rect",ignoreEvent:true,attrs:{x,y:Math.min(y0,y1),width:Math.max(0,w-x),height:h},styles:{style:"fill",color:fills[i%4]}});if(h>18)out.push(lab(x+4,(y0+y1)/2,name,grey,"left"))};
    const ray=(x,v,r,done)=>out.push({type:"line",attrs:{coordinates:[{x,y:yOf(v)},{x:w,y:yOf(v)}]},styles:{style:done?"solid":"dashed",dashedValue:[4,4],size:1,color:done?col:grey}},
     lab(w-2,yOf(v),pct(r)+" · "+v.toFixed(0)+(done?" ✓":" อีก "+Math.abs(v-last).toFixed(0)),done?"white":grey,"right","bottom"));
    const side=i=>c[i].y>c[i-1].y?1:-1;
    const badge=(i,t)=>{const y=c[i].y+side(i)*14;out.push({type:"circle",ignoreEvent:true,attrs:{x:c[i].x,y,r:9},styles:{style:"stroke_fill",color:"rgb(23,23,23)",borderColor:col,borderSize:1}},plain(c[i].x,y,t,col))};
    const card=(i,text)=>out.push(lab(Math.max(115,Math.min(w-115,c[i].x)),c[i].y+side(i)*38,text,"white"));
    if(!full){
     const b=reach(P[1].dataIndex??d.length,-up,a1)/A,R=[.618,.8,1,1.236],at=r=>a1-up*r*A;
     ["Zigzag","Weak B","Normal B","Strong B"].forEach((n,i)=>zone(c[1].x,at(i?R[i-1]:0),at(R[i]),i,n));
     R.forEach(r=>ray(c[1].x,at(r),r,b>=r));
     badge(1,"A");card(1,"B สูงสุด "+pct(b)+" · "+kind(b));
     return out;
    }
    if(c.length<3){badge(1,"A");return out}
    out.push({type:"line",attrs:{coordinates:[c[1],c[2]]},styles:{style:"dashed",color:col}});
    const e=P[2].value,B=(a1-e)*up;
    if(B<=0){out.push(lab(c[2].x,c[2].y,"จุดที่ 3 ต้องย้อนกลับจาก A","white"));return out}
    const b=B/A,zz=b<.618,base=zz?A:B,m=reach(P[2].dataIndex??d.length,up,e)/base;
    const R=zz?[.618,1.618]:b<=.8?[1,1.382]:b<=1?[1,1.382]:[1];
    const Z=zz?["Truncated","Normal ZZ"]:b<=.8?["Double failure","B-failure"]:b<=1?["C-failure","Common flat"]:b<=1.236?["Irregular failure"]:["Running"];
    const now=zz?(m<.618?"Truncated ZZ":m<=1.618?"Normal ZZ":"Elongated ZZ"):b<=.8?(m<1?"Double failure":m<=1.382?"B-failure":"Elongated"):b<=1?(m<1?"C-failure":m<=1.382?"Common flat":"Elongated"):b<=1.236?(m<1?"Irregular failure":"Irregular"):(m<1?"Running":"ไม่ใช่ Running");
    Z.forEach((n,i)=>zone(c[2].x,e+up*(i?R[i-1]:0)*base,e+up*R[i]*base,i+1,n));
    R.forEach(r=>ray(c[2].x,e+up*r*base,r,m>=r));
    badge(1,"A");badge(2,"B");card(2,"B "+pct(b)+" "+kind(b)+" · C "+pct(m)+" "+now);
    return out;
   };
   [["ewAB","pb",2],["ewABC","pc",3]].forEach(([name,set,n])=>klinecharts.registerOverlay({name,totalStep:n+1,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
    createPointFigures:({coordinates:c,overlay:o,bounding,yAxis})=>c.length<2?[]:c.length<n?[{type:"line",attrs:{coordinates:c}}]:fibHit(set,n===3,c,o.points.map(p=>p.value),bounding.width,yAxis,o)}));
   const neoTime=(kind,o,h,w,yAxis)=>{
    const k=window.gKc,i=o.points.map(p=>p.dataIndex),v=o.points.map(p=>p.value);
    if(!k||i.length<2||i.some(n=>n===undefined))return [];
    const now=k.getDataList().length-1,px=n=>k.convertToPixel({dataIndex:Math.round(n)},{paneId:"candle_pane"}).x,out=[];
    const text=(x,y,t,color,align="left")=>out.push({type:"text",ignoreEvent:true,attrs:{x,y,text:t,align,baseline:"bottom"},styles:{color,size:10,backgroundColor:"rgba(23,23,23,.85)"}});
    const mark=(n,t,row)=>{const done=now>=n,color=done?"#f2c14e":"rgba(156,156,156,.7)",x=px(n);
      out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x,y:0},{x,y:h}]},styles:{style:done?"solid":"dashed",dashedValue:[3,4],size:1,color}});
      text(x+3,h-8-row*18,(done?"✓ ":"")+t+" · "+Math.round(n-i[i.length-1])+" แท่ง",color)};
    const tA=i[1]-i[0];if(tA<=0)return out;
    if(kind==="A")[.382,.618,1,1.618].forEach((r,n)=>mark(i[1]+tA*r,"A "+(r*100).toFixed(1)+"%",n));
    if(kind==="B")[[1,"B ขั้นต่ำ"],[1.618,"B 1.618"],[2.618,"B 2.618"]].forEach(([r,t],n)=>mark(i[1]+tA*r,t,n));
    if(kind==="C"&&i.length>2){
      const tB=i[2]-i[1],q=tB/tA,all=tA+tB;
      mark(i[2]+tA,"C ต้องนานกว่า",0);
      if(q>=1.618)mark(i[2]+all/2,"C เป้า (A+B)/2",1);
      mark(i[2]+all,q>=.8&&q<=1.25?"C เป้า=เพดาน A+B":"C เพดาน A+B",2);
      const cap=v[2]+Math.sign(v[1]-v[0])*1.618*Math.max(Math.abs(v[1]-v[0]),Math.abs(v[2]-v[1])),y=yAxis.convertToPixel(cap);
      out.push({type:"line",ignoreEvent:true,attrs:{coordinates:[{x:px(i[2]),y},{x:w,y}]},styles:{size:2,color:"#f92855"}});
      text(w-4,y,"เพดานราคา C · "+cap.toFixed(2),"#f92855","right");
      text(px(i[2]),h-62,(q>=1?"✓":"✗")+" เวลา B = "+(q*100).toFixed(0)+"% ของ A",q>=1?"#2dc08e":"#f92855");
    }
    return out;
   };
   klinecharts.registerOverlay({name:"neoA",totalStep:3,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
    createPointFigures:({coordinates:c,overlay:o,bounding,yAxis})=>c.length<2?[]:fibHit("na",false,c,o.points.map(p=>p.value),bounding.width,yAxis,o).concat(neoTime("A",o,bounding.height))});
   shape("neoAB",3,({coordinates:c,overlay:o,bounding})=>neo(c,o,bounding.width,false).concat(neoTime("B",o,bounding.height)));
  shape("neoABC",4,({coordinates:c,overlay:o,bounding,yAxis})=>neo(c,o,bounding.width,true).concat(neoTime("C",o,bounding.height,bounding.width,yAxis)));
  klinecharts.registerOverlay({name:"ruler",totalStep:3,needDefaultPointFigure:true,needDefaultXAxisFigure:false,needDefaultYAxisFigure:false,
  createPointFigures:({coordinates:c,overlay:o})=>{
   if(c.length<2)return [];
   const [a,b]=o.points,d=b.value-a.value,color=d>=0?"#2dc08e":"#f92855";
   const bars=Math.round((b.dataIndex??0)-(a.dataIndex??0));
   return [
    {type:"rect",attrs:{x:Math.min(c[0].x,c[1].x),y:Math.min(c[0].y,c[1].y),width:Math.abs(c[1].x-c[0].x),height:Math.abs(c[1].y-c[0].y)},styles:{style:"fill",color:d>=0?"rgba(45,192,142,.16)":"rgba(249,40,85,.16)"}},
    {type:"line",attrs:{coordinates:c},styles:{color}},
    {type:"text",attrs:{x:c[1].x,y:c[1].y+(d>=0?-6:6),text:(d>=0?"+":"")+d.toFixed(2)+" ("+(d/a.value*100).toFixed(2)+"%) "+bars+" แท่ง"+(a.timestamp&&b.timestamp?" · "+(Math.abs(b.timestamp-a.timestamp)/864e5).toFixed(1)+" วัน":""),align:"center",baseline:d>=0?"bottom":"top"},styles:{color:"#fff",backgroundColor:color},ignoreEvent:true}]
  }})
}
