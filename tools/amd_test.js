const fs=require("fs");
const src=fs.readFileSync("static/app.js","utf8"),cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const findAMD=new Function(cut("function atrOf","\n")+"\n"+cut("function findAMD","function findSweeps")+"return findAMD")();
for(const[tf,len]of[["15min",24],["1h",8]]){
 const L=fs.readFileSync("history_utc/XAUUSD_"+tf+".csv","utf8").trim().split(/\r?\n/),H=L.shift().split(",");
 const d=L.slice(-200000).map(l=>{const c=l.split(","),r={};H.forEach((h,i)=>r[h]=+c[i]);return r});
 const res=[];
 for(const a of findAMD(d,len)){if(a.j===null)continue;
  for(let k=a.j;k<Math.min(d.length-1,a.j+100);k++){const b=d[k],s=a.side;
   if(s>0?b.low<=a.sl:b.high>=a.sl){res.push(-1);break}
   if(k>a.j&&(s>0?b.high>=a.tp:b.low<=a.tp)){res.push(2);break}}}
 const n=res.length;
 console.log(tf+" ไม้ "+n+(n?" ชนะ "+(100*res.filter(r=>r>0).length/n).toFixed(1)+"% เฉลี่ย "+(res.reduce((a,b)=>a+b,0)/n).toFixed(2)+"R":""));
}
console.log("ยังไม่หัก spread");
