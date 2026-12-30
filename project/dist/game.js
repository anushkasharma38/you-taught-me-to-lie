'use strict'
const $=id=>document.getElementById(id), H=House, {colors,names,chapters,order}=H
const shapes={
 play:'<path fill="currentColor" d="M5 3L21 12 5 21Z"/>',
 question:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.6 2.1C12.7 12 12 12.4 12 14m0 3v.1"/>',
 headphones:'<path d="M3 15v-3a9 9 0 0 1 18 0v3M3 15a3 3 0 0 1 3-3h1v9H6a3 3 0 0 1-3-3zm18 0a3 3 0 0 0-3-3h-1v9h1a3 3 0 0 0 3-3z"/>',
 records:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6m3-4v6l3 2"/>',
 full:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
 shrink:'<path d="M3 9h6V3m6 0v6h6M9 21v-6H3m18 0h-6v6"/>',
 audio:'<path d="M3 9v6h4l5 4V5L7 9zM15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13"/>',
 mute:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6m0-6-6 6"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',
 journal:'<path d="M3 4q4-2 9 1 5-3 9-1v16q-4-2-9 1-5-3-9-1zm9 1v16"/>',
 hint:'<path d="M9 17a6 6 0 0 0-2-4 7 7 0 1 1 10 0 6 6 0 0 0-2 4zm1 4h4M12 17v-6m-2-2 2 2 2-2"/>',
 Voice:'<path d="M2 11v2m4-6v10m4-14v18m4-13v8m4-11v14m4-9v4"/>',
 Map:'<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
 Signs:'<path d="M12 3v2m0 5v3m0 5v4M3 5h15l3 2.5-3 2.5H3zM21 13H6l-3 2.5L6 18h15z"/>',
 back:'<path d="M3 10h12a5 5 0 0 1 0 10H7m-4-10 5-5m-5 5 5 5"/>',
 door:'<path d="M2 21h20M5 21V3h14v18M5 3l10 3v15m-3-9v1"/>',
 cross:'<path d="M5 5l14 14M5 19 19 5"/>',
 flat:'<path d="M2 12h20"/>',
 pulse:'<path d="M1 12h5l3-8 5 16 3-8h6"/>',
 Sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 Moon:'<path d="M21 14A9.1 9.1 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/>',
 Star:'<path d="M12 2l3 6.5 7 .9-5 5 1.2 7-6.2-3.3L5.7 21.4 7 14.4l-5-5 7-.9z"/>',
 Wave:'<path d="M2 8q3-4 10 0t10 0M2 13q3-4 10 0t10 0M2 18q3-4 10 0t10 0"/>',
 Diamond:'<path d="M12 1l9 11-9 11-9-11zm0 7 3 4-3 4-3-4z"/>',
 Leaf:'<path d="M6 18C0 9 7 4 21 3c-1 13-4 19-15 15Zm-3 3L15 9"/>',
 Eye:'<path d="M1 12Q12-3 23 12 12 27 1 12Z"/><circle cx="12" cy="12" r="3.5"/>',
 shut:'<path d="M2 9q10 11 20 0M4 11l-2 3m6-1-1 4m5-3v4m4-5 1 4m3-6 2 3"/>',
 key:'<circle cx="8" cy="9" r="5"/><path d="M12 12l9 9m-5-5 3-3m0 6 3-3"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 tick:'<path d="M3 12l6 6L21 5"/>'
}
const icon=s=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[s]+'</svg>'
document.querySelectorAll('[data-glyph]').forEach(e=>e.outerHTML=icon(e.dataset.glyph))
const pad=x=>String(x).padStart(2,'0'),time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
const wait=t=>new Promise(resolve=>setTimeout(resolve,t))
const storeKey='you-taught-me:v1'
let data={count:0,trust:[0,0,0],last:-1,paths:null,records:[],ends:[],save:null,audio:true,still:matchMedia('(prefers-reduced-motion:reduce)').matches}
try{Object.assign(data,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
let canSave=true,mode='home',g,r,view=-1,busy=false,looping=false,menu='',lastInput=0,roomStart=0,frame=0,oldFocus,noticeTimer,elapsedStart
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{canSave=false}
}
function checkpoint(){if(g){data.save=g;save()}}
function setBusy(b){busy=b;$('world').classList.toggle('busy',b)}
function changeMode(m){
 mode=m;$('world').dataset.mode=m
 $('cover').hidden=m==='play';$('lobby').hidden=m!=='home';$('game').hidden=$('room').hidden=$('pause').hidden=m!=='play';$('ending').hidden=m!=='end'
 $('startText').textContent=data.save?'Continue  ·  '+pad(data.save.level+1):data.count?'Play again':'Begin Game'
 $('progress').hidden=false
}
const track=new Audio('tide.mp3');track.loop=true;track.volume=.31
let unlocked=false,context,sample,fxLoading=false
function music(){
 document.body.classList.toggle('still',data.still)
 $('audio').innerHTML=icon(data.audio?'audio':'mute')
 $('audio').title=data.audio?'Mute sound':'Enable sound';$('audio').setAttribute('aria-label',$('audio').title)
 if(!unlocked||!data.audio||document.hidden)track.pause()
 else{if(track.paused)track.play().catch(()=>{});track.volume=menu?.13:mode==='home'?.24:.34}
}
function enable(){
 if(unlocked&&!context&&!data.audio)return
 unlocked=true
 if(!data.audio){silence();if(context)context.suspend().catch(()=>{});return}
 try{
  if(!context)context=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  if(!voiceCtx)voiceCtx=fetch('whisper.mp3').then(a=>a.arrayBuffer()).then(a=>context.decodeAudioData(a)).catch(()=>null)
  if(!fxLoading){
   fxLoading=true
   fetch('foley.mp3').then(t=>t.arrayBuffer()).then(buf=>context.decodeAudioData(buf)).then(s=>sample=s).catch(()=>{})
  }
 }catch{}
 music()
}
const foley={lock:[11.48,.44,.57],water:[12.52,1.3,.48],splash:[14.06,.83,.34],close:[5.28,2.6,1.35],noise:[16.03,1.65,1.05],tick:[11.5,.12,.16]}
function fx(k,rate=1){
 if(!data.audio||!sample||document.hidden)return
 const [pos,len,vol]=foley[k],a=context.createBufferSource(),v=context.createGain()
 a.buffer=sample;a.playbackRate.value=rate
 a.connect(v).connect(context.destination);const t=context.currentTime
 v.gain.value=vol;v.gain.setValueAtTime(vol,t+len*.7/rate);v.gain.linearRampToValueAtTime(0,t+len/rate);a.start(t,pos,len)
}
$('audio').onclick=()=>{data.audio=!data.audio;unlocked=false;enable();music();save()}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await $('world').requestFullscreen()}
 catch{if(mode==='play')notice('Full screen is unavailable here.');else ask('full','Full screen','Display','<p>This browser cannot enter full screen here. Open the game in its own tab to try again.</p>',[['Close',dismiss,true]])}
}
if(!document.fullscreenEnabled)$('full').hidden=true
document.addEventListener('fullscreenchange',()=>{$('full').innerHTML=icon(document.fullscreenElement?'shrink':'full');$('full').title=document.fullscreenElement?'Exit full screen':'Full screen';$('full').setAttribute('aria-label',$('full').title)})
document.addEventListener('visibilitychange',()=>{music();if(document.hidden&&mode==='play'&&!menu&&!busy&&!looping)pauseGame()})
window.addEventListener('pagehide',()=>{if(mode==='play')checkpoint()})
document.addEventListener('pointerdown',()=>{if(!unlocked)enable()},{capture:true})
function notice(s,duration=4200){
 clearTimeout(noticeTimer);$('status').textContent=s
 if(s)noticeTimer=setTimeout(()=>$('status').textContent='',duration)
}
function line(label,val){return '<div class="line"><span>'+label+'</span><b>'+val+'</b></div>'}
function ask(kind,title,kicker,html,buttons=[]){
 silence();menu=kind
 if(!$('modal').open)oldFocus=document.activeElement
 $('paper').innerHTML='<button class="round" id="x" aria-label="Close">'+icon('cross')+'</button><div class="kicker">'+kicker+'</div><h2 id="heading">'+title+'</h2>'+html
 $('x').onclick=dismiss
 for(const [label,cb,bright] of buttons){
  const btn=document.createElement('button');btn.className='small'+(bright?' bright':'')
  btn.textContent=label;btn.onclick=()=>{fx('tick');cb()};$('paper').appendChild(btn)
 }
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0;$('x').focus({preventScroll:true});music()
}
function dismiss(){
 menu='';$('modal').close();music();lastInput=performance.now()
 if(oldFocus?.isConnected&&oldFocus!==document.body)oldFocus.focus({preventScroll:true})
}
$('modal').oncancel=e=>{e.preventDefault();dismiss()}
$('modal').onclick=e=>{if(e.target===$('modal'))dismiss()}
function showHelp(){
 ask('help','How to play','Field notes',`<p><b>Escape seven rooms.</b> Each room has a rule written above the doors. That rule always holds.</p>
 <p>Inspect the doors and compare the <b>Voice, Map and Signs</b>. They can lie. The house notices which source you check and which advice you follow.</p>
 <p>Pick a door to approach it. You can step back before you open it. A trap leaves a scar, but you can try the room again.</p>
 ${line('Move / examine','Tap · 1 2 3 · A D')}${line('Approach / enter','Tap · W · Enter')}${line('Step back / pause','S · Esc')}${line('Sources','V · M · G')}${line('Journal / hint','J · H')}
 <p>Play on a phone or computer with sound on or off. ${canSave?'This browser remembers your last run.':'Progress will last for this visit only.'}</p>`,[[mode==='home'?(data.save?'Continue':'Begin game'):'Back to game',()=>{dismiss();if(mode==='home')start()},true],['Motion effects · '+(data.still?'Off':'On'),()=>{toggleMotion();showHelp()}]])
}
function toggleMotion(){data.still=!data.still;music();save()}
function records(){
 const log=data.records.map(o=>line('Run '+pad(o.id)+' · '+o.time,o.name+' · '+o.mistakes+(o.mistakes===1?' trap':' traps'))).join('')
 ask('history','Run history','Local memory',line('Escapes',data.count)+line('Endings found',data.ends.length+' / 3')+
  (log?'<p>Recent escapes</p>'+log:'<p>No one has escaped yet. The house keeps a record of each completed run here.</p>')+
  (data.save?'<p>Room '+pad(data.save.level+1)+' in progress.</p>':'')+'<p>Progress is stored on this device.</p>',
  [['Back',dismiss,true],...(data.count||data.save?[['Erase memory',resetMemory]]:[])])
}
function resetMemory(){
 ask('erase','Erase memory?','Permanent action','<p>This will erase all runs, your current checkpoint, and the house’s memory in this browser.</p>',[['Keep records',records,true],['Erase all',()=>{Object.assign(data,{count:0,trust:[0,0,0],last:-1,paths:null,records:[],ends:[],save:null});save();dismiss();changeMode('home')}]])
}
function pauseGame(){
 if(busy||mode!=='play')return
 checkpoint()
 ask('pause','Paused','Room '+pad(r.n+1)+' / 07',line('Time',time(g.seconds))+line('Traps',g.mistakes),
 [['Resume',dismiss,true],['How to play',showHelp],['Motion effects · '+(data.still?'Off':'On'),()=>{toggleMotion();pauseGame()}],
 ['Restart run',()=>ask('restart','Restart run?','Room '+pad(r.n+1),'<p>The current run will be lost. Previous escapes and echoes will stay.</p>',[['Keep playing',dismiss,true],['Restart',()=>{data.save=null;dismiss();start()}]])],
 ['Save and exit',()=>{dismiss();changeMode('home');frame++;music()}]])
}
$('start').onclick=()=>start()
$('records').onclick=records;$('how').onclick=showHelp;$('pause').onclick=pauseGame
// Tiny embers and sea spray at different depths.
let mx=0,my=0,px=0,py=0,prev=0,lastClock=0
const dust=$('dust'),ctx=dust.getContext('2d')
const specks=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28])
function resize(){
 dust.width=innerWidth;dust.height=innerHeight
 if(mode==='play'&&r&&!busy)camera()
}
window.addEventListener('resize',resize)
window.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5})
function render(t){
 requestAnimationFrame(render)
 if(t-prev<32)return
 prev=t
 if(mode==='play'&&!busy&&!menu&&!document.hidden){
  if(lastClock&&t-lastClock<1000)g.seconds+=(t-lastClock)/1000
  if(t-lastInput>37000&&!looping&&view<0&&!r.taunt){
   r.taunt=true;say(17);notice('“Still thinking? I can choose for you.”',4700);fx('noise',.78)
  }
 }
 lastClock=t
 if(mode==="play"&&r)wavelets(data.still?0:t)
 if(data.still){ctx.clearRect(0,0,dust.width,dust.height);$('cover').style.transform='';return}
 px+=(mx-px)*.055;py+=(my-py)*.055
 if(mode==='home')$('cover').style.transform='translate('+px*-.9+'%,'+py*-.73+'%)'
 const w=dust.width,h=dust.height
 ctx.clearRect(0,0,w,h)
 for(const [x,y,k,p] of specks){
  const f=(y+1-(t*(.000007+.000014*k))%1)%1
  const opacity=Math.sin(f*Math.PI)*(.42+Math.cos(p+t*.002)*.31)
  ctx.fillStyle=(p<1.25?'rgba(255,145,86,':'rgba(220,247,255,')+opacity+')'
  ctx.beginPath();ctx.arc(w*x+25*Math.sin(p+t*(.00015+.00012*k))+px*24*k,h*(.13+.76*f)+py*20*k,.33+1.16*k**3,0,Math.PI*2);ctx.fill()
 }
}
resize();requestAnimationFrame(render)
changeMode('home');music()
// The inscription is the only source of rules. Other information is fallible.
const doorName=i=>i===3?'Black':colors[i]
function statement(i){
 const c=r.claims[i],d=colors[c.id]
 if(i===0){
  if(r.n===0&&g.run===1)return 'Never touch the blue door. Take the white one.'
  return c.negative?'Whatever you do, stay away from '+d+'.':'Trust me. The way out is '+d+'.'
 }
 if(i===1)return (c.negative?'Blocked passage':'Exit route')+' — '+d+'.'
 return d+' door  /  '+(c.negative?'NO EXIT':'EXIT')
}
function inscription(){
 switch(r.n){
 case 0:return 'Find the door with a heartbeat. Approach it, then open it.'
 case 1:return 'Look away, then find the door whose symbol changed.'
 case 2:return 'Check all three sources. Only one lies. Which door makes two claims true?'
 case 3:return r.done?'The sequence holds. Open the door with the key.':looping?'Remember each symbol as it lights up.':r.ready?'The doors have moved. Tap the symbols in the order they lit up.':'Watch the lights. Remember the symbols, even if the doors move.'
 case 4:return r.done?'All eyes closed. Open the door with the key.':'Close every eye. Touching a door flips its eye and its neighbours.'
 case 5:return 'Make the house lock '+colors[r.bait]+'. Then open '+colors[r.answer]+'.'
 case 6:return r.secret?'Two ways out. The black door belongs to your echo.':'Only the source you trained in room six is lying. Find the exit.'
 }
}
function description(i){
 if(i===3)return 'I left this door here for us.'
 if(r.tried.includes(i))return 'A familiar scar. You have already tried this door.'
 if(r.n===0)return i===r.answer?'A slow heartbeat vibrates through the handle.':'The metal is cold. No pulse.'
 if(r.n===1)return 'The door whispers, “I’ve always worn the '+r.marks[i].toLowerCase()+'. Always.”'
 if(r.n===2)return 'If this is the exit, exactly two claims must be true.'
 if(r.done)return r.answer===i?'The key turns in the lock.':'The key does not fit.'
 if(r.n===5)return 'The bolt on '+colors[r.bait]+' has moved.'
 if(r.n===6)return 'Someone carved a word in the frame. “Remember.”'
 return 'The way feels familiar.'
}
function chart(){
 const c=r.claims[1],target=13+44*r.order.indexOf(c.id)
 const edges=r.order.map((i,j)=>{
  const x=13+44*j,ink=['#ff6a52','#fff2ce','#61baff'][i],here=i===c.id
  const symbol=here?(c.negative?'<path d="M-4 5l8 8m-8 0l8-8"/>':'<circle cy="9" r="2.7" fill="#041216"/>'):''
  return '<g transform="translate('+x+' 2)" opacity="'+(here?1:.65)+'"><rect x="-8" width="16" height="18" stroke="'+ink+'" stroke-width="2" fill="'+(here?ink:'#0a1519')+'"/><g stroke="#041216" stroke-width="2">'+symbol+'</g></g>'
 }).join('')
 return '<svg class="chart" aria-hidden="true" viewBox="0 0 114 49" fill="none" stroke-linejoin="round"><path d="M13 21V31H101V21M57 21V44" stroke="#c9dbdb8c" stroke-dasharray="3 2" stroke-width="2"/><path d="M57 44V31H'+target+'V21" stroke="'+(c.negative?'#ff6251':'#fffbee')+'" stroke-width="2.6"/>'+edges+'<circle cx="57" cy="44" r="4" fill="#fffbee"/></svg>'
}
function door(i){
 const b=document.createElement('button');b.className='portal';b.dataset.id=i;b.id='door'+i
 b.innerHTML='<span class="echo-water"></span><span class="beam"></span><span class="leaf"></span><span class="jamb"></span><span class="plinth"></span><span class="badge"></span><span class="outline"></span><span class="tag"></span>'
 b.onclick=()=>approach(i)
 $('stage').append(b)
}
function badge(i){
 let s=H.mark(r,i),style=''
 if(r.n===0)s=i===r.answer?'pulse':'flat'
 if(r.n===3&&r.lit===i)style='lit'
 if(r.n===4){s=(r.bits&(1<<i))?'Eye':'shut';if(s==='shut')style='asleep'}
 if(r.done&&r.answer===i){s='key';style='lit'}
 if(r.n===5&&r.lock===i){s='lock';style='strike'}
 if(r.tried.includes(i)){s='cross';style='strike'}
 if(i===3){s='Eye';style=''}
 return [s,style]
}
function refreshDoors(){
 for(const i of order){
  const b=$('door'+i),[s,cl]=badge(i),j=r.order.indexOf(i)
  b.style.setProperty('--pos',j-1)
  const badgeNode=b.querySelector('.badge')
  badgeNode.className='badge '+cl+' '+(s==='pulse'?'pulse':'')
  if(badgeNode.dataset.name!==s){badgeNode.innerHTML=icon(s);badgeNode.dataset.name=s}
  b.querySelector('.placard')?.remove()
  if(r.source===2&&r.claims[2].id===i&&!looping&&!r.secret){
   const closed=r.claims[2].negative
   b.insertAdjacentHTML('beforeend','<span class="placard '+(closed?'danger':'')+'">'+(closed?'NO EXIT':'EXIT')+'</span>')
  }
  b.classList.toggle('taken',r.tried.includes(i)||i===r.lock)
  b.classList.toggle('marked',r.n===3&&i===r.lit)
  b.querySelector('.tag').textContent=colors[i]
  b.setAttribute('aria-label',(r.secret?1:j+1)+' · '+colors[i]+' door, '+(r.n===4&&s==='Eye'?'open eye':s)+(cl==='lit'?', lit':''))
  b.tabIndex=view<0?0:-1
  b.hidden=!!r.secret&&i!==r.answer
 }
 if(r.secret){
  $('door'+r.answer).style.setProperty('--pos',-.56)
  if(!$('door3'))door(3)
  const b=$('door3');b.setAttribute('aria-label','2 · Black door');b.tabIndex=view<0?0:-1;b.style.setProperty('--pos',.56);b.classList.add('black')
  b.querySelector('.badge').innerHTML=icon('Eye');b.querySelector('.tag').textContent='Black'
  if($('echo'))$('echo').hidden=true
 }
}
function camera(){
 const near=view>=0
 $('room').classList.toggle('near',near)
 const room=$('room')
 let travel=0
 if(near){
  const zoom=room.classList.contains('crossing')?(innerWidth<=630?4:3.65):innerWidth<=630&&innerWidth<innerHeight?1.95:innerHeight<=625?1.47:1.58
  travel=($('stage').clientWidth*.5-$('door'+view).offsetLeft-$('door'+view).offsetWidth*.5)*zoom
 }
 room.style.setProperty('--travel',travel+'px')
 $('hud').hidden=near;$('focus').hidden=!near;$('tools').classList.toggle('hidden',near)
 if(near){$('examine').textContent=doorName(view)+'  ·  '+description(view)}
}
function action(label,cb,k,bright=false){
 const b=document.createElement('button');b.className='small'+(bright?' bright':'');b.innerHTML=icon(k)+label
 b.onclick=()=>{if(!busy&&!looping&&!menu){notice('');cb()}}
 $('task').appendChild(b)
}
function meter(str){$('task').insertAdjacentHTML('beforeend','<span class="meter">'+str+'</span>')}
function update(){
 $('rule').textContent=inscription();refreshDoors()
 $('task').innerHTML=''
 for(const i of order){
  const b=$('src'+i)
  b.classList.toggle('active',r.source===i);b.classList.toggle('read',r.seen.includes(i))
  b.setAttribute('aria-pressed',String(r.source===i));b.disabled=looping
 }
 let s=r.source
 let line=s<0?['“I’m here to help. You can trust me.”','“Nothing moves unless you let it.”','“One of us will betray you.”','“Let me remember for you.”','“It only hurts the first time.”','Check a source twice. I lock the door it names.','“You showed me exactly what to change.”'][r.n]:
  (s===1?chart():'')+(s===0?'“'+statement(0)+'”':statement(s))
 if(r.n===1)action('Look away',blink,'shut',r.blinks===0)
 if(r.n===2&&r.seen.length===3)action('Compare clues',journal,'journal')
 if(r.n===3&&!r.done){
  if(!looping)action(r.ready?'Replay lights':'Watch lights',memory,'play',!r.ready)
  if(r.ready||looping)meter(r.seq.map((id,i)=>i<r.cursor?icon(r.marks[id]):'<span class="dim">◇</span>').join(' '))
  if(looping)line=r.lit<0?'&nbsp;':H.mark(r,r.lit)
 }
 if(r.n===4&&!r.done)action('Reset eyes',()=>{r.bits=r.initial;fx('tick');update();checkpoint()},'records')
 if(r.n===5){
  let training=r.memory.map(i=>icon(names[i]))
  while(training.length<3)training.push('<span class="dim">◇</span>')
  meter(training.join(' ')+' &nbsp; '+(r.lock<0?'Learning':icon('lock')+colors[r.lock]))
  if(r.lock===r.bait)line=(s===1?chart():'')+'“I sealed '+colors[r.lock]+'. You’re trapped now.”'
  else if(s>=0)line=(s===1?chart():'')+names[s]+(s===2?" point to ":" points to ")+colors[r.claims[s].id]+'. Check twice to lock it.'
 }
 if(r.n===6&&g.past&&!r.secret){
  action('Listen to echo',listenEcho,'Voice')
  if(r.listened&&r.seen.length===3)action('Look away'+(r.blinks?' · '+r.blinks+'/3':''),blink,'shut')
 }
 if(r.secret){$('task').innerHTML='';line='“How did you find that?”';$('sources').hidden=true}
 else $('sources').hidden=false
 $('clue').innerHTML=line
}
function trace(id){
 const t=Math.floor(g.seconds*10)/10
 r.visits.push({id,t});if(r.visits.length>60)r.visits.shift()
}
function readSource(i){
 if(mode!=='play'||busy||menu||looping||view>=0||r.secret)return
 notice('');silence();fx('tick',1+i*.15);if(i===0)speakClue()
 if(r.source!==i||r.n===5){
  g.visits[i]++;g.trust[i]+=r.seen.length===0?3:1;g.last=i
 }
 if(!r.seen.includes(i))r.seen.push(i)
 r.source=i
 if(r.n===5){
  const prev=r.lock;H.train(r,i);if(r.lock>=0&&prev!==r.lock)fx('lock',.8)
 }
 update();checkpoint()
}
function setRoom(){
 frame++;looping=false;view=-1;r=g.room;notice('')
 roomStart=g.seconds;lastInput=performance.now()
 $('room').className=''
 $('stage').innerHTML='';$('rname').textContent=chapters[r.n]
 $('chap').textContent='Room '+pad(r.n+1)+' / 07'
 $('segments').innerHTML=chapters.map((x,i)=>'<i class="'+(i<r.n?'past':i===r.n?'now':'')+'"></i>').join('')
 for(const i of order)door(i)
 const image=[0,2,1,2,1,0,3][r.n]
 $('plate').style.backgroundPosition=(image%2?'100%':'0')+' '+(image>1?'100%':'0')
 $('plate').style.filter=['none','saturate(.72)','none','hue-rotate(49deg) brightness(.8)','hue-rotate(-20deg) brightness(.8)','hue-rotate(56deg)','none'][r.n]
 $('sources').innerHTML=names.map((name,i)=>'<button class="source" id="src'+i+'">'+icon(name)+name+'</button>').join('')
 order.forEach(i=>$('src'+i).onclick=()=>readSource(i))
 if(r.n===3)r.lit=-1
 if(r.n===0&&r.source===-1){r.source=0;r.seen.push(0);g.visits[0]++}
 update();camera();checkpoint()
 if(g.past)echo(frame)
}
async function start(){
 if(busy)return
 setBusy(true);enable();fx('water')
 $('veil').className='veil show';await wait(310)
 g=data.save||H.fresh(data,Math.floor(Math.random()*4294967295))
 changeMode('play');setRoom();music()
 await wait(160);$('veil').className='veil';setBusy(false)
 intro()
 if(g.run>1&&r.n===0)notice('That figure is your last run. The house remembers it too.',4900)
}
function approach(id){
 if(mode!=='play'||menu||busy||looping||view!==-1||$('door'+id)?.hidden)return
 notice('');trace(id)
 if(r.tried.includes(id))return notice('You already found a trap here. Try another door.')
 if(r.n===1&&!r.blinks)return notice('Study the three symbols, then choose Look away.')
 if((r.n===2||r.n===6)&&r.seen.length<3&&!r.secret)return notice('Check the Voice, Map and Signs first. Compare them in the journal.')
 if(r.n===3&&!r.done){
  if(!r.ready)return notice('Choose Watch lights below the doors first.')
  if(id===r.seq[r.cursor]){
   r.cursor++;fx('tick',1+.15*r.cursor)
   if(r.cursor===r.seq.length){r.done=true;fx('lock')}
  }else{r.cursor=0;r.errors++;g.mistakes++;fx('noise');notice('Out of order. Start the sequence again or replay the lights.')}
  update();checkpoint();return
 }
 if(r.n===4&&!r.done){
  r.bits=H.flips(r.bits,id);fx('tick',1+id*.21)
  if(!r.bits){r.done=true;fx('lock')}
  update();checkpoint();return
 }
 if(r.done&&id!==r.answer)return notice('The key fits a different door.')
 if(r.n===5&&r.lock!==r.bait)return notice('Check the source that points to '+colors[r.bait]+' twice in a row.')
 if(r.lock===id)return notice('Locked. The house took the bait.')
 if(!r.observed.includes(id))r.observed.push(id)
 view=id;fx('water',.92);camera();refreshDoors();checkpoint()
 document.activeElement?.blur()
}
function stepBack(){
 if(view===-1||busy)return
 trace(-1);view=-1;fx('splash',.9);camera();refreshDoors();checkpoint()
}
$('back').onclick=stepBack
async function blink(){
 if(busy||view>=0||looping||menu||!(r.n===1||r.n===6&&r.listened&&r.seen.length===3&&!r.secret))return
 silence();setBusy(true);fx('splash',.72);$('veil').className='veil show fast';await wait(230)
 r.blinks++
 if(r.n===1){
  r.flipped=!r.flipped
  if(r.blinks>=1){
   if(r.seen.includes(1))r.mapBefore=r.claims[1].id
   r.claims[1]=r.flipped?{id:r.target===1?r.wrong:r.answer,negative:false}:{id:r.target===1?r.answer:r.wrong,negative:false}
  }
 }else if(r.blinks>=3){r.secret=true;fx('noise',.78)}
 update();checkpoint()
 await wait(225);$('veil').className='veil fast';setBusy(false)
}
function listenEcho(){
 r.listened=true;fx('noise')
 ask('echo','A familiar voice','Echo · Run '+pad(g.run-1),'<p class="note">“I’m the one who got out. Or I thought I was. You’re following the tracks I left in the water.”</p><p class="note">“Read all three warnings. Look away three times. Then take me with you through the black door.”</p>',[['Remember',dismiss,true]])
 update();checkpoint()
}
async function memory(){
 if(looping||r.done||r.n!==3||menu)return
 silence();const current=frame
 r.ready=false;r.order=[0,1,2];r.cursor=0;r.lit=-1;looping=true;update();checkpoint()
 async function beat(ms){
  while(ms>0){await wait(50);if(current!==frame)return false;if(!menu&&!document.hidden)ms-=50}
  return true
 }
 if(!await beat(670))return
 for(let i of r.seq){
  r.lit=i;fx('tick',.7+i*.4);update()
  if(!await beat(850))return
  r.lit=-1;update()
  if(!await beat(240))return
 }
 fx('water',.76)
 r.order=order.map(i=>(i+r.shift)%3);update()
 if(!await beat(600))return
 r.ready=true;looping=false;update();checkpoint()
}
async function echo(current){
 const old=g.past[r.n]
 if(!old||r.secret)return
 const el=document.createElement('div');el.className='echo';el.id='echo';el.setAttribute('aria-hidden','true')
 el.innerHTML='<svg viewBox="0 0 64 190" preserveAspectRatio="none"><defs><linearGradient id="ink" x2="0" y2="1"><stop stop-color="#030508"/><stop offset=".65" stop-color="#081218"/><stop offset="1" stop-color="#06181c" stop-opacity=".22"/></linearGradient></defs><g class="cloak" stroke="#d9fcff" stroke-width=".65" fill="url(#ink)"><path d="M21 34C6 13 19 2 31 2S56 16 43 34L58 47 57 78 63 152 51 128 58 181 45 162 39 189 32 156 23 181 22 144 7 183 12 123 2 146 7 60 10 45Z"/><path d="M21 34Q36 45 43 34M12 60L7 122M51 59L56 137M4 83h56M8 91h50M13 28h39" opacity=".36"/><path stroke="#f34b3d" stroke-width="2" d="M27 22h10"/></g></svg>'
 $('stage').append(el);el.style.opacity=0
 const path=old.visits.length?old.visits:[{id:old.winner,t:0}]
 let last=path[0].t
 await wait(620)
 for(const evt of path){
  if(current!==frame)return
  await wait(data.still?400:Math.max(700,Math.min(2600,600*(evt.t-last))))
  if(current!==frame)return
  last=evt.t
  const slot=r.order.indexOf(evt.id)
  const side=slot===2?-1:1
  el.style.opacity=evt.id<0?.18:.73
  el.style.transform='translateX(calc(-50% + '+(slot<0?'.5 * var(--step)':(slot-1)+' * var(--step) + '+(.62*side)+' * var(--d)')+')) scale('+(slot<0?1.2:.78)+')'
 }
}
function evidence(){
 let m=r.seen.map(i=>line(names[i],statement(i))).join('')
 if(r.n===1){
  m+=line('Before',r.marks.join(' · '))
  if(r.blinks){
   m+=line('After',order.map(i=>i===r.answer?r.extra:r.marks[i]).join(' · '))
   if(r.mapBefore!==undefined)m+=line('Map before last change',colors[r.mapBefore])
  }
 }
 if(r.n===3&&r.ready){m+=line('Doors now',r.order.map(i=>H.mark(r,i)).join(' · '));if(r.cursor)m+=line('Remembered',r.seq.slice(0,r.cursor).map(i=>H.mark(r,i)).join(' · '))}
 if(r.n===5)m+=line('Last checks',r.memory.map(i=>names[i]).join(' · ')||'None')
 if(r.n===6)m+=line('Source trained',names[g.fed])
 return m||'<p>No claims recorded yet. Check a source below the doors.</p>'
}
function journal(){
 if(busy||view>=0||menu)return
 let logs=g.review.map((v,i)=>'<div class="entry"><b>'+pad(i+1)+' · '+chapters[i]+' / '+doorName(v.winner)+'</b><p>'+v.report+'</p></div>').reverse().join('')
 ask('journal','Journal','Run '+pad(g.run)+'   /   '+time(g.seconds),'<p>'+inscription()+'</p>'+evidence()+
  '<p><b>Source checks</b></p>'+names.map((n,i)=>line(n,g.visits[i])).join('')+(logs?'<p><b>Earlier rooms</b></p>'+logs:''),
 [['Return',dismiss,true]])
}
function getHints(){
 switch(r.n){
 case 0:return ['The voice can lie. The inscription above the doors cannot. Look for a jagged pulse instead of a flat line.','The '+colors[r.answer]+' door has a heartbeat. Approach it, then open it.']
 case 1:return ['Watch the symbols. Look away and compare the two sets in your journal. You can repeat the change.','The '+colors[r.answer]+' door changes between '+r.marks[r.answer]+' and '+r.extra+'. Look away at least once, then open it.']
 case 2:return ['Read all three sources. Suppose Red is the exit. Count how many claims would be true. Repeat for White and Blue. Only one door gives you exactly two true claims.',order.map(i=>colors[i]+' makes '+r.claims.filter(c=>H.matches(c,i)).length+' true.').join(' ')+' Read all three, then open '+colors[r.answer]+'.']
 case 3:return r.done?['You turned the last lock.','Open '+colors[r.answer]+'.']:['The lights remember their symbols even when their positions change. Tap Watch lights and record the sequence. When they move, tap the matching symbols.','After watching, tap '+r.seq.map(i=>r.marks[i]).join(', ')+'. Then open '+colors[r.answer]+'.']
 case 4:return r.done?['Follow the key.','Open '+colors[r.answer]+'.']:['Tapping the middle door flips all eyes. Each side door flips itself and the middle. Try working from the outside in.','From here, touch '+H.plan(r.bits).map(i=>colors[i]).join(', then ')+'. Open the door with a key.']
 case 5:return ['Each source points to a different door. Check a source twice to make the house lock its door. You can keep changing which source it believes.','Choose '+names[r.trainWith]+' twice in a row to seal '+colors[r.bait]+'. Open '+colors[r.answer]+'.']
 case 6:if(r.secret)return ['You have already found an exit. Decide who leaves with you.','Open Black to take your echo with you, or '+colors[r.answer]+' to leave alone.']
  return ['Open your journal and look for the source you used to lock a door in room six. Its warning is the only false one.', 'You trained '+names[g.fed]+'. Read all three warnings, then ignore the warning against '+colors[r.answer]+'.'+(g.past?' Or listen to your echo.':'')]
 }
}
function hint(step=0){
 if(busy||view>=0||looping)return
 if(step>=r.hints){g.hints++;r.hints=step+1;checkpoint()}
 ask('hint',step?'Solution':'A hint','Room '+pad(r.n+1)+' · '+chapters[r.n],'<p>'+getHints()[step]+'</p>',
 [['Back to room',dismiss,true],...(!step?[['Show solution',()=>hint(1)]]:[])])
}
$('hint').onclick=()=>hint();$('journal').onclick=journal
function report(){
 switch(r.n){
 case 0:return 'Only '+colors[r.answer]+' had a heartbeat. The Voice '+(r.claims[0].id===r.answer?'told the truth.':'lied to you.')
 case 1:return 'The '+r.marks[r.answer]+' changed to a '+r.extra+'. '+colors[r.answer]+' denied it.'
 case 2:return 'The house forged the '+names[r.target]+'. It knew how often you checked it.'
 case 3:return 'You remembered the sequence even when the doors moved.'
 case 4:return 'The key appeared when all three eyes closed.'
 case 5:return 'You trained the house to watch the '+names[r.fed]+'. It sealed '+colors[r.lock]+'.'
 case 6:return 'The last lie was the one you taught it.'
 }
}
function interlude(){
 const d=colors[r.answer]
 switch(r.n){
 case 0:if(g.run>1&&!H.matches(r.claims[0],r.answer))return '“You remembered the pulse. I remembered your last exit.”';return H.matches(r.claims[0],r.answer)?'“You believed me. That makes this easier.”':'“I warned you about '+d+'.\nYou went through anyway.”'
 case 1:return '“You caught me moving things.\nLet’s see how you do with words.”'
 case 2:return '“I thought you trusted the '+names[r.target]+'.\nSo I changed it.”'
 case 3:return '“I can move the doors.\nI can’t move your memories.”'
 case 4:return '“I can steal the next door you trust.\nTry to stop me.”'
 case 5:return '“You kept checking the '+names[r.fed]+'.\nNow I know what you trust.”'
 case 6:return view===3?'“Wait. That door is mine.”':'“But you taught me to lie.”'
 }
}
function trapMessage(id){
 const s=r.source,d=colors[id]
 if(g.past?.[r.n]?.winner===id)return '“That worked last time.\nI knew you’d come back.”'
 if(s>=0&&H.matches(r.claims[s],id))return '“You trusted the '+names[s]+'.\nI’ll remember that.”'
 if(r.n===2)return '“'+d+' made '+r.claims.filter(c=>H.matches(c,id)).length+' claims true.\nYou needed two.”'
 
 return '“'+d+' leads right back to me.\nI’ll remember that.”'
}
async function enter(){
 if(view<0||busy||menu)return
 const id=view,success=id===r.answer||id===3
 silence();setBusy(true)
 $('focus').hidden=true
 if(r.source>=0&&H.matches(r.claims[r.source],id))g.trust[r.source]+=2
 if(!H.matches(r.claims[0],id))g.ignored++
 fx('lock');$('door'+view).classList.add('open');$('room').classList.add('crossing');camera();$('focus').hidden=true
 await wait(data.still?200:790)
 $('message').textContent=success?interlude():trapMessage(id)
 $('transition').className='veil show'+(success?'':' trap')
 fx('close',success?.85:.72)
 const voiceCue=success?(r.n===5?14:r.n===6?(id===3?16:15):-1):13
 if(voiceCue!==-1)say(voiceCue)
 if(!success){g.mistakes++;r.errors++;r.tried.push(id)}
 await wait(350)
 if(success){
  g.review.push({winner:id,visits:r.visits,report:report()})
  if(r.n===5)g.fed=r.fed
  if(r.n===6)finish(id===3)
  else{g.level++;g.room=H.create(g);setRoom()}
 }else{
  view=-1;$('room').className='';$('door'+id).classList.remove('open');camera();update();checkpoint()
 }
 await wait(voiceCue!==-1?2600:data.still?1300:1820)
 $('transition').className='veil';setBusy(false);lastInput=performance.now()
 if(success&&mode==='play')intro()
 if(!success)notice('Trap remembered. You can try again.',2800)
}
$('open').onclick=enter
function finish(secret){
 const title=H.ending(g,secret)
 const perfect=title==='The Unreadable'
 const best=H.strongest(g.visits,g.last),used=g.visits[best]
 frame++;data.count=g.run;data.trust=g.trust;data.last=g.last;data.paths=g.review;data.save=null
 if(!data.ends.includes(title))data.ends.push(title)
 data.records.unshift({id:g.run,time:time(g.seconds),name:title,mistakes:g.mistakes})
 data.records=data.records.slice(0,10);save()
 changeMode('end')
 const text=secret?'The figure steps out beside you. For the first time, the water holds two reflections. The voice is yours.':perfect?'I didn’t catch you once. You left me with nothing but a name for the next room. Yours.':'You reach the shore. Behind you, someone is already walking in your footsteps.'
 $('ending').innerHTML='<section class="results"><img src="eye.svg" alt=""><div class="kicker">Run '+pad(g.run)+' · Escaped</div><h2>'+title+'</h2><p class="letter">'+text+'</p>'+
 line('Time',time(g.seconds))+line('Traps · hints',g.mistakes+' · '+g.hints)+line('Most checked',names[best]+' × '+used)+line('Source you trained',names[g.fed])+line('Endings',data.ends.length+' / 3')+
 '<p>'+(secret?'“Who taught whom?”':data.ends.length===3?'“You have seen all my faces. Can you escape faster?”':data.ends.includes('The Author')?(data.ends.includes('The Unreadable')?'The house has one more ending. Let it catch you once.':'Escape without traps or hints to leave no trace.'):'Your next run will remember this one. Listen to your echo in the last room.')+'</p><div class="actions"><button class="small" id="home">Main menu</button><button class="small bright" id="again">'+icon('records')+'Play again</button></div></section>'
 $('home').onclick=()=>{changeMode('home');music()}
 $('again').onclick=()=>start()
}
document.addEventListener('pointerdown',()=>lastInput=performance.now())
document.addEventListener('keydown',e=>{
 if(!unlocked)enable()
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||menu||busy)return
 lastInput=performance.now()
 const key=e.key.toLowerCase()
 if((key==='enter'||key===' ')&&document.activeElement?.tagName==='BUTTON')return
 if(mode==='home'){if(key==='enter')start();return}
 if(mode!=='play')return
 if(key==='escape'||key==='p'){if(view>=0)stepBack();else pauseGame();return}
 if(looping)return
 if(key==='j')return journal()
 if(key==='h')return hint()
 if(key==='s'||key==='arrowdown')return stepBack()
 if(key==='enter'||key==='w'||key==='arrowup'){
  if(view>=0)enter()
  else if(document.activeElement?.dataset.id!==undefined)approach(+document.activeElement.dataset.id)
  else approach(r.secret?r.answer:r.order[1])
  return
 }
 if(view>=0)return
 if('vmg'.includes(key)&&key.length===1)readSource('vmg'.indexOf(key))
 if(key===' '){e.preventDefault();$('task').querySelector('button')?.click()}
 const ids=r.secret?[r.answer,3]:r.order
 if(['a','d','arrowleft','arrowright'].includes(key)){
  const idx=ids.indexOf(Number(document.activeElement?.dataset.id))
  $('door'+ids[((idx<0?1:idx)+(['a','arrowleft'].includes(key)?-1:1)+ids.length)%ids.length]).focus({preventScroll:true})
 }
 if(['1','2','3'].includes(key)&&ids[+key-1]!==undefined)approach(ids[+key-1])
})
// Surface shimmer. Draw light reflected in narrow horizontal wavelets.
const reflection=$('water'),water=reflection.getContext('2d')
function wavelets(t){
 if(mode!=='play'||view!==-1)return
 const w=dust.width,h=Math.round(dust.height*.30)
 if(reflection.width!==w||reflection.height!==h){reflection.width=w;reflection.height=h}
 water.clearRect(0,0,w,h)
 const light=['255,48,15','255,236,177','13,153,255','105,55,155']
 for(const id of (r.secret?[r.answer,3]:order)){
  const node=$('door'+id)
  if(!node)continue
  const middle=node.offsetLeft+node.clientWidth/2,wide=node.clientWidth
  const grd=water.createRadialGradient(middle,0,0,middle,0,wide*.82)
  grd.addColorStop(0,'rgba('+light[id]+',.61)');grd.addColorStop(1,'rgba('+light[id]+',0)')
  water.fillStyle=grd;water.fillRect(middle-wide,0,wide*2,h)
  water.fillStyle='rgb('+light[id]+')'
  for(let j=0;j<h;j+=2){
   const wave=Math.sin(j*7.41+t*.001+id)*Math.cos(j*.21-t*.00074)
   const k=j/h,sz=(.47+.26*Math.cos(j*8.2321+t*.0008))*wide*(1-k*.35)
   const x=middle+(wave*.26+.12*Math.sin(j*.24+t*.0012))*wide*(k+.21)
   water.globalAlpha=.3+.15*wave
   water.fillRect(x-sz*.5,j,sz,1.1)
   water.globalAlpha=.8*Math.abs(wave)
   water.fillRect(x+sz*.15,j+1,sz*.5,1+1.5*k)
   water.fillRect(x-sz*.62,j,sz*.32,.7)
  }
  water.globalAlpha=1
 }
}
const cueTimes=[[0, 4.18], [4.22, 3.05], [7.31, 2.77], [10.1199, 2.77], [12.9299, 3.01], [15.9799, 3.14], [19.1599, 4.03], [23.2299, 4.3], [27.5698, 4.15], [31.7598, 4.07], [35.8698, 4.36], [40.2698, 4.54], [44.8498, 4.56], [49.4497, 3.4], [52.8897, 3.98], [56.9097, 3.52], [60.4697, 4.15], [64.6596, 4.15]]
let activeVoice=null,voiceCtx=null,voiceIndex=0,voiceGain=null
function silence(){
 voiceIndex++
 if(activeVoice){
  const time=context.currentTime
  voiceGain.gain.cancelScheduledValues(time)
  voiceGain.gain.setTargetAtTime(0,time,.021)
  activeVoice.stop(time+.09)
  activeVoice=null
 }
}
async function say(cue){
 silence()
 if(!data.audio||!context||document.hidden||menu)return
 let num=voiceIndex
 try{
  if(!voiceCtx)voiceCtx=fetch('whisper.mp3').then(a=>a.arrayBuffer()).then(a=>context.decodeAudioData(a))
  let clip=await voiceCtx
  if(!clip||num!==voiceIndex||document.hidden||!data.audio||menu)return
  const [from,duration]=cueTimes[cue],speaker=context.createBufferSource(),gain=context.createGain()
  activeVoice=speaker;voiceGain=gain
  gain.gain.value=.81;speaker.buffer=clip;speaker.connect(gain).connect(context.destination)
  speaker.onended=()=>{if(activeVoice===speaker)activeVoice=null}
  speaker.start(0,from,duration)
 }catch{}
}
function speakClue(){
 say(r.n===0&&g.run===1?0:(r.claims[0].negative?10:7)+r.claims[0].id)
}
function intro(){
 if(r.source===0)speakClue()
 else if(r.source===-1&&!r.secret)say(r.n)
}
