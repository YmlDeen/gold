const fs=require("fs"),path=require("path"),os=require("os");
const{load}=require("../tests/smoke.js");
const tf=process.argv[2]||"15min",limit=+process.argv[3]||20000,HOLD=100;
const home=process.env.GOLD_HOME||path.join(os.homedir(),"projects/gold");
const file=path.join(home,"history_utc","XAUUSD_"+tf+".csv");
if(!fs.existsSync(file)){console.log("ไม่พบ "+file);process.exit(1)}
const lines=fs.readFileSync(file,"utf8").trim().split(/\r?\n/),head=lines.shift().split(",");
const d=lines.slice(-limit).map(l=>{const c=l.split(","),r={};head.forEach((h,i)=>r[h]=h==="datetime"?c[i]:+c[i]);return r});
const{box}=load(),zones=box.sdAll(d),n=d.length-1;
const flip=(k,side)=>side>0?k:{open:-k.open,high:-k.low,low:-k.high,close:-k.close};
function run(j,side,entry,stop,R){
 const target=entry+R*(entry-stop);
 for(let k=j;k<Math.min(n,j+HOLD);k++){
  const b=flip(d[k],side);
  if(b.low<=stop)return -1;
  if(k>j&&b.high>=target)return R;
 }
 return null;
}
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function test(list,R){
 const zone=[],random=[];
 for(const z of list){
  const top=z.side>0?z.top:-z.bottom,bottom=z.side>0?z.bottom:-z.top;
  for(let j=z.known+1;j<Math.min(n,z.dead+1);j++){
   const b=flip(d[j],z.side);
   if(b.low>top)continue;
   const entry=Math.min(b.open,top);
   if(entry>bottom){
    const got=run(j,z.side,entry,bottom,R);
    if(got!==null)zone.push(got);
    for(let t=0;t<20;t++){
     const lo=Math.max(14,j-500),hi=Math.min(n-HOLD,j+500),x=lo+Math.floor(rnd()*(hi-lo)),e=flip(d[x],z.side).open,r=run(x,z.side,e,e-(entry-bottom),R);
     if(r!==null)random.push(r);
    }
   }
   break;
  }
 }
 return{zone,random};
}
const show=a=>a.length?"ชนะ "+(100*a.filter(x=>x>0).length/a.length).toFixed(1)+"% เฉลี่ย "+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(2)+"R":"ไม่มีข้อมูล";
if(d.length<500){console.log("ข้อมูลน้อยเกินไป: "+d.length+" แท่ง");process.exit(1)}
console.log(tf+" "+d.length+" แท่ง "+d[0].datetime+" ถึง "+d[n].datetime+" (UTC)");
for(const[label,pick]of[["ทั้งหมด",()=>true],["ครึ่งแรก",z=>z.i<n/2],["ครึ่งหลัง",z=>z.i>=n/2],["Demand",z=>z.side>0],["Supply",z=>z.side<0]])
 for(const R of[1,2]){
  const r=test(zones.filter(pick),R);
  console.log(label+" เป้า "+R+"R | โซน n="+r.zone.length+" "+show(r.zone)+" | สุ่ม "+show(r.random));
 }
console.log("ยังไม่หัก spread, แตะ stop กับเป้าในแท่งเดียวกันนับเป็นแพ้, ไม่จบใน "+HOLD+" แท่งไม่นับ");
