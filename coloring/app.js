"use strict";
(() => {
const E=window.PixelEngine;
const catalog=window.PIXEL_ARTS;
const $=id=>document.getElementById(id);
const node=(tag,className,text)=>{
  const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;
};
const STORAGE="pixel-studio/state-v1";
function load(){
  try{const d=JSON.parse(localStorage.getItem(STORAGE));if(d&&typeof d==="object")return {progress:d.progress&&typeof d.progress==="object"?d.progress:{},imports:Array.isArray(d.imports)?d.imports:[]};}catch(_){}
  return {progress:{},imports:[]};
}
let store=load(), storageOK=true;
function persist(){
  try{localStorage.setItem(STORAGE,JSON.stringify(store));storageOK=true;}catch(_){storageOK=false;}
  $("save-status").textContent=storageOK?"Progress saved locally":"Storage unavailable – progress is only saved for this session";
  return storageOK;
}
let tab="browse",category="All",mineFilter="all",current=null,fills=null,selected=0,undoStack=[],stroke=[],hintIndex=-1,tool="paint";
let view={w:0,h:0,scale:12,x:0,y:0,dpr:1},raf=0,keyIndex=-1;
const canvas=$("color-canvas"),wrap=$("canvas-wrap"),ctx=canvas.getContext("2d",{alpha:false});
let pointerMap=new Map(),gesture=null;

function latestFor(art){
  const candidates=E.SIZES.map(size=>E.puzzleFromArt(art,size));
  return candidates.filter(p=>store.progress[p.id]).sort((a,b)=>(store.progress[b.id]?.updated||0)-(store.progress[a.id]?.updated||0))[0]||E.puzzleFromArt(art,24);
}
function info(p){
  const data=store.progress[p.id];return E.metrics(p,E.stateFor(p,data?.bits));
}
function getMine(){
  const projects=[];
  catalog.forEach(art=>E.SIZES.forEach(size=>{
    const p=E.puzzleFromArt(art,size);if(store.progress[p.id])projects.push(p);
  }));
  store.imports.forEach(art=>{try{projects.push(E.puzzleFromArt(art));}catch(_){}});
  return projects.sort((a,b)=>(store.progress[b.id]?.updated||0)-(store.progress[a.id]?.updated||0));
}
function thumbnail(p,filled=null){
  const c=document.createElement("canvas");c.width=p.w;c.height=p.h;
  const cctx=c.getContext("2d");
  p.cells.forEach((v,i)=>{
    if(v<0)return;
    cctx.fillStyle=filled&&!filled[i]?"#e2dfe9":p.palette[v];
    cctx.fillRect(i%p.w,Math.floor(i/p.w),1,1);
  });
  return c.toDataURL("image/png");
}
function difficultyLabel(size){return size<=16?"Easy":size<=24?"Medium":"Hard";}
function renderCategories(){
  $("categories").replaceChildren();
  const all=["All",...new Set(catalog.map(a=>a.category))];
  all.forEach(c=>{
    const b=node("button","category"+(c===category?" active":""),c);b.type="button";b.setAttribute("aria-pressed",String(c===category));
    b.addEventListener("click",()=>{category=c;renderCategories();renderGallery();});$("categories").append(b);
  });
}
function renderGallery(){
  const container=$("gallery");container.replaceChildren();
  $("categories").hidden=tab!=="browse";$("my-filter").hidden=tab!=="mine";
  let items=tab==="browse"?catalog.filter(a=>category==="All"||a.category===category).map(a=>latestFor(a)):getMine();
  if(tab==="mine"){
    if(mineFilter==="progress")items=items.filter(p=>!info(p).complete);
    if(mineFilter==="complete")items=items.filter(p=>info(p).complete);
    if(mineFilter==="photo")items=items.filter(p=>p.kind==="photo");
  }
  $("picture-count").textContent=items.length+" "+(items.length===1?"picture":"pictures");
  $("empty-gallery").hidden=items.length>0;
  for(const p of items){
    let stats=info(p),data=store.progress[p.id];
    const button=node("button","art-card");button.type="button";button.setAttribute("aria-label","Open "+p.title+(data?", "+stats.percent+" percent complete":""));
    const thumb=node("div","art-thumb");
    const img=node("img");img.alt="";img.loading="lazy";img.decoding="async";
    img.src=thumbnail(p,tab==="mine"&&!stats.complete?E.stateFor(p,data?.bits):null);thumb.append(img);
    if(data){
      const badge=node("span","art-badge"+(stats.complete?" complete":""),stats.complete?"✓ Complete":stats.percent+"%");
      thumb.append(badge);
    }
    const title=node("span","art-card-title",p.title);
    const meta=node("div","art-card-meta");
    meta.append(node("span","",p.category),node("span","",difficultyLabel(p.size)));
    button.append(thumb,title,meta);button.addEventListener("click",()=>openPuzzle(p));container.append(button);
  }
}
function setTab(next){
  tab=next;
  document.querySelectorAll(".tab").forEach(b=>{const yes=b.dataset.tab===tab;b.classList.toggle("active",yes);b.setAttribute("aria-selected",String(yes));});
  renderGallery();
}
function showGallery(){
  if(current)saveProgress();
  current=null;fills=null;gesture=null;pointerMap.clear();undoStack=[];
  $("editor-view").hidden=true;$("gallery-view").hidden=false;
  renderGallery();window.scrollTo({top:0,behavior:"instant"});
}
function saveProgress(){
  if(!current||!fills)return;
  store.progress[current.id]={bits:Array.from(fills).join(""),updated:Date.now()};
  persist();
}
function openPuzzle(p){
  if(current)saveProgress();
  current=p;fills=E.stateFor(p,store.progress[p.id]?.bits);
  selected=E.metrics(p,fills).remaining.findIndex(n=>n>0);if(selected<0)selected=0;
  undoStack=[];stroke=[];hintIndex=-1;keyIndex=-1;pointerMap.clear();gesture=null;tool="paint";setTool("paint");
  $("art-title").textContent=p.title;$("art-size").textContent=p.w+" × "+p.h+" pixels";
  $("difficulty").hidden=p.kind==="photo";$("difficulty").value=String(p.size);
  $("gallery-view").hidden=true;$("editor-view").hidden=false;
  saveProgress();updateUI();window.scrollTo({top:0,behavior:"instant"});
  requestAnimationFrame(()=>resizeCanvas(true));
}
function setTool(value){
  tool=value;
  for(const [id,name] of [["paint-tool","paint"],["pan-tool","pan"]]){
    const b=$(id);b.classList.toggle("active",name===value);b.setAttribute("aria-pressed",String(name===value));
  }
  canvas.classList.toggle("moving",value==="pan");
}
function updateUI(){
  if(!current)return;
  const s=E.metrics(current,fills);
  $("progress-fill").style.width=s.percent+"%";$("progress-text").textContent=s.percent+"%";
  $("progress-track").setAttribute("aria-valuenow",String(s.percent));
  $("remaining-total").textContent=(s.total-s.colored)+" left";
  $("completion-message").hidden=!s.complete;
  $("color-status").textContent=s.complete?"All colors complete!":"Color "+(selected+1)+" · "+(s.remaining[selected]||0)+" left";
  $("undo-button").disabled=!undoStack.length;
  $("fill-button").disabled=s.complete||!s.remaining[selected];$("hint-button").disabled=s.complete;
  const palette=$("palette");palette.replaceChildren();
  current.palette.forEach((color,i)=>{
    const b=node("button","swatch"+(selected===i?" selected":"")+(s.remaining[i]===0?" done":""),String(i+1));
    b.type="button";b.style.setProperty("--swatch",color);b.style.setProperty("--swatch-text",E.contrast(color));
    b.setAttribute("aria-label","Color "+(i+1)+", "+(s.remaining[i]||0)+" remaining");
    b.setAttribute("aria-pressed",String(selected===i));
    if(s.remaining[i]>0)b.append(node("span","swatch-count",String(s.remaining[i])));
    b.addEventListener("click",()=>{selected=i;hintIndex=-1;updateUI();requestRender();});
    palette.append(b);
  });
  requestRender();
}
function constrain(){
  if(!current)return;
  const bw=current.w*view.scale,bh=current.h*view.scale;
  if(bw<=view.w-24)view.x=(view.w-bw)/2;
  else view.x=E.clamp(view.x,Math.min(20,view.w-bw-20),Math.max(20,view.w-20));
  if(bh<=view.h-24)view.y=(view.h-bh)/2;
  else view.y=E.clamp(view.y,Math.min(20,view.h-bh-20),Math.max(20,view.h-20));
}
function fitScale(){return current?Math.max(2,Math.min((view.w-28)/current.w,(view.h-28)/current.h,40)):10;}
function fit(){if(!current||!view.w||!view.h)return;view.scale=fitScale();view.x=(view.w-current.w*view.scale)/2;view.y=(view.h-current.h*view.scale)/2;requestRender();}
function resizeCanvas(reset=false){
  if(!current||$("editor-view").hidden)return;
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
  const oldW=view.w,oldH=view.h,oldX=view.x,oldY=view.y,oldScale=view.scale;
  view.w=w;view.h=h;view.dpr=Math.min(window.devicePixelRatio||1,3);
  canvas.width=Math.round(w*view.dpr);canvas.height=Math.round(h*view.dpr);
  if(reset||!oldW||!oldH){fit();return;}
  const centerX=(oldW/2-oldX)/oldScale,centerY=(oldH/2-oldY)/oldScale;
  view.scale=E.clamp(oldScale,fitScale()*.8,100);
  view.x=w/2-centerX*view.scale;view.y=h/2-centerY*view.scale;
  constrain();requestRender();
}
function requestRender(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render();});}
function render(){
  if(!current||!view.w||!view.h)return;
  const d=view.dpr,s=view.scale,x0=view.x,y0=view.y;
  ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle="#e9e5ee";ctx.fillRect(0,0,view.w,view.h);
  const complete=E.metrics(current,fills).complete;
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="600 "+Math.max(6,Math.min(19,s*.57))+"px system-ui, sans-serif";
  const drawNumbers=s>=10;
  const left=Math.max(0,Math.floor(-x0/s)),right=Math.min(current.w,Math.ceil((view.w-x0)/s));
  const top=Math.max(0,Math.floor(-y0/s)),bottom=Math.min(current.h,Math.ceil((view.h-y0)/s));
  for(let row=top;row<bottom;row++)for(let col=left;col<right;col++){
    const i=row*current.w+col,v=current.cells[i];if(v<0)continue;
    const x=x0+col*s,y=y0+row*s,painted=fills[i]===1;
    ctx.fillStyle=painted?current.palette[v]:v===selected?"#dcd2f3":"#fffdfb";
    ctx.fillRect(x,y,s+.15,s+.15);
    if(!complete){
      ctx.strokeStyle=painted?"rgba(34,25,53,.10)":"#d8d3e1";ctx.lineWidth=Math.min(1,s*.07);ctx.strokeRect(x+.3,y+.3,s-.6,s-.6);
      if(!painted&&drawNumbers){ctx.fillStyle=v===selected?"#3b276d":"#746e81";ctx.fillText(String(v+1),x+s/2,y+s/2+.3);}
      if(!painted&&v===selected&&!drawNumbers){ctx.fillStyle="#8e79bd";ctx.fillRect(x+s*.36,y+s*.36,Math.max(1,s*.28),Math.max(1,s*.28));}
    }
    if(i===hintIndex||i===keyIndex){ctx.strokeStyle=i===hintIndex?"#d58232":"#433481";ctx.lineWidth=2.5;ctx.strokeRect(x+1.4,y+1.4,s-2.8,s-2.8);}
  }
}
function zoomAt(factor,x=view.w/2,y=view.h/2){
  if(!current)return;
  const next=E.clamp(view.scale*factor,Math.max(2,fitScale()*.8),100);
  const gx=(x-view.x)/view.scale,gy=(y-view.y)/view.scale;
  view.scale=next;view.x=x-gx*next;view.y=y-gy*next;constrain();requestRender();
}
function cellAt(p){
  const col=Math.floor((p.x-view.x)/view.scale),row=Math.floor((p.y-view.y)/view.scale);
  return col>=0&&col<current.w&&row>=0&&row<current.h?row*current.w+col:-1;
}
function paintAt(p){
  const i=cellAt(p);
  if(E.paintCell(current,fills,i,selected)){stroke.push(i);hintIndex=-1;requestRender();}
}
function paintLine(a,b){
  const steps=Math.min(1600,Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/Math.max(1,view.scale*.30))));
  for(let n=0;n<=steps;n++){const t=n/steps;paintAt({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
}
function finalizeStroke(){
  if(!current||!stroke.length)return;
  undoStack.push(stroke);if(undoStack.length>100)undoStack.shift();stroke=[];
  const remaining=E.metrics(current,fills).remaining;
  if(!remaining[selected]){const next=remaining.findIndex(n=>n>0);if(next>=0)selected=next;}
  saveProgress();updateUI();
}
function midpoint(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
function pos(event){const r=canvas.getBoundingClientRect();return {x:event.clientX-r.left,y:event.clientY-r.top};}
function pinchStart(){
  const [a,b]=Array.from(pointerMap.values()),mid=midpoint(a,b);
  gesture={kind:"pinch",distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),scale:view.scale,gx:(mid.x-view.x)/view.scale,gy:(mid.y-view.y)/view.scale};
}
canvas.addEventListener("pointerdown",event=>{
  if(!current||(event.pointerType==="mouse"&&event.button!==0))return;
  event.preventDefault();canvas.setPointerCapture(event.pointerId);
  const p=pos(event);pointerMap.set(event.pointerId,p);keyIndex=-1;
  if(pointerMap.size>=2){if(stroke.length)finalizeStroke();pinchStart();return;}
  stroke=[];gesture={kind:tool==="paint"?"paint":"pan",start:p,last:p,moved:false};
});
canvas.addEventListener("pointermove",event=>{
  if(!current||!pointerMap.has(event.pointerId)||!gesture)return;
  const p=pos(event);pointerMap.set(event.pointerId,p);
  if(gesture.kind==="pinch"&&pointerMap.size>=2){
    const [a,b]=Array.from(pointerMap.values()),mid=midpoint(a,b);
    view.scale=E.clamp(gesture.scale*Math.hypot(a.x-b.x,a.y-b.y)/gesture.distance,Math.max(2,fitScale()*.8),100);
    view.x=mid.x-gesture.gx*view.scale;view.y=mid.y-gesture.gy*view.scale;constrain();requestRender();
  }else if(gesture.kind==="paint"){
    if(!gesture.moved&&Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)<2)return;
    paintLine(gesture.moved?gesture.last:gesture.start,p);gesture.moved=true;gesture.last=p;
  }else if(gesture.kind==="pan"){
    view.x+=p.x-gesture.last.x;view.y+=p.y-gesture.last.y;gesture.last=p;constrain();requestRender();
  }
});
function release(event,cancel=false){
  if(!pointerMap.has(event.pointerId))return;
  if(current&&gesture?.kind==="paint"&&pointerMap.size===1&&!cancel){
    const p=pos(event);if(gesture.moved)paintLine(gesture.last,p);else paintAt(p);
  }
  pointerMap.delete(event.pointerId);
  if(pointerMap.size===1){finalizeStroke();const [last]=pointerMap.values();gesture={kind:"pan",last};}
  else if(pointerMap.size===0){finalizeStroke();gesture=null;}
  else pinchStart();
}
canvas.addEventListener("pointerup",event=>release(event));
canvas.addEventListener("pointercancel",event=>release(event,true));
canvas.addEventListener("lostpointercapture",event=>release(event,true));
canvas.addEventListener("wheel",event=>{if(!current)return;event.preventDefault();const p=pos(event);zoomAt(Math.exp(-event.deltaY*.002),p.x,p.y);},{passive:false});
canvas.addEventListener("keydown",event=>{
  if(!current)return;
  if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","Enter"].includes(event.key))return;
  event.preventDefault();
  if(keyIndex<0)keyIndex=current.cells.findIndex(c=>c>=0);
  else if(event.key==="ArrowUp")keyIndex=Math.max(0,keyIndex-current.w);
  else if(event.key==="ArrowDown")keyIndex=Math.min(current.cells.length-1,keyIndex+current.w);
  else if(event.key==="ArrowLeft")keyIndex=Math.max(0,keyIndex-1);
  else if(event.key==="ArrowRight")keyIndex=Math.min(current.cells.length-1,keyIndex+1);
  else if(E.paintCell(current,fills,keyIndex,selected)){stroke=[keyIndex];finalizeStroke();}
  requestRender();
});
function hint(){
  if(!current)return;
  let i=current.cells.findIndex((v,i)=>v===selected&&!fills[i]);
  if(i<0){i=current.cells.findIndex((v,i)=>v>=0&&!fills[i]);if(i<0)return;selected=current.cells[i];}
  hintIndex=i;view.scale=Math.max(view.scale,Math.min(32,Math.max(22,fitScale())));
  view.x=view.w/2-(i%current.w+.5)*view.scale;view.y=view.h/2-(Math.floor(i/current.w)+.5)*view.scale;
  constrain();updateUI();
}
function fill(){
  if(!current)return;stroke=E.fillColor(current,fills,selected);hintIndex=-1;finalizeStroke();
}
function undo(){
  if(!current||!undoStack.length)return;
  const last=undoStack.pop();last.forEach(i=>{fills[i]=0;});
  selected=current.cells[last[0]];hintIndex=-1;saveProgress();updateUI();
}
function exportArt(){
  if(!current)return;
  const c=document.createElement("canvas"),scale=Math.max(8,Math.floor(600/Math.max(current.w,current.h)));
  c.width=current.w*scale;c.height=current.h*scale;const t=c.getContext("2d");
  current.cells.forEach((v,i)=>{if(v<0)return;t.fillStyle=fills[i]?current.palette[v]:"#fffdfb";t.fillRect((i%current.w)*scale,Math.floor(i/current.w)*scale,scale,scale);});
  const title=current.title.replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-|-$/g,"")||"pixel-art";
  c.toBlob(blob=>{if(!blob){$("save-status").textContent="Export could not be created";return;}
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=title+".png";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  },"image/png");
}

function imageFromFile(file){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};
    img.onerror=()=>{URL.revokeObjectURL(url);reject(Error("This image type could not be opened. Try a JPEG or PNG."));};img.src=url;
  });
}
async function convertPhoto(event){
  event.preventDefault();const file=$("photo-file").files[0];if(!file)return;
  const button=$("create-photo"),message=$("import-message");button.disabled=true;message.textContent="Preparing your picture…";
  try{
    const img=await imageFromFile(file);
    const size=Number($("photo-size").value),maxColors=Number($("photo-colors").value),ratio=size/Math.max(img.naturalWidth,img.naturalHeight);
    const w=Math.max(1,Math.round(img.naturalWidth*ratio)),h=Math.max(1,Math.round(img.naturalHeight*ratio));
    const c=document.createElement("canvas");c.width=w;c.height=h;const t=c.getContext("2d",{willReadFrequently:true});
    t.fillStyle="#fff";t.fillRect(0,0,w,h);t.imageSmoothingEnabled=true;t.imageSmoothingQuality="high";t.drawImage(img,0,0,w,h);
    const {palette,cells}=E.quantize(t.getImageData(0,0,w,h).data,maxColors);
    const id="photo-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2));
    const title=$("photo-name").value.trim().slice(0,48)||file.name.replace(/\.[^.]+$/,"").slice(0,48)||"My picture";
    const art={id,title,category:"Photos",kind:"photo",w,h,palette,pixels:E.encode(cells)};
    store.imports.push(art);persist();$("import-dialog").close();$("import-form").reset();message.textContent="";openPuzzle(E.puzzleFromArt(art));
  }catch(error){message.textContent=error.message||"Could not import this picture.";}finally{button.disabled=false;}
}

$("brand-home").addEventListener("click",event=>{event.preventDefault();showGallery();});
$("back-button").addEventListener("click",showGallery);
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
$("my-filter").addEventListener("change",event=>{mineFilter=event.target.value;renderGallery();});
$("browse-empty").addEventListener("click",()=>setTab("browse"));
$("import-button").addEventListener("click",()=>{$("import-message").textContent="";$("import-dialog").showModal();});
$("close-import").addEventListener("click",()=>$("import-dialog").close());
$("import-form").addEventListener("submit",convertPhoto);
$("difficulty").addEventListener("change",event=>{
  if(!current||current.kind!=="catalog")return;const art=catalog.find(a=>a.id===current.artId);if(art)openPuzzle(E.puzzleFromArt(art,Number(event.target.value)));
});
$("paint-tool").addEventListener("click",()=>setTool("paint"));$("pan-tool").addEventListener("click",()=>setTool("pan"));
$("zoom-in").addEventListener("click",()=>zoomAt(1.4));$("zoom-out").addEventListener("click",()=>zoomAt(1/1.4));$("fit-button").addEventListener("click",fit);
$("hint-button").addEventListener("click",hint);$("fill-button").addEventListener("click",fill);$("undo-button").addEventListener("click",undo);$("export-button").addEventListener("click",exportArt);
$("reset-button").addEventListener("click",()=>$("reset-dialog").showModal());$("cancel-reset").addEventListener("click",()=>$("reset-dialog").close());
$("confirm-reset").addEventListener("click",()=>{if(current){fills=new Uint8Array(current.cells.length);selected=0;undoStack=[];stroke=[];hintIndex=-1;saveProgress();updateUI();}$("reset-dialog").close();});
if(typeof ResizeObserver==="function")new ResizeObserver(()=>resizeCanvas()).observe(wrap);else window.addEventListener("resize",()=>resizeCanvas());
document.addEventListener("visibilitychange",()=>{if(document.hidden&&current){finalizeStroke();saveProgress();}});
window.addEventListener("pagehide",()=>{if(current){finalizeStroke();saveProgress();}});

if("serviceWorker" in navigator){
  navigator.serviceWorker.register("./sw.js",{scope:"./"}).then(async registration=>{
    // Check this app's own scope: the parent randomizer also has a worker on GitHub Pages.
    if(registration.active){$("offline-indicator").hidden=false;return;}
    const worker=registration.installing||registration.waiting;
    if(worker)worker.addEventListener("statechange",()=>{if(worker.state==="activated")$("offline-indicator").hidden=false;});
  }).catch(()=>{});
}
let prompt=null;
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();prompt=event;$("install-button").hidden=false;});
$("install-button").addEventListener("click",async()=>{if(!prompt)return;await prompt.prompt();await prompt.userChoice;prompt=null;$("install-button").hidden=true;});
window.addEventListener("appinstalled",()=>{prompt=null;$("install-button").hidden=true;});

renderCategories();renderGallery();
})();
