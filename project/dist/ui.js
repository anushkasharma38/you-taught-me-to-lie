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
const pad=x=>String(x).padStart(2,'0'),time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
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
  speaker.start(0,from,cue===0?2.03:duration)
 }catch{}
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
Object.assign(shapes,{
 zoom:'<circle cx="10" cy="10" r="7"/><path d="M15 15l7 7M6 10h8m-4-4v8"/>',
 minus:'<circle cx="10" cy="10" r="7"/><path d="M15 15l7 7M6 10h8"/>',
 spark:'<path d="M12 1Q12 12 2 12Q12 12 12 23Q12 12 22 12Q12 12 12 1Z" fill="currentColor"/>',
 frame:'<path d="M2 4h20v16H2zM3 17l6-6 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 5v7l5 2"/>',
 wind:'<path d="M3 6h12a2 2 0 1 0-2-2M2 11h17a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3"/>',
 phone:'<path d="M2 10Q2 1 12 2Q22 1 22 10L16 9V7H8V9ZM9 10v2l-5 5v4h16v-4l-5-5v-2"/><circle cx="12" cy="16" r="2"/>',
 disc:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M5 12a7 7 0 0 1 7-7m0 14a7 7 0 0 0 7-7"/>',
 chair:'<path d="M6 12V4Q12 1 18 4v8M6 19v3M18 19v3M6 14H18V10H22L20 19H4L2 10H6Z"/>',
 train:'<rect x="5" y="2" width="14" height="16" rx="3"/><path d="M5 11h14M8 15h1M15 15h1M12 3v8M8 18l-3 4m11-4 3 4"/>',
 switch:'<path d="M3 17h18v4H3zM10 17l5-10"/><circle cx="16" cy="5" r="3"/>',
 drop:'<path d="M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13Z"/>'
})
document.querySelectorAll('[data-glyph]').forEach(e=>e.outerHTML=icon(e.dataset.glyph))
