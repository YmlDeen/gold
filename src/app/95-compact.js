
;/* compact-v1 */(()=>{
const box=$("tbox"),tree=$("gtree2"),done=$("dclose");
if(tree){tree.textContent="☰";tree.title="Object Tree";tree.setAttribute("aria-label","Object Tree");tree.style.cssText="";done.before(tree)}
const page=document.querySelector("[data-page=scan]"),h=t=>[...page.querySelectorAll("h3")].find(e=>e.textContent.startsWith(t));
const pa=h("Price Action"),smc=h("SMC");
if(pa&&smc)smc.before(pa,pa.nextElementSibling);
const mh=[...document.querySelectorAll("[data-page=set] .seg button")].find(b=>b.textContent==="Market Hours");if(mh)mh.id="mhours";
const set=$("set"),head=set.previousElementSibling,d=document.createElement("details"),s=document.createElement("summary");
s.textContent="API & Risk";head.remove();set.before(d);d.append(s,set);
const fold=(title,match)=>{const h=[...document.querySelectorAll("[data-page=set] h3")].find(e=>e.textContent.startsWith(match));if(!h)return;const d=document.createElement("details"),s=document.createElement("summary");s.textContent=title;h.before(d);d.append(s);for(let e,p;(e=h.nextElementSibling)&&e!==p;)d.append(p=e);h.remove()};
fold("Data Transfer","Data Transfer");
})();
