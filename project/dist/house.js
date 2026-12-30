'use strict'
const lines=[[0.3,2.9,"You are completely alone."],[3.8,7.3,"That was the plumbing. Very talented plumbing."],[8.2,11.4,"Please stop encouraging the furniture."],[12.4,15.9,"Excellent. You've found the staff entrance."],[16.8,20.1,"Why do you keep checking behind you?"],[21,24.3,"The red dot is a printing error."],[25.1,28.8,"The stairs have taken the evening off."],[29.6,33.4,"Whatever you do, don't ring that bell."],[34.3,37.8,"Oh good. Now there's a footprint on the ceiling."],[38.6,42.2,"You really do believe everything you read."],[43,46.5,"Hold still. It knows you're here."],[47.6,50.7,"Look at him. Don't let him move."],[51.4,54.4,"I told you he'd catch you."],[55.4,58.7,"You know that tune, don't you?"],[59.6,62.9,"Please, leave your sister out of this."],[63.9,67.5,"That's the last thing she heard you say."],[68.3,72.8,"I never stole your voice. You left it here."],[73.8,77.4,"You taught me to lie."],[78.2,82.1,"Go on, then. Tell her the truth."],[83.1,86.5,"You are completely alone."],[87.5,91.5,"This time, she heard you."]]
const icons={
 play:'<path fill="currentColor" stroke="none" d="M6 3L21 12 6 21Z"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.6 2.1C12.7 12 12 12 12 14m0 3v.1"/>',
 versions:'<path d="m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 audio:'<path d="M3 9v6h4l5 4V5L7 9zM15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13"/>',
 mute:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6m0-6-6 6"/>',
 full:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',
 map:'<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
 hint:'<path d="M9 17a6 6 0 1 1 6 0v1H9zm1 4h4M12 17v-6m-2-2 2 2 2-2"/>'
}
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
const saveKey='theListeningHouse3',chapters=['The guest','The moving stacks','The skywalk','The watcher','The recording','The clingy bedroom','The night shift']
const letters=[
 'You tied a red balloon to my wrist so we wouldn’t lose each other. At the gallery, you untied it.',
 'We were playing hide and seek. You said the house was empty. I climbed inside the frame and waited for you to find me.',
 'When I knocked, I heard you laughing on the other side. Then I heard you promise you would come back.',
 'It’s been so long I almost forgot your face. But I’d know our knock anywhere. I kept both ends of the string.'
]
const byId=k=>$(k), txt=(k,str)=>{if($(k).textContent!==str)$(k).textContent=str}
let data={past:{mistakes:0,runs:0,endings:[],trust:[0,0,0]},save:null,settings:{audio:true,still:matchMedia('(prefers-reduced-motion:reduce)').matches,easy:false}}
try{data=JSON.parse(localStorage.getItem(saveKey))||data}catch{}
let options=data.settings,g,p,active=false,panel=false,changing=false,ready=false,loadError=false,stored=true
let recording=false,keys={},look=null,pad=null,joyX=0,joyY=0,clock=0,entry=0,idle=0,pulse=0,ring=0,foot=0,delay=[],captionEnd=0,echoEnd=0,
 nowTarget=null,mapOn=false,knocking=[],lastKnock=-10,echoing=false,played=false,hovering=false,turnGoal=0,walked=false
let context,voice,score,master,clips={},speaking=0
function save(){
 if(active&&g)data.save={state:g,pos:p}
 try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{stored=false}
}
function timer(s,fn){delay.push([clock+s,fn])}
function soundOn(){
 if(!options.audio)return
 try{
   if(!context){
    context=new AudioContext()
    master=context.createGain();master.connect(context.destination)
    for(let [id,url] of [['voice','keeper.mp3'],['fx','foley.mp3'],['reply','retorts.mp3'],['reels','memes.mp3']]){
      let task=fetch(url).then(x=>x.arrayBuffer()).then(b=>context.decodeAudioData(b)).then(b=>clips[id]=b).catch(()=>{})
      if(id==='reels')reelReady=task
      if(id==='reply')replyReady=task
    }
    score=new Audio('tide.mp3');score.loop=true
   }
   if(context.state==='suspended')context.resume().catch(()=>{})
   if(master.gain.value!==1)master.gain.value=1
   score.volume=active?.16:.08
   if(score.paused)score.play().catch(()=>{})
 }catch{}
}
function part(k,start,dur,vol=1,rate=1){
 if(!options.audio||!clips[k])return
 let node=context.createBufferSource(),amp=context.createGain(),t=context.currentTime
 node.buffer=clips[k];node.playbackRate.value=rate
 amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(vol,t+.022)
 amp.gain.setValueAtTime(vol,t+dur/rate-.065);amp.gain.linearRampToValueAtTime(0,t+dur/rate)
 node.connect(amp);amp.connect(master);node.start(t,start,dur);return node
}
function strike(hz=155,d=.13,volume=.15,detune=0){
 if(!options.audio||!context)return
 const t=context.currentTime+detune
 for(let i of [1,1.51,2.04,3.88]){
   let o=context.createOscillator(),a=context.createGain()
   o.frequency.setValueAtTime(hz*i,t)
   if(d<.32)o.frequency.exponentialRampToValueAtTime(hz*i*.64,t+d)
   a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(volume/i,t+.004)
   a.gain.exponentialRampToValueAtTime(.0001,t+d/Math.sqrt(i))
   o.connect(a);a.connect(master);o.start(t);o.stop(t+d+.02)
 }
}
function knock(answer=false){
 strike(answer?111:169,.198,.19);strike(answer?127:161,.22,.053,.066)
 ring=.83
}
function rumble(){part('fx',5.28,2.56,.78,.75);strike(45,1.8,.18)}
function chime(idx){strike([277,370,494][idx],1.57,.135)}
function silence(){
 speaking++
 if(voice)try{voice.stop()}catch{}
 voice=null
}
function say(cue,time=3.9,source='The house'){
 if(u)u.therapy=0
 silenceReel()
 silence();let serial=speaking,line=cue
 if(typeof cue==='number'){
   let [s,e,text]=lines[cue];line=text
   let play=()=>{if(serial===speaking&&active&&!panel)voice=part('voice',max(0,s-.15),e-s+.41,1.26)}
   if(clips.voice)play()
   else if(options.audio)timer(.52,play)
   time=max(time,e-s+.47)
 }
 $('words').innerHTML='<small>'+source+'</small>'+line;captionEnd=clock+time
}
function ticker(text,d=1.7){txt('echo',text);echoEnd=clock+d}
function toggleAudio(){
 options.audio=!options.audio
 if(options.audio)soundOn()
 else{silence();if(score)score.pause();if(master)master.gain.value=0}
 audioIcon();save()
}
function audioIcon(){
 $('audio').innerHTML=ico(options.audio?'audio':'mute')
 let a=options.audio?'Mute':'Enable sound';$('audio').title=a+' (V)';$('audio').setAttribute('aria-label',a)
}
function clearInput(){
 keys={};look=pad=null;joyX=joyY=turnGoal=0;$('pad').firstElementChild.style.transform=''
}
function dialog(label,heading,body,actions,esc){
 $('panel').className='';silenceReel();if(u)u.therapy=0
 panel=esc||actions[0][1];clearInput();silence()
 if(document.pointerLockElement)document.exitPointerLock()
 if(score)score.volume=.07
 $('modal').hidden=false
 $('panel').innerHTML='<div class="tag">'+label+'</div><h2 id="heading">'+heading+'</h2>'+body+'<div class="actions"></div>'
 let zone=$('panel').lastElementChild
 for(let [name,fn] of actions){
   let el=document.createElement(typeof fn==='string'?'a':'button')
   if(!zone.children.length)el.className='primary'
   el.textContent=name
   if(typeof fn==='string')el.href=fn
   else el.onclick=fn
   zone.append(el)
 }
 $('panel').scrollTop=0;zone.firstChild.focus({preventScroll:true})
}
function resume(){
 if(panel){silence();silenceReel()}
 panel=false;$('modal').hidden=true
 if(score&&options.audio)score.volume=active?.16:.08
 clearInput();idle=0
}
function how(){
 const back=active?pause:resume
 dialog('Field guide','How to play',
 '<p>Find your sister. Trust the objective at the top. The house, its map and its signs all have reasons to lie.</p><p><b>WASD</b> to walk. <b>Drag</b> to look, or press <b>L</b> for mouse look. Use <b>Q</b> to turn around. Arrows also move and turn. Hold <b>Shift</b> to run.</p><p>Face a nearby object and <b>click</b> or press <b>E</b>. <b>M</b> shows the map, <b>H</b> gives a hint and <b>Esc</b> pauses. On touchscreens, use the left pad, swipe to look and tap a prompt.</p><p><b>R</b> talks back. <b>F</b> steals words and rewrites the room. <b>B</b> calls Red, your balloon. Tease the narrator with three different replies before the last room for a secret ending. Find four sealed letters. Your first knock pattern matters. Progress saves in this browser.</p><p><b>Graphics</b> adjusts automatically. Choose Smooth for lighter rendering or Detail for the highest resolution.</p>',
 [['Got it',back],['Graphics · '+preset,()=>{changeGraphics();how()}],['Gentle mode · '+(options.easy?'On':'Off'),()=>{options.easy=!options.easy;save();how()}],['Reduced motion · '+(options.still?'On':'Off'),()=>{options.still=!options.still;save();how()}]],
 back)
}
function pause(){
 if(!active||changing)return
 save()
 dialog(chapters[g.room],'Paused',
 '<p>'+goal()+'</p><p>'+g.notes.length+' of 4 letters found · '+g.mistakes+' mistakes</p><p>'+(stored?'Saved in this browser.':'Progress lasts until you close this page.')+'</p>',
 [['Resume',resume],['Graphics · '+preset,()=>{changeGraphics();pause()}],['Meme mix',mixPanel],['Field guide',how],['Letters',journal],['Get a hint',hint],['Title screen',home]],resume)
}
function journal(){
 let body=g.notes.map(i=>'<p><b>'+chapters[i]+'</b><br>'+letters[i]+'</p>').join('')||'<p>Look for small cream envelopes with a red wax seal. Look in the gallery, library, skywalk and music room.</p>'
 dialog('Your sister','Letters',body,[['Back',pause]],pause)
}
function editions(){
 dialog('Earlier games','The other houses','<p>Each game keeps a separate save. Revisit the illustrated journey or the original three-door puzzle.</p>',
 [['The House Above the Clouds','worlds.html'],['Three doors','classic.html'],['Back',resume]],resume)
}
function menus(inGame){
 $('home').hidden=inGame;$('hud').hidden=!inGame
 for(let i of ['pause','map','hint'])$(i).hidden=!inGame
 if(!inGame){$('paper').hidden=true;mapOn=false;$('map').classList.remove('active')}
}
function home(){
 if(active)save()
 active=false;resume();menus(false);delay=[];silenceReel()
 document.documentElement.classList.toggle('keeper',data.past.endings.includes(4))
 if(data.past.endings.includes(4))$('premise').innerHTML='A stranger woke up in your house.<br>Tonight, you’re the voice.'
 $('play').innerHTML=ico('play')+(data.save?'Continue':'Enter the house')
 $('new').hidden=!data.save
 txt('savetag',data.save?chapters[data.save.state.room]:data.past.runs?data.past.endings.length+' of 5 endings found':'')
 if(score)score.pause()
}
function fresh(){
 let correct=floor(Math.random()*2),seq=[0,1,2]
 for(let j=2;j>=1;j--){let k=floor(Math.random()*(j+1));[seq[j],seq[k]]=[seq[k],seq[j]]}
 if(data.past.seq===seq.join(''))seq.reverse()
 let trust=data.past.trust.map(n=>n*.5)
 return {room:0,knocks:[],seq,correct,sign:1-correct,notes:[],open:false,inv:false,crossed:false,trust,
   mistakes:0,turned:0,peek:0,step:0,heard:false,hunting:false,hx:0,hz:1,caught:0,played:false,
   shelf:false,bait:null,shortcut:false,hints:0,prior:data.past.mistakes,ringCount:0,showed:false}
}
async function start(newRun=false){
 resume()
 if(!ready){
   txt('play','Opening the house…');$('play').disabled=true
   await preload
   $('play').disabled=false
   if(loadError){
    home();dialog('Missing assets','The house is locked','<p>A texture failed to load. Reopen the game with all its files together.</p>',[['Back',resume],['Earlier games',editions]])
    return
   }
 }
 active=true;soundOn();menus(true)
 if(data.save&&!newRun){
   g=data.save.state;enter(g.room,data.save.pos)
 }else{g=fresh();enter(0)}
}
function enter(n,pos=null){
 g.room=n
 p=pos||{x:0,yaw:0,z:n===2?.68:n===3?1.63:n===0?2.55:3,pitch:.066,bob:0,roll:0}
 if(!pos){g.inv=false;g.open=false;g.shelf=false}
 delay=[];clock=0;entry=0;echoEnd=captionEnd=0;idle=foot=0
 $('black').style.opacity=0;$('risk').style.opacity=0
 mapOn=false;$('paper').hidden=true;$('map').classList.remove('active')
 changing=false;echoing=false;knocking=[];played=false;recording=false;hovering=false;walked=false;ring=0;lastKnock=-10
 txt('words','');txt('echo','');clearInput();$('use').hidden=true
 anticsEnter(n,pos);construct();setHUD();save()
 if(pos){
   if(n===3&&g.heard&&!g.open){g.wake=5;g.hunting=true}
   if(n===4&&g.played&&!g.open){playTape();return}
   say('You left in the middle of a sentence. How rude.');return
 }
 if(n===0){
   if(data.past.message)timer(.08,()=>say(data.past.message,3.1,'The last keeper'))
   else if(g.prior)timer(.2,()=>say('Last time you made '+g.prior+' '+(g.prior===1?'mistake':'mistakes')+'. I kept them all.'))
   timer(g.prior||data.past.message?4:.35,()=>{if(!knocking.length&&!g.knocks.length&&clock>captionEnd&&clock>memeUntil)say(0,2.8)})
   timer(g.prior||data.past.message?7.1:3.5,()=>{
    if(g.knocks.length||knocking.length||echoing||memeUntil>clock||clock<captionEnd||u.answered||u.friend)return
    knock(true);ticker('TAP',1.7);timer(.46,()=>{if(!g.knocks.length&&!knocking.length){knock(true);ticker('TAP   TAP',1.7)}})
    timer(1.04,()=>{if(!knocking.length&&!g.knocks.length&&clock>captionEnd&&clock>memeUntil)say(1)})
   })
 }
 if(n===1){
   let target=strongest()
   g.sign=target===0?g.correct:1-g.correct
   g.voice=target===0?1-g.correct:g.correct
   g.mapBook=target===1?1-g.correct:g.correct
   construct()
   introLine(()=>{if(!g.open&&!g.shelf)say('Pull the '+sealNames[g.voice]+' book. I’ve never lied about books.',4.5)},0)
 }
 if(n===2)introLine(()=>{if(!u.floating&&!g.inv)say(7)})
 if(n===3){
   g.bait=strongest();introLine(()=>{if(!g.heard)say(10)},0)
   g.falseNote=(g.seq[0]+1)%3;construct()
   timer(max(4.1,memeUntil+4.32),()=>{if(!g.heard&&clock>=memeUntil&&clock>=captionEnd)say(g.bait===0?'Start with the '+sealNames[g.falseNote]+'. You can trust my ear.':g.bait===1?'Your map knows the first note.':'The sign marks the first note.')})
 }
 if(n===4)timer(.25,()=>{if(!g.played&&!u.office)say(14)})
 save()
}
function nextChapter(){return g.room===1?5:g.room===5?2:g.room+1}
function next(n=nextChapter()){
 if(changing)return
 carryReel(n);changing=true;clearInput();save();silence();part('fx',5.28,2.5,.74)
 $('black').style.opacity=1
 setTimeout(()=>{enter(n)},560)
}
function strongest(){return g.trust.indexOf(max(...g.trust))}
function goal(){
 let special=trickGoal();if(special)return special
 if(g.room===0)return g.open?'Climb the stairs inside the painting.':g.knocks.length?'Look away from the painting.':'Knock on the painting at least twice.'
 if(g.room===1)return g.open?'Go through the gap in the shelves.':g.shelf?'Take your eyes off the shelves.':'Match a book to the seal behind you.'
 if(g.room===2)return g.crossed?'Leave through the glowing door.':!g.inv?'Find a way across the gap.':p.z<11.98?'Follow the red carpet on the ceiling.':'Find the bell on the far landing.'
 if(g.room===3)return g.open?'Escape through the light.':!g.heard?'Listen to the music box.':'Repeat the tune  ·  '+g.step+' / 3   ·   Watch the man.'
 return recording?'Listen to your voice on the tape.':!g.played?'Play the recording.':g.open?'Decide what to tell your sister.':'Repeat your first knock or take the exit.'
}
function setHUD(){
 trickLabels()
 txt('chapter',chapters[g.room]+'   ·   '+g.notes.length+' / 4 letters')
 txt('task',goal())
}
function hint(){
 g.hints++;save()
 const msg=trickHint()||[
 g.open?'Face the opening and walk up the carpet. Use the light at the top.':g.knocks.length?'Press Q to turn around. When the wall moves, press Q again.':'Walk straight along the red carpet with W. Face the big picture. Tap E twice quickly, then stop.',
 g.open?'Head through the centre of the bookcase and walk to the glowing door.':g.shelf?'Turn around until you hear the shelf move, then turn back.':'The seal on the back wall is the '+sealNames[g.correct]+'. Pull the matching book on the '+(g.correct===0?'left':'right')+' of the shelf, then turn away.',
 g.crossed?'Use the illuminated door on this side of the gap.':g.inv?'Follow the runner straight across. After the gap, turn to your left while upside down and ring the gold bell.':'Approach the bell on the left. Ring it. Stand on the red path overhead and cross.',
 g.open?'Walk to the glowing door behind the central instrument.':g.heard?'Play '+g.seq.map(i=>sealNames[i]).join(', ')+'. The Sun is on the left, the Moon is ahead and the Star is on the right as you enter. Look at the man to freeze him. Gentle mode stops him.':'Play the little box on the carpet in front of you. Remember its three symbols. Watch the man to stop him moving.',
 !g.played?'Play the tape on the carpet.':g.open?'Return to the painting to make your choice.':'At the painting, tap E '+g.knocks.length+' times in quick succession. Wait for a reply. The door is a different ending.'
 ][g.room]
 dialog('A truthful hint',chapters[g.room],'<p>'+msg+'</p>',[['Keep playing',resume]],resume)
}

function handleKnock(){
 if(echoing)return
 if(knocking.length>=12){ticker('TWELVE IS PLENTY');return}
 lastKnock=clock
 if(!knocking.length){silence();silenceReel();captionEnd=clock;txt('words','')}
 knocking.push(max(clock,(knocking.at(-1)??-1)+.108))
 knock();ticker('YOU   ·   '+knocking.length,.94)
}
function answer(){
 let a=knocking.map(t=>t-knocking[0]);knocking=[];echoing=true
 let first=g.room===0
 a.forEach((t,i)=>timer(t,()=>{knock(true);ticker('INSIDE   ·   '+(i+1),1.62)}))
 timer(a.at(-1)+.35,()=>{
   echoing=false
   if(first){
     if(a.length===1){say('One for you. One for me. Try a few together.');return}
     if(!g.knocks.length)g.knocks=a
     if(a.length>=4)defy()
     joke(a.length===6||a.length===7?[21]:a.length>3?[14,22,21]:[35,9],9,3)
     construct()
     if(p.z<2.3)p.bob=0
     say(a.length>=4?2:1)
   }else{
     if(a.length===g.knocks.length){
       g.open=true;construct();say(18)
       timer(4.18,()=>{if(!panel)choose()})
     }else{
       g.mistakes++;say('That wasn’t our knock. I counted '+g.knocks.length+' the first time.',4.3,'Your sister')
     }
   }
   save()
 })
}
function mistake(){
 g.mistakes++;strike(74,.8,.16);part('fx',16.03,1.42,.62)
}
function tune(){
 if(played)return
 silenceReel();pendingMeme=null;played=true;g.heard=true
 say(13,3.6);let song=[]
 g.seq.forEach((v,i)=>timer(1.1+i*1.1,()=>{
   song.push(sealNames[v]);chime(v);ticker(song.join('   ·   '),2.25)
 }))
 timer(5.6,()=>{
   played=false
   if(!g.open&&!g.hunting){g.hunting=true;g.hx=-1.1;g.hz=.85;if(u.pet)say('He wants you to throw the stick.');else say(11);g.wake=clock+4.5
     timer(3.7,()=>{if(!g.step&&g.bait===0&&!g.open&&!played)say('Play the '+sealNames[g.falseNote]+' first. I’m sure of it.')})
   }
   save()
 })
}
function readLetter(){
 const n=g.room
 g.notes.push(n);g.trust[2]+=.15
 part('fx',12.52,1.2,.43);construct();save()
 dialog('Letter '+g.notes.length+' of 4','In her handwriting','<p class="quote">“'+letters[n]+'”</p>',[['Keep the letter',resume]],resume)
}
function choose(){
 const both=g.notes.length===4&&!g.shortcut
 dialog('The painting','“Were you there?”','<p>You shut the frame to win a game of hide and seek. You told her she was alone. Then you left.</p><p>On the other side of the canvas, your sister is still holding the red string.</p>'+(both?'<p>You have both ends. You could pull her through.</p>':g.shortcut?'<p>The shortcut took the red string. You can still take her place.</p>':'<p>Four letters would tell you how to bring her back without a trade.</p>'),
 [...(both?[['Pull her through',()=>finish(3)]]:[]),['Take her place',()=>finish(2)],['Lie again',()=>finish(1)],['Step back',resume]],resume)
}
function finish(id){
 if(!active)return
 let endings=[
 ['Nobody home','The door opens onto your street. In every lit window you see a little red balloon. Tomorrow you will tell yourself you were an only child.'],
 ['The new keeper','“You were completely alone,” you tell her. The canvas goes still. Somewhere, a stranger wakes on the carpet. You hear yourself telling them the same thing.'],
 ['An honest trade','“I was here.” Her hand slips into yours. You change places. She is out in the sun. You have the whole house to yourself, and someone has just knocked.'],
 ['Two shadows','“I was here. I was scared. I’m sorry.” You pull together. The frame falls apart and two shadows stretch across the floor. By the time you reach the street, the house has lost its voice.']
 ]
 endings.push(['Out of office','You answer the red phone. The new guest hears your voice. On the wall, a man in a red scarf has just taken your place inside the frame. The house slides a payslip under the door. Zero.'])
 let [title,body]=endings[id]
 if(id===4)award(8)
 if(u.early&&!u.abandoned&&u.friend)award(4)
 data.past.last=id
 let profile=data.past
 profile.runs++;profile.mistakes=g.mistakes;profile.trust=g.trust;profile.seq=g.seq.join('')
 if(!profile.endings.includes(id))profile.endings.push(id)
 active=false;data.save=null;save();menus(false);silence();clearInput();delay=[]
 dialog('Ending '+(id+1)+' of 5',title,'<p class="quote">'+body+'</p><p>'+g.notes.length+' letters · '+g.mistakes+' mistakes · '+profile.endings.length+' endings found</p><p>The house remembered your '+g.knocks.length+' knocks. It tried to trick you with '+['its voice','the map','the signs'][g.bait||0]+'.</p>',[['Play again',()=>start(true)],['Title screen',home]],home)
 if(id===4){lineInPanel(12);document.documentElement.classList.add('keeper');return}
 part('voice',id>1?87.29:82.92,id>1?4.45:3.89,1.35)
}
function playTape(){
 recording=true;g.played=true;part('fx',16.03,1.32,.82)
 say(19,3.55,'Your voice · archived')
 timer(3.76,()=>say(15));timer(7.81,()=>say(16));timer(12.8,()=>say(17))
 // Your own rhythm returns in the last scene, including its uneven pauses.
 g.knocks.forEach((t,i)=>timer(16.45+t,()=>{knock(true);ticker('THE TAPE   ·   '+(i+1))}))
 timer(17.2+g.knocks.at(-1),()=>{recording=false;save()})
}
function interact(){
 if(!active||panel||changing)return
 soundOn()
 let o=target()
 if(!o||o.dist>o.r){
   ticker(o?'MOVE CLOSER':'FACE AN OBJECT',1)
   if(!recording&&!echoing&&!knocking.length){u.misses=clock<(u.lastMiss||0)+1?(u.misses||0)+1:1;u.lastMiss=clock;if(u.misses===4)joke([37,22,33],5)}return
 }
 idle=0;let id=o.id
 if(recording){ticker('THE RECORDING IS PLAYING',1);return}
 if(specialAction(id))return
 if(id==='knock'||id==='last'&&g.played&&!g.open){handleKnock();return}
 if(id==='note'){readLetter();return}
 if(id==='fake'){
   g.swap=((g.swap||0)+1)%7
   construct();part('fx',11.48,.45)
   say(['The original. I think.','I said still life. Would you please hold it still?','It’s a slideshow now. Are you happy?','Do you touch things in museums, too?','I’m charging admission from now on.','Last one. I mean it.','That one came with the frame.'][g.swap],3.6)
 }
 if(id==='next'){
   if(g.room===2&&!g.crossed){say('You might want to come down first.');return}
   if(g.room===3&&!g.open){say('Sing the lock to sleep.');return}
   next();return
 }
 if(id==='seal'){say('Stamped into the brass   ·   '+sealNames[g.correct],3.5,'The seal');g.inspected=true}
 if(id.startsWith('book')){
   let i=+id.at(-1)
   if(g.shelf||g.open){say('The library is already moving. Have some patience.');return}
   if(g.sign===i)g.trust[2]+=1.5
   if(g.voice===i)g.trust[0]+=1.4
   if(g.mapBook===i&&g.peek)g.trust[1]+=1.7
   if(i===g.correct){g.shelf=true;part('fx',11.48,.45);say('I can’t move the shelves with you watching me.')}
   else{mistake();say(g.mistakes===1?9:'Again? The book is starting to feel appreciated.');p.yaw=PI;p.pitch=0;g.turned++}
 }
 if(id==='nearBell'||id==='farBell'){
   if(abs(p.roll-(g.inv?PI:0))>.05)return
   if(g.crossed||id==='farBell'&&!g.inv){say('That’s quite enough bell.');return}
   g.inv=!g.inv;g.ringCount++;chime(1);strike(184,2.3,.16)
   if(id==='farBell'){g.crossed=true;say('Well done. You’ve brought the floor back.')}
   else say(g.ringCount===1?8:'The ceiling sends its regards.')
   construct()
 }
 if(id==='trap'){
   if(g.shortcut){say('No refunds.');return}
   g.trust[2]+=2
   dialog('A shortcut','Skip the bridge?','<p>The latch is tied with your sister’s red string. If you cut it, the string will be lost for the rest of this run.</p>',
    [['Keep the string',resume],['Cut it and enter',()=>{
       resume();g.shortcut=true;mistake();g.crossed=true;g.inv=false;p.roll=0;p.z=13;p.x=0;p.yaw=0;construct();say(9);save()
    }]],resume)
 }
 if(id==='tune'&&!g.open)tune()
 if(id.startsWith('chime')&&!g.open){
   if(!g.heard){say('You need a tune. Try the box on the carpet.');return}
   if(played){ticker('LISTEN FIRST');return}
   let v=+id.at(-1);chime(v)
   if(g.seq[g.step]===v){
     g.step++;construct();ticker(sealNames[v]+'   ·   '+g.step+' / 3')
     if(g.step===3){g.open=true;g.hunting=false;construct();rumble();say('Who taught you that?');joke([28,39],7);defy()}
   }else{
     if(v===g.falseNote)g.trust[g.bait]++
     g.step=0;mistake();construct();joke([34,19,12],7)
     say(v===g.falseNote?'You trusted '+['my voice','the map','the sign'][g.bait]+'. I was counting on that. Listen again.':'The box remembers. Try listening again.')
   }
 }
 if(id==='tape'){
   if(g.played){say('“You are completely alone.” I said it. He just kept repeating it.',5,'Your voice');return}
   playTape()
 }
 if((id==='leave'||id==='last')&&!g.played){say('Listen to the recording first.',3,'Your sister');return}
 if(id==='last'&&g.open)choose()
 if(id==='leave'&&g.played)dialog('The exit','Leave her here?','<p>The handle is warm. The choice will end this run.</p>',[['Go back',resume],['Leave alone',()=>finish(0)]],resume)
 save()
}
function delta(a,b){return Math.atan2(sin(a-b),cos(a-b))}
function facing(x,z){return abs(delta(Math.atan2(x-p.x,z-p.z),p.yaw))}
function target(){
 let best=Infinity,obj
 for(let o of points){
   if(g.room===1&&!g.open&&o.z>8.5)continue
   if(g.room===3&&g.open&&(o.id==='tune'||o.id.startsWith('chime')))continue
   if(g.room===1&&g.open&&o.id.startsWith('book'))continue
   if(g.room===2&&o.id==='farBell'&&p.z<12.21)continue
   if(g.room===2&&u.floating&&['nearBell','farBell','trap'].includes(o.id))continue
   if(g.room===2&&(o.id==='trap'&&g.inv||o.id==='nearBell'&&(g.crossed||g.inv)||o.id==='farBell'&&!g.inv||o.id==='note'&&g.inv||o.id==='next'&&g.inv))continue
   let dist=hypot(o.x-p.x,o.z-p.z),a=facing(o.x,o.z)
   let radius=['knock','last'].includes(o.id)?1.63:.54
   if(dist>10||a>min(1.49,.26+Math.atan(radius/max(.1,dist)))&&dist>.79)continue
   let cost=dist*.11+a+(dist<=o.r?0:3)
   if(cost<best){obj={...o,dist};best=cost}
 }
 return obj
}
function legal(x,z){
 if(abs(x)>5.39||z<.58||z>15.38)return false
 if(g.room===0&&abs(x)>1.74&&z>9.32)return false
 for(let o of blocks)if(abs(x-o.x)<o.w/2+.22&&abs(z-o.z)<o.d/2+.22)return false
 if(g.room===2&&z>3.79&&z<12.21&&(!(g.inv||u.floating&&u.lift===1)||abs(x)>1.32))return false
 if(g.room===0&&g.open&&(z>14.11||z>9.32&&abs(x)>1.75))return false
 if(g.room===0&&!g.open&&z>9.24)return false
 if(g.room===2&&g.inv&&z>14.74)return false
 if(g.room===5&&((!u.chase&&!u.trapped&&z<2.35)||(u.chase&&z<u.bedZ+.35&&!options.easy)))return false
 if(g.room===4&&z>14.18&&x<2.1)return false
 for(let o of points){
   if(o.id==='nearBell'&&g.inv||o.id==='farBell'&&!g.inv||g.inv&&['trap','next','note'].includes(o.id))continue
   if(o.id==='next'&&g.room===0)continue
   if(hypot(x-o.x,z-o.z)<.68)return false
   if(['trap','leave','next'].includes(o.id)&&abs(x-o.x)<1.34&&abs(z-o.z)<.61)return false
 }
 return true
}
function toggleMap(){
 if(!active||panel||changing)return
 mapOn=!mapOn;$('paper').hidden=!mapOn;$('map').classList.toggle('active',mapOn)
 if(mapOn){
   g.peek++;g.trust[1]+=.65
   if(g.peek===1)say(5)
   else if(g.peek===4)say('You keep looking at the map. Shall I draw you a friend?')
   joke([19,9,40])
   save()
 }
}
let nextMapDraw=0
function mapDraw(){
 let c=$('plan').getContext('2d'),u=x=>180+x*21,v=z=>355-z*19.2
 c.clearRect(0,0,360,400)
 c.strokeStyle='#d9c09b';c.lineWidth=2;c.strokeRect(u(-6),v(16),252,307)
 c.fillStyle='#ae967268'
 for(let o of blocks)c.fillRect(u(o.x-o.w/2),v(o.z+o.d/2),o.w*21,o.d*19.2)
 if(g.room===2){
   c.fillRect(54,v(12),252,154);c.clearRect(u(-1.5),v(12),63,154)
 }
 if(g.room===5){c.fillStyle='#b7795d';c.fillRect(u(-3.1),v(g.antics.bedZ),130,16)}
 function dot(x,z,r,col){
   c.fillStyle=col;c.beginPath();c.arc(u(x),v(z),r,0,7);c.fill()
 }
 for(let o of points){
   if(o.id==='note'||o.id==='mirror'||o.id==='fake'||o.id==='next'&&g.room===1&&!g.open)continue
   let advice=g.room===1&&o.id==='book'+g.mapBook||g.room===3&&g.bait===1&&o.id==='chime'+g.falseNote
   dot(o.x,o.z,advice?10:4,advice?'#ffcd58':'#dfc695')
 }
 c.save();c.translate(u(p.x),v(p.z));c.rotate(p.yaw);c.fillStyle='#f2fffd'
 c.beginPath();c.moveTo(0,-12);c.lineTo(8,8);c.lineTo(0,5);c.lineTo(-8,8);c.fill();c.restore()
 let x=g.hunting?g.hx:clamp(p.x-sin(p.yaw)*1.75+sin(clock*1.2)*.5,-5.8,5.8)
 let z=g.hunting?g.hz:clamp(p.z-cos(p.yaw)*1.75+cos(clock)*.25,.27,15.6)
 dot(x,z,6+sin(4*clock)*1.5,'#ff4642')
 txt('key',g.room===1&&!g.open?'Gold ring · book to pull':g.room===3&&g.bait===1?'Gold ring · first note':'White · you     Red · unknown')
}
function watcher(dt){
 let danger=0
 if(g.hunting&&!g.open&&!u.pet){
   let x=p.x-g.hx,z=p.z-g.hz,d=hypot(x,z)
   let seen=facing(g.hx,g.hz)<lens.angle+.1&&abs(p.pitch)<.82
   if(seen&&u.walkingGhost){award(6);u.walkingGhost=false}
   if(!options.easy&&!seen&&clock>g.wake&&!played){
     u.walkingGhost=true
     let speed=max(.44,.88-.11*g.caught)+g.step*.13
     g.hx+=x/max(.01,d)*dt*speed;g.hz+=z/max(.01,d)*dt*speed
     if(pulse<=0){strike(60,.19,.16/max(1,d/2));pulse=.45+min(.89,d*.07)}
     if(d<.92){
       mistake();g.caught++;u.walkingGhost=false;joke([12,29,32],7)
       g.hz=p.z>8?1:15;g.hx=p.x>0?-3:3;g.wake=clock+4
       $('black').style.opacity=.94;timer(.39,()=>$('black').style.opacity=0)
       if(g.step)g.step--;construct();save()
       say(g.caught===1?12:'I’ve seen you make that mistake '+g.caught+' times now.');ticker('CAUGHT   ·   '+g.step+' / 3',2)
     }
   }
   if(!options.easy)danger=clamp((5-d)/6,0,.7)*(seen?.37:1)
 }
 $('risk').style.opacity=danger
}
function changeRooms(){
 if(g.room===0&&!g.open&&g.knocks.length&&facing(0,9.77)>min(1.85,lens.angle+.9)&&!echoing){
   g.open=true;defy();rumble();construct();save();say(6)
   if(!pendingMeme)joke([39,35,9],7)
   timer(8.2,()=>{if(p.z<10&&clock>captionEnd&&clock>memeUntil&&!pendingMeme)say(3)})
 }
 if(g.room===1&&g.shelf&&!g.open&&facing(0,8.5)>min(1.68,lens.angle+.77)){
   g.open=true;defy();rumble();construct();save();say('Quiet, please. The books are sleeping.')
 }
 if(abs(delta(p.yaw,0))>2.52&&!hovering){
   g.turned++;hovering=true
   if(g.turned===2&&!g.hunting&&g.room<3&&clock>captionEnd&&clock>memeUntil&&!pendingMeme)say(4)
 }else if(abs(delta(p.yaw,0))<1)hovering=false
}
function update(dt){
 clock+=dt;entry+=dt;idle+=dt;pulse-=dt;ring=max(0,ring-dt*1.7)
 if(delay.length){
   let run=delay.filter(e=>e[0]<=clock)
   if(run.length){delay=delay.filter(e=>e[0]>clock);run.forEach(e=>e[1]())}
 }
 if(panel||!active)return
 if(knocking.length&&clock-lastKnock>.89)answer()
 if(captionEnd<clock)txt('words','')
 if(echoEnd<clock)txt('echo','')
 let k=v=>keys[v]?1:0,inv=g.inv?-1:1
 let change=clamp(turnGoal,-dt*9,dt*9)
 p.yaw+=change+inv*dt*2.25*(k('ArrowRight')-k('ArrowLeft'));turnGoal-=change
 if(abs(change)>.01)p.pitch*=.87
 p.pitch=clamp(p.pitch+inv*dt*1.33*(k('KeyI')-k('KeyK')),-1.17,1.17)
 p.roll+=clamp((g.inv?PI:0)-p.roll,-dt*4,dt*4)
 let fw=clamp(k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')-joyY,-1,1)
 let right=inv*clamp(k('KeyD')-k('KeyA')+joyX,-1,1)
 let speed=(k('ShiftLeft')||k('ShiftRight')?5:3.18)*dt/max(1,hypot(fw,right))
 let dx=(sin(p.yaw)*fw+cos(p.yaw)*right)*speed,dz=(cos(p.yaw)*fw-sin(p.yaw)*right)*speed
 let prevX=p.x,prevZ=p.z
 if(fw||right){
   let steps=max(1,Math.ceil(hypot(dx,dz)/.08))
   for(let j=0;j<steps;j++){
     if(legal(p.x+dx/steps,p.z))p.x+=dx/steps
     if(legal(p.x,p.z+dz/steps))p.z+=dz/steps
   }
   if(g.room===2&&p.z>3.68&&p.z<4.09&&fw>.4&&!g.inv&&!u.floating&&echoEnd<clock)ticker('A GAP IN THE FLOOR',1)
   foot+=hypot(dx,dz)
   if(foot>1.52){strike(83+Math.random()*15,.137,.047);foot=0}
   p.bob=.033*sin(foot*4.13);walked=true;idle=0
 }else p.bob=abs(p.bob)<.005?0:p.bob*.6
 changeRooms();watcher(dt);tickMischief(dt,hypot(p.x-prevX,p.z-prevZ)>.001,!!(fw||right))
 if(idle>32&&!g.hunting&&!u.therapy&&clock>captionEnd&&clock>memeUntil){say('Take your time. I’ve already been here for eleven years.');idle=-120}
 if(mapOn&&(clock>=nextMapDraw||clock<nextMapDraw-.05)){mapDraw();nextMapDraw=clock+1/30}
 setHUD()
 let o=target(),far=o&&o.dist>o.r
 let prompt=o?(far?'Move closer':o.name):''
 if(o&&o.id==='last'&&g.open)prompt='Answer your sister'
 if(o&&o.id==='tune'&&g.heard)prompt='Replay the tune'
 if(far&&(o.dist>6.6||!['knock','tape','tune','book0','book1','last','nearBell','farBell'].includes(o.id)))prompt=''
 if(echoing||played||recording)prompt=''
 if(nowTarget!==prompt||$('use').hidden!==!prompt){
   nowTarget=prompt;$('use').hidden=!prompt
   $('use').className=far?'far':''
   $('use').innerHTML=(far?'':'<kbd>E</kbd>')+prompt
 }
 txt('tips',!walked||entry<12?'WASD  Move    ·    Drag  Look    ·    E  Interact    ·    Q  Turn around    ·    M  Map':'Q  Turn around    ·    M  Map    ·    H  Hint    ·    Esc  Pause')
}


function turn(){if(active&&!panel)turnGoal=options.still?0:PI;if(options.still)p.yaw+=PI}
function rotate(x,y){
 if(!active||panel)return
 let factor=(g.inv?-1:1)*min(.008,4/innerWidth)
 p.yaw+=x*factor;p.pitch=clamp(p.pitch-y*factor*.8,-1.17,1.17);idle=0
}
function input(){
 for(let id of ['map','pause','hint','full'])$(id).innerHTML=ico(id)
 for(let id of ['help','versions'])$(id).innerHTML=ico(id)+$(id).textContent
 audioIcon()
 $('play').onclick=()=>{soundOn();start()}
 $('new').onclick=()=>dialog('New game','Start over?','<p>This replaces your current mansion save. Your earlier games and unlocked endings stay intact.</p>',[['Keep save',resume],['Start over',()=>start(true)]],resume)
 $('map').onclick=toggleMap;$('audio').onclick=toggleAudio;$('pause').onclick=pause;$('help').onclick=how
 $('versions').onclick=editions;$('hint').onclick=hint;$('use').onclick=interact;$('turn').onclick=turn
 if(!document.fullscreenEnabled)$('full').hidden=true
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
 $('scene').onpointerdown=e=>{
   if(!active||panel)return
   if(document.pointerLockElement){interact();return}
   if(e.pointerType==='touch')document.body.classList.add('touch')
   look={x:e.clientX,y:e.clientY,id:e.pointerId,d:0};e.target.setPointerCapture(e.pointerId)
 }
 $('pad').onpointerdown=e=>{
   let a=$('pad').getBoundingClientRect();pad={id:e.pointerId,x:a.x+a.width/2,y:a.y+a.height/2}
   $('pad').setPointerCapture(e.pointerId);movePad(e)
 }
 function movePad(e){
   let x=e.clientX-pad.x,y=e.clientY-pad.y,f=max(30,hypot(x,y))
   joyX=x/f;joyY=y/f
   $('pad').firstElementChild.style.transform='translate('+joyX*27+'px,'+joyY*27+'px)'
 }
 window.onpointermove=e=>{
   if(document.pointerLockElement){rotate(e.movementX,e.movementY);return}
   if(pad&&e.pointerId===pad.id)movePad(e)
   if(look&&e.pointerId===look.id){
     let dx=e.clientX-look.x,dy=e.clientY-look.y;look.d+=abs(dx)+abs(dy)
     rotate(dx,dy);look.x=e.clientX;look.y=e.clientY
   }
 }
 window.onpointerup=window.onpointercancel=e=>{
   if(look&&e.pointerId===look.id){let click=look.d<8;look=null;if(click&&e.type==='pointerup')interact()}
   if(pad&&e.pointerId===pad.id){pad=null;joyX=joyY=0;$('pad').firstElementChild.style.transform=''}
 }
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return
   let c=e.code
   if(panel){if(c==='Escape'&&!e.repeat)panel();return}
   if(c==='KeyV'&&!e.repeat){toggleAudio();return}
   if(!active||changing)return
   if(c==='Tab')return
   if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(c)&&e.target.matches(':focus-visible'))return
   e.preventDefault();keys[c]=true
   if(e.repeat)return
   if(c==='KeyQ')turn()
   if(c==='KeyR')talk()
   if(c==='KeyB')balloon()
   if(c==='KeyF')words()
   if(c==='KeyM')toggleMap()
   if(c==='KeyH')hint()
   if(c==='KeyJ')journal()
   if(c==='KeyL'){
     if(document.pointerLockElement)document.exitPointerLock()
     else try{$('scene').requestPointerLock()?.catch(()=>ticker('DRAG TO LOOK'))}catch{ticker('DRAG TO LOOK')}
   }
   if(c==='Escape'||c==='KeyP')pause()
   if(['KeyE','Enter','Space'].includes(c))interact()
 })
 window.onkeyup=e=>keys[e.code]=false
 window.onblur=()=>{clearInput();if(active&&!panel&&!changing)pause()}
 document.onvisibilitychange=()=>{
   if(document.hidden){if(active&&!panel)pause();if(score)score.pause()}
   else if(active)soundOn()
 }
 window.addEventListener('pagehide',()=>{if(active)save()})
 if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints)document.body.classList.add('touch')
 for(let i=0;i<58;i++){
   let node=document.createElement('i'),s=Math.random()*2.4+.8
   node.style.cssText='width:'+s+'px;height:'+s+'px;left:'+Math.random()*100+'%;top:'+Math.random()*106+'%;animation-duration:'+(6+Math.random()*15)+'s;animation-delay:-'+Math.random()*23+'s'
   $('dust').appendChild(node)
 }
}
// Select a steady render size. Sustained load can lower the budget quickly,
// but recovery requires headroom during real movement, not a cheap idle frame.
const resolutions=lens.accelerated?[.40,.50,.62,.75,.87,1]:[.32,.38,.45,.53,.61,.71,.83,1]
const graphics=['Auto','Smooth','Detail']
let preset=graphics.includes(options.graphics)?options.graphics:'Auto'
let level=startingLevel(),last=performance.now(),lastSave=0,savePending=false
let samples=0,elapsed=0,cpuMs=0,motionSamples=0,dropped=0,headroom=0,cooldown=0
function startingLevel(){
 if(preset==='Detail')return resolutions.length-1
 return preset==='Smooth'?2:4
}
function changeGraphics(){
 preset=options.graphics=graphics[(graphics.indexOf(preset)+1)%graphics.length]
 level=startingLevel();headroom=0;cooldown=0
 resize();save()
 return preset
}
function resetWindow(){samples=elapsed=cpuMs=dropped=motionSamples=0}
function resize(){
 resetWindow()
 lens.size(resolutions[level])
 if(active&&g)drawWorld(clock)
}
function qualityStep(dt,cost,moving){
 if(preset==='Detail'||dt<=0)return
 if(cooldown>0){cooldown-=dt;return}
 samples++;elapsed+=dt;cpuMs+=cost
 if(moving)motionSamples++
 if(dt>23)dropped++
 if(samples<24&&(samples<5||elapsed<520))return
 const busy=cpuMs/samples,interval=elapsed/samples
 const limited=dropped>samples*.28&&(lens.accelerated||busy>10)
 const cap=preset==='Smooth'?2:resolutions.length-1
 let target=level
 if(limited||busy>15.8){
   headroom=0
   target=max(preset==='Smooth'?0:2,level-((interval>37||busy>25)?2:1))
 }else if(motionSamples>=samples*.55&&busy<9&&interval<18.5&&dropped<=1){
   headroom+=elapsed
   if(headroom>3600){target=min(cap,level+1);headroom=0}
 }else headroom=0
 resetWindow()
 if(target!==level){
   level=target;cooldown=750
   lens.size(resolutions[level])
 }
}
function checkpoint(){
 if(savePending)return
 if(typeof requestIdleCallback==='undefined'){save();return}
 savePending=true
 requestIdleCallback(()=>{savePending=false;if(active)save()},{timeout:1000})
}
function loop(ms){
 const interval=max(0,ms-last)
 last=ms
 if(active&&!panel&&!changing){
   const start=performance.now(),x=p.x,z=p.z,yaw=p.yaw,pitch=p.pitch,roll=p.roll
   update(min(.14,interval/1000))
   if(active&&!panel){
     qualityStep(interval,previousCost,p.x!==x||p.z!==z||p.yaw!==yaw||p.pitch!==pitch||p.roll!==roll||u.chase||g.hunting)
     drawWorld(clock)
     previousCost=performance.now()-start
     if(ms-lastSave>3000){checkpoint();lastSave=ms}
   }
 }else{resetWindow();previousCost=0}
 requestAnimationFrame(loop)
}
let previousCost=0
initMischief();input();home();resize();window.addEventListener('resize',resize)
const preload=prepare().then(()=>ready=true).catch(e=>{loadError=true;console.error(e)})
requestAnimationFrame(loop)
