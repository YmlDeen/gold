if(typeof ResizeObserver!=="undefined"){
 const observe=ResizeObserver.prototype.observe;
 ResizeObserver.prototype.observe=function(el,opt){
  if(opt&&opt.box==="device-pixel-content-box")throw new Error("off");
  return observe.call(this,el,opt);
 };
}
