"use strict";
(function(root, factory) {
  const engine = factory();
  if (typeof module === "object" && module.exports) module.exports = engine;
  else root.PixelEngine = engine;
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const SIZES = [16,24,40];
  const clamp = (n,lo,hi) => Math.min(hi, Math.max(lo,n));
  function decode(pixels) { return Array.from(pixels, c => c === "." ? -1 : ALPHABET.indexOf(c)); }
  function encode(cells) { return cells.map(i => i < 0 ? "." : ALPHABET[i]).join(""); }
  function compact(palette, cells) {
    const used = new Set(cells.filter(c => c >= 0));
    const map = new Map();
    const result = palette.filter((_,i) => { if (!used.has(i)) return false; map.set(i,map.size);return true; });
    return {palette:result,cells:cells.map(i=>i<0?-1:map.get(i))};
  }
  function puzzleFromArt(art, size=24) {
    if (art.kind==="photo") return {id:art.id,artId:art.id,title:art.title,category:"Photos",w:art.w,h:art.h,palette:[...art.palette],cells:decode(art.pixels),kind:"photo",size:Math.max(art.w,art.h)};
    size=SIZES.includes(Number(size))?Number(size):24;
    const source=decode(art.pixels);
    const factor=size/Math.max(art.w,art.h);
    const w=Math.max(1,Math.round(art.w*factor)),h=Math.max(1,Math.round(art.h*factor));
    const cells=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const sx=Math.min(art.w-1,Math.floor((x+.5)*art.w/w));
      const sy=Math.min(art.h-1,Math.floor((y+.5)*art.h/h));
      cells.push(source[sy*art.w+sx]);
    }
    const reduced=compact(art.palette,cells);
    return {id:art.id+"@"+size,artId:art.id,title:art.title,category:art.category,w,h,...reduced,kind:"catalog",size};
  }
  function stateFor(puzzle, saved) {
    const fills=new Uint8Array(puzzle.cells.length);
    if(typeof saved === "string"&&saved.length===fills.length){
      for(let i=0;i<fills.length;i++)if(saved[i]==="1"&&puzzle.cells[i]>=0)fills[i]=1;
    }
    return fills;
  }
  function metrics(puzzle, fills) {
    const remaining=Array(puzzle.palette.length).fill(0);
    let total=0,colored=0;
    puzzle.cells.forEach((c,i)=>{if(c<0)return;total++;if(fills[i])colored++;else remaining[c]++;});
    return {remaining,total,colored,percent:total?Math.round(colored/total*100):0,complete:total>0&&colored===total};
  }
  function paintCell(puzzle, fills, index, color) {
    if(index<0||index>=fills.length||fills[index]||puzzle.cells[index]!==color||color<0)return false;
    fills[index]=1;
    return true;
  }
  function fillColor(puzzle, fills, color) {
    const change=[];
    for(let i=0;i<fills.length;i++)if(paintCell(puzzle,fills,i,color))change.push(i);
    return change;
  }
  function pixelsFromRGBA(rgba) {
    const pixels=[];
    for(let i=0;i<rgba.length;i+=4){
      const a=rgba[i+3]/255;
      pixels.push([Math.round(rgba[i]*a+255*(1-a)),Math.round(rgba[i+1]*a+255*(1-a)),Math.round(rgba[i+2]*a+255*(1-a))]);
    }
    return pixels;
  }
  function rangeInfo(box) {
    const lo=[255,255,255],hi=[0,0,0];
    box.forEach(p=>{for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}});
    const ranges=hi.map((v,i)=>v-lo[i]);
    const axis=ranges.indexOf(Math.max(...ranges));
    return {axis,range:ranges[axis]};
  }
  function hex(rgb) { return "#"+rgb.map(x=>clamp(Math.round(x),0,255).toString(16).padStart(2,"0")).join(""); }
  function quantize(rgba,maxColors) {
    const pixels=pixelsFromRGBA(rgba);
    if(!pixels.length)throw Error("No image pixels");
    maxColors=clamp(Math.floor(Number(maxColors)||12),2,24);
    const boxes=[pixels.slice()];
    while(boxes.length<maxColors){
      let best=-1,score=0,bestAxis=0;
      boxes.forEach((box,i)=>{
        const {axis,range}=rangeInfo(box);
        const value=range*box.length;
        if(box.length>1&&value>score){best=i;score=value;bestAxis=axis;}
      });
      if(best<0)break;
      const box=boxes[best].sort((a,b)=>a[bestAxis]-b[bestAxis]),mid=Math.floor(box.length/2);
      boxes.splice(best,1,box.slice(0,mid),box.slice(mid));
    }
    const colors=boxes.map(box=>[0,1,2].map(i=>Math.round(box.reduce((n,p)=>n+p[i],0)/box.length)));
    const seen=new Set();
    const unique=colors.filter(p=>{const h=hex(p);if(seen.has(h))return false;seen.add(h);return true;});
    const cells=pixels.map(p=>{
      let idx=0,distance=Infinity;
      unique.forEach((q,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<distance){distance=d;idx=i;}});
      return idx;
    });
    return compact(unique.map(hex),cells);
  }
  function contrast(color) {
    const v=color.replace("#","");
    const r=parseInt(v.slice(0,2),16),g=parseInt(v.slice(2,4),16),b=parseInt(v.slice(4,6),16);
    return r*.299+g*.587+b*.114>150?"#29243f":"#fff";
  }
  return {SIZES,clamp,decode,encode,compact,puzzleFromArt,stateFor,metrics,paintCell,fillColor,quantize,contrast};
});
