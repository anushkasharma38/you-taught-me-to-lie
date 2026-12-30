// Run with Node from the project directory. Headless game logic and route checks.
const assert=require('node:assert/strict'),fs=require('node:fs')
const source=['lens','architecture','antics','house'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n;\n').split('initMischief();input();home();resize()')[0].replace('Math.atan(X/F)','0.83')
const mockCanvas={getContext:()=>({getImageData:()=>({data:new Uint8ClampedArray(4)}),fillRect(){}}),firstElementChild:{style:{}},dataset:{},style:{},classList:{remove(){},toggle(){},add(){}}}
const document={documentElement:mockCanvas,getElementById:()=>mockCanvas,createElement:()=>mockCanvas}
function suite(){
 options.audio=false;options.memes=0;active=true
 award=i=>{if(!data.medals.includes(i))data.medals.push(i)}
 let visited=0,actions=[],checks=0
 dialog=(l,h,b,a)=>{actions=a;panel=true}
 next=(n=nextChapter())=>enter(n)
 function doAction(name){
  let a=actions.find(i=>i[0]===name)
  assert(a,'Could not select '+name);a[1]()
 }
 function tick(t){for(let j=0;j<t*20&&!panel;j++)update(.05)}
 // Flood fill the same collision map the movement controller uses.
 function approach(id){
   const obj=points.find(o=>o.id===id)
   assert(obj,id)
   let q=[[p.x,p.z]],seen=new Set()
   for(let i=0;i<q.length;i++){
     let [x,z]=q[i]
     if(hypot(obj.x-x,obj.z-z)<obj.r-.1){
       p.x=x;p.z=z;p.yaw=Math.atan2(obj.x-x,obj.z-z)
       if(target()?.id===id){visited+=i;checks++;return}
     }
     for(let [a,b] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]]){
       let k=round(a*4)+','+round(b*4)
       if(!seen.has(k)&&legal(a,b)&&legal((a+x)/2,(b+z)/2)){q.push([a,b]);seen.add(k)}
     }
   }
   assert.fail('Unreachable '+id+' in '+g.room+' from '+q[0]+' after '+q.length)
 }
 function use(id){approach(id);interact()}
 function rhythm(n){for(let i=0;i<n;i++){interact();tick(.15)}tick(4)}
 for(let j=0;j<12;j++){
   let ending=j%4
   active=true;resume();g=fresh()
   g.correct=j%2;g.trust=[0,0,0];g.trust[j%3]=3
   g.seq=[[0,1,2],[1,0,2],[2,1,0],[0,2,1],[1,2,0],[2,0,1]][j%6]
   enter(0);use('note');resume()
   let count=j%2?5:2
   approach('knock');rhythm(count);assert.equal(g.knocks.length,count)
   p.yaw=PI;tick(.5);assert(g.open)
   use('next');assert.equal(g.room,1)
   use('seal');use('book'+(1-g.correct));assert(!g.shelf)
   use('book'+g.correct);assert(g.shelf)
   p.yaw=PI;tick(.5);assert(g.open)
   use('note');resume();use('next')
   assert.equal(g.room,5)
   use('alarm');tick(1);assert(u.chase)
   p.x=3;p.z=12.6;tick(6);assert(u.trapped);use('next')
   assert.equal(g.room,2)
   assert(!legal(0,8))
   if(ending===0){use('trap');doAction('Cut it and enter');assert(g.shortcut)}
   else{
     use('nearBell');tick(1);assert(g.inv);assert(legal(0,8));assert(!legal(2,8))
     use('farBell');tick(1);assert(!g.inv)
   }
   assert(g.crossed)
   use('note');resume();use('next')
   assert.equal(g.room,3)
   use('tune');tick(10.4);assert(g.hunting)
   p.yaw=Math.atan2(g.hx-p.x,g.hz-p.z)
   let old=g.hx;tick(.35);assert.equal(g.hx,old)
   p.yaw+=PI;tick(.2);assert.notEqual(g.hx,old)
   use('chime'+g.falseNote);assert(!g.step)
   for(let i of g.seq)use('chime'+i)
   assert(g.open&&!g.hunting)
   if(ending!==2){use('note');resume()}
   use('next');assert.equal(g.room,4)
   use('tape');tick(20);assert(!recording)
   if(!ending){use('leave');doAction('Leave alone')}
   else{
     approach('last');rhythm(1);assert(!g.open);rhythm(count);assert(g.open)
     tick(5)
     assert.equal(actions.some(i=>i[0]==='Pull her through'),ending!==2)
     doAction(['','Lie again','Take her place','Pull her through'][ending])
   }
   assert.equal(data.save,null);assert(data.past.endings.includes(ending))
 }
 assert.equal(data.past.endings.length,4)
 // Optional route with physical movement, recovery and Red.
 active=true;resume();g=fresh();g.prior=0;enter(0)
 talk();doAction('Yes · lie');assert(u.swarm&&u.copyKind)
 balloon();assert(u.early&&u.friend)
 use('chair0');use('chair1');assert(data.medals.includes(2))
 use('mirror');tick(4.7);assert(u.copy)
 talk();doAction('Good.');talk();doAction('Who asked?');talk();doAction('You’re literally a ceiling.')
 assert.equal(u.retorts.length,3)
 talk();doAction('Hear him out');tick(6.1);assert(data.medals.includes(5))
 approach('knock');rhythm(2);p.yaw=PI;tick(.6);use('next')
 tick(5.8);assert(u.pointed)
 for(let i=0;i<3;i++)use('book'+(1-g.correct))
 assert(data.medals.includes(0));use('book'+g.correct);p.yaw=PI;tick(.65);use('next')
 use('alarm');tick(5);assert(!u.chase&&u.losses===1)
 words();doAction('Steal SLEEPY');doAction('Write SLEEPY');assert(u.sleep)
 use('alarm');turn();tick(.48)
 keys={KeyW:true};tick(2.58);keys={KeyD:true};tick(1);keys={};tick(5)
 assert(u.trapped&&u.key==='stolen','player should be safe on the right plate')
 use('next');assert.equal(g.room,5);balloon();assert.equal(u.key,'held');use('next')
 assert.equal(g.room,2)
 words();doAction('Write FLOATING');tick(1.5);assert(legal(0,8))
 keys={KeyW:true};tick(4);keys={};assert(g.crossed);use('next')
 words();doAction('Steal HARMLESS');doAction('Write HARMLESS');assert(u.pet)
 use('tune');tick(10.6)
 g.hx=p.x;g.hz=p.z;tick(1);assert(!g.caught)
 for(let i of g.seq)use('chime'+i)
 use('next');assert(u.cold&&g.room===3);balloon();assert(!u.cold);use('next')
 tick(3);assert.equal(u.drop,1);use('job');doAction('Enter the office');assert.equal(g.room,6)
 use('seat1');use('seat-1');use('phone');doAction('Don’t trust the balloon.')
 assert.equal(data.past.message,'Don’t trust the balloon.')
 assert.equal(data.past.endings.length,5)
 for(let id of [0,1,2,4,5,7,8,9])assert(data.medals.includes(id),'medal '+id)
 active=true;resume();g=fresh();enter(0)
 options.memes=.84;options.gaps=6;tick(10)
 captionEnd=clock+1;joke([35,9]);tick(.9);assert(!u.shown.length)
 tick(.5);assert.equal(u.shown.at(-1),35)
 joke([35,9],8);tick(.5);assert.equal(u.shown.length,1);tick(6);assert.equal(u.shown.at(-1),9)
 tick(6);enter(2);tick(5);p.x=3;p.z=1.3;tick(.3)
 assert.equal(u.shown.at(-1),37)
 carryReel(3);enter(3);assert(memeUntil>0)
 use('tune');tick(1);joke([35]);tick(2);assert(!pendingMeme&&!memeUntil)
 assert.equal(reactions.length,41);assert.equal(spoken.length,20)
 g=fresh();g.knocks=[0,.3];g.notes=[0];enter(1,{x:0,z:3,yaw:0,pitch:0,bob:0,roll:0})
 assert(g.antics&&g.notes.length===1&&g.knocks.length===2)
 console.log('Passed the secret ending, balloon, bedroom retry, word powers, mirror, retorts, audio timing and old saves.')
 console.log('Passed 12 complete routes, all six tunes, 4 endings, '+checks+' reachable interactions, '+visited+' navigation steps.')
}
new Function('document','matchMedia','localStorage','assert',source+'\n;('+suite.toString()+')()')(document,()=>({matches:false}),{setItem(){},getItem(){}},assert)
