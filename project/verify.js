const H=require('./dist/rules'),assert=require('node:assert/strict')
for(let seed=0;seed<10000;seed++){
 const g={seed,trust:[0,1,2].map(i=>i===seed%3?6:1),last:seed%3,ignored:seed%5,run:2,past:Array.from({length:7},(_,n)=>({winner:(n+seed)%3}))}
 for(let level=0;level<7;level++){
  g.level=level
  const r=H.create(g)
  assert.notEqual(r.answer,g.past[level].winner)
  if(level===1)assert(!r.marks.includes(r.extra))
  if(level===2){assert.deepEqual(H.valid(r.claims),[r.answer]);assert(!H.matches(r.claims[r.target],r.answer))}
  if(level===3){assert.equal(r.seq.at(-1),r.answer);assert.equal(new Set(r.marks).size,3)}
  if(level===4){for(let bits=1;bits<8;bits++)assert.equal(H.plan(bits).reduce(H.flips,bits),0)}
  if(level===5){for(const i of H.order)H.train(r,i);H.train(r,r.trainWith);H.train(r,r.trainWith);assert.equal(r.lock,r.bait);assert.notEqual(r.lock,r.answer);g.fed=r.fed}
  if(level===6)assert.deepEqual(H.possible(r),[r.answer])
 }
}
console.log('10,000 seeded runs passed. All eye combinations solvable, all logic puzzles unique, all training routes accessible.')
const blank={count:0,last:-1,trust:[0,0,0],paths:null}
const start=H.fresh(blank,10)
assert.equal(start.room.answer,2)
assert.equal(start.room.claims[0].id,1)
assert.equal(H.ending(start,false),'The Unreadable')
assert.equal(H.ending({...start,hints:1},false),'The Escape')
assert.equal(H.ending({...start,mistakes:2},false),'The Escape')
assert.equal(H.ending({...start,hints:1,mistakes:2,run:2},true),'The Author')
for(let i of H.order){
 const g={...start,trust:[2,2,2],last:i,level:2}
 const logic=H.create(g)
 assert.equal(logic.target,i)
 assert.equal(H.matches(logic.claims[i],logic.answer),false)
 const r=H.create({...g,level:5})
 for(let j of H.order){
  H.train(r,j);H.train(r,j)
  assert.equal(r.fed,j)
  const final=H.create({...g,level:6,fed:r.fed})
  assert.equal(final.target,j)
  assert.equal(final.claims[j].id,final.answer)
  assert.equal(H.matches(final.claims[j],final.answer),false)
 }
}
console.log('Opening scene, endings, source preferences and the final lie all passed.')
const A=require('./dist/levels')
let tested=0
for(const [n,w] of A.worlds.entries()){
 for(const flags of [{flipped:false,bridge:true,secret:true},{flipped:true,bridge:false,secret:false}]){
  const net=A.roads({n,...flags})
  const active=new Set(net.edges.flat())
  for(const [i,p] of w.points.entries()){
   if(!active.has(i))continue
   for(const k of active){
    const path=net.route(p,k)
    assert(path.length,'no path in '+w.title)
    assert(A.dist(path.at(-1),w.points[k])<0.01)
    tested++
   }
  }
  for(const obj of w.objects)assert(w.points[obj[0]]&&obj[1]>0&&obj[1]<1672&&obj[2]>0&&obj[2]<941)
 }
}
const routeLength=(r,i,j)=>A.roads(r).paths[i][j]
assert(routeLength({n:1,flipped:false},7,5)<routeLength({n:1,flipped:true},7,5))
assert(routeLength({n:1,flipped:true},7,10)<routeLength({n:1,flipped:false},7,10))
assert.equal(routeLength({n:4},0,15),Infinity)
assert(Number.isFinite(routeLength({n:4,bridge:true},0,15)))
assert.equal(routeLength({n:6},0,26),Infinity)
assert(Number.isFinite(routeLength({n:6,secret:true},0,26)))
console.log(tested+' navigation checks passed, including both city bridges, the lily pond and the hidden stair.')
