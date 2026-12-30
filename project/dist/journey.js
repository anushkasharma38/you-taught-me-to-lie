'use strict'
const memoryKey='you-taught-me:stairs:1'
let data={count:0,trust:[0,0,0],last:-1,paths:null,records:[],ends:[],save:null,audio:true,still:matchMedia('(prefers-reduced-motion: reduce)').matches}
let canSave=true,mode='home',w=worlds[0],g,r,menu='',busy=false,looping=false,oldFocus,lastInput=0,beat=0,remaining=0
const delay=ms=>new Promise(done=>setTimeout(done,ms))
try{Object.assign(data,JSON.parse(localStorage.getItem(memoryKey)||'{}'))}catch{canSave=false}
function save(){try{localStorage.setItem(memoryKey,JSON.stringify(data))}catch{canSave=false}}
function checkpoint(){if(mode==='play'){data.save=g;save()}}
function freeze(on){busy=on;$('world').classList.toggle('busy',on)}
function state(m){
 mode=m;$('world').dataset.mode=m
 $('game').hidden=m!=='play';$('ending').hidden=m!=='end';$('lobby').hidden=m!=='home'
 $('actor').hidden=m==='end'
 $('startText').textContent=data.save?'Continue · '+pad(data.save.level+1):data.count?'Play again':'Begin journey'
 music()
}
function home(){
 stopWalking();silence();looping=false;busy=false;w=worlds[0];r=null;g=null
 $('spells').innerHTML=$('chart').innerHTML=''
 state('home');stage()
}
function room(){
 w=worlds[g.level];looping=false
 r=g.room
 if(!r.pos){
  Object.assign(r,{pos:w.points[0],dir:r.n===1?1:-1,inverted:false,visits:[],stage:0,fragment:false,lit:-1})
  if(r.n===0){
   r.answer=2;r.claims=[{id:0,negative:false},{id:2,negative:false},{id:0,negative:false}]
   r.source=0;r.seen=[0];g.visits[0]++
  }
  if(r.n===3){
   const seed=(g.seed+g.run)%4
   r.seq=[seed,(seed+1+(g.seed%2))%4,(seed+3)%4,(seed+2-(g.seed%2))%4]
   if(g.run>1)r.seq.push(r.seq[1])
  }
 }
 if(r.n===3&&!r.ready){r.lit=-1;r.cursor=0}
 $('chapter').innerHTML=pad(r.n+1)+' / 07 <i></i> '+w.theme
 $('place').textContent=w.title
 $('sources').innerHTML=names.map((n,i)=>'<button class="source" id="src'+i+'" title="'+n+' ('+'VMG'[i]+')">'+icon(n)+n+'</button>').join('')
 order.forEach(i=>$('src'+i).onclick=()=>read(i))
 stage();refresh()
 notice('“'+w.intro+'”','The house')
 checkpoint()
 if(worlds[r.n+1]){const img=new Image();img.src=worlds[r.n+1].art}
}
async function start(restart=false){
 if(busy)return
 freeze(true);enable();fx('water')
 $('veil').innerHTML='';$('veil').className='show'
 await delay(data.still?50:380)
 g=(!restart&&data.save)||Object.assign(H.fresh(data,Math.floor(Math.random()*4294967295)),{fragments:[]})
 state('play');room()
 await delay(100);$('veil').className='';freeze(false);say(r.n)
}
function foot(){
 if(!data.audio||!sample||document.hidden)return
 const a=context.createBufferSource(),v=context.createGain(),f=context.createBiquadFilter()
 a.buffer=sample;a.playbackRate.value=.6+Math.random()*.26;f.type='lowpass';f.frequency.value=1000
 a.connect(v).connect(f).connect(context.destination);v.gain.value=.22;v.gain.exponentialRampToValueAtTime(.001,context.currentTime+.135);a.start(0,11.49,.1)
}
function notice(msg,by='Traveler'){
 $('who').textContent=by;$('line').textContent=msg
}
const titleOf=i=>w.objects[i][4]
const mark=i=>H.mark(r,i)
function label(i){
 const o=w.objects[i]
 if(!o)return ''
 if(o[3]==='spark')return r.fragment?'Memory found':'Memory · '+o[4]
 if(r.n===1&&i<3)return o[4]+' · '+mark(i)
 if(r.n===4&&i<3)return o[4]+((r.bits&(1<<i))?' · open':' · closed')
 return o[4]
}
function goal(){
 switch(r.n){
 case 0:return ['Find the winding key hidden in a painting.','Use the key on the sun clock.','Take the passage that opens onto sky.'][r.stage]
 case 1:return r.done?'Follow the new path into the sunlit tunnel.':!r.blinks?'Study the three symbols, then look away.':'Touch the landmark whose symbol changed.'
 case 2:return r.done?'Cross the star arch.':r.seen.length<3?'Read the Voice, Map and Signs. One is lying.':'Choose the mirror that makes two clues true.'
 case 3:return r.done?'Take the lift out of the house.':looping?'Remember the order of the lights.':!r.ready?'Watch the lights in the four rooms.':'Visit the objects in the order they lit up.'
 case 4:return !r.bridge?'Touch the lily pond to raise the missing bridge.':r.done?'All eyes shut. Walk through the ivy arch.':'Close every eye. Each tap flips its neighbours too.'
 case 5:return r.done?'Board the night train.':r.lock!==r.bait?'Check the same source twice to lock the '+titleOf(r.bait).toLowerCase()+'.':'Pull the '+titleOf(r.answer).toLowerCase()+' before the train leaves.'
 case 6:return r.secret?'The hidden stair carries two. Choose your ending.':r.seen.length<3?'Read all three warnings. One has been forged.':'Only the source you trained at the station lies.'
 }
}
function statement(s){
 const c=r.claims[s],d=titleOf(c.id)
 if(r.n===0)return ['Never touch the blue door.','The blue door opens onto the sky.','Library · EXIT'][s]
 if(r.n===3)return ['The chair always lights up first.','Start with the telephone.','Gramophone · FIRST'][s]
 if(r.n===4)return ['Touch the middle eye.','The left path leads to the west eye.','Ivy arch · EXIT'][s]
 if(r.n===5)return ['I would pull the '+d.toLowerCase()+'.','Route marked · '+d,d+' · SAFE'][s]
 if(s===0)return c.negative?'Stay away from the '+d.toLowerCase()+'.':'Trust the '+d.toLowerCase()+'.'
 if(s===1)return d+(c.negative?' · blocked route':' · escape route')
 return d+(c.negative?' · NO EXIT':' · EXIT')
}
function read(i){
 if(mode!=='play'||busy||looping||menu)return
 silence();fx('tick',1+i*.15)
 const seen=r.seen.length
 if(!r.seen.includes(i))r.seen.push(i)
 g.trust[i]+=seen===0?3:1;g.visits[i]++;g.last=i;r.source=i
 if(r.n===5&&!r.done){
  const old=r.lock;H.train(r,i)
  if(r.lock!==old&&r.lock>=0)fx('lock')
 }
 if(i===0&&r.n===0)say(0)
 refresh()
 if(r.n===5&&!r.done&&r.lock===r.bait)notice('“I locked the '+titleOf(r.lock).toLowerCase()+'. You’re trapped.”','The house')
 else notice((i===0?'“'+statement(i)+'”':statement(i)),names[i])
 checkpoint()
}
function visiblePin(i){
 if(r.n===6&&i===3)return !!r.secret
 return true
}
function activePin(i){
 if(w.objects[i][3]==='spark')return false
 if(r.n===0)return r.stage===2&&i===2
 if(r.n===1)return r.done&&i===3
 if(r.n===4&&!r.bridge)return i===5
 if([2,3,4,5].includes(r.n)&&r.done)return i===(r.n===3?4:3)
 return false
}
function action(text,cb,k,bright=true){
 const b=document.createElement('button');b.className='small'+(bright?' bright':'')
 b.innerHTML=(k?icon(k):'')+text
 b.onclick=()=>{if(!busy&&!menu&&!looping)cb()};$('job').appendChild(b)
}
function meter(html){$('job').insertAdjacentHTML('beforeend','<span class="meter">'+html+'</span>')}
function marker(i){
 const o=w.objects[i]
 let symbol=o[3],cls='',name=label(i),sign=''
 if(symbol==='spark'){cls='sparkle';if(r.fragment){symbol='tick';cls='sparkle found'}}
 else if(r.n===0){
  if(i===1&&r.stage>0||i===3&&r.stage>1){symbol='tick';cls='done'}
  if(i===2&&r.stage<2)symbol='lock'
 }else if(r.n===1&&i<3)symbol=mark(i)
 else if(r.n===3&&i<4&&r.lit===i){cls='lit';name+=' · lit'}
 else if(r.n===4&&i<3)symbol=r.bits&(1<<i)?'Eye':'shut'
 else if(r.n===5&&r.lock===i){symbol='lock';cls='failed'}
 if(r.tried.includes(i)&&r.n!==3&&r.n!==4)cls='failed'
 if(r.done&&i===r.answer&&[1,2,5].includes(r.n)){symbol='tick';cls='done'}
 if(activePin(i))cls+=' beacon'
 if(r.source===2&&!looping&&o[3]!=='spark'){
  const match=r.n===3?i===0:r.n===4?i===3:r.claims[2].id===i
  if(match){
   const no=r.n!==4&&r.n!==3&&r.claims[2].negative
   sign='<span class="sign '+(no?'danger':'')+'">'+(r.n===3?'FIRST':r.n===5?'SAFE':no?'NO EXIT':'EXIT')+'</span>'
  }
 }
 return {symbol,cls,name,sign}
}
function drawBoard(){
 let chart='',spells=''
 if(r.n===0&&r.stage===2)spells+='<path d="M1251 315V183A62 62 0 0 1 1375 183V315Z" fill="#fffcd1" opacity=".35" stroke="#ffea95" stroke-width="5"/>'
 if(r.n===1){
  const [a,b]=r.flipped?[7,10]:[5,7]
  const A=w.points[a],B=w.points[b],dx=B[0]-A[0],dy=B[1]-A[1]
  const angle=Math.atan2(dy,dx)*180/Math.PI,len=dist(A,B)
  spells+='<g transform="translate('+A[0]+' '+A[1]+') rotate('+angle+')"><path d="M25 0H'+(len-24)+'" stroke="#ffc873" stroke-width="28" opacity=".32"/>'
  for(let x=32;x<len-18;x+=24)spells+='<g transform="translate('+x+',0)"><path d="M-5 12v5h22l9 -24v-6Z" fill="#c78c52" stroke="#ffcc7b"/><path d="M-5 12l9 -25h22l-9 25Z" fill="#ffe7bb" fill-opacity=".95" stroke="#fffde6" stroke-width="1.5"/></g>'
  spells+='</g>'
 }
 if(r.n===4&&r.bridge){
  spells+='<g stroke="#fff7ca" fill="#83dbdb" fill-opacity=".85" stroke-width="2">'
  for(let i=0;i<9;i++){
   const p=mix(w.points[4],w.points[12],i/9)
   spells+='<path d="M'+(p[0]-27)+' '+(p[1]+12)+'l42 -26 -27 -11 -42 26Z"/>'
  }
  spells+='</g>'
  for(let i=0;i<3;i++)if(!(r.bits&(1<<i))){
   const o=w.objects[i]
   spells+='<ellipse cx="'+o[1]+'" cy="'+o[2]+'" rx="38" ry="27" fill="#122c35" stroke="#dcac62" stroke-width="4"/>'
  }
 }
 if(r.n===1&&r.done)spells+=traceLine(w.points.slice(11,15),'#ffefac',7,'4 9')
 if(r.n===6&&r.secret)spells+=traceLine(w.points.slice(21,27),'#fff0ad',6,'2 9')
 if(r.source===1&&!looping){
  let id=r.n===3?1:r.n===4?0:r.claims[1].id
  for(const [a,b] of roads(r).edges)chart+=traceLine([w.points[a],w.points[b]],'#fff4dc98',2.5,'5 11')
  chart+=traceLine([r.pos,...roads(r).route(r.pos,w.objects[id][0])],r.claims[1].negative?'#ff7457':'#fff8a2',6,'9 9')
 }
 $('chart').innerHTML=chart;$('spells').innerHTML=spells
 w.objects.forEach((o,i)=>{
  if(!visiblePin(i))return
  let b=$('pin'+i)
  if(!b){
   b=document.createElement('button');b.id='pin'+i
   b.style.left=o[1]+'px';b.style.top=o[2]+'px'
   b.onclick=()=>walkTo(i)
   b.onpointerenter=e=>{if(e.pointerType==='mouse')tip(i)}
   b.onpointerleave=clearTip;b.onfocus=()=>tip(i);b.onblur=clearTip
   $('pins').appendChild(b)
  }
  const {symbol,cls,name,sign}=marker(i)
  b.className=cls+(walkingTo===i?' dest':'');b.disabled=looping
  b.setAttribute('aria-label',(i+1)+' · '+name);b.innerHTML=icon(symbol)+sign
 })
}
function refresh(){
 $('goal').textContent=goal()
 drawBoard()
 for(const i of order){
  const b=$('src'+i)
  b.disabled=looping;b.setAttribute('aria-pressed',String(r.source===i));b.classList.toggle('read',r.seen.includes(i))
 }
 $('items').innerHTML=(r.n===0&&r.stage===1?icon('key')+'Key · ':'')+icon('spark')+g.fragments.length+' / 7'
 $('job').innerHTML=''
 if(r.n===1&&!r.done)action('Look away',blink,'shut')
 if(r.n===2&&r.seen.length===3&&!r.done)action('Compare',journal,'journal')
 if(r.n===3&&!r.done){
  if(looping||r.ready)meter(r.seq.map((id,i)=>i<r.cursor?icon(w.objects[id][3]):'◇').join(''))
  if(!looping)action(r.ready?'Replay lights':'Watch lights',watch,'play',!r.ready)
 }
 if(r.n===4&&!r.done)action('Reset eyes',()=>{r.bits=r.initial;refresh();checkpoint();notice('The watchers have returned.','Garden')},'records',false)
 if(r.n===5&&!r.done)meter((r.lock===-1?'Learning':icon('lock')+titleOf(r.lock))+' '+r.memory.map(k=>icon(names[k])).join(''))
 if(r.n===6&&!r.secret&&(g.past||g.fragments.length===7)){
  if(r.listened&&r.seen.length===3)action('Look away · '+r.blinks+'/3',blink,'shut')
  else action('Listen to echo',listen,'Voice')
 }
}

function record(i){
 r.visits.push(i);if(r.visits.length>50)r.visits.shift()
 if(i<3&&r.source>=0&&H.matches(r.claims[r.source],i))g.trust[r.source]+=2
 if(i<3&&!H.matches(r.claims[0],i))g.ignored++
}
function interact(i){
 if(busy||looping||menu||!visiblePin(i))return
 silence();fx('tick',.75)
 const o=w.objects[i]
 if(o[3]==='spark'){
  if(!r.fragment){r.fragment=true;g.fragments.push(r.n);fx('water');refresh();checkpoint()}
  ask('fragment',o[4],'Memory '+pad(g.fragments.length)+' / 07','<p class="note">'+w.memory+'</p><p>Find the small golden sparks to recover your sister’s story.</p>',[['Keep walking',dismiss,true]])
  return
 }
 record(i)
 switch(r.n){
 case 0:
  if(i===0)return trap(i,'“I put up an EXIT sign. You did the rest.”')
  if(i===1){
   if(!r.stage){r.stage=1;fx('lock');notice('A winding key slips from behind the frame.','Key found')}
   else notice('Someone painted the same room, with you inside it.','The painting')
  }
  if(i===3){
   if(!r.stage)notice('The hands have stopped. Something fits in the sun.','Sun clock')
   else{r.stage=2;fx('lock');notice('The arch to the sky clicks open.','Clock wound')}
  }
  if(i===2){
   if(r.stage<2)notice('The door has no keyhole. Its lock is shaped like the sun.','Blue door')
   else return escape(2)
  }
  break
 case 1:
  if(i===3)return r.done?escape(r.answer):notice('A reflection blocks the tunnel. Find what changed.','Tunnel')
  if(r.done)return notice('The tunnel beneath the bridge is open.','Traveler')
  if(!r.blinks)return notice('“I have always worn the '+r.marks[i].toLowerCase()+'. Always.”',titleOf(i))
  if(i!==r.answer)return trap(i,'That symbol stayed the same. The bridge folds back.')
  r.done=true;fx('water');notice('“I never wore a '+r.extra.toLowerCase()+'. You imagined it.”',titleOf(i))
  break
 case 2:
  if(i===3)return r.done?escape(r.answer):notice('Only the right reflection can open this arch.','Star arch')
  if(r.done)return notice('The star arch is open.','Traveler')
  if(r.seen.length<3)return notice('Compare all three sources before choosing a reflection.','Mirror')
  if(i!==r.answer){
   const count=r.claims.filter(c=>H.matches(c,i)).length
   return trap(i,titleOf(i)+' makes '+count+' of the claims true. You needed two.')
  }
  r.done=true;fx('lock');notice('Two truths. The house forged the '+names[r.target]+'.','Mirror')
  break
 case 3:
  if(i===4)return r.done?escape(r.answer):notice('Four dark rooms. A sequence of lights.','Lift')
  if(r.done)return notice('The lift is waiting.','Traveler')
  if(!r.ready)return notice('Watch the lights first. Remember the objects.','Traveler')
  if(i!==r.seq[r.cursor]){r.cursor=0;g.mistakes++;fx('noise');notice('That broke the sequence. Start again, or replay the lights.','Memory lost')}
  else{
   fx('tick',1.1+r.cursor*.3);r.cursor++
   notice(titleOf(i)+' · '+r.cursor+' of '+r.seq.length,'Memory')
   if(r.cursor===r.seq.length){r.done=true;fx('lock');r.inverted=false;pan=null;notice('The house settles. The lift opens.','Memory restored')}
  }
  break
 case 4:
  if(i===5){
   if(!r.bridge){fx('water');notice('Where the lilies floated, a crossing takes shape.','Bridge raised');r.bridge=true}
   else notice('The bridge will hold while you are here.','Lily pond')
   break
  }
  if(!r.bridge)return notice('Trace a way across the water.','Garden')
  if(i===3)return r.done?escape(r.answer):notice('The watchers can still see you.','Ivy arch')
  if(r.done)return notice('Walk through the ivy arch while they sleep.','Traveler')
  r.bits=H.flips(r.bits,i);fx('tick',1+i*.27)
  if(!r.bits){r.done=true;fx('lock');notice('Silence. The ivy parts.','Garden')}
  else notice(order.map(j=>r.bits&(1<<j)?'Open':'Shut').join('  ·  '),'West · Middle · East')
  break
 case 5:
  if(i===3)return r.done?escape(r.answer):notice('Set the switches to call your train.','Conductor')
  if(r.done)return notice('The train is waiting for you.','Traveler')
  if(r.lock!==r.bait)return notice('Check the source naming the '+titleOf(r.bait).toLowerCase()+' twice.','Signal box')
  if(i===r.bait)return notice('Bolted. The house took the bait.','Signal box')
  if(i!==r.answer)return trap(i,'A dead end. Try the '+titleOf(r.answer).toLowerCase()+'.')
  r.done=true;fx('lock');notice('Your train is here. It has no driver.','Platform')
  break
 case 6:
  if(i===3&&r.secret)return escape(3)
  if(r.seen.length<3)return notice('Read all three warnings before you choose.','Traveler')
  if(i!==r.answer)return trap(i,'“I told you the truth about that one.”')
  return escape(i)
 }
 refresh();checkpoint()
}
async function trap(i,reason){
 freeze(true);stopWalking();fx('noise',.8);say(13)
 g.mistakes++;r.errors++
 if(!r.tried.includes(i))r.tried.push(i)
 if(g.past?.[r.n]?.winner===i&&r.n===2)reason='“That worked last time. I knew you would come back.”'
 $('veil').innerHTML='<div><img src="seal.svg" alt="">'+reason+'</div>';$('veil').className='show trap'
 if(r.n===0){r.pos=w.points[0];pan=null}
 refresh();checkpoint();await delay(2050)
 $('veil').className='';freeze(false);notice('Try another route. The house remembers your choice.','A trap')
}
async function escape(i){
 freeze(true);stopWalking();silence()
 const secret=r.n===6&&i===3
 const text=secret?'“Wait. That way is mine.”':w.pass.replace('{source}',names[r.target]).replace('{fed}',names[r.fed])
 $('veil').innerHTML='<div><img src="seal.svg" alt="">'+text+'</div>'
 $('veil').className='show';fx('close',.85)
 if(r.n===6)say(secret?16:15)
 if(r.n===5){g.fed=r.fed;say(14)}
 g.review.push({winner:i,visits:r.visits})
 await delay(440)
 if(r.n===6)finish(secret)
 else{g.level++;g.room=H.create(g);room()}
 await delay(mode==='end'?1940:1580);$('veil').className='';freeze(false)
 if(mode==='play')say(r.n)
}
async function blink(){
 if(busy||looping)return
 freeze(true);stopWalking();silence();fx('splash')
 $('veil').innerHTML='';$('veil').className='show blink'
 await delay(230);r.blinks++
 if(r.n===1){
  const p=roads(r).project(r.pos)
  if((p.i===5&&p.j===7)||(p.i===7&&p.j===10))r.pos=w.points[dist(r.pos,w.points[p.i])<dist(r.pos,w.points[p.j])?p.i:p.j]
  r.flipped=!r.flipped
  if(echo){echo.route=[];echo.pos=w.points[0]}
  if(r.seen.includes(1))r.mapBefore=r.claims[1].id
  r.claims[1].id=r.claims[1].id===r.answer?r.wrong:r.answer
  notice('“Nothing changed. You can check your journal.”','The house')
 }else{
  if(r.blinks>=3){r.secret=true;fx('noise');notice('The stair behind the tree. Take me with you.','Your sister')}
  else notice('“Don’t look away again.”','The house')
 }
 refresh();checkpoint();await delay(140);$('veil').className='';freeze(false)
}
function listen(){
 r.listened=true;fx('water')
 ask('echo','I remember you',g.past?'Echo · Run '+pad(g.run-1):'Seven memories','<p class="note">“I’m still here. You used to tie a balloon to your wrist so I could find you.”</p><p>“Read all three warnings. Look away three times. A stair will appear behind the tree. We can climb it together.”</p>',[['Remember',dismiss,true]])
 refresh();checkpoint()
}
function watch(){
 stopWalking();silence();r.cursor=0;r.ready=false;r.inverted=false
 looping=true;beat=0;remaining=850;r.lit=-1;pan=null;refresh();checkpoint()
 notice('Watch the four rooms.','Memory')
}
function advance(dt){
 if(!looping)return
 remaining-=dt;if(remaining>0)return
 if(beat===2*r.seq.length){
  looping=false;r.ready=true;r.inverted=true;r.lit=-1;beat=0
  notice('Follow the objects, even when the house turns over.','Memory')
  refresh();checkpoint();fx('water',.73);return
 }
 if(beat%2===0){
  r.lit=r.seq[beat/2];remaining=1010;fx('tick',.7+r.lit*.28)
  notice(titleOf(r.lit),'Light '+(beat/2+1)+' / '+r.seq.length)
 }else{remaining=320;r.lit=-1}
 beat++;refresh()
}
function finish(secret){
 const ending=H.ending(g,secret),best=H.strongest(g.visits,g.last)
 data.save=null;data.count=g.run;data.trust=g.trust;data.last=g.last;data.paths=g.review
 if(!data.ends.includes(ending))data.ends.push(ending)
 data.records.unshift({n:g.run,ending,t:time(g.seconds),fragments:g.fragments.length});data.records=data.records.slice(0,12);save()
 const msg=secret?'Two shadows step into the sunlight. Your sister knots a red string around your wrist. The house has forgotten how to speak.':ending==='The Unreadable'?'I never caught you. The house is silent now. But on your wrist, a red string pulls you back.':'You make it out alone. Somewhere behind you, a familiar voice begins teaching the house to lie.'
 state('end');$('pins').innerHTML='';$('spectre').hidden=true
 $('ending').innerHTML='<div class="results"><img src="seal.svg" alt=""><div class="kicker">Run '+pad(g.run)+' · Escaped</div><h2>'+ending+'</h2><p class="note">'+msg+'</p>'+line('Time',time(g.seconds))+line('Mistakes · hints',g.mistakes+' · '+g.hints)+line('Most checked',names[best]+' × '+g.visits[best])+line('Memories',g.fragments.length+' / 7')+line('Endings',data.ends.length+' / 3')+'<p>'+(data.ends.length===3?'All three endings discovered.':!data.ends.includes('The Author')?'Listen to the echo in your next eclipse.':!data.ends.includes('The Unreadable')?'Can you escape without mistakes or hints?':'Try escaping alone after a mistake.')+'</p><div class="actions"><button class="small" id="home">Main menu</button><button class="small bright" id="again">Play again</button></div></div>'
 $('home').onclick=home;$('again').onclick=()=>start()
}

function journal(){
 if(busy||looping)return
 let clues=r.seen.map(i=>line(names[i],statement(i))).join('')||'<p>Check a source to collect its claim.</p>'
 if(r.n===1){
  clues+=line('Before',r.marks.join(' · '))
  if(r.blinks)clues+=line('After',order.map(i=>i===r.answer?r.extra:r.marks[i]).join(' · '))
  if(r.mapBefore!==undefined)clues+=line('Old map',titleOf(r.mapBefore))
 }
 if(r.n===3&&r.cursor)clues+=line('Restored',r.seq.slice(0,r.cursor).map(titleOf).join(' · '))
 if(r.n===5)clues+=line('Recent checks',r.memory.map(i=>names[i]).join(' · ')||'None')
 if(r.n===6)clues+=line('Source trained',names[g.fed])
 clues+='<p class="cap">Checks this run</p>'+names.map((n,i)=>line(n,g.visits[i])).join('')
 if(g.fragments.length)clues+='<p class="cap">Memories</p>'+g.fragments.map(i=>'<p>'+worlds[i].memory+'</p>').join('')
 ask('journal','Journal','Run '+pad(g.run)+' / '+time(g.seconds),'<p>'+goal()+'</p>'+clues,[['Return',dismiss,true]])
}
function hints(){
 switch(r.n){
 case 0:return ['A painted landscape hides the key. Follow the gold frame, then the sun.','Visit the painting beside the library, the sun clock on the right, then the blue door.']
 case 1:return ['Look away and compare the symbols from left to right in the journal. The map can move too.','Look away at least once. Visit the '+titleOf(r.answer).toLowerCase()+', then the tunnel under the bridge.']
 case 2:return ['Try each reflection in turn. Only one fits exactly two of the claims.','Read all three sources. '+order.map(i=>titleOf(i)+' fits '+r.claims.filter(c=>H.matches(c,i)).length+'.').join(' ')+' Visit '+titleOf(r.answer)+', then the arch.']
 case 3:return ['Remember the objects by name. Their positions will change. You can replay the lights.','Watch the lights, then visit '+r.seq.map(titleOf).join(', ')+'. Take the lift.']
 case 4:return ['Touch the lily pond to cross the gap. The middle eye flips all three. The eyes on the ends each flip a pair.',(r.bridge?'':'Touch the lily pond. ')+'Then tap '+H.plan(r.bits).map(titleOf).join(', then ')+'. Leave through the ivy arch.']
 case 5:return ['The house tracks your last three checks. Repeat one source to make the house lock its lever.','Tap '+names[r.trainWith]+' twice. Pull the '+titleOf(r.answer).toLowerCase()+', then board the train.']
 case 6:return ['Check the journal for the source you trained at the station. That source is lying now.','Read all three sources. Ignore the '+names[g.fed]+' and go to '+titleOf(r.answer)+'.'+(g.past||g.fragments.length===7?' For another ending, listen to the echo, look away three times and take the hidden stair.':'')]
 }
}
function hint(i=0){
 if(looping||busy)return
 if(i>=r.hints){r.hints=i+1;g.hints++;checkpoint()}
 const help=r.done?[goal(),goal()]:hints()
 ask('hint',i?'Solution':'A hint',w.title,'<p>'+help[i]+'</p>',[['Keep playing',dismiss,true],...(!i&&!r.done?[['Show solution',()=>hint(1)]]:[])])
}
function how(){
 ask('help','How to play','Field notes','<p>Find your sister in seven impossible worlds. The objective at the top is reliable. The Voice, Map and Signs can lie, and the house learns which ones you trust.</p><p><b>Tap a path to walk. Tap a circular mark to travel there and interact.</b> Small golden sparks reveal memories. Drag to pan and use the magnifier for a closer or wider view.</p>'+
 line('Walk','WASD · arrows')+line('Nearest landmark','E · Enter')+line('Go to a landmark','1 to 6')+line('Sources','V · M · G')+line('Special action','Space')+line('Journal · Hint · Zoom','J · H · Z')+line('Pause','Esc')+
 '<p>Play in a browser on a phone or computer. Landscape gives you a wider view. Sound is optional. '+(canSave?'Progress is saved in this browser.':'Progress is limited to this visit.')+'</p>'+(mode==='home'?'<a href="classic.html">Play the original three-door version</a><br><a href="index.html">Return to the mansion</a>':''),
 [[mode==='play'?'Keep playing':data.save?'Continue':'Begin journey',()=>{dismiss();if(mode==='home')start()},true],['Motion effects · '+(data.still?'Off':'On'),()=>{data.still=!data.still;save();how()}]])
}
function historyBook(){
 ask('history','Run history','Local memory',line('Escapes',data.count)+line('Endings',data.ends.length+' / 3')+
 (data.save?'<p>In progress · '+worlds[data.save.level].title+'</p>':'')+
 (data.records.length?data.records.map(o=>line('Run '+pad(o.n)+' · '+o.t,o.ending+' · '+o.fragments+'/7')).join(''):'<p>Your completed journeys will appear here.</p>')+'<p>Each journey remembers the one before it. Your original three-door saves are separate.</p>',
 [['Back',dismiss,true],...(data.save||data.count?[['Erase journey history',()=>ask('erase','Erase history?','Permanent action','<p>This clears the current journey, endings and memories in this browser.</p>',[['Keep history',historyBook,true],['Erase all journeys',()=>{Object.assign(data,{count:0,trust:[0,0,0],last:-1,paths:null,records:[],ends:[],save:null});save();dismiss();home()}]])]]:[])])
}
function pauseGame(){
 if(busy||mode!=='play')return
 checkpoint();holdKey=''
 ask('pause','Paused',w.title,line('Time',time(g.seconds))+line('Mistakes · hints',g.mistakes+' · '+g.hints)+line('Memories',g.fragments.length+' / 7'),
 [['Resume',dismiss,true],['How to play',how],['Restart journey',()=>ask('restart','Restart journey?','Your current run','<p>Current progress will be lost. Earlier escapes and memories will stay.</p>',[['Keep playing',dismiss,true],['Restart',()=>{dismiss();start(true)}]])],['Save and exit',()=>{dismiss();home()}]])
}
$('start').onclick=()=>start()
$('how').onclick=how;$('records').onclick=historyBook;$('pause').onclick=pauseGame
$('book').onclick=journal;$('hint').onclick=()=>hint()
document.addEventListener('pointerdown',()=>{if(!unlocked)enable();lastInput=performance.now()},{capture:true})
document.addEventListener('visibilitychange',()=>{music();if(document.hidden&&mode==='play'&&!menu&&!busy)pauseGame()})
window.addEventListener('pagehide',checkpoint)
function direction(k){return ({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[k]||k}
document.addEventListener('keydown',e=>{
 if(!unlocked)enable()
 if(e.metaKey||e.ctrlKey||e.altKey||menu||busy||e.repeat)return
 let k=direction(e.key.toLowerCase())
 if(k==='enter'&&document.activeElement?.tagName==='BUTTON')return
 if(mode==='home'&&k==='enter'){start();return}
 if(mode!=='play')return
 if(k==='escape'||k==='p')return pauseGame()
 if(looping)return
 if(['w','a','s','d'].includes(k)){e.preventDefault();stepDirection(k);return}
 if(k===' '){e.preventDefault();$('job').querySelector('button')?.click();return}
 if(k==='j')return journal()
 if(k==='h')return hint()
 if(k==='z')return zoom()
 if(k==='enter'||k==='e')return walkTo(nearest())
 if(['v','m','g'].includes(k))read('vmg'.indexOf(k))
 if(/^[1-6]$/.test(k)&&w.objects[Number(k)-1]&&visiblePin(Number(k)-1))walkTo(Number(k)-1)
})
document.addEventListener('keyup',e=>{if(holdKey===direction(e.key.toLowerCase())){stopWalking();checkpoint()}})
resize();home();requestAnimationFrame(animate)

