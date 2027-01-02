function atrOf(d,i){let s=0,c=0;for(let k=Math.max(1,i-13);k<=i;k++){s+=Math.max(d[k].high-d[k].low,Math.abs(d[k].high-d[k-1].close),Math.abs(d[k].low-d[k-1].close));c++}return c?s/c:0}
function sdAll(d){
 const n=d.length-1,out=[];
 for(let i=3;i<n-3;i++){
  const a=atrOf(d,i),b=d[i],near=d.slice(i-3,i+4),next=d.slice(i+1,Math.min(i+7,n));
  if(near.every(q=>q.low>=b.low)&&Math.max(...next.map(q=>q.close))-b.low>=2*a)
   out.push({i,side:1,known:Math.max(i+3,i+1+next.findIndex(q=>q.close-b.low>=2*a)),bottom:b.low,top:Math.max(Math.min(b.open,b.close),b.low+.5*a)});
  if(near.every(q=>q.high<=b.high)&&b.high-Math.min(...next.map(q=>q.close))>=2*a)
   out.push({i,side:-1,known:Math.max(i+3,i+1+next.findIndex(q=>b.high-q.close>=2*a)),top:b.high,bottom:Math.min(Math.max(b.open,b.close),b.high-.5*a)});
 }
 out.forEach(z=>{const k=d.findIndex((q,j)=>j>z.i&&(z.side>0?q.close<z.bottom:q.close>z.top));z.dead=k<0?Infinity:k});
 return out;
}
function sdPick(all,t){return [1,-1].flatMap(s=>all.filter(z=>z.side===s&&z.known<t&&z.dead>=t).slice(-2))}
function patterns(d,zones){
 const n=d.length-1,out=[],body=k=>Math.abs(k.close-k.open);
 for(let i=10;i<n;i++){
  const c=d[i],p=d[i-1],q=d[i-2],a=atrOf(d,i),r=c.high-c.low,b=body(c),pb=body(p),qb=body(q);
  if(!a||r<.6*a)continue;
  const up=c.high-Math.max(c.open,c.close),dn=Math.min(c.open,c.close)-c.low,prior=d.slice(i-10,i-1);
  let best=null;
  for(const side of [1,-1]){
   const g=k=>side*(k.close-k.open)>0,low=k=>side>0?k.low:-k.high;
   const ext=Math.min(low(c),low(p))<=Math.min(...prior.map(low));
   const trend=side*(prior[0].close-p.close)>a;
   const zone=sdPick(zones,i+1).some(z=>z.side===side&&z.i+3<i&&c.low<=z.top&&c.high>=z.bottom);
   let name="",w=0;
   if(g(c)&&g(p)&&g(q)&&Math.min(b,pb,qb)>.5*a&&side*(c.close-p.close)>0&&side*(p.close-q.close)>0){name=side>0?"3 Soldiers":"3 Crows";w=2}
   else if(g(c)&&!g(q)&&qb>.5*a&&pb<.4*qb&&side*(c.close-(q.open+q.close)/2)>0){name=side>0?"Morning Star":"Evening Star";w=3}
   else if(g(c)&&!g(p)&&b>pb&&side*(c.close-p.open)>=0&&side*(p.close-c.open)>=-.1*a){name=side>0?"Bull Engulfing":"Bear Engulfing";w=2}
   else if((side>0?dn:up)>=.6*r&&(side>0?up:dn)<=.2*r){name=side>0?"Hammer":"Shooting Star";w=2}
   else if(g(c)&&!g(p)&&pb>.6*a&&side*(c.close-(p.open+p.close)/2)>0){name=side>0?"Piercing":"Dark Cloud";w=1}
   else if(ext&&Math.abs(low(c)-low(p))<=.1*a&&g(c)&&!g(p)){name=side>0?"Tweezer Bottom":"Tweezer Top";w=1}
   if(!name||(!ext&&!zone)||(!trend&&!zone&&w<3))continue;
   const next=i<n-1?d[i+1]:null,ok=next&&side*(next.close-(side>0?c.high:c.low))>0;
   const score=w+(ext?1:0)+(trend?1:0)+(zone?2:0)+(ok?1:0)+(r>1.3*a?1:0);
   if(score<4||(next&&!ok&&score<6))continue;
   if(!best||score>best.score)best={i,side,score,name:name+(next?"":" ?"),p:side>0?c.low:c.high};
  }
  if(!best)continue;
  const last=out[out.length-1];
  if(last&&i-last.i<4){if(best.score>last.score)out[out.length-1]=best}else out.push(best);
 }
 return out;
}
function structure(d,mult){
 const n=d.length-1,swings=[],breaks=[];
 let dir=1,h=0,l=0,hi=null,lo=null,trend=0,guard=null;
 const push=(i,up,known)=>{
  const p=up?d[i].high:d[i].low,prev=up?hi:lo,near=prev&&Math.abs(p-prev.p)<=.2*atrOf(d,i);
  const s={i,p,up,known,text:!prev?"":near?(up?"EQH":"EQL"):up?(p>prev.p?"HH":"LH"):(p>prev.p?"HL":"LL")};
  swings.push(s);if(up)hi=s;else lo=s;
 };
 const extreme=(from,to,side)=>{let m=from;for(let k=from;k<=to;k++)if(side>0?d[k].low<d[m].low:d[k].high>d[m].high)m=k;return{i:m,p:side>0?d[m].low:d[m].high}};
 const broke=(s,j,side,name)=>{breaks.push({from:s.i,to:j,p:s.p,side,name});trend=side;guard=extreme(s.i,j,side)};
 for(let j=1;j<n;j++){
  const k=d[j],c=k.close;
  if(trend&&guard&&trend*(c-guard.p)<0){broke(guard,j,-trend,"CHoCH");if(hi&&c>hi.p)hi.done=1;if(lo&&c<lo.p)lo.done=1}
  else{
   if(trend>=0&&hi&&!hi.done&&c>hi.p){hi.done=1;broke(hi,j,1,"BOS")}
   if(trend<=0&&lo&&!lo.done&&c<lo.p){lo.done=1;broke(lo,j,-1,"BOS")}
  }
  const need=mult*atrOf(d,j);
  if(dir>0){if(k.high>=d[h].high)h=j;else if(d[h].high-k.low>=need){push(h,true,j);dir=-1;l=j}}
  else{if(k.low<=d[l].low)l=j;else if(k.high-d[l].low>=need){push(l,false,j);dir=1;h=j}}
 }
 return{swings,breaks,trend,guard};
}
function blocks(d){
 const n=d.length-1,r=structure(d,2),ob=[],brk=[],fvg=[];
 r.breaks.forEach(b=>{
  let m=b.from;for(let k=b.from;k<=b.to;k++)if(b.side>0?d[k].low<d[m].low:d[k].high>d[m].high)m=k;
  for(let k=m;k>=Math.max(0,m-5);k--){const c=d[k];if(b.side*(c.close-c.open)>=0)continue;
   let z={i:k,side:b.side,top:c.high,bottom:c.low},flip=false,dead=false;
   for(let j=b.to+1;j<n&&!dead;j++){const q=d[j],lost=z.side>0?q.close<z.bottom:q.close>z.top;
    if(lost){if(flip)dead=true;else{flip=true;z={i:j,side:-z.side,top:z.top,bottom:z.bottom}}}
    else if(z.side>0?q.low<=z.top:q.high>=z.bottom)z.hit=true}
   if(!dead)(flip?brk:ob).push(z);
   break}
 });
 for(let j=2;j<n;j++){
  const a=d[j-2],c=d[j],min=.25*atrOf(d,j);
  const side=c.low-a.high>min?1:a.low-c.high>min?-1:0;
  if(!side)continue;
  const z={i:j-2,side,top:side>0?c.low:a.low,bottom:side>0?a.high:c.high};
  for(let k=j+1;k<n&&z.top>z.bottom;k++){
   if(side>0&&d[k].low<z.top){z.top=d[k].low;z.hit=true}
   if(side<0&&d[k].high>z.bottom){z.bottom=d[k].high;z.hit=true}}
  if(z.top>z.bottom)fvg.push(z);
 }
 const now=d[n].close,dist=z=>Math.abs((z.top+z.bottom)/2-now);
 const near=l=>[1,-1].flatMap(v=>l.filter(z=>z.side===v).sort((x,y)=>dist(x)-dist(y)).slice(0,2));
 return{ob:near(ob),brk:near(brk),fvg:near(fvg)};
}
function findAMD(d,len){
 const n=d.length-1,out=[];
 for(const side of[1,-1]){
  const q=side>0?d:d.map(b=>({open:-b.open,high:-b.low,low:-b.high,close:-b.close}));
  for(let s=14;s+len<n;s++){
   let hi=-Infinity,lo=Infinity;
   for(let k=s;k<s+len;k++){hi=Math.max(hi,q[k].high);lo=Math.min(lo,q[k].low)}
   const e=s+len-1,atr=atrOf(d,e);
   if(hi-lo>(len>12?5:3)*atr)continue;
   let k=e+1;while(k<n&&k<=e+len&&q[k].low>=lo&&q[k].close<=hi)k++;
   if(k>=n||k>e+len||q[k].low>=lo)continue;
   let tip=q[k].low,at=k,back=-1;
   for(let j=k;j<Math.min(n,k+4);j++){if(q[j].low<tip){tip=q[j].low;at=j}if(q[j].close>lo){back=j;break}}
   if(back<0)continue;
   let g=null;
   for(let j=at+2;j<Math.min(n,back+7)&&!g;j++){
    if(q[j].low<=tip)break;
    if(q[j].low-q[j-2].high>.25*atr)g={known:j,top:q[j].low,bottom:q[j-2].high}}
   if(!g)continue;
   let j=g.known+1,entry=null;
   for(;j<n&&j<=g.known+20;j++){
    if(q[j].low<=g.top){entry=Math.min(q[j].open,g.top);break}}
   if(entry!==null&&entry<=tip)entry=null;
   if(entry===null&&(j<n||q.slice(g.known+1,n).some(b=>b.low<=g.top)))continue;
   const v=x=>side*x;
   out.push({side,from:s,to:e,hi:v(side>0?hi:lo),lo:v(side>0?lo:hi),at,tip:v(tip),known:g.known,top:v(side>0?g.top:g.bottom),bottom:v(side>0?g.bottom:g.top),
    j:entry===null?null:j,entry:entry===null?null:v(entry),sl:v(tip),tp:entry===null?null:v(entry+2*(entry-tip))});
   s=entry===null?g.known:j;
  }
 }
 let end=-1;return out.sort((a,b)=>a.known-b.known).filter(a=>{if(a.from<=end)return false;end=a.known;return true});
}
/* SuperTrend ATR + RSI (J.Dow) */
function superRsi(d,factor=3,an=7,rn=7){
 let atr=0,up=0,dn=0,auc=0,adc=0,trend=1;
 return d.map((b,i)=>{
  const p=i?d[i-1].close:b.close,c=b.close,tr=Math.max(b.high-b.low,Math.abs(b.high-p),Math.abs(b.low-p));
  atr+=(tr-atr)/Math.min(i+1,an);
  const u=(b.high+b.low)/2-factor*atr,l=(b.high+b.low)/2+factor*atr,pu=i?up:u,pd=i?dn:l;
  up=i&&p>pu?Math.max(u,pu):u;dn=i&&p<pd?Math.min(l,pd):l;
  trend=c>pd?1:c<pu?-1:trend;
  auc+=(Math.max(c-p,0)-auc)/rn;adc+=(Math.max(p-c,0)-adc)/rn;
  const x1=(rn-1)*(adc*7/3-auc),x2=(rn-1)*(adc*3/7-auc);
  const ub=c+(x1>=0?x1:x1*3/7),lb=c+(x2>=0?x2:x2*7/3);
  return{trend,line:trend===1?up:dn,mid:(ub+lb)/2};
 });
}
function findSweeps(d){
 const n=d.length-1,out=[];
 structure(d,2).swings.forEach(w=>{
  for(let k=w.known+1;k<n;k++){const b=d[k],over=w.up?b.high>w.p:b.low<w.p;
   if(!over)continue;
   if(w.up?b.close<w.p:b.close>w.p)out.push({from:w.i,to:k,p:w.p,up:w.up,tip:w.up?b.high:b.low});
   break}
 });
 return out.sort((a,b)=>a.to-b.to);
}
