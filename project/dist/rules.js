// Pure puzzle generation. Each room state is serializable, including its evidence.
const House=(()=>{
 const colors=['Red','White','Blue'], names=['Voice','Map','Signs']
 const symbols=['Sun','Moon','Star','Diamond','Wave','Leaf']
 const chapters=['Trust','Observation','Deception','Memory','Obedience','Manipulation','The Final Lie']
 const order=[0,1,2]
 function random(seed){
  return function(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(n*seed/4294967296)}
 }
 function shuffle(array,rand){
  let a=array.slice()
  for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 function claim(id,negative=false){return {id,negative}}
 function matches(c,id){return (id===c.id)!==c.negative}
 function valid(list){return order.filter(i=>list.filter(c=>matches(c,i)).length===2)}
 function strongest(arr,recent=-1){
  const high=Math.max(...arr)
  if(high===arr[recent])return recent
  return arr.indexOf(high)
 }
 function puzzle(answer,liar,rand){
  const options=[]
  for(let k=0;k<216;k++){
   const q=order.map(j=>Math.floor(k/6**j)%6)
   if(new Set(q).size<3)continue
   const c=q.map(i=>claim(i%3,i>=3))
   if(matches(c[liar],answer))continue
   const v=valid(c)
   if(v.length===1&&v[0]===answer)options.push(c)
  }
  return options[rand(options.length)]
 }
 function train(room,i){
  room.memory.push(i);if(room.memory.length>3)room.memory.shift()
  room.fed=order.find(k=>room.memory.filter(j=>j===k).length>=2)??-1
  room.lock=room.fed<0?-1:room.claims[room.fed].id
 }
 function flips(bits,i){return bits^[3,7,6][i]}
 function plan(bits){
  for(let i of order)if(!flips(bits,i))return [i]
  for(let i of order)for(let j of order)if(!flips(flips(bits,i),j))return [i,j]
  return [0,1,2]
 }
 function create(g){
  const n=g.level,rand=random(g.seed+(n+1)*537737)
  const target=strongest(g.trust,g.last),old=g.past?.[n]
  let answer=rand(3)
  if(n===0&&g.run===1)answer=2
  if(old&&old.winner===answer)answer=(answer+1+rand(2))%3
  const others=shuffle(order.filter(i=>i!==answer),rand)
  const wrong=old&&others.includes(old.winner)?old.winner:others[0]
  const marks=shuffle(symbols,rand)
  const r={n,target,answer,wrong,order:[...order],seen:[],tried:[],observed:[],flipped:false,marks:marks.slice(0,3),extra:marks[3],visits:[],source:-1,
   claims:order.map(i=>claim(i===target?wrong:answer)),blinks:0,errors:0,hints:0,done:false}
  if(n===0){
   r.claims[0]=claim(wrong)
   if(g.run===1){r.claims=[claim(1),claim(2),claim(0)]}
   else {r.claims[(target+1)%3]=claim(answer); r.claims[target]=claim(wrong)}
  }
  if(n===1){r.claims[target]=claim(wrong);r.claims[(target+2)%3]=claim(wrong,true);r.claims[1]=claim(target===1?answer:wrong)}
  if(n===2)r.claims=puzzle(answer,target,rand)
  if(n===3){
   const a=shuffle(others,rand)
   r.seq=g.run>1?[a[1],answer,a[0],a[1],answer]:[a[1],a[0],a[1],answer]
   r.shift=1+rand(2);r.cursor=0;r.ready=false;r.lit=-1
  }
  if(n===4){
   r.bits=r.initial=[1,2,4,5][rand(4)]
   r.claims[0]=claim((target===0||g.ignored>=2)?answer:wrong)
  }
  if(n===5){
   r.bait=wrong
   r.memory=[];r.lock=-1;r.fed=-1
   const points=shuffle(order,rand)
   r.claims=points.map(i=>claim(i))
   r.trainWith=points.indexOf(wrong)
  }
  if(n===6){
   const fed=g.fed
   r.target=fed
   r.claims=order.map(i=>claim(i===fed?answer:others.pop(),true))
  }
  return r
 }
 function mark(r,id){return r.n===1&&r.flipped&&r.answer===id?r.extra:r.marks[id]}
 function fresh(profile,seed){
  const g={seed,run:profile.count+1,level:0,trust:profile.trust.map(a=>Math.min(6,Math.round(a*.4))),last:profile.last,ignored:0,
   mistakes:0,hints:0,seconds:0,review:[],past:profile.paths,visits:[0,0,0],fed:-1}
  g.room=create(g);return g
 }
 function possible(r){return order.filter(i=>r.claims.every((c,k)=>matches(c,i)===(k!==r.target)))}
 function ending(g,secret){
  if(secret)return 'The Author'
  return g.mistakes===0&&g.hints===0?'The Unreadable':'The Escape'
 }
 return {colors,names,chapters,create,fresh,train,plan,flips,mark,valid,matches,possible,strongest,order,ending}
})()
if(typeof module!=='undefined')module.exports=House
