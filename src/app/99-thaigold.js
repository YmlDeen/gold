
;/* thaigold-v1 */(()=>{
const price=document.querySelector(".price"),line=document.createElement("button");
line.className="thai";line.textContent="ทองไทย ----";price.append(line);
let data=null,error="",shown=true;
try{shown=localStorage.gold_thai!=="0"}catch(e){}
const sw=document.createElement("button");sw.textContent="Thai Gold";$("ema").parentElement.append(sw);
const paint=()=>{line.hidden=!shown;sw.classList.toggle("on",shown)};
const baht=v=>v.toLocaleString("en-US",{maximumFractionDigits:2});
const clock=()=>(data.time.match(/\d{1,2}:\d{2}/)||[""])[0];
const show=()=>{
 line.textContent=data?(data.stale?"⚠ ":"")+"ทองไทย ขายออก "+baht(data.bar.sell)+" · "+data.date.slice(0,5)+" "+clock():"ทองไทย "+(error||"----");
};
const load=async()=>{
 if(!shown)return;
 try{data=await api("/api/thaigold"+(off?"?offline=1":""));error=""}catch(e){error=e.message;if(data)data.stale=true}
 show();
};
const text=()=>"ราคาทองไทย "+data.date+" "+data.time+"\nทองแท่ง รับซื้อ "+baht(data.bar.buy)+" / ขายออก "+baht(data.bar.sell)+"\nรูปพรรณ รับซื้อ "+baht(data.orn.buy)+" / ขายออก "+baht(data.orn.sell)+(data.stale?"\n(ข้อมูลเก่า)":"");
const send=async()=>{
 try{
  if(navigator.share)await navigator.share({text:text()});
  else{await navigator.clipboard.writeText(text());say("คัดลอกแล้ว ✓")}
 }catch(e){if(e.name!=="AbortError")say("ส่งข้อความไม่ได้")}
};
const open=()=>{
 if(!data){say(error||"กำลังดึงราคาทองไทย");load();return}
 closeSheet();
 sheet("ราคาทองไทย",[],[],[["ส่งราคา",send],["ปิด",closeSheet]]);
 const box=$("sheet"),el=document.createElement("div");
 el.className="tg";
 const row=(a,b,c)=>"<tr><th>"+a+"</th><td>"+b+"</td><td>"+c+"</td></tr>";
 el.innerHTML="<table><thead>"+row("บาทละ","ขายออก","รับซื้อ")+"</thead><tbody>"+row("ทองแท่ง",baht(data.bar.sell),baht(data.bar.buy))+row("รูปพรรณ",baht(data.orn.sell),baht(data.orn.buy))+"</tbody></table><div class=pick><button data-k=bar>ทองแท่ง</button><button data-k=orn>รูปพรรณ</button></div><table><thead>"+row("น้ำหนัก","ซื้อจากร้าน","ขายให้ร้าน")+"</thead><tbody class=list></tbody></table><input inputmode=decimal placeholder='น้ำหนักอื่น (บาททอง)'><small></small><small class=src></small>";
 const input=el.querySelector("input"),list=el.querySelector(".list");
 let kind="bar";
 const fee=data.orn.sell-data.bar.sell;
 const line2=(name,n)=>row(name,baht(kind==="bar"?n*data.bar.sell:n*data.bar.sell+fee*Math.max(1,n)),baht(n*data[kind].buy));
 const draw=()=>{
  const sizes=[["ครึ่งสลึง",.125],["1 สลึง",.25],["2 สลึง",.5],["1 บาท",1],["2 บาท",2],["5 บาท",5],["10 บาท",10]];
  const n=parseFloat(input.value);
  if(n>0)sizes.unshift([n+" บาท",n]);
  list.innerHTML=sizes.map(s=>line2(s[0],s[1])).join("");
  el.querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===kind));
  el.querySelector("small").textContent=kind==="orn"?"ราคาซื้อรวมกำเหน็จประมาณ "+baht(fee)+" บาท ต่อบาททอง (ขั้นต่ำต่อชิ้น) แต่ละร้านคิดต่างกัน":"ไม่รวมค่าธรรมเนียมของร้าน";
 };
 el.querySelector(".src").textContent=(data.stale?"⚠ ข้อมูลเก่า · ":"")+"สมาคมค้าทองคำ "+data.date+" "+data.time+" · ดึงผ่าน api.chnwt.dev";
 el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{kind=b.dataset.k;draw()});
 input.oninput=draw;
 draw();
 let at=[...box.querySelectorAll("button")].find(b=>b.textContent==="ส่งราคา");
 while(at&&at.parentElement!==box)at=at.parentElement;
 box.insertBefore(el,at||null);
};
line.onclick=open;
sw.onclick=()=>{shown=!shown;try{localStorage.gold_thai=shown?"1":"0"}catch(e){}paint();if(shown)load()};
paint();
setInterval(load,300000);$("mode").addEventListener("click",()=>setTimeout(load,300));load();
})();
