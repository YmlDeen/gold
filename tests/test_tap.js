const fs=require("fs"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"..","src","app","20-chart.js"),"utf8");
const head="onPressedMoveEnd:e=>{",at=src.indexOf(head);
assert(at>=0&&src.indexOf(head,at+1)<0,"ต้องมี onPressedMoveEnd ใน 20-chart.js ที่เดียว");
let end=at+head.length;
for(let depth=1;depth;end++){
 assert(end<src.length,"หาจุดจบ onPressedMoveEnd ไม่เจอ");
 if(src[end]==="{")depth++;else if(src[end]==="}")depth--;
}
const body=src.slice(at+head.length,end-1);
function run(move,text){
 const it={type:"segment",text,pts:[{t:1000,v:4000},{t:2000,v:4010}]};
 const n={save:0,buttons:0,later:0},undo=[];
 const e={overlay:{points:[{dataIndex:1,value:4000+move},{dataIndex:2,value:4010}]}};
 const env={e,it,i:0,before:JSON.stringify(it),items:[it],undo,redo:["keep"],
  pts:o=>o.points.map(p=>({t:p.dataIndex*1000,v:p.value})),toIndex:t=>t/1000,
  save:()=>n.save++,buttons:()=>n.buttons++,render(){},setTimeout:()=>n.later++,window:{gPriceOn:()=>false}};
 new Function(...Object.keys(env),body)(...Object.values(env));
 return{...n,undo:undo.length};
}
assert.deepStrictEqual(run(0),{save:0,buttons:0,later:0,undo:0},"แตะเฉยๆ ต้องไม่ทำอะไร");
assert.deepStrictEqual(run(0,"x"),{save:0,buttons:0,later:0,undo:0},"แตะเส้นที่มีข้อความต้องไม่ redraw");
assert.deepStrictEqual(run(5),{save:1,buttons:1,later:0,undo:1},"ลากจริงต้องเซฟ");
assert.deepStrictEqual(run(5,"x"),{save:1,buttons:1,later:1,undo:1},"ลากเส้นที่มีข้อความต้อง redraw");
console.log("test tap ผ่าน");
