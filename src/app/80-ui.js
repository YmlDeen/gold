;/* mini-v1 */(()=>{
const bar=$("fbar"),all=[...bar.children],colors=all.slice(0,6);
colors.forEach(b=>{b.classList.add("sw");b.addEventListener("click",()=>bar.classList.remove("pick"))});
all[all.length-1].classList.add("x");
const main=document.createElement("button");main.className="swmain";main.setAttribute("aria-label","สี");
main.onclick=()=>bar.classList.toggle("pick");bar.prepend(main);
new MutationObserver(()=>{if(bar.hidden)bar.classList.remove("pick")}).observe(bar,{attributes:true,attributeFilter:["hidden"]});
})();

;/* drag-v1 */(()=>{
const drag=(el,ok)=>{
 let x=0,y=0,s=null,moved=false;
 el.style.touchAction="none";
 el.addEventListener("pointerdown",e=>{moved=false;if(ok())s={px:e.clientX,py:e.clientY,x,y,r:el.getBoundingClientRect()}});
 addEventListener("pointermove",e=>{
  if(!s)return;
  const dx=e.clientX-s.px,dy=e.clientY-s.py;
  if(!moved&&Math.hypot(dx,dy)<8)return;
  moved=true;
  x=s.x+Math.min(Math.max(dx,-s.r.left),innerWidth-s.r.right);
  y=s.y+Math.min(Math.max(dy,-s.r.top),innerHeight-s.r.bottom);
  el.style.translate=x+"px "+y+"px";
 });
 const end=()=>s=null;
 addEventListener("pointerup",end);addEventListener("pointercancel",end);
 el.addEventListener("click",e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
 const reset=()=>{x=y=0;s=null;el.style.translate=""};
 addEventListener("resize",reset);document.addEventListener("fullscreenchange",reset);
};
drag($("fbar"),()=>true);
drag($("bar"),()=>!!document.fullscreenElement);
})();

;/* tv-v1 */(()=>{
const bar=$("bar"),mode=$("mode"),price=document.querySelector(".price");
bar.insertBefore($("menu"),$("full"));
const show=()=>{
 const s=priceAt?Math.max(0,Date.now()/1000-priceAt):0;
 price.dataset.age=priceAt&&(off||priceFail||s>180)?"ราคาเมื่อ "+new Date(priceAt*1000).toLocaleString("th-TH",{day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit"}):"";
};
new MutationObserver(show).observe(mode,{childList:true});
setInterval(show,15000);show();
if(kc){
 const up="rgb(38,166,154)",dn="rgb(239,83,80)";
 kc.setStyles({candle:{bar:{upColor:up,downColor:dn,upBorderColor:up,downBorderColor:dn,upWickColor:up,downWickColor:dn},tooltip:{offsetTop:84}}});
 kc.setBarSpace(9);kc.resize();
}
})();

;/* hdr-v1 */(()=>{
const price=document.querySelector(".price"),mode=$("mode"),page=document.querySelector('[data-page="set"]');
price.firstChild.textContent="XAUUSD";
page.prepend(mode);
const make=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;price.append(e);return e};
const ohlc=make("span","ohlc"),news=make("button","news");
let hover=null,events=[],stale=false,failed=false,legendTop=-1;
const bar=()=>{
 price.dataset.on=priceFail?"2":off||closed(new Date())?"0":"1";
 let wanted=true;try{wanted=JSON.parse(localStorage.gold_show).ohlc!==0&&JSON.parse(localStorage.gold_show).ohlc!==false}catch(e){}
 const l=kc?kc.getDataList():[],k=window.gTouch&&hover||l[l.length-1];
 ohlc.hidden=!wanted||!k;
 if(k)ohlc.textContent="O "+k.open.toFixed(2)+"  H "+k.high.toFixed(2)+"  L "+k.low.toFixed(2)+"  C "+k.close.toFixed(2);
 const top=Math.max(0,Math.round(price.getBoundingClientRect().bottom-$("chart").getBoundingClientRect().top));
 if(kc&&top!==legendTop){legendTop=top;kc.setStyles({candle:{tooltip:{offsetTop:top}}})}
};
const count=()=>{
 const now=Date.now(),e=events.find(x=>(x.impact==="High"||x.impact==="Medium")&&Date.parse(x.date)>now);
 window.gNewsEl=news;if(!e){news.textContent=failed?"ดึงข่าวไม่ได้":"ไม่มีข่าวแดง/ส้มที่เหลือ"+(stale?" (ข้อมูลเก่า)":"");news.style.color="";return}
 const m=Math.ceil((Date.parse(e.date)-now)/60000),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
 const left=d?d+" วัน "+h+" ชม.":h?h+" ชม. "+m%60+" น.":m+" น.";
 news.textContent=(stale?"⚠ ":"● ")+e.title+" อีก "+left;
 news.style.color=d?"":e.impact==="High"?"rgb(229,72,77)":"rgb(240,140,46)";
};
const load=async()=>{
 try{const j=await api("/api/news");events=j.events.slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));stale=j.stale;failed=false}catch(e){failed=true}
 count();
};
news.onclick=()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent==="News Calendar");if(b)b.click()};
const quiet=()=>{if(kc)kc.setStyles({candle:{tooltip:{showRule:"none"}},indicator:{tooltip:{offsetTop:2}}})};
$("ohlc").addEventListener("click",()=>{quiet();bar()});
if(kc){quiet();kc.subscribeAction("onCrosshairChange",d=>{hover=d&&d.kLineData||null;bar()})}
setInterval(bar,1000);setInterval(count,30000);mode.addEventListener("click",()=>setTimeout(load,300));setInterval(load,600000);bar();load();
})();

;/* cd-v1 */(()=>{
const cd=document.createElement("span");cd.className="cd2";
const tick2=()=>{
 const news=document.querySelector(".price .news");
 try{if(news)news.hidden=localStorage.gold_newsline==="0"}catch(e){}
 const m=/^(\d+)(min|h|day|week|month)$/.exec(view==="132"?"1day":view),t=m?m[1]*{min:60,h:3600,day:86400,week:604800,month:2592000}[m[2]]:0;
 const list=kc?kc.getDataList():[],k=list[list.length-1];
 cd.hidden=window.gReplay||off||!t||!k||!$("timer").classList.contains("on")||closed(new Date());
 if(cd.hidden)return;
 const now=Math.floor(Date.now()/1000);let r=t-now%t;if(t>3600){let end=k.timestamp/1000+t;if(m[2]==="month"){const d=new Date(k.timestamp+252e5);d.setUTCMonth(d.getUTCMonth()+Number(m[1]),1);d.setUTCHours(0,0,0,0);end=d/1000-25200}if(end<=now)end+=Math.ceil((now-end+1)/t)*t;r=Math.floor(end-now)}
 const dd=Math.floor(r/86400),hh=Math.floor(r%86400/3600),z=n=>String(n).padStart(2,"0"),mm=z(Math.floor(r%3600/60));cd.textContent=dd?dd+"ว "+z(hh)+":"+mm:hh?hh+":"+mm+":"+z(r%60):mm+":"+z(r%60);
 let y,a;
 try{y=kc.convertToPixel({value:k.close},{paneId:"candle_pane",absolute:true}).y;a=kc.getSize("candle_pane","yAxis")}catch(e){}
 const onAxis=!!a&&y>=0&&y<=a.height;
 cd.classList.toggle("head2",!onAxis);
 const home=onAxis?$("chart"):document.querySelector(".price");
 if(cd.parentNode!==home)home.append(cd);
 if(onAxis){cd.style.left=a.left+"px";cd.style.width=a.width+"px";cd.style.top=(y+11)+"px"}
 else cd.style.left=cd.style.width=cd.style.top="";
};
setInterval(tick2,250);tick2();
})();

;/* ohlc-fix1 */(()=>{
if(!kc)return;
const set=kc.setStyles.bind(kc),hide=()=>set({candle:{tooltip:{showRule:"none"}}});
kc.setStyles=o=>{set(o);hide()};
hide();
})();

;/* touch-fix1 */(()=>{
const c=$("chart"),o={capture:true,passive:true};
c.addEventListener("touchstart",()=>window.gTouch=true,o);
["touchend","touchcancel"].forEach(n=>c.addEventListener(n,()=>window.gTouch=false,o));
})();

;/* wheel-v1 */(()=>{
const names={m:" นาที",h:" ชม.",D:" วัน",W:" สัปดาห์",M:" เดือน"};
const label=b=>b.textContent.slice(0,-1)+names[b.textContent.slice(-1)];
const wheel=document.createElement("div");wheel.className="wheel";
const items=tfs.map(b=>{const d=document.createElement("div");d.textContent=label(b);wheel.append(d);return d});
$("bar").insertBefore(wheel,$("tfbtn"));
const at=()=>Math.max(0,tfs.findIndex(b=>b.dataset.v==view));
let touching=false,moving=false,timer=0,shown=-1;
const sync=()=>{
 const i=at();
 if(touching||moving||!wheel.clientHeight)return;
 if(i!==shown||Math.abs(wheel.scrollTop-i*18)>2){shown=i;wheel.scrollTop=i*18}
 items.forEach((d,k)=>d.classList.toggle("sel",k===i));
};
const settle=()=>{
 clearTimeout(timer);
 timer=setTimeout(()=>{
  if(touching)return;
  moving=false;
  const i=Math.min(tfs.length-1,Math.max(0,Math.round(wheel.scrollTop/18)));
  if(i!==at()){shown=i;tfs[i].click()}
  sync();
 },160);
};
wheel.addEventListener("touchstart",()=>{touching=true;moving=true},{passive:true});
["touchend","touchcancel"].forEach(n=>wheel.addEventListener(n,()=>{touching=false;settle()},{passive:true}));
wheel.addEventListener("scroll",()=>{
 const i=Math.round(wheel.scrollTop/18);
 items.forEach((d,k)=>d.classList.toggle("sel",k===i));
 if(i!==at()){moving=true;settle()}
},{passive:true});
let back=null;
const close=()=>{if(back){back.remove();back=null}};
const open=()=>{
 close();
 back=document.createElement("div");back.className="tfback";
 const sheet=document.createElement("div");sheet.className="tfsheet";back.append(sheet);
 back.onclick=e=>{if(e.target===back)close()};
 const group=(title,list)=>{
  if(!list.length)return;
  const h=document.createElement("h4");h.textContent=title;sheet.append(h);
  list.forEach(b=>{
   const row=document.createElement("div"),pick=document.createElement("button"),star=document.createElement("button"),v=b.dataset.v;
   row.className="row";star.className="star";
   pick.textContent=label(b);pick.classList.toggle("on",v==view);
   star.textContent=fav.includes(v)?"★":"☆";
   pick.onclick=()=>{b.click();close();setTimeout(sync,0)};
   star.onclick=()=>{fav=fav.includes(v)?fav.filter(x=>x!==v):[...fav,v];try{localStorage.gold_fav=JSON.stringify(fav)}catch(e){}tfdraw();open()};
   row.append(pick,star);sheet.append(row);
  });
 };
 const by=s=>tfs.filter(b=>s.includes(b.textContent.slice(-1)));
 group("Favorites",tfs.filter(b=>fav.includes(b.dataset.v)));
 group("Minutes",by("m"));group("Hours",by("h"));group("Days+",by("DWM"));
 document.body.append(back);
};
wheel.onclick=open;
setInterval(sync,500);sync();
})();

;/* sheet-v1 */(()=>{
const box=$("tbox"),style=box.querySelector(".dstyle"),foot=box.querySelector(".dfoot");
const head=t=>{const h=document.createElement("h5");h.textContent=t;return h};
style.append($("dtext"),$("dcolor"),$("dwidth"),$("dapply"),$("dpreset"),$("ddeg"));
const row=ids=>{const d=document.createElement("div");d.className="drow";d.style.setProperty("--n",ids.length);d.append(...ids.map($));return d};
foot.append(head("Tools"),row(["magnet","loupe","lock"]),head("Edit"),row(["undo","redo","del","clear"]));
})();

;/* sheet-v2 */(()=>{
const page=n=>document.querySelector("[data-page="+n+"]");
const find=(p,re)=>[...p.querySelectorAll("button")].find(b=>re.test(b.textContent.trim()));
const scan=()=>{
 const p=page("scan"),sup=find(p,/^Super$/),cfg1=find(p,/^Super Settings$/),news=find(p,/^News$/),div=find(p,/^RSI Div$/),cfg2=find(p,/^RSI Div Settings$/);
 if(sup&&cfg1){sup.after(cfg1);if(news)cfg1.after(news)}
 if(div&&cfg2){div.after(cfg2);div.style.gridColumnStart="1"}
};
let done=false;
const trade=()=>{
 const p=page("trade"),mark=p.querySelector("h3");
 if(done||!mark)return;
 const group=(title,list)=>{
  list=list.filter(Boolean);if(!list.length)return;
  const h=document.createElement("h3"),d=document.createElement("div");
  h.textContent=title;d.className="trow";d.append(...list);mark.before(h,d)};
 const news=find(p,/News Calendar/),replay=find(p,/Replay/),hist=find(p,/Order History/);
 group("Lot Calc",[$("planbtn"),$("levelsbtn")]);
 group("Practice & History",[replay,hist]);
 group("News",[news]);
 done=true;
};
$("scanbtn").addEventListener("click",scan);
$("tradebtn").addEventListener("click",trade);
})();


