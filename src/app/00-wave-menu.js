;(()=>{
 const grid=document.getElementById("dgrid");if(!grid)return;
 grid.querySelectorAll('.dsub[data-sub="wave"]').forEach(n=>n.remove());
 const sub=t=>{const d=document.createElement("div");d.className="dsub";d.dataset.sub="wave";d.textContent=t;grid.append(d)};
 const add=(tool,name)=>{let b=grid.querySelector('[data-tool="'+tool+'"]');if(!b){b=document.createElement("button");b.dataset.cat="wave";b.dataset.tool=tool}b.textContent=name;grid.append(b)};
 const fib=(tool,name,preset)=>{const b=document.createElement("button");b.dataset.cat="wave";b.dataset.tool=tool;b.dataset.key=preset+"_"+tool;b.dataset.fib=preset;b.textContent=name;grid.append(b)};
 const opt=document.createElement("option");opt.value="ew";opt.textContent="Principle Hit";document.getElementById("dpreset").append(opt);
 grid.addEventListener("click",e=>{const b=e.target.closest("[data-fib]");if(b)document.getElementById("dpreset").value=b.dataset.fib},true);
 const o2=document.createElement("option");o2.value="nw";o2.textContent="NeoWave Hit";document.getElementById("dpreset").append(o2);
 sub("Principle");add("wavePImpulse","Impulse 1-5");add("waveDiagL","Leading Diagonal");add("waveDiagE","Ending Diagonal");add("wavePABC","Correction ABC");add("waveWXY","Double WXY");add("waveWXYXZ","Triple WXYXZ");add("wavePTri","Triangle ABCDE");add("ewAB","Principle B");add("ewABC","Principle C");
 sub("NeoWave");add("elliott","Impulse 1-5");add("waveABC","Correction ABC");add("waveABCDE","Triangle ABCDE");add("waveDiametric","Diametric A-G");add("waveSymmetrical","Symmetrical A-I");add("neoA","NeoWave A");add("neoAB","NeoWave B");add("neoABC","NeoWave C");
 const tab=document.querySelector('[data-tab="wave"]');if(tab)tab.textContent="Elliott Wave";
})();
const FONT="'Choco cooky','IBM Plex Sans Thai',sans-serif";
