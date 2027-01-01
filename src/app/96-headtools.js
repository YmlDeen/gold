
;/* head-tools */(()=>{
const head=document.querySelector("#tbox .dhead"),mag=document.getElementById("magnet"),loupe=document.getElementById("loupe"),ref=document.getElementById("gtree2")||document.getElementById("dclose");
if(!head||!mag||!loupe||!ref)return;
ref.before(mag,loupe);
const css=document.createElement("style");
css.textContent=`body [id=tbox] .dhead{position:sticky;top:-6px;z-index:5;background:rgb(28,33,45);padding:6px 0}
#tbox .dhead #magnet,#tbox .dhead #loupe{font-size:0!important;padding:0!important}
#tbox .dhead #magnet::after,#tbox .dhead #loupe::after{content:attr(data-i);font-size:17px}
#tbox .dhead #magnet,#tbox .dhead #loupe{border:1px solid #f2c14e!important}
#tbox .dhead #magnet[data-i$="–"],#tbox .dhead #loupe:not(.on){border-color:transparent!important;opacity:.45}`;
document.head.append(css);
mag.addEventListener("click",()=>say("แม่เหล็ก: "+(/Weak/.test(mag.textContent)?"อ่อน (ดูดเมื่ออยู่ใกล้)":/Strong/.test(mag.textContent)?"แรง (ดูดเข้าหาแท่งเทียนเสมอ)":"ปิด")));
loupe.addEventListener("click",()=>say("แว่นขยาย: "+(loupe.classList.contains("on")?"เปิด":"ปิด")));
})();
