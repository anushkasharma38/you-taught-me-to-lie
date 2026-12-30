'use strict'
const {worlds,net,mix,dist,roads}=Atlas
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const scene=$('scene'),dust=$('dust'),brush=dust.getContext('2d')
let viewZoom=0,pan=null,drag=null,camera={x:0,y:0,s:1,angle:0},tipIndex=-1,lastTime=0,fly=null,echo=null
let hero,ghost,holdKey='',route=[],walkingTo=-1,cycle=0,locatorState='',walked=0
// A jointed paper traveler. The scarf is a cubic ribbon anchored to the collar.
function puppet(node){
 node.innerHTML=`<svg viewBox="0 0 140 155" fill="none" stroke-linejoin="round">
 <ellipse cx="64" cy="140" rx="32" ry="6" fill="#221324" opacity=".34"/>
 <ellipse cx="47" cy="138" rx="44" ry="3" fill="#372031" opacity=".18"/>
 <g class="facing">
 <g class="legs" stroke-linecap="round">${[0,1].map(i=>'<g><path stroke="'+(i?'#242331':'#161925')+'" stroke-width="9"/><path stroke="#130e1a" stroke-width="8"/><path stroke="#855033" stroke-width="3"/></g>').join('')}</g>
 <g class="body">
 <path d="M65 53L88 50L106 80L99 87L77 72Z" fill="#212534"/>
 <g class="light"><path d="M94 94Q101 66 108 94" stroke="#382520" stroke-width="2"/><path d="M94 94H108L106 111H96Z" fill="#ffd064" stroke="#48271b" stroke-width="2"/><path d="M92 94L97 88H105L110 94ZM94 109H108L110 114H92Z" fill="#543421"/><circle cx="101" cy="102" r="4.7" fill="#fffed1"/><circle cx="101" cy="101" r="10" fill="#ffb334" opacity=".32"/></g>
 <path class="ribbon" fill="#d82e20" stroke="#83161e" stroke-width="1"/>
 <path class="tail" fill="#93202a"/>
 <path d="M58 43C50 53 44 81 25 100Q43 111 67 106L83 105L96 101L84 46Z" fill="#182632" stroke="#101524" stroke-width="2"/>
 <path d="M69 49L83 49L94 98L77 103Z" fill="#38515a"/>
 <path d="M34 98Q66 109 93 96M80 55L87 90" stroke="#c8964c" stroke-width="2"/>
 <path d="M57 42L84 51L45 87L21 88Q51 72 57 42" fill="#c32b23"/>
 <path d="M87 54L58 79" stroke="#ac6d35" stroke-width="4"/>
 <rect x="39" y="68" width="28" height="24" rx="4" fill="#5a3222" stroke="#2b1516" stroke-width="2" transform="rotate(10 52 81)"/>
 <path d="M40 67L69 72L66 81L52 84L39 77Z" fill="#9b5730" stroke="#4a281e" stroke-width="2"/><circle cx="53" cy="79" r="2.6" fill="#ffe4a2"/>
 <g class="arm"><path d="M66 55L60 74L73 85" stroke="#12202c" stroke-width="12" stroke-linecap="round"/><path d="M68 86L75 78" stroke="#c18c49" stroke-width="3"/></g>
 <path d="M48 43Q53 29 52 14L65 9Q86 -1 95 22Q102 37 84 48L64 54Z" fill="#ae1f23" stroke="#671827" stroke-width="1.8"/>
 <path d="M52 14L43 8Q44 38 54 40L80 46L76 31Q80 12 93 19Q82 0 65 9Z" fill="#e64024"/>
 <path d="M54 13Q80 -2 93 21" stroke="#ff9360" stroke-width="2.5"/>
 <path d="M77 42Q67 20 90 18Q107 41 83 45Z" fill="#111825"/><path d="M87 27v6M94 26v5" stroke="#ffeba0" stroke-width="2.8" stroke-linecap="round"/>
 <path d="M51 40Q73 48 91 42L88 53Q63 59 49 49Z" fill="#fa4524" stroke="#8a1320" stroke-width="1.5"/><path d="M55 43Q72 48 87 44" stroke="#ffa34a" stroke-width="2"/><path d="M79 50l4 5-4 5-4-5Z" fill="#f5c67d"/>
 </g></g></svg>`
 const part=k=>node.querySelector('.'+k)
 const body=part('body'),facing=part('facing'),light=part('light'),arm=part('arm'),ribbon=part('ribbon'),tail=part('tail'),legs=[...part('legs').children]
 let dir=1
 return function(p,t,phase=0,moving=false,look=0){
  if(look)dir=look
  let s=p[2]/140,bob=moving?2*Math.cos(2*phase):Math.cos(t*.003)*1.25
  node.style.transform='translate('+p[0]+'px,'+p[1]+'px) rotate('+(p[3]||0)+'deg) scale('+s+')'
  facing.setAttribute('transform',dir<0?'translate(140 0) scale(-1 1)':'')
  body.setAttribute('transform','translate(0 '+bob+') rotate('+(moving?5:0)+' 70 90)')
  light.setAttribute('transform','rotate('+(moving?Math.cos(phase)*18:3*Math.cos(t*.003))+' 100 83)')
  arm.setAttribute('transform','rotate('+(moving?-Math.cos(phase)*25:0)+' 66 55)')
  const a=Math.sin(t*.005)*7,b=Math.sin(t*.005+2)*10,c=moving?-12:4
  ribbon.setAttribute('d','M55 42C25 '+(39+a)+' 17 '+(65+b)+' -20 '+(52+c+a)+'L-12 '+(65+c+a)+' Q9 '+(72+b)+' 27 '+(59+a)+'T55 50Z')
  tail.setAttribute('d','M59 46Q30 '+(48+b)+' -4 '+(72+a+c)+'L6 '+(76+a+c)+'Q28 '+(55+b)+' 61 51Z')
  legs.forEach((group,i)=>{
   const f=phase+Math.PI*i,offset=(i?1:-1)*7,step=moving?Math.cos(f)*18:offset,lift=moving?Math.max(0,Math.sin(f))*13:0
   const foot=70+step,ankle=136-lift
   group.children[0].setAttribute('d','M'+(70+offset*.55)+' 92L'+(70+step*.55+lift*.8)+' '+(114-lift*.42)+'L'+foot+' '+ankle)
   group.children[1].setAttribute('d','M'+foot+' '+(ankle-9)+'v9h8')
   group.children[2].setAttribute('d','M'+(foot-4)+' '+(ankle-8)+'h8')
  })
 }
}
hero=puppet($('actor'));ghost=puppet($('spectre'))
const particles=Array.from({length:96},()=>[Math.random(),Math.random(),Math.random(),Math.random()*7])
function resize(){
 dust.width=innerWidth;dust.height=innerHeight
 locatorState='';pan=null
 frameCamera(1,true)
}
function dimensions(){
 const w=innerWidth,h=innerHeight,mobile=h>=w
 if(mode==='home'){
  const s=mobile?Math.max(w/1672,h/1220):Math.max(w/1672,h/941)
  return {x:mobile?w*.5-(996-836)*s:w*.5,y:mobile?h*.537:h*.5,s,angle:0}
 }
 let s=Math.min(w/1672,h/934)
 if(mobile)s=Math.max(w/1672,Math.min(w/635,(h-260)/941))
 const turn=r?.inverted?Math.PI:0,rev=turn?-1:1
 if(viewZoom===1)s*=1.52
 if(viewZoom===2||looping)s=Math.min(w/1672,(h-(mobile?265:92))/941)
 const cx=w/2,cy=mobile?h*.502:h*.5
 const opening=mode==='play'&&r.n===0&&r.pos[0]===856&&r.stage===0&&mobile&&viewZoom===0
 const f=pan||(opening?[608,470]:mode==='play'?r.pos:[836,470])
 const dx=Math.max(0,(1672*s-w)*.5),dy=Math.max(0,(941*s-(mobile?h-290:h))*.5)
 return {x:cx-clamp((f[0]-836)*s*rev,-dx,dx),y:cy-clamp((f[1]-470.5)*s*rev,-dy,dy),s,angle:turn}
}
function frameCamera(dt,snap=false){
 const target=dimensions(),k=data.still||snap||drag?.moved?1:1-Math.exp(-dt*.009)
 for(const f of ['x','y','s','angle'])camera[f]+=(target[f]-camera[f])*k
 const {x,y,s,angle}=camera
 scene.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'rad) scale('+s+') translate(-836px,-470.5px)'
 const size=clamp(s*54,innerWidth<820?35:40,55)
 scene.style.setProperty('--inv',size/48/s);scene.style.setProperty('--unflip',-angle+'rad')
 if(mode==='play'){
  const has=s*1672>innerWidth+90&&!looping
  const key=has?'show':'off'
  if(locatorState!==key){
   locatorState=key
   $('locator').innerHTML=has?'<button aria-label="Pan left">❮</button><button aria-label="Pan right">❯</button>':''
   Array.from($('locator').children).forEach((b,i)=>b.onclick=()=>{const sign=(r.inverted?-1:1)*(i?1:-1);pan=[clamp(836+(innerWidth/2-x)/s*(r.inverted?-1:1)+sign*innerWidth*.65/s,0,1672),470]})
  }
  if(tipIndex>=0)positionTip(tipIndex)
 }
}
function screen(pt){
 const x=pt[0]-836,y=pt[1]-470.5,a=camera.angle
 return [camera.x+camera.s*(x*Math.cos(a)-y*Math.sin(a)),camera.y+camera.s*(x*Math.sin(a)+y*Math.cos(a))]
}
function local(x,y){
 const a=-camera.angle,u=(x-camera.x)/camera.s,v=(y-camera.y)/camera.s
 return [836+u*Math.cos(a)-v*Math.sin(a),470.5+u*Math.sin(a)+v*Math.cos(a)]
}
function positionTip(i){
 const p=w.objects[i],pt=screen([p[1],p[2]])
 $('tip').style.left=clamp(pt[0],94,innerWidth-94)+'px';$('tip').style.top=Math.max(40,pt[1]-36)+'px'
}
function clearTip(){tipIndex=-1;$('tip').textContent='';$('guide').innerHTML=''}
function traceLine(points,col='#fff2b0',stroke=4,dash='5 12'){
 const d=points.map(p=>p.slice(0,2).join(',')).join(' ')
 return '<polyline points="'+d+'" stroke="#241622" stroke-width="'+(stroke+3)+'" stroke-opacity=".55" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/><polyline points="'+d+'" stroke="'+col+'" stroke-width="'+stroke+'" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'
}
function tip(i){
 if(mode!=='play'||busy||looping||menu)return
 tipIndex=i;positionTip(i)
 $('tip').textContent=label(i)
 if(r.n===4&&!r.bridge&&i<2)return
 $('guide').innerHTML=traceLine([r.pos,...roads(r).route(r.pos,w.objects[i][0])])
}
function zoom(){
 if(looping||busy)return
 viewZoom=innerHeight>=innerWidth?[2,0,1][viewZoom]:viewZoom===0?1:0
 pan=null;$('zoom').innerHTML=icon(viewZoom===1?'minus':'zoom');clearTip()
}
$('zoom').onclick=zoom
function stage(){
 cycle=0;pan=drag=null;route=[];walked=0;holdKey='';walkingTo=-1;viewZoom=0
 clearTip();$('zoom').innerHTML=icon('zoom');$('pins').innerHTML=''
 $('land').src=w.art;$('haze').style.backgroundImage='url('+w.art+')'
 $('spectre').hidden=true;echo=null
 if(mode==='play'&&g.past?.[r.n]?.visits?.length){
  const old=g.past[r.n]
  echo={pos:w.points[0],index:0,route:[],visits:old.visits,phase:0,wait:1400}
 }
 frameCamera(1,true)
}
function setDestination(id){
 if(walkingTo>=0)$('pin'+walkingTo)?.classList.remove('dest')
 walkingTo=id
 if(id>=0)$('pin'+id)?.classList.add('dest')
}
function stopWalking(){
 route=[];setDestination(-1);holdKey='';clearTip()
}
function walkTo(index,destination,manual=false){
 if(mode!=='play'||busy||looping||menu)return
 clearTip()
 if(!manual)holdKey=''
 if(r.n===4&&!r.bridge&&(index===0||index===1)){
  notice('Touch the lily pond first. It holds the missing bridge.','Traveler');return
 }
 pan=null
 const dest=index>=0?w.objects[index][0]:destination
 route=roads(r).route(r.pos,dest)
 setDestination(index)
 if(index>=0){
  const o=w.objects[index]
  fly={x:o[1],y:o[2],age:0}
 }else fly={x:destination[0],y:destination[1],age:0}
 if(!manual)$('guide').innerHTML=traceLine([r.pos,...route],'#ffe39f',3,'2 13')
 document.activeElement?.blur()
}
function stepDirection(key){
 const d={a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[key],flip=r.inverted?-1:1
 if(!d)return
 const n=roads(r),close=n.project(r.pos)
 let best=-.06,target
 for(const [i,j] of n.edges){
  const a=w.points[i],b=w.points[j]
  let points=[]
  if(dist(a,r.pos)<2)points=[b]
  else if(dist(b,r.pos)<2)points=[a]
  else if(close.i===i&&close.j===j)points=[a,b]
  for(const p of points){
   const score=flip*((p[0]-r.pos[0])*d[0]+(p[1]-r.pos[1])*d[1])/Math.max(.01,dist(p,r.pos))
   if(score>best&&score>.065){best=score;target=p}
  }
 }
 if(target){holdKey=key;pan=null;clearTip();route=[target];setDestination(-1)}
}
function travel(p,points,amount){
 let length=0,dir=0
 while(points.length&&amount>0){
  const end=points[0],d=dist(p,end)
  if(Math.abs(end[0]-p[0])>.3)dir=Math.sign(end[0]-p[0])
  if(d<=amount){p=end;amount-=d;length+=d;points.shift()}
  else{p=mix(p,end,amount/d);length+=amount;break}
 }
 return {p,length,dir}
}
function go(t,dt){
 const live=mode==='play'&&!menu&&!busy&&!looping
 const moving=live&&route.length>0
 if(moving){
  const f=travel(r.pos,route,dt*(holdKey?.29:.50))
  r.pos=f.p;cycle+=f.length*6.28/(r.pos[2]*.68);walked+=f.length
  if(walked>r.pos[2]*.42){walked=0;foot()}
  if(f.dir)r.dir=f.dir
  if(!route.length){
   const id=walkingTo;setDestination(-1);clearTip()
   if(id>=0)interact(id)
   else if(holdKey)stepDirection(holdKey)
   if(!route.length)checkpoint()
  }
 }
 const h=mode==='home'
 if(mode!=='end')hero(h?[1003,760,innerHeight>innerWidth?169:206]:r.pos,t,cycle,moving,h?1:r.dir)
 if(live&&echo){
  echo.wait-=dt
  if(echo.wait<0){
   $('spectre').hidden=false
   if(!echo.route.length&&echo.index<echo.visits.length){
    let id=echo.visits[echo.index++]
    if(w.objects[id]&&visiblePin(id)&&!(r.n===4&&!r.bridge&&id<2))echo.route=roads(r).route(echo.pos,w.objects[id][0])
   }
   if(echo.route.length){
    const f=travel(echo.pos,echo.route,dt*.29)
    echo.pos=f.p;echo.phase+=f.length*.085
    ghost(f.p,t,echo.phase,true,f.dir)
    if(!echo.route.length)echo.wait=1600
   }else $('spectre').hidden=true
  }
 }
}
function animate(t){
 requestAnimationFrame(animate)
 if(t-lastTime<15)return
 const dt=Math.min(64,t-lastTime);lastTime=t
 if(mode==='play'&&!menu&&!busy&&!document.hidden){g.seconds+=dt/1000;advance(dt)}
 const time=data.still?0:t
 go(time,dt);frameCamera(dt)
 brush.clearRect(0,0,dust.width,dust.height)
 if(!data.still)for(const [x,y,k,z] of particles){
  const down=mode==='play'&&[1,2,4].includes(r.n)
  const j=(y+1+(down?1:-1)*(time*(.000014+.000022*k)%1))%1
  const u=x*dust.width+Math.sin(time*.0008+z)*34,v=j*dust.height
  brush.globalAlpha=Math.sin(j*Math.PI)*(.52+.38*Math.cos(z+time*.002))
  brush.fillStyle=down&&r.n!==2?'#ff9572':w.tint
  brush.beginPath();brush.ellipse(u,v,.5+k*2.5,.55+k*(down?1:1.7),z+t*.001,0,Math.PI*2);brush.fill()
 }
 brush.globalAlpha=1
 if(fly&&mode==='play'){
  const [x,y]=screen([fly.x,fly.y]);fly.age+=dt
  brush.lineWidth=2;brush.strokeStyle='rgba(255,239,171,'+Math.max(0,1-fly.age/560)+')';brush.beginPath();brush.arc(x,y,6+fly.age*.078,0,Math.PI*2);brush.stroke()
  if(fly.age>560)fly=null
 }
}
function nearest(){
 let d=Infinity,i=-1
 w.objects.forEach((o,j)=>{if(!visiblePin(j))return
  const m=dist(r.pos,w.points[o[0]]);if(m<d){i=j;d=m}})
 return i
}
const vp=$('viewport')
vp.addEventListener('pointerdown',e=>{
 if(mode!=='play'||looping||busy||menu||e.target.closest('button'))return
 drag={x:e.clientX,y:e.clientY,start:local(innerWidth/2,innerHeight/2),moved:false}
 vp.setPointerCapture(e.pointerId)
})
vp.addEventListener('pointermove',e=>{
 if(!drag||busy||menu)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>7)drag.moved=true
 if(drag.moved){
  const sign=r.inverted?-1:1
  pan=[clamp(drag.start[0]-sign*dx/camera.s,0,1672),clamp(drag.start[1]-sign*dy/camera.s,0,941)]
 }
})
vp.addEventListener('pointercancel',()=>drag=null)
vp.addEventListener('pointerup',e=>{
 const d=drag;drag=null;if(!d||d.moved||busy||menu||looping)return
 const pt=local(e.clientX,e.clientY)
 const hit=w.objects.findIndex((o,i)=>visiblePin(i)&&dist([o[1],o[2]],pt)<65)
 if(hit>=0)return walkTo(hit)
 const closest=roads(r).project(pt)
 if(closest.d<120)walkTo(-1,closest.point)
 else notice('Tap a path to walk, or a glowing mark to interact.','Traveler')
})
window.addEventListener('resize',resize)

