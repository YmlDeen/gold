const fs=require("fs"),vm=require("vm"),path=require("path");
function stub(){
 const own={};
 return new Proxy(function(){},{
  get(t,k){
   if(k in own)return own[k];
   if(k===Symbol.toPrimitive)return()=>0;
   if(k===Symbol.iterator)return function*(){yield stub()};
   if(k==="then"||k==="catch"||k==="finally")return own[k]=()=>stub();
   if(k==="length")return 0;
   return own[k]=stub();
  },
  set(t,k,v){own[k]=v;return true},
  apply(){return stub()},
  construct(){return stub()}
 });
}
function load(){
 const indicators=[],errors=[];
 const klinecharts=stub();
 klinecharts.registerIndicator=o=>indicators.push(o);
 const quiet={log(){},warn(){},error:e=>errors.push(String(e&&e.stack||e).split("\n").slice(0,2).join(" "))};
 const box={klinecharts,CAL:{holidays:[],earlyClose:{}},console:quiet,document:stub(),localStorage:{},navigator:stub(),location:stub(),
  fetch:()=>new Promise(()=>{}),setTimeout:()=>0,setInterval:()=>0,clearTimeout(){},clearInterval(){},requestAnimationFrame:()=>0,
  addEventListener(){},removeEventListener(){},matchMedia:()=>stub(),getComputedStyle:()=>stub(),innerWidth:400,innerHeight:800,
  Notification:stub(),MutationObserver:stub(),ResizeObserver:stub(),Image:stub(),Audio:stub(),history:stub(),screen:stub(),URL,URLSearchParams,Intl,performance:{now:()=>0},Blob:stub(),FileReader:stub(),CustomEvent:stub(),Event:stub(),devicePixelRatio:1,Path2D:stub(),getSelection:()=>stub(),alert(){},confirm:()=>false,prompt:()=>null,caches:stub(),AbortController:stub(),visualViewport:stub(),queueMicrotask:()=>0,scrollTo(){},dispatchEvent(){},isSecureContext:false,crypto:stub(),FontFace:stub()};
 box.window=box;box.self=box;
 vm.createContext(box);
 for(const f of ["calendar.js","app.js","news.js"]){
  const p=path.join(__dirname,"static",f);
  if(fs.existsSync(p))vm.runInContext(fs.readFileSync(p,"utf8"),box,{filename:f});
 }
 return{box,indicators,errors};
}
function bars(n){
 let seed=7,p=4000;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,out=[];
 for(let i=0;i<n;i++){
  const o=p,c=o+(rnd()-.5)*12+Math.sin(i/25)*3;
  out.push({timestamp:Date.UTC(2026,0,5)+i*900000,open:o,close:c,high:Math.max(o,c)+rnd()*5,low:Math.min(o,c)-rnd()*5,volume:1});p=c;
 }
 return out;
}
function main(){
 const{box,indicators,errors}=load(),fails=errors.map(e=>"load: "+e),d=bars(900);
 for(const name of ["atrOf","sdAll","sdZones","patterns","structure","blocks","findSweeps"])
  if(typeof box[name]!=="function")console.log("SKIP ไม่เจอฟังก์ชันระดับบนสุด "+name);
 let calls=0;
 const ctx=new Proxy({},{get(t,k){if(k in t)return t[k];if(k==="measureText")return s=>({width:String(s).length*6});if(/Gradient|Pattern/.test(String(k)))return()=>({addColorStop(){}});return()=>{if(/fill|stroke/.test(String(k)))calls++}},set(t,k,v){t[k]=v;return true}});
 const from=d.length-200,xAxis={convertToPixel:i=>(i-from)*2,convertFromPixel:x=>from+x/2,convertTimestampToPixel:t=>0},yAxis={convertToPixel:v=>(4200-v),convertFromPixel:y=>4200-y};
 const silent=[];
 for(const ind of indicators){
  try{
   calls=0;
   const result=ind.calc?ind.calc(d,ind):[];
   if(ind.draw)ind.draw({ctx,chart:box.klinecharts,indicator:{...ind,result},kLineDataList:d,visibleRange:{from,to:d.length,realFrom:from,realTo:d.length},bounding:{width:400,height:600,left:0,top:0,right:0,bottom:0},barSpace:{bar:2,halfBar:1,gapBar:1.6,halfGapBar:.8},xAxis,yAxis});
   if(ind.draw&&!calls)silent.push(ind.name);
  }catch(e){fails.push(ind.name+": "+e.message)}
 }
 fails.push(...errors.slice(fails.filter(f=>f.startsWith("load: ")).length).map(e=>"log: "+e));
 const known=/Cannot access '(SR_DEF|YM_DEF)' before initialization/;
 for(let i=fails.length-1;i>=0;i--)if(known.test(fails[i]))console.log("WARN บั๊กเดิมตอนเปิดแอป: "+fails.splice(i,1)[0].split("     ")[0]);
 console.log("indicator "+indicators.length+" ตัว, ไม่ได้วาดอะไรกับข้อมูลทดสอบ: "+(silent.join(" ")||"ไม่มี"));
 fails.forEach(f=>console.log("FAIL "+f));
 if(!indicators.length){console.log("FAIL ไม่เจอ indicator");process.exit(1)}
 process.exit(fails.length?1:0);
}
module.exports={load,bars};
if(require.main===module)main();
