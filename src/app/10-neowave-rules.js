function neoImpulse(v){
 const n=v.length,d=Math.sign(v[1]-v[0]),len=i=>Math.abs(v[i]-v[i-1]),pct=(a,b)=>b?(a/b*100).toFixed(1)+"%":"-",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 add(n>2?(v[2]-v[0])*d>0:null,"2 ไม่หลุดจุดเริ่ม",n>2?"ย้อน "+pct(len(2),len(1)):"",2);
 add(n>3?(v[3]-v[1])*d>0:null,"3 ผ่านปลาย 1",n>3?"3/1 "+pct(len(3),len(1)):"",3);
 add(n>4?(v[4]-v[1])*d>0:null,"4 ไม่ทับเขต 1",n>4?"ย้อน "+pct(len(4),len(3)):"",4);
 add(n>5?!(len(3)<len(1)&&len(3)<len(5)):n>3&&len(3)>=len(1)?true:null,"3 ไม่สั้นสุด",n>5?"3/5 "+pct(len(3),len(5)):"",3);
 let kind="";
 if(n>5){
  const m=[1,3,5].sort((a,b)=>len(b)-len(a)),r=len(m[0])/len(m[1]);
  add(r>=1.618,"ขยาย ≥161.8%","คลื่น "+m[0]+" = "+pct(len(m[0]),len(m[1])),0);
  if(r>=1.618)kind={1:"1st",3:"3rd",5:"5th"}[m[0]]+" ext";
  if((v[5]-v[3])*d<=0)kind+=" 5th failure";
 }else add(null,"ขยาย ≥161.8%","",0);
 if(n>4&&(v[4]-v[1])*d<=0)kind+=" อาจเป็น Terminal";
 return {rows,kind:kind.trim()};
}
function neoCorr(v){
 const n=v.length,d=Math.sign(v[1]-v[0]),len=i=>Math.abs(v[i]-v[i-1]),pct=r=>(r*100).toFixed(1)+"%",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 const b=n>2?len(2)/len(1):0,zz=b<.618;
 add(n>2?(v[2]-v[1])*d<0:null,"B สวนทาง A",n>2?"B/A "+pct(b):"",2);
 add(n>3?(v[3]-v[2])*d>0:null,"C ทางเดียวกับ A","",3);
 add(n>3?len(3)/len(1)>=.382:null,"C ≥38.2% ของ A",n>3?"C/A "+pct(len(3)/len(1)):"",3);
 let kind=n>2?(zz?"Zigzag":"Flat"):"";
 if(n>3&&rows.every(r=>r.ok)){
  const a=len(3)/len(1),m=len(3)/len(2);
  kind+=" · "+(zz?(a<.618?"Truncated":a<=1.618?"Normal":"Elongated"):b<=.8?(m<1?"Double failure":m<=1.382?"B-failure":"Elongated"):b<=1?(m<1?"C-failure":m<=1.382?"Common":"Elongated"):b<=1.236?(m<1?"Irregular failure":"Irregular"):(m<1?"Running":"ไม่ใช่ Running"));
 }
 return {title:"แก้ตัว ABC",rows,kind};
}
function neoTri(v){
 const n=v.length,len=i=>Math.abs(v[i]-v[i-1]),pct=r=>(r*100).toFixed(1)+"%",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 let turn=true,half=0;
 for(let i=2;i<n;i++){if((v[i]-v[i-1])*(v[i-1]-v[i-2])>=0)turn=false;if(len(i)/len(i-1)>=.5)half++}
 const done=Math.max(0,n-2),b=n>2?len(2)/len(1):0;
 add(n>2?turn:null,"ขาสลับทิศ","",0);
 add(n>2?b>=.382&&b<=2.618:null,"B 38.2-261.8% ของ A",n>2?"B/A "+pct(b):"",2);
 add(half>=3?true:half+4-done<3?false:null,"ย้อน ≥50% อย่างน้อย 3 ขา",half+"/"+done,0);
 let kind="";
 if(n>5){
  const [a,B,c,D,e]=[1,2,3,4,5].map(len),max=Math.max(a,B,c,D,e),min=Math.min(a,B,c,D,e);
  if(c===max)kind="Neutral";
  else if(e===max&&(a===min||B===min))kind="Expanding";
  else if(e<D){
   if(B<a&&c<B&&D<c)kind="Contracting Horizontal";
   else if(B>a&&c<B&&D<c)kind="Contracting Irregular";
   else if(B>a&&c<B&&D>c)kind="Contracting Running";
  }
  add(!!kind,"เข้ารูปสามเหลี่ยม",kind||"ไม่เข้าแบบใด",0);
 }else add(null,"เข้ารูปสามเหลี่ยม","",0);
 return {title:"สามเหลี่ยม",rows,kind};
}
