function fibCfg(k){
  const on=k==="ext"?[0,.328,.618,1,1.414,1.618,2,3]:[0,.333,.382,.5,.618,.81,1,1.236,1.382,1.618];
  const def={line:"dotted",extend:true,price:true,level:true,left:false,flip:false,size:12,
    levels:(k==="ext"?on:[0,.236,.333,.382,.5,.618,.786,.81,.886,.942,1,1.236,1.382,1.618,2,2.618,3,3.618,4]).map(r=>
      [r,k==="ext"?"#ffffff":r===.618?"#00ff00":r===1.618&&k==="ret"?"#ff1744":"#ffffff",on.includes(r)])};
  try{return{...def,...JSON.parse(localStorage[(k==="ext"?"gold_fib2_":"gold_fib_")+k])}}catch(e){return def}
}
function fibHit(set,ext,c,v,w,y,o){
  const pb=set==="pb",pc=set==="pc",nw=set==="nw",na=set==="na",lv=na?[.236,.382,.5,.618,1]:pb?[.382,.5,.618,.786,.9,1,1.236,1.382]:pc?[.618,1,1.236,1.618]:ext?(nw?[.618,1,1.382,1.618,2.618]:[1,1.618,2.618]):(nw?[.382,.618,.81,1,1.236,1.382,1.618,2.618]:[.236,.382,.5,.618,.786]);
  const col={.236:"#80deea",.382:"#42a5f5",.5:"#ab47bc",.618:"#f2c14e",.786:"#ff9800",.81:"#ff9800",.9:"#2dc08e",1:"#2dc08e",1.236:"#ec407a",1.382:"#ff7043",1.618:"#f92855",2.618:"#d500f9"};
  const note=pb?{.382:" Zigzag",.786:" Zigzag max",.9:" Flat",1.236:" Expanded"}:pc?{.618:" สั้น",1:" C=A",1.618:" ยาว"}:nw&&!ext?{.618:" Weak B",.81:" Normal B",1:" Strong B",1.382:" Running"}:nw?{.618:" Failure C",1:" Equal C",1.382:" Strong C",1.618:" Extended C",2.618:" Elongated C"}:{};
  const d=window.gKc?window.gKc.getDataList():[],last=o.points[ext?2:1]?.dataIndex??d.length;
  const x=ext?c[2].x:Math.min(c[0].x,c[1].x),base=ext?v[2]:v[1],size=ext?v[1]-v[0]:v[0]-v[1],up=size>0;
  let count=0;
  const out=lv.flatMap(r=>{
    const price=base+size*r,py=y.convertToPixel(price);
    let hit=-1;for(let i=Math.max(0,Math.round(last)+1);i<d.length;i++)if(up?d[i].high>=price:d[i].low<=price){hit=i;break}
    const done=hit>=0,color=done?col[r]:"rgba(150,156,170,.6)";if(done)count++;
    const f=[{type:"line",attrs:{coordinates:[{x,y:py},{x:w,y:py}]},styles:{style:done?"solid":"dashed",dashedValue:[3,4],size:done?2:1,color}},
      {type:"text",ignoreEvent:true,attrs:{x:w-4,y:py,text:(done?"✓ ":"")+(r*100).toFixed(1)+(note[r]||"")+" · "+price.toFixed(2),align:"right",baseline:"bottom"},styles:{color,size:11,backgroundColor:"transparent"}}];
    if(done)f.push({type:"circle",ignoreEvent:true,attrs:{x:window.gKc.convertToPixel({dataIndex:hit},{paneId:"candle_pane"}).x,y:py,r:5},styles:{style:"stroke_fill",color,borderColor:"white",borderSize:1}});
    return f;
  });
  const kind=b=>b<=.786?"Zigzag":b<.9?"ก้ำกึ่ง":b<=1.05?"Regular Flat":"Expanded/Running";
  let info="";
  if(pb){let m=0;for(let i=Math.max(0,Math.round(last)+1);i<d.length;i++)m=Math.max(m,(up?d[i].high-base:base-d[i].low)/Math.abs(size));info=" · B สูงสุด "+(m*100).toFixed(1)+"% "+kind(m)}
  if(pc){const b=(v[1]-v[2])/(v[1]-v[0]);info=" · B "+(b*100).toFixed(1)+"% "+kind(b)}
  out.push({type:"line",attrs:{coordinates:c},styles:{style:"dashed",size:1,color:"rgba(150,156,170,.8)"}},
    {type:"text",ignoreEvent:true,attrs:{x:c[0].x,y:c[0].y,text:({pb:"Principle B",pc:"Principle C",na:"NeoWave A"}[set]||(nw?"NeoWave Hit":"Principle Hit"))+" · ชนแล้ว "+count+"/"+lv.length+info,align:"center",baseline:"bottom"},styles:{color:"white",size:11,backgroundColor:"rgba(19,23,34,.85)"}});
  return out;
}
function fibFigures(k,c,v,w,y,o){
  const g=fibCfg(k),ext=k==="ext";
  const x=ext?c[0].x:Math.min(c[0].x,c[1].x),end=g.extend?w:Math.max(...c.map(q=>q.x));
  const d=window.gKc?window.gKc.getDataList():[],last=o?.points?.[ext?2:1]?.dataIndex??d.length,up=ext?v[1]>v[0]:v[0]>v[1];
  return g.levels.filter(l=>l[2]).flatMap(([r,color])=>{
    const t=g.flip?1-r:r;
    const price=ext?v[2]+(v[1]-v[0])*t:v[1]+(v[0]-v[1])*t,py=y.convertToPixel(price);
    const text=[g.level?String(r):"",g.price?"("+price.toFixed(2)+")":""].filter(Boolean).join(" ");
    let hit=-1;if(t!==0)for(let i=Math.max(0,Math.round(last)+1);i<d.length;i++)if(up?d[i].high>=price:d[i].low<=price){hit=i;break}
    const seg=(a,b,col)=>({type:"line",attrs:{coordinates:[{x:a,y:py},{x:b,y:py}]},
      styles:{style:g.line==="solid"?"solid":"dashed",dashedValue:g.line==="dotted"?[2,3]:[6,4],size:1,color:col}});
    let f=[seg(x,end,color)];
    if(hit>=0){
      const hx=window.gKc.convertToPixel({dataIndex:hit},{paneId:"candle_pane"}).x,cut=Math.max(x,Math.min(end,hx));
      f=[seg(x,cut,color),seg(cut,end,color+"40")];
      if(hx<=end)f.push({type:"circle",ignoreEvent:true,attrs:{x:hx,y:py,r:4},styles:{style:"stroke_fill",color,borderColor:"white",borderSize:1}});
    }
    if(text)f.push({type:"text",ignoreEvent:true,attrs:{x:g.left?x+4:end-4,y:py,text,align:g.left?"left":"right",baseline:"bottom"},
      styles:{color:hit<0?color:color+"80",size:g.size,backgroundColor:"transparent"}});
    return f;
  });
}
function fibSettings(k){
  const g=fibCfg(k),el=(tag,css,parent)=>{const n=document.createElement(tag);n.style.cssText=css;parent.append(n);return n};
  const box=el("div","position:fixed;inset:0;z-index:999;background:#0d1017;color:#e6e8ee;overflow:auto;padding:16px;font:15px sans-serif",document.body);
  el("h3","margin:0 0 12px",box).textContent=k==="ext"?"Fib Extension":"Fib Retracement";
  const field="min-height:40px;background:#232733;color:#e6e8ee;border:1px solid #2c3345;border-radius:8px;padding:0 10px";
  const row=()=>el("label","display:flex;align-items:center;gap:12px;min-height:48px",box);
  const check=(parent,val)=>{const i=el("input","width:22px;height:22px",parent);i.type="checkbox";i.checked=val;return i};
  const select=(label,opts,val)=>{const r=row();el("span","width:110px",r).textContent=label;const n=el("select",field,r);
    opts.forEach(([v,t])=>n.add(new Option(t,v)));n.value=String(val);return n};
  const line=select("Level Line",[["solid","Solid"],["dashed","Dashed"],["dotted","Dotted"]],g.line);
  const size=select("Font Size",[10,12,14,16].map(n=>[n,n]),g.size);
  const side=select("Label",[["","Right"],["1","Left"]],g.left?"1":"");
  const flags=[["extend","Extend Right"],["price","Price"],["level","Level"],["flip","Reverse"]].map(([n,t])=>{
    const r=row(),i=check(r,g[n]);el("span","",r).textContent=t;return[n,i]});
  const addRow=([r,color,on])=>{const d=row(),a=check(d,on),b=el("input",field+";width:110px",d),c=el("input","width:56px;height:40px",d);
    b.type="number";b.step="0.001";b.value=r;c.type="color";c.value=color;return[a,b,c]};
  const levels=g.levels.map(addRow);
  const add=el("button",field+";width:100%;margin-top:8px",box);add.textContent="+ เพิ่มเส้น";
  add.onclick=()=>{const l=addRow(["","#ffffff",true]);box.insertBefore(l[0].parentElement,add);levels.push(l);l[1].focus()};
  const bar=el("div","position:sticky;bottom:0;display:flex;gap:8px;background:#0d1017;padding:12px 0",box);
  const btn=(t,fn)=>{const b=el("button",field+";flex:1",bar);b.textContent=t;b.onclick=fn};
  btn("Default",()=>{delete localStorage[(k==="ext"?"gold_fib2_":"gold_fib_")+k];box.remove();window.gKc.setStyles({})});
  btn("Cancel",()=>box.remove());
  btn("OK",()=>{
    const out={line:line.value,size:+size.value,left:!!side.value,
      levels:levels.filter(([a,b])=>b.value!=="").map(([a,b,c])=>[+b.value,c.value,a.checked])};
    flags.forEach(([n,i])=>out[n]=i.checked);
    localStorage[(k==="ext"?"gold_fib2_":"gold_fib_")+k]=JSON.stringify(out);box.remove();window.gKc.setStyles({})});
}

