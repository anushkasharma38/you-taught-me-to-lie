'use strict'
// Timing marks in the original speech recordings. Cue order follows the soundboard.
const reactions=['',
"Money follows my brother, money follows!","Pehchaan!","Jaldi the late!","Pure desh ko pagla dunga!",
"Home from work!","Maun vrat!","Hmmmm… better do it!","NEET akhbaar!","Aayein? Baigan?",
"Just looking like a wow!","So beautiful, so elegant, just looking like a wow!","Moye Moye!",
"Ye bik gayi hai Gormint!","Control Uday, control!","Babu bhaiya, ye kya ho raha hai?",
"25 din mein paisa double!","O bhai, maaro mujhe maaro!","Thoda sa confidence hai, thoda sa overconfidence hai.",
"Aap chronology samajhiye.","Arre kehna kya chahte ho?","67!","Skibidi!","English or Spanish?",
"What the dog doin?","Bro is NOT him.","Let him cook!","It's giving...","Aura farming!","Negative aura!",
"Only in Ohio!","Main toh thak gaya bhaisahab.","Mujhe ghar jaana hai.","Ye kya bawasir bana diye ho?",
"System hang ho gaya hai.","Aaj kuch toofani karte hain.","Mereko toh aisa dhak-dhak horela hai.",
"Bhai kya kar raha hai tu?","Hum pe toh hai hi na.","Ab maza aayega na bhidu!","Arey bolna kya chahte ho?"]
const spoken=[[.55,1.95],[3.22,4.22],[5.49,7.11],[8.38,9.89],[11.16,12.79],[14.06,15.36],[16.63,18.17],[19.44,20.89],[22.16,23.61],[24.88,26.38],[27.65,30.2],[31.47,33.47],[34.74,37.38],[38.65,40.83],[42.1,44.4],[45.67,48.3],[49.57,51.51],[52.78,54.47],[55.74,58.03],[59.3,61.44]]
const comebacks=[[0.55,3.93,"Tell me. Are you afraid of spiders?"],[5.2,8.35,"You lied to me. I'm so proud."],[9.62,13.62,"Wonderful. You've made friends with a bag of air."],[14.89,17.05,"You're going the wrong way."],[18.32,21.18,"I am a load-bearing ceiling."],[22.45,25.68,"Stop stealing words from my sentences!"],[26.95,30.73,"Was that your reflection? It's getting away!"],[32,35.87,"The bedroom suffers from separation anxiety."],[37.14,40.35,"It's gaining on you! Take the next left!"],[41.62,45.43,"That's a wall. I can arrange an introduction."],[46.7,51.17,"Oh. You're back. You left her here last time."],[52.44,57.78,"You know what? Fine. You've won. I'm going on holiday."],[59.05,61.89,"Thank you for replacing me."],[63.16,68.99,"I spent three centuries training that monster. And you've made it a pet."],[70.26,75.82,"You know, sometimes I wish someone would ask how the house is doing."],[77.09,80.31,"Sorry. I thought you were the other you."]]
const medals=[
 ['Professional Idiot','Believe the wrong book three times.'],['Trust Issues','Defy ten instructions or warnings.'],
 ['Interior Designer','Move both armchairs in the gallery.'],['Are You Still There?','Stare at the same wall for 30 seconds.'],
 ['Emotional Support Balloon','Bring Red from the gallery to an ending without abandoning him.'],
 ['Unpaid Therapist','Listen to the house finish its breakdown.'],['I Can See You','Catch the watcher moving.'],
 ['Ink Thief','Rewrite the bridge, the bedroom or the watcher.'],['Out of Office','Make the house hand in its resignation.'],
 ['Bad Influence','Lie to the house and get away with it.']]
const trophyIcon='<svg viewBox="0 0 24 24"><path d="M7 3h10v7a5 5 0 1 1-10 0zM7 5H3v2a5 5 0 0 0 4 5m10-7h4v2a5 5 0 0 1-4 5M12 15v5m-5 1h10"/></svg>'
let u,memeNode,previewId=0,memeUntil=0,memeFree=0,pendingMeme=null,nextReel=null,medalTimer,inside=new Set(),
 blockedTime=0,watchWall=0,savedDirection=0,follower=null,reelReady,replyReady
const overrides={},audioFiles={}
function initMischief(){
 options.memes??=.84;options.gaps??=6;data.medals??=[];data.past.heard??=[]
 $('mix').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4" stroke-width="2.2"/></svg>Meme mix'
 $('trophy').innerHTML=trophyIcon
 $('mix').onclick=mixPanel;$('trophy').onclick=awardPanel
 $('reply').onclick=talk;$('ink').onclick=words;$('buddy').onclick=balloon
 storageForClips(s=>{let q=s.openCursor();q.onsuccess=()=>{let c=q.result;if(c){audioFiles[c.key]=c.value;c.continue()}}})
}
function award(i){
 if(data.medals.includes(i))return
 data.medals.push(i);save()
 $('win').innerHTML=trophyIcon+'<small>Achievement unlocked</small>'+medals[i][0];$('win').hidden=false
 clearTimeout(medalTimer);medalTimer=setTimeout(()=>$('win').hidden=true,3100)
}
function defy(){if(++u.defied>=10)award(1)}
function awardPanel(){
 if(changing)return
 dialog('Trophy shelf · '+data.medals.length+' / '+medals.length,'Achievements',
 '<div class="list">'+medals.map(([a,b],i)=>'<div class="row '+(data.medals.includes(i)?'earned':'')+'">'+trophyIcon+'<div>'+a+'<small>'+(data.medals.includes(i)?'Unlocked · ':'')+b+'</small></div></div>').join('')+'</div>',[['Back',resume]],resume)
 $('panel').className='wide'
}
// Optional clips are private to the browser. No upload.
function storageForClips(fn){
 try{
  let q=indexedDB.open('listeningHouseClips',1)
  q.onupgradeneeded=()=>q.result.createObjectStore('clips')
  q.onsuccess=()=>{let db=q.result;fn(db.transaction('clips','readwrite').objectStore('clips'));db.close()}
 }catch{}
}
function silenceReel(){
 if(memeNode)try{memeNode.stop()}catch{}
 memeNode=null;previewId++;$('reel').hidden=true;memeUntil=0
}
function mixPanel(){
 soundOn()
 const close=()=>{silenceReel();resume();if(!active&&score)score.pause()}
 const rows=reactions.slice(1).map((s,j)=>'<button class="row" data-line="'+(j+1)+'"><span>'+String(j+1).padStart(2,'0')+'</span>'+s+'<small class="type">'+(audioFiles[j+1]?'Local':j<20?'FX':'Voice')+'</small></button>').join('')
 dialog('Meme mix · 40 reactions','Soundboard',
 '<div class="mixline"><label for="mixVolume">Volume</label><input id="mixVolume" type="range" min="0" max="100" value="'+round(options.memes*100)+'"><output id="volVal">'+round(options.memes*100)+'%</output><button id="rate"></button><button id="enable"'+(options.audio?' hidden':'')+'>Enable sound</button></div>'+
 '<div class="list">'+rows+'</div><p id="sample">Tap to play. FX pairs a caption with a sound effect. Voice uses a fresh spoken take.</p>'+
 '<input type="file" hidden accept="audio/*" id="custom">',[['Done',close],['Use my clip',()=>{$('custom').click()}],['Restore cue',reset]],close)
 let choice=1
 $('panel').className='wide'
 const label=()=>txt('rate',options.gaps===3?'Chaos':options.gaps===6?'Balanced':'Occasional')
 $('enable').onclick=()=>{if(!options.audio)toggleAudio();$('enable').hidden=true;notice('Sound on. Choose a reaction to play.')}
 label();$('rate').onclick=()=>{options.gaps=options.gaps===3?6:options.gaps===6?12:3;label();save()}
 $('mixVolume').oninput=e=>{options.memes=Number(e.target.value)/100;txt('volVal',e.target.value+'%');if(!options.memes)silenceReel();save()}
 const selected=()=>$('panel').querySelector('[data-line="'+choice+'"]')
 function notice(s){if($('sample'))txt('sample',s)}
 function reset(){
   delete overrides[choice];delete audioFiles[choice];storageForClips(s=>s.delete(choice))
   selected().lastElementChild.textContent=choice<=20?'FX':'Voice'
   notice('Restored reaction '+choice+'.');silenceReel()
 }
 for(let b of $('panel').querySelectorAll('[data-line]'))b.onclick=()=>{
   selected().classList.remove('on');choice=Number(b.dataset.line);b.classList.add('on')
   notice(!options.audio?'Tap Enable sound, then select a line.':!options.memes?'Turn up the volume.':'Selected '+choice+' · Use my clip replaces this cue on this device.')
   soundOn();playCue(choice,true)
 }
 $('custom').onchange=async e=>{
   const file=e.target.files[0],id=choice
   if(!file)return
   if(!context){notice('Turn on sound first.');return}
   if(file.size>12*1024*1024){notice('Choose a short recording under 12 MB.');return}
   try{
     let buf=await context.decodeAudioData(await file.arrayBuffer())
     audioFiles[id]=file;overrides[id]=buf;storageForClips(s=>s.put(file,id))
     if($('sample')&&choice===id){selected().lastElementChild.textContent='Local';notice('Using the first six seconds of your recording.');playCue(choice,true)}
   }catch{notice('Choose a playable MP3, OGG or WAV recording.')}
 }
}
async function playCue(i,preview=false){
 silenceReel()
 let ticket=previewId,d=2.25
 if(options.audio&&options.memes&&context){
  if(audioFiles[i]){
   try{
     if(!overrides[i])overrides[i]=await context.decodeAudioData(await audioFiles[i].arrayBuffer())
     if(ticket!==previewId)return
     clips.local=overrides[i];d=min(6,clips.local.duration)
     if(d>.1)memeNode=part('local',0,d,options.memes)
   }catch{}
  }
  if(!memeNode&&i>=21){
    let [s,e]=spoken[i-21];d=e-s+.55
    if(!clips.reels&&reelReady)await reelReady
    if(ticket!==previewId)return
    memeNode=part('reels',s-.21,d,options.memes*.94)
  }
  if(!memeNode){
   let effects=[[11.46,.41,1.24],[14.08,.71,1.17],[12.56,.76,1.48],[16.1,.66,.85],[11.46,.49,.72]]
   let [t,len,rate]=effects[i%5]
   memeNode=part('fx',t,len,1.12*options.memes,rate)
   strike(i%2?108+i*9:350+i*6,.18,.13*options.memes)
   strike(i%3?74:612,.18,.10*options.memes,.12)
  }
 }
 if(!preview&&active&&!panel){
   let node=$('reel');node.innerHTML='<span>✦</span>'+reactions[i];node.hidden=false
   memeUntil=clock+max(2.1,d+.08);memeFree=clock+max(options.gaps,d+.5)
   if(!data.past.heard.includes(i))data.past.heard.push(i)
   u.shown.push(i);if(u.shown.length>35)u.shown.shift()
 }
}
function joke(bag,ttl=6,priority=2){
 if(!options.memes||recording||played||changing||u.office)return
 if(pendingMeme&&pendingMeme.until>clock&&pendingMeme.priority>priority)return
 let id=bag.find(i=>!data.past.heard.includes(i))||bag.find(i=>!u.shown.includes(i))||bag.find(i=>!u.shown.slice(-4).includes(i))
 if(id)pendingMeme={id,until:clock+ttl,priority}
}
function carryReel(n){
 nextReel=null
 if(!options.memes||n===4||n===6)return
 const remain=memeUntil-clock
 if(remain>.56)nextReel={remain:remain-.56}
 else if(pendingMeme&&pendingMeme.until>=clock&&memeFree<clock+1.2)nextReel={id:pendingMeme.id}
}
function introLine(action,after=.35){
 const ticket=speaking
 timer(max(after,memeUntil+.16),()=>{
   if(ticket===speaking&&!played&&!recording&&!echoing&&!knocking.length&&clock>=captionEnd&&clock>=memeUntil)action()
 })
}
function reelTick(){
 if(memeUntil&&clock>=memeUntil)silenceReel()
 if(!options.memes||recording||played){pendingMeme=null;return}
 if(pendingMeme&&clock>pendingMeme.until)pendingMeme=null
 if(!pendingMeme||clock<memeFree||clock<captionEnd+.13||echoing||knocking.length||panel)return
 let i=pendingMeme.id;pendingMeme=null;playCue(i)
}
function quip(i){
 const [s,e,line]=comebacks[i]
 say(line,max(2.75,e-s+.37));lineInPanel(i)
}
function lineInPanel(i){
 let [s,e]=comebacks[i],ticket=speaking
 const play=()=>{if(ticket===speaking)voice=part('reply',s-.19,e-s+.51,1.13)}
 if(!clips.reply&&replyReady)replyReady.then(play);else play()
}
function specialDialog(label,title,content,buttons){
 dialog(label,title,content,buttons,resume);$('panel').className='choices'
}
function lockedAction(){
 if(!active||panel||changing)return true
 if(played||knocking.length||echoing||recording||g.room===6){
   ticker(recording||played?'LISTEN FIRST':'ONE THING AT A TIME');return true
 }
 return false
}
function talk(){
 if(lockedAction())return
 soundOn()
 if(!u.answered){
   specialDialog('The house is listening','Afraid of spiders?',
    '<p class="quote">“Tell me. Are you afraid of spiders?”</p><p>Choose what to admit. The house changes the room to match your answer.</p>',
    [['Yes · tell the truth',()=>answerFear(true,false)],['No · lie',()=>answerFear(false,true)],['Yes · lie',()=>answerFear(true,true)],['No · tell the truth',()=>answerFear(false,false)]])
   lineInPanel(0);return
 }
 const list=['Good.','Who asked?','You’re literally a ceiling.','I know what you did.']
 specialDialog('Talk back · '+u.retorts.length+' / 4','“Wrong way.”',
  '<p>“You’re going the wrong way.”</p><p>'+(u.retorts.length<3?'Patience left · '+(3-u.retorts.length)+' replies':'Your narrator is applying for leave.')+'</p>',
  list.map((text,i)=>[(u.retorts.includes(i)?'✓ ':'')+text,()=>{
    resume()
    if(u.retorts.includes(i)){say('You’ve used that one. Do you need a minute?');joke([20,40]);return}
    u.retorts.push(i);defy()
    if(i===0){say(g.room<=1?'Fine. I shall label the wrong book for you.':'I was hoping you’d say that.');u.reveal=true;construct()}
    if(i===1){say('The chair did. You never listen to the chair.');u.chairTalk=true}
    if(i===2)quip(4)
    if(i===3){u.copyKind=true;say('Then you know why the reflection keeps pointing.')}
    if(u.retorts.length===3)timer(4.3,()=>{if(!recording&&!played)ticker('RESIGNATION PENDING  ·  REACH THE FINAL GALLERY',4)})
    joke(u.retorts.length===4?[4,22]:[[39,7],[40,20],[25,17],[38,14]][i],7);save()
  }]).concat([['Hear him out',()=>{resume();quip(14);u.therapy=clock+5.72}],['Back',resume]]))
 lineInPanel(3)
}
function answerFear(yes,lie){
 resume();u.answered=true;u.swarm=yes;u.lied=lie
 if(lie){award(9);defy();quip(1);u.copyKind=true}
 else say(yes?'Eight legs. No manners. I think you’ll get along.':'A suspiciously quick answer. I’ll be watching.')
 if(yes){u.spiderRoom=g.room;u.spiderEnd=clock+17}
 else u.suspicious=true
 if(g.room===1)construct()
 joke(yes?[36,9]:[18,25],7);save()
}
function balloon(){
 if(lockedAction())return
 if(!u.friend){
   u.friend=true;u.early=g.room===0;u.left=false;u.cold=false
   if(!u.words.includes('FLOATING'))u.words.push('FLOATING')
   quip(2);joke([24,10],7);ticker('FLOATING   ·   STOLEN FROM THE BALLOON',3);save();return
 }
 if(u.key==='stolen'){
   u.key='held';say('It finally coughed up the key. Balloons shouldn’t cough.');joke([1,16]);save();return
 }
 if(u.cold||u.left){
   u.left=u.cold=false;u.angry=clock+2.2
   say('It came back. It would like an apology.');joke([37,24]);save();return
 }
 specialDialog('Companion','Red, the balloon',
  '<p>'+ (g.hunting&&!u.pet?'Red trembles every time the watcher gets close.':'Red is trying to look innocent.')+'</p><p>He lent you the word <b>FLOATING</b>. Use it at the broken bridge.</p>',
  [['Give him a pat',()=>{resume();u.heart=clock+2.7;strike(544,.15,.09);joke([10,28,11]);save()}],
   ['Leave him here',()=>{resume();u.left=u.abandoned=true;u.angry=clock+3;u.abandonTime=clock;say('You’ve upset the balloon. That’s a new low.');joke([37,13]);save()}],['Back',resume]])
}
function words(){
 if(lockedAction())return
 let n=g.room,source=['FLOATING','HARMLESS','FLOATING','HARMLESS','HARMLESS','SLEEPY'][n]
 let target=n===5?'bedroom':n===3?'watcher':n===2?'bridge':null
 if(n===0&&u.words.includes('FLOATING'))source='HARMLESS'
 if(n===1&&u.words.includes('HARMLESS'))source='SLEEPY'
 const quote={FLOATING:'This balloon is <b>FLOATING</b>.',HARMLESS:'The man in the hat is <b>HARMLESS</b>.',SLEEPY:'This chapter makes me <b>SLEEPY</b>.'}
 const need={bridge:'FLOATING',bedroom:'SLEEPY',watcher:'HARMLESS'}[target]
 const done=n===5?u.sleep:n===3?u.pet:u.floating
 let extra=target?'<div class="slot">THE '+target.toUpperCase()+' IS '+(done?'<b>'+need+'</b>':'<s>'+({bridge:'BROKEN',bedroom:'HUNGRY',watcher:'HOSTILE'})[target]+'</s> <b>?</b>')+'</div>':'<p>Keep a word now. You can put it into a different sentence later.</p>'
 let buttons=[]
 if(target&&!done&&u.words.includes(need)&&!(n===2&&(g.inv||g.crossed))&&!(n===3&&g.open))buttons.push(['Write '+need,()=>rewrite(need)])
 if(!u.words.includes(source))buttons.push(['Steal '+source,()=>{
   u.words.push(source);defy();save();resume();words();lineInPanel(5)
 }])
 buttons.push(['Back',resume])
 specialDialog('Words · '+(u.words.join('  /  ')||'Empty pocket'),target?'The '+target:'Stolen words',
 '<p class="quote">“'+quote[source].replace('<b>'+source+'</b>',u.words.includes(source)?'______':'<b>'+source+'</b>')+'”</p>'+extra+
 (n===5&&!done?'<p>A sleepy bedroom can barely keep up.</p>':'')+
 (target&&done?'<p>The new sentence is holding.</p>':''),buttons)
}
function rewrite(k){
 resume();defy();award(7);strike(177,.26,.19);part('fx',12.52,1.2,.65)
 if(k==='SLEEPY'){u.sleep=true;say('My bedroom is asleep. Very funny.');joke([6,31])}
 if(k==='HARMLESS'){u.pet=true;quip(13);joke([24,26],10)}
 if(k==='FLOATING'){u.floating=true;u.lift=0;say('My bridge! You’ve changed the sentence.');joke([26,35],7);construct()}
 save()
}

function anticsEnter(n,pos){
 u=g.antics=Object.assign({retorts:[],defied:0,wrong:0,chairs:[],words:[],mirrorTime:0,bedZ:.9,losses:0,shown:[]},g.antics||{})
 data.past.heard??=[];data.medals??=[]
 watchWall=blockedTime=0;inside.clear();pendingMeme=null
 let carry=nextReel;nextReel=null
 if(carry?.remain){memeUntil=carry.remain;memeFree=carry.remain+max(1,options.gaps-2)}
 else{silenceReel();memeFree=.8;if(carry?.id)playCue(carry.id)}
 follower=null;u.therapy=0;u.angry=0;u.heart=0;u.abandonTime=0;u.misses=0
 u.spiderEnd=u.spiderRoom===n?14:0
 if(n===5&&!pos){p.z=5.12;p.yaw=PI;p.pitch=.019}
 if(n===6&&!pos){p.z=2.5;p.yaw=0}
 if(n===4&&u.retorts.length>=3&&!u.office){u.office=true;u.drop=0}
 $('tricks').hidden=n===6
 if(n===5&&!u.trapped&&!pos)introLine(()=>{if(!u.chase)quip(7)})
 if(n===6){
   introLine(()=>say('Answer the phone. Someone just woke up on the carpet.',4.8,'First shift'))
   function ringPhone(){
     for(let t of [0,.16,.32,.48])strike(686,.14,.042,t)
     timer(4,ringPhone)
   }
   timer(.36,ringPhone)
 }
 if(n===0&&!pos){
   if(data.past.last===0||data.past.last===1)timer(8.9,()=>{if(!g.knocks.length&&!knocking.length&&clock>captionEnd&&clock>memeUntil)quip(10)})
   timer(12,()=>{if(!u.answered&&!g.knocks.length)ticker('R   ·   THE HOUSE HAS A QUESTION',3.2)})
 }
}
function specialAction(id){
 if(id.startsWith('chair')){
   if(!u.chairs.includes(id))u.chairs.push(id)
   if(u.chairs.length===2)award(2)
   u[id]=!u[id];construct();part('fx',5.28,1,.71,1.35)
   say(u.chairTalk?'Yes, I asked. Now put me back.':'Do you rearrange the furniture everywhere you go?',3,u.chairTalk?'The chair':'The house')
   joke([33,13,22]);save();return true
 }
 if(id==='mirror'){
   if(!u.seenMirror){u.seenMirror=true;u.copy=true;u.mirrorTime=.01;quip(6);joke([2,25,9])}
   else{quip(15);joke([11,10,28])}
   save();return true
 }
 if(id==='alarm'){startChase();return true}
 if(id==='job'){
   specialDialog('A door marked “paid leave”','Take his job?',
   '<p>“Fine. You’ve won. I’m going on holiday.”</p><p>The office is a separate ending. Your sister is still waiting inside the painting.</p>',
   [['Enter the office',()=>{resume();next(6)}],['Stay here',resume]])
   return true
 }
 if(id.startsWith('seat')){
   say(id==='seat1'?'Reserved for the last voice. On holiday indefinitely.':'Reserved for the next voice. You’re late.',3.8,'A small brass plaque');return true
 }
 if(id==='phone'){
   specialDialog('A new player has arrived','You’re the voice.',
   '<p class="quote">“Hello? Is anyone there?”</p><p>The desk has one switch. Whatever you tell this stranger will be the first message in your next run.</p>',
   ['You’re completely alone.','Knock twice. Then turn around.','Don’t trust the balloon.'].map(s=>[s,()=>{data.past.message=s;finish(4)}]))
   return true
 }
 if(id==='next'&&g.room===5){
   if(!u.trapped){ticker('TRAP THE BEDROOM FIRST');return true}
   if(u.key==='stolen'){ticker('B   ·   ASK RED FOR THE KEY',2);joke([1,16,37]);return true}
 }
 if(id==='next'&&g.room===3&&g.open&&u.friend&&!u.cold&&!u.brave){
   u.cold=true;u.brave=true
   say('He won’t cross the threshold. Call him back or go on without him.',4,'Red')
   ticker('B   ·   COMFORT RED',2.9);joke([32,6]);return true
 }
 if(id==='next'&&u.cold){u.cold=false;u.abandoned=true;u.left=true}
 if(id==='fake'){joke(g.swap===3?[22]:[11,10,27,28],7);defy()}
 if(id==='note')joke([8,19,27])
 if(id==='seal')joke([19,7])
 if(id==='nearBell'){joke([30,15,35],7);defy()}
 if(id==='farBell')joke([28,18,39])
 if(id==='trap')joke([16,1])
 if(!g.shelf&&!g.open&&id==='book'+(1-g.correct)){
   if(++u.wrong>=3)award(0)
   joke([29,17,34,12],7)
 }
 if(!g.shelf&&!g.open&&id==='book'+g.correct){
   if(+id.at(-1)!==g.sign)defy()
   joke([26,19,28],7)
 }
 return false
}
function startChase(){
 if(u.trapped||u.chase)return
 u.chase=true;u.bedZ=.82;u.chaseClock=0;u.lastRattle=0;u.callout=false
 rumble();joke(u.losses?[3,31,36]:[35,36,3],6,3);construct();save()
 ticker('TURN  ·  RUN PAST THE GOLD STRIPE',3)
}
function onPlate(){return abs(p.x)>2.04&&p.z>11.45}
function chase(dt){
 if(!u.chase&&!u.trapped&&p.z>6.3)startChase()
 if(!u.chase)return
 u.chaseClock+=dt
 let speed=u.sleep?.98:options.easy?1.08:max(1.31,2.27-u.losses*.23)
 if(u.chaseClock>1.6){
   u.bedZ+=dt*(onPlate()?max(speed,3):speed)
   if(u.bedZ-u.lastRattle>.85){u.lastRattle=u.bedZ;strike(71,.2,.105);strike(103,.19,.061,.1)}
 }
 if(!u.callout&&u.bedZ>5&&clock>=memeUntil){u.callout=true;if(!onPlate())quip(8)}
 let ahead=p.z-u.bedZ
 if(!onPlate()&&!options.easy&&ahead<1.28){
   u.losses++;u.bedZ=.82;u.chase=false
   p.x=0;p.z=5.12;p.yaw=PI;p.pitch=0
   mistake();construct();joke([32,17,12,31],7,3)
   say('You’ve been put to bed. Try the gold squares on either side.',4.2)
   save();return
 }
 if(u.bedZ>=10.75){
   u.bedZ=10.75
   if(onPlate()){
     u.trapped=true;u.chase=false;u.key=u.friend&&!u.left?'stolen':'held'
     g.open=true;defy();rumble();construct();save();$('risk').style.opacity=0
     say(u.key==='stolen'?'The bedroom dropped a key. Your balloon has stolen it.':'The bedroom is under house arrest. Take the key and go.')
     joke(u.key==='stolen'?[1,16,37]:[39,28,5],7);return
   }
 }
 if(echoEnd<clock)ticker(onPlate()?'HOLD HERE   ·   '+max(0,Math.ceil((10.75-u.bedZ)/3)):'BEDROOM   ·   '+max(0,round(ahead))+' m',.23)
 $('risk').style.opacity=onPlate()||options.easy?0:clamp((4-ahead)/5,0,.59)
}
function trickGoal(){
 if(g.room===5){
   if(u.trapped)return u.key==='stolen'?'Ask Red for the stolen key.':'Leave through the glowing door.'
   if(!u.chase)return 'Wake the bedroom. Keep an escape route.'
   return onPlate()?'Hold the gold plate until the bars drop.':'Run down the carpet. Dodge onto either gold plate!'
 }
 if(g.room===4&&u.office&&u.drop===1&&!g.played)return 'Take the office door on the left or play the tape.'
 if(g.room===6)return 'Pick up the ringing phone at the desk.'
 if(g.room===2&&u.floating&&!g.crossed)return 'Cross your new bridge.'
 if(g.room===3&&u.pet&&!g.open&&g.heard)return 'Repeat the tune  ·  '+g.step+' / 3   ·   He’s friendly now.'
 if(g.room===3&&u.cold)return 'Comfort Red with B or leave him behind.'
 return ''
}
function trickHint(){
 if(g.room===5)return u.trapped?'Head to the far doorway. If Red has the key, press B or tap Get key first.':'Press E to wake the bed, Q to turn around, then hold W. Past the gold line, move sideways with A or D onto either glowing square. Stay there until the gate shuts. Steal SLEEPY with F to slow the bedroom.'
 if(g.room===4&&u.office&&!g.played)return 'The office door on the left leads to a secret ending. Play the tape straight ahead to stay on your sister’s trail.'
 if(g.room===6)return 'Walk forward to the desk. Use E on the red phone, then pick what the next player will hear.'
 if(g.room===2&&u.floating)return 'Walk straight along the red runner to the glowing gate.'
 if(g.room===3&&u.cold)return 'Your balloon is afraid. Press B before you enter the doorway to reassure him.'
 if(g.room===3&&!g.open&&g.heard&&u.pet)return 'Play '+g.seq.map(i=>sealNames[i]).join(', ')+'. Get close to each instrument. The watcher can’t hurt you.'
 return ''
}
const proximity={leave:[32,5],trap:[37,16,1],mirror:[2,27,11],fake:[10,11],chair0:[27,24],chair1:[28,13],nearBell:[7,14],tune:[23,6],seal:[19,9],last:[36,7],book0:[18,9],book1:[20,8],knock:[35,36,2]}
const doorLines=[[39,35,7],[36,32,35],[30,5,28],[32,36],[35],[39,5,28]]
function tickMischief(dt,moving,walking){
 if(g.room===5)chase(dt)
 if(u.mirrorTime>0&&u.mirrorTime<4.6)u.mirrorTime+=dt
 if(u.therapy&&clock>u.therapy){u.therapy=0;award(5)}
 if(g.room===2&&u.floating){
   u.lift=min(1,u.lift+dt*.76)
   if(!g.crossed&&p.z>12.22){g.crossed=true;construct();save()}
 }
 if(u.left&&clock-u.abandonTime>5){u.left=false;u.angry=clock+3;joke([37,24])}
 if(u.friend){
   const sc=(g.inv?-1:1)*min(1.05,Math.tan(lens.angle)*1.16)
   const x=p.x+sin(p.yaw)*1.6-cos(p.yaw)*sc,z=p.z+cos(p.yaw)*1.6+sin(p.yaw)*sc
   if(!follower)follower={x,z}
   if(!u.cold&&!u.left){
     follower.x+=clamp(x-follower.x,-6*dt,6*dt)
     follower.z+=clamp(z-follower.z,-6*dt,6*dt)
   }
 }
 if(u.pet&&g.hunting){
   let x=p.x-g.hx,z=p.z-g.hz,r=hypot(x,z)
   if(r>2.38){g.hx+=x/r*dt*2.38;g.hz+=z/r*dt*2.38}
 }
 if(!u.office&&g.room===4&&u.retorts.length>=3&&!recording){u.office=true;u.drop=0}
 if(u.office&&g.room===4&&u.drop<1&&!recording){
   if(!u.drop)quip(11)
   u.drop+=dt*.5
   if(u.drop>=1){u.drop=1;rumble();construct();ticker('A NEW DOOR HAS FALLEN   ·   OFFICE',3);save()}
 }
 if(!played&&!recording&&g.room!==6){
   for(let o of points){
     let d=hypot(p.x-o.x,p.z-o.z),door=['next','trap','leave'].includes(o.id)
     if(o.id==='next'&&((g.room===5&&!u.trapped)||(g.room===3&&!g.open)))continue
     if(g.room===1&&g.open&&o.id.startsWith('book'))continue
     if(d<(door?4.55:2.95)&&facing(o.x,o.z)<(door?.77:1.15)&&!inside.has(o.id)){
       inside.add(o.id)
       let quips=o.id==='next'?doorLines[g.room]:proximity[o.id]
       if(quips)joke(quips,door?7:5.4,door?2:1)
     }
     if(d>5.8)inside.delete(o.id)
   }
   if(!moving&&walking)blockedTime+=dt
   else blockedTime=0
   if(blockedTime>2.8){blockedTime=-10;quip(9);joke([37,33,34])}
   if(!moving&&!walking&&abs(delta(p.yaw,savedDirection))<.036&&(abs(p.x)>4.32||p.z<1.5||p.z>14.32)){
     watchWall+=dt;if(watchWall>=30)award(3)
   }else{watchWall=0;savedDirection=p.yaw}
 }
 if(g.room===3&&!u.pet&&g.hunting&&hypot(g.hx-p.x,g.hz-p.z)<3.5&&!u.panic){
   u.panic=true;joke([36,14,32])
 }
 if(u.suspicious&&g.room===1&&!u.scanned&&clock>5&&clock>captionEnd&&clock>memeUntil&&!g.shelf&&!g.open){
   u.scanned=true;say('No spiders, you said. I’ve asked the shelves to keep an eye on you.')
 }
 if(u.copy&&g.room===1&&!u.pointed&&!g.open&&!g.shelf&&clock>2.3&&clock>echoEnd){
   u.pointed=true;ticker('YOUR REFLECTION POINTS TO THE '+sealNames[u.copyKind?g.correct:1-g.correct].toUpperCase(),3.1)
 }
 reelTick()
}
function trickLabels(){
 let label=(id,key,str,on)=>{
   if($(id).dataset.label!==str){$(id).dataset.label=str;$(id).innerHTML='<kbd>'+key+'</kbd>'+str}
   $(id).classList.toggle('lit',!!on)
 }
 label('buddy','B',u.key==='stolen'?'Get key':u.cold?'Comfort Red':u.friend?'Red':'Balloon',u.key==='stolen'||u.cold)
 label('reply','R',!u.answered?'Talk back':'Retorts '+u.retorts.length+'/4',!u.answered)
 let alt=g.room===5&&!u.sleep||g.room===3&&!u.pet&&!g.open||g.room===2&&!g.crossed&&!g.inv&&!u.floating
 label('ink','F',alt?'Rewrite':'Steal words',alt)
}
