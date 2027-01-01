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
function neoNext(v,t){
 const n=v.length;if(n<2||n>5)return null;
 const d=Math.sign(v[1]-v[0]),P=i=>Math.abs(v[i]-v[i-1]),T=i=>t[i]-t[i-1];
 if(!d||T(1)<=0||(n===4&&(v[3]-v[1])*d<=0))return null;
 let a,b,from,to;
 if(n===2){a=v[1]-d*P(1)*.382;b=v[1]-d*P(1)*.618;from=T(1);to=T(1)*1.618}
 else if(n===3){a=v[2]+d*P(1)*1.618;b=v[2]+d*P(1)*2.618;from=T(1);to=T(1)*1.618}
 else if(n===4){const lim=x=>d>0?Math.max(x,v[1]):Math.min(x,v[1]);a=lim(v[3]-d*P(3)*.236);b=lim(v[3]-d*P(3)*.5);from=T(2);to=T(2)*1.618}
 else{const short=P(3)<P(1),lo=(short?P(3):P(1))*.618,hi=short?P(3):Math.max(P(1),Math.abs(v[3]-v[0])*.618);a=v[4]+d*lo;b=v[4]+d*hi;from=T(1)*.618;to=T(1)*1.618}
 return {wave:n,lo:Math.min(a,b),hi:Math.max(a,b),from:t[n-1]+Math.round(from),to:t[n-1]+Math.round(to)};
}
function neoTiming(v,t){
 const n=v.length,P=i=>Math.abs(v[i]-v[i-1]),T=i=>t[i]-t[i-1],rt=(a,b)=>Math.min(a,b)/Math.max(a,b),rows=[];
 const add=(ok,name,info="")=>rows.push({ok,name,info});
 if(n>2)add(T(2)>=T(1),"เวลา 2 ≥ 1",T(2)+"/"+T(1)+" แท่ง");
 for(let i=2;i<n;i++)add(rt(P(i),P(i-1))>=1/3||rt(T(i),T(i-1))>=1/3,"สมดุล "+(i-1)+"-"+i);
 if(n>4)add(Math.abs(T(4)/T(2)-1)>=.2,"เวลา 4 ต่างจาก 2",T(4)+"/"+T(2));
 if(n>5){
  const x=[T(1),T(3),T(5)],m=[1,3,5].sort((a,b)=>P(b)-P(a)),eq=q=>q>=.9||Math.abs(q-.618)<=.07;
  add(Math.max(...x)/Math.min(...x)>1.1,"เวลา 1 3 5 ไม่เท่ากันหมด",x.join("/"));
  add(eq(rt(P(m[1]),P(m[2])))||eq(rt(T(m[1]),T(m[2]))),"Equality "+m[1]+"-"+m[2]);
 }
 return rows;
}
function neoDia(v){
 const n=v.length,len=i=>Math.abs(v[i]-v[i-1]),rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 let turn=true,kind="";
 for(let i=2;i<n;i++)if((v[i]-v[i-1])*(v[i-1]-v[i-2])>=0)turn=false;
 add(n>2?turn:null,"ขาสลับทิศ","",0);
 if(n>5){
  const C=len(3),D=len(4),E=len(5);
  kind=D<C&&D<E?"Bow-Tie":D>C&&D>E?"Diamond":"";
  add(!!kind,"D เป็นจุดกลับความกว้าง",kind||"ไม่เข้าแบบ",4);
 }else add(null,"D เป็นจุดกลับความกว้าง","",4);
 return {title:"Diametric",rows,kind};
}
function neoDiaTiming(v,t){
 const n=v.length,P=i=>Math.abs(v[i]-v[i-1]),T=i=>t[i]-t[i-1],rt=(a,b)=>Math.min(a,b)/Math.max(a,b),rows=[];
 const add=(ok,name,info="")=>rows.push({ok,name,info}),L=" ABCDEFG";
 for(let i=2;i<n;i++){const q=T(i)/((t[i-1]-t[0])/(i-1));add(q>=.618&&q<=1.618,"เวลา "+L[i],(q*100).toFixed(0)+"% ของเฉลี่ย")}
 const eq=q=>q>=.9||Math.abs(q-.618)<=.07;
 [[5,3],[6,2],[7,1]].forEach(([a,b])=>{if(n>a)add(eq(rt(P(a),P(b)))||eq(rt(T(a),T(b))),"คู่ "+L[b]+"-"+L[a])});
 return rows;
}
function neoDiaNext(v,t){
 const n=v.length;if(n<2||n>7)return null;
 const P=i=>Math.abs(v[i]-v[i-1]),d=-Math.sign(v[n-1]-v[n-2]),avg=(t[n-1]-t[0])/(n-1);
 if(!d||avg<=0)return null;
 let lo,hi;
 if(n===2){lo=P(1)*.382;hi=P(1)}
 else if(n<5){lo=P(n-1)*.618;hi=P(n-1)*1.618}
 else if(n===5){lo=Math.max(P(3)*.618,P(4)<P(3)?P(4):0);hi=P(3)}
 else{const m=P(8-n);lo=m*.618;hi=m}
 const a=v[n-1]+d*lo,b=v[n-1]+d*hi;
 return {name:"ABCDEFG"[n-1],lo:Math.min(a,b),hi:Math.max(a,b),from:t[n-1]+Math.round(avg*.8),to:t[n-1]+Math.round(avg*1.25)};
}
function neoSym(v){
 const n=v.length,len=i=>Math.abs(v[i]-v[i-1]),pct=(a,b)=>b?(a/b*100).toFixed(1)+"%":"-",rows=[];
 const add=(ok,name,info,at)=>rows.push({ok,name,info,at});
 let turn=true;
 for(let i=2;i<n;i++)if((v[i]-v[i-1])*(v[i-1]-v[i-2])>=0)turn=false;
 add(n>2?turn:null,"ขาสลับทิศ","",0);
 if(n>4)add(len(2)/len(1)>=.382&&len(2)/len(1)<=2.618,"B 38.2-261.8% ของ A",n>4?"B/A "+pct(len(2),len(1)):"",2);
 if(n>6)add(len(4)/len(3)>=.382&&len(4)/len(3)<=2.618,"D 38.2-261.8% ของ C",n>6?"D/C "+pct(len(4),len(3)):"",4);
 if(n>8)add(len(6)/len(5)>=.382&&len(6)/len(5)<=2.618,"F 38.2-261.8% ของ E",n>8?"F/E "+pct(len(6),len(5)):"",6);
 if(n>9)add(len(8)/len(7)>=.382&&len(8)/len(7)<=2.618,"H 38.2-261.8% ของ G",n>9?"H/G "+pct(len(8),len(7)):"",8);
 let kind="";
 if(n===10){
  const sym=[[1,9],[2,8],[3,7],[4,6]].map(([a,b])=>len(a)/len(b));
  const allSym=sym.every(r=>r>=.618&&r<=1.618);
  add(allSym,"คลื่นคู่สมมาตร A≈I B≈H C≈G D≡F",sym.map(r=>pct(r,1)).join("/"),0);
  kind=allSym?"สมมาตร":"ไม่สมมาตรสมบูรณ์";
 }
 return {title:"Symmetrical A-I",rows,kind};
}
function neoSymTiming(v,t){
 const n=v.length,T=i=>t[i]-t[i-1],rt=(a,b)=>Math.min(a,b)/Math.max(a,b),rows=[];
 const add=(ok,name,info="")=>rows.push({ok,name,info});
 for(let i=2;i<n;i++)add(rt(T(i),T(i-1))>=1/3,"สมดุล "+(i-1)+"-"+i);
 if(n>4)add(rt(T(2),T(1))>=.5&&rt(T(2),T(1))<=2,"เวลา B ≈ A (50%-200%)");
 if(n>6)add(rt(T(4),T(3))>=.5&&rt(T(4),T(3))<=2,"เวลา D ≈ C (50%-200%)");
 if(n>8)add(rt(T(6),T(5))>=.5&&rt(T(6),T(5))<=2,"เวลา F ≈ E (50%-200%)");
 if(n>10)add(rt(T(8),T(7))>=.5&&rt(T(8),T(7))<=2,"เวลา H ≈ G (50%-200%)");
 return rows;
}
function neoSymNext(v,t){
 const n=v.length;if(n<2||n>10)return null;
 const d=-Math.sign(v[n-1]-v[n-2]);
 if(!d)return null;
 const len=i=>Math.abs(v[i]-v[i-1]),avg=(t[n-1]-t[0])/(n-1);
 const base=len(n-1);
 const a=v[n-1]+d*base*.618,b=v[n-1]+d*base*1.618;
 return {name:"J",lo:Math.min(a,b),hi:Math.max(a,b),from:t[n-1]+Math.round(avg*.618),to:t[n-1]+Math.round(avg*1.618)};
}
