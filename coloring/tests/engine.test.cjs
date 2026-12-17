const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const E=require('../engine.js');
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../art-data.js'),'utf8'),sandbox);
const arts=JSON.parse(JSON.stringify(sandbox.window.PIXEL_ARTS));
assert.equal(arts.length,31);
assert.equal(new Set(arts.map(a=>a.id)).size,31);
for(const art of arts){
  assert.equal(art.pixels.length,art.w*art.h);
  assert.ok(art.palette.every(c=>/^#[0-9a-f]{6}$/.test(c)));
  for(const size of E.SIZES){
    const p=E.puzzleFromArt(art,size);
    assert.equal(Math.max(p.w,p.h),size);
    assert.equal(p.cells.length,p.w*p.h);
    assert.ok(p.cells.every(v=>v===-1||v>=0&&v<p.palette.length));
    assert.ok(p.cells.some(v=>v>=0));
    const filled=E.stateFor(p);
    const before=E.metrics(p,filled);
    assert.ok(before.total>0);assert.equal(before.percent,0);
    const idx=p.cells.findIndex(v=>v>=0);const color=p.cells[idx];
    assert.equal(E.paintCell(p,filled,idx,(color+1)%p.palette.length),false);
    assert.equal(E.paintCell(p,filled,idx,color),true);
    assert.equal(E.paintCell(p,filled,idx,color),false);
    const restored=E.stateFor(p,Array.from(filled).join(""));
    assert.deepEqual([...filled],[...restored]);
    const changes=E.fillColor(p,filled,color);
    assert.ok(changes.every(i=>p.cells[i]===color));
    assert.equal(E.metrics(p,filled).remaining[color],0);
    changes.forEach(i=>filled[i]=0);
    assert.equal(E.metrics(p,filled).colored,1);
    for(let c=0;c<p.palette.length;c++)E.fillColor(p,filled,c);
    assert.equal(E.metrics(p,filled).complete,true);
    assert.equal(E.metrics(p,filled).percent,100);
  }
}
const rgba=Uint8ClampedArray.from([255,0,0,255,0,0,255,255,255,0,0,255,0,0,255,255,0,0,0,0]);
const q=E.quantize(rgba,8);assert.equal(q.cells.length,5);
assert.ok(q.palette.includes('#ff0000'));assert.ok(q.palette.includes('#0000ff'));assert.ok(q.palette.includes('#ffffff'));
assert.equal(q.cells[0],q.cells[2]);assert.equal(q.cells[1],q.cells[3]);assert.notEqual(q.cells[0],q.cells[1]);
const photo={id:'photo-test',kind:'photo',title:'Test',w:5,h:1,palette:q.palette,pixels:E.encode(q.cells)};
const puzzle=E.puzzleFromArt(photo,40);
assert.equal(puzzle.w,5);assert.deepEqual(puzzle.cells,q.cells);assert.equal(puzzle.id,'photo-test');
const many=E.quantize(Uint8ClampedArray.from(Array.from({length:1600},(_,i)=>[i%256,(i*5)%256,(i*13)%256,255]).flat()),24);
assert.ok(many.palette.length<=24&&many.palette.length>0);assert.equal(many.cells.length,1600);
assert.equal(E.contrast('#ffffff'),'#29243f');assert.equal(E.contrast('#000000'),'#fff');
console.log('PASS: all 31 images × 3 difficulty levels; valid palettes; correct cell selection; fill and undo; saved progress restoration; completion; photo quantization and palette limit.');
