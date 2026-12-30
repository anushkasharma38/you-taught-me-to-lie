'use strict'
const {texture,quad,halo}=lens
const artNames=['world0.webp','world1.webp','world2.webp','world3.webp','world4.webp','world5.webp','world6.webp','atlas.webp','objects.webp','props.webp']
async function prepare(){
 await Promise.all(artNames.map(async(src,n)=>{
   let im=new Image(); im.src=src;await im.decode()
   if(n<7)texture('art'+n,1024,512,c=>c.drawImage(im,0,0,1024,512))
   else for(let j=0;j<4;j++){
     const key=(n===7?['wall','wood','rug','tile']:n===8?['guest','balloon','books','border']:['chair','glass','bed','desk'])[j]
     texture(key,512,512,c=>{
       let w=im.width/2,h=im.height/2
       c.drawImage(im,(j%2)*w+3,(j>>1)*h+3,w-6,h-6,0,0,512,512)
       if(n===9||n===8&&j!==2){
         let raw=c.getImageData(0,0,512,512),p=raw.data
         for(let i=0;i<p.length;i+=4){
           if(n===9){
             if(min(p[i],p[i+1],p[i+2])>224)p[i+3]=0
             else if(j===1&&p[i+1]>p[i]*1.24&&p[i+1]>p[i+2]*1.28)p[i+3]=0
           }else if(j===3?p[i+1]>p[i]*1.12&&p[i+1]>p[i+2]*1.4:min(p[i],p[i+1],p[i+2])>170&&max(p[i],p[i+1],p[i+2])-min(p[i],p[i+1],p[i+2])<44)p[i+3]=0
         }
         c.putImageData(raw,0,0)
       }
     })
   }
 }))
 await document.fonts.ready
 extraTextures()
 for(let name of ['WRONG WAY','ALARM','OFFICE','RUN','SLEEPY','BROKEN','FLOATING','ESCAPE','EXIT','STAFF ONLY','STILL LIFE','MIRROR','DO NOT RING','THIS WAY','RETURN','FORGET','HOME','LISTEN','RECORD','SILENCE']){
   plaque(name,'#341418')
 }
 for(let name of seals)plaque(name,'#09272d',true)
 texture('letter',256,128,(c,w,h)=>{
  c.fillStyle='#fdf0c7';c.fillRect(0,0,w,h);c.lineWidth=5;c.strokeStyle='#965339'
  c.beginPath();c.lineTo(0,0);c.lineTo(w/2,h*.75);c.lineTo(w,0);c.stroke()
  c.fillStyle='#be1d1c';c.beginPath();c.arc(128,83,24,0,7);c.fill()
 })
 texture('light',256,512,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#df9161');g.addColorStop(.5,'#fff8c8');g.addColorStop(1,'#f8c17c');c.fillStyle=g;c.fillRect(0,0,w,h)
 })
}
function plaque(name,color,square=false){
 texture(name,square?256:512,square?256:128,(c,w,h)=>{
   c.fillStyle=color;c.fillRect(0,0,w,h);c.strokeStyle='#965a34';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10)
   c.strokeStyle='#f3c584';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24)
   c.fillStyle='#ffe1a1';c.textAlign='center';c.textBaseline='middle'
   c.font=square?'165px serif':(name.length>7?'62':'78')+'px Novel,serif'
   c.fillText(name,w/2,h*.52,w-42)
 })
}
const seals=['☀','☾','✦'],sealNames=['Sun','Moon','Star'],gold='#dea554',dark='#2c1611',bronze='#946036'
let lights=[],blocks=[],points=[],sky,glitter=[],beams=[]
const billboard=(k,x,y,z,w,h,angle=0,t=1,l=1,v=1)=>{
 let dx=w/2*cos(angle),dz=w/2*sin(angle)
 quad(k,[x-dx,y+h/2,z-dz],[x+dx,y+h/2,z+dz],[x+dx,y-h/2,z+dz],[x-dx,y-h/2,z-dz],t,v,l)
}
function flat(k,x,y,z,w,d,t=1,v=1,l=1){
 quad(k,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],t,v,l)
}
function box(k,x,y,z,w,h,d,l=1,n=1,m=1){
 let dim=l<0?l:l*.75
 billboard(k,x,y,z-d/2,w,h,0,n,l,m);billboard(k,x,y,z+d/2,w,h,PI,n,l,m)
 for(let s of [-1,1])billboard(k,x+s*w/2,y,z,d,h,-s*PI/2,1,dim,m)
 flat(k,x,y+h/2,z,w,d,1,1,l<0?l:l*1.19);flat(k,x,y-h/2,z,w,d,1,1,dim)
}
function frame(x,y,z,w,h,n,a=0,shine=.9){
 let dx=sin(a),dz=-cos(a)
 billboard('art'+n,x,y,z,w*.8,h*.8,a,1,-shine)
 billboard('border',x+.015*dx,y,z+.015*dz,w,h,a,1,.78)
}
function pillar(x,z,y=0,h=6){
 box('wood',x,y+h/2,z,.43,h,.43,.85)
 for(let a of [0,.19,h-.3,h-.11])box(a===0||a===h-.11?'wood':gold,x,y+.065+a,z,.58,.13,.58)
 for(let s of [-1,1])billboard(bronze,x+s*.14,y+h/2,z-.218,.034,h-.55)
}
function lamp(x,y,z){
 box(dark,x,y,z,.19,.94,.19)
 box('light',x,y,z,.25,.52,.25,-1.3)
 for(let a of [-.3,.3])box(gold,x,y+a,z,.34,.074,.34)
}
const ambient=[[.29,.44,.52],[.30,.37,.47],[.9,.81,.68],[.18,.33,.49],[.55,.20,.21],[.52,.23,.27],[.24,.47,.5]]
function lightAt(p,l){
 const [x,y,z]=p,level=g.room
 let tint=ambient[level]
 let r=tint[0],b=tint[2],j=tint[1]
 for(let [u,v,w,power] of lights){
   let f=power/(.9+(x-u)**2+(y-v)**2+(z-w)**2)
   r+=f*1.1;j+=f*.69;b+=f*.37
 }
 let a=l*clamp((6-abs(x))*.24+.58,.44,1)*clamp(min(z,16-z)*.35+.66,.5,1)
 return [r*a,j*a,b*a]
}
function roomShell(){
 const n=g.room
 for(let x=-5;x<=5;x+=2)for(let z=1;z<16;z+=2){
   if(n===2&&z>4&&z<12)continue
   flat('tile',x,0,z,2,2,1,1,.87)
   if(n!==4)flat(n===2?'tile':'wood',x,6,z,2,2)
 }
 for(let s of [-1,1]){
   for(let z=1;z<16;z+=2){
     if(n===2||n===4)continue
     let k=n===1?'books':'wall'
     billboard(k,s*6,3.25,z,2,5,-s*PI/2,1,1,2)
     billboard('wood',s*5.97,.58,z,2,1.16,-s*PI/2,2,1.15)
     if(z%4===1)pillar(s*5.7,z)
     if(z%4===3&&n!==1)frame(s*5.79,2.9,z,3.11,2.6,(z+(s<0?2:0)+n+(n===0&&z===7?(s<0?g.swap||0:g.reflect?6:0):0))%7,-s*PI/2,.76)
   }
   if(n!==2&&n!==4){
     for(let y of [1.14,5.63])box(gold,s*5.84,y,8,.16,.095,16)
     box('wood',s*5.81,5.88,8,.4,.25,16,1,1)
   }
 }
 for(let x=-5;x<=5;x+=2){
   if(n!==2&&n!==4){
     billboard(n===1?'books':'wall',x,3,0,2,6,PI,1,1,2)
     billboard('wood',x,.56,.02,2,1.12,PI,2)
     billboard('wall',x,3,16,2,6,0,1,1,2)
   }
 }
 if(n!==2)for(let z=1;z<16;z+=2)flat('rug',0,.008,z,2.48,2,1,1,1.23)
 if(n!==2&&n!==4)for(let z of [1,5,9,13])box('wood',0,5.82,z,12,.38,.48,1,6)
 for(let [x,y,z] of lights)lamp(x,y,z)
}
function stand(x,z,inv=false){
 let y=inv?6:0,s=inv?-1:1
 box('wood',x,y+s*.53,z,.61,1.06,.61)
 for(let h of [.09,1.06])box(gold,x,y+s*h,z,.8,.11,.8)
}
function gate(x,z,open=false,sign='STAFF ONLY'){
 for(let s of [-1,1])pillar(x+s*1.17,z,0,3.55)
 box(gold,x,3.54,z,2.93,.16,.57)
 billboard(sign,x,3.23,z-.24,2.05,.55,0,1,-1)
 if(open){billboard('art'+[0,1,2,6,3][g.room],x,1.46,z,2.1,3,0,1,-1.22);beams.push([x,1.55,z-.04])}
 else{
   box('wood',x,1.48,z,2.04,2.95,.21,1,2,2)
   box(gold,x+.63,1.34,z-.18,.135,.22,.19)
 }
}
function stair(x,z,y,s,n,w,h=.18,d=.35){
 for(let i=0;i<n;i++){
    let a=y+i*h,b=z+s*i*d
    box('wood',x,a+h/2,b,w,h+.01,d)
    flat('rug',x,a+h+.011,b,w*.74,d,1,.16,1.25)
    box(gold,x,a+h,b-s*d*.5,w,.028,.025)
    for(let k of [-1,1]){
       let r=x+k*(w/2-.06),z0=b-s*d/2,z1=b+s*d/2
       box('wood',r,a+.49,b,.078,1,.078)
       for(let e of [-1,1])quad(bronze,[r+e*.058,a+1-h/2,z0],[r+e*.058,a+1+h/2,z1],[r+e*.058,a+.91+h/2,z1],[r+e*.058,a+.91-h/2,z0])
       quad(gold,[r-.058,a+1-h/2,z0],[r+.058,a+1-h/2,z0],[r+.058,a+1+h/2,z1],[r-.058,a+1+h/2,z1])
    }
 }
}
function item(id,name,x,z,y=1.45,r=2.18,extra={}){
 points.push({id,name,x,z,y,r,...extra})
}
function obstacle(x,z,w,d){blocks.push({x,z,w,d})}
function gallery(){
 for(let s of [-1,1]){
   for(let k=0;k<2;k++){
     let x=s*(3+k*2)
     billboard('wall',x,3,10,2,6,0,1,1,3)
     billboard('wood',x,.58,9.98,2,1.16,0,2)
     frame(x,2.06+k*.52,9.91,1.55,1.31+k*.4,k+(s<0?1:3))
     frame(x,4.52-k*.12,9.9,1.22,.9,(k+(s<0?5:1))%7)
   }
   pillar(s*2.22,9.76);obstacle(s*4,10,4.35,.36)
   if(s<0)item('fake','Inspect “Still Life”',-5.59,7,2.51,2.35)
   billboard(s<0?'STILL LIFE':'MIRROR',s*5.74,1.38,7,1.76,.39,-s*PI/2,1,-.94)
 }
 billboard('wall',0,5.14,10,4,1.72,0,2)
 if(!g.open){
   frame(0,2.17,9.8,4.28,4.38,0,0,1.02)
   obstacle(0,10,4,.45)
   item('knock','Knock on the painting',0,9.71,1.82,2.9)
 }else{
   billboard('STAFF ONLY',0,4.08,9.76,2.8,.55,0,1,-1)
   item('next','Climb through',0,14.93,3.24,2.3)
 }
 stair(0,10.65,0,1,11,3.7)
 billboard('art1',0,3.78,15.2,4.1,3.8,0,1,-1.18)
 beams.push([0,3.18,15.08])
 if(!g.knocks.length){
   stair(0,2.07,0,-1,6,3.5,.26,.35);frame(0,3.32,.15,4.25,3.8,3)
 }else frame(0,2.3,.18,3.4,2.6,2,PI)
}
function archive(){
 for(let s of [-1,1]){
   let x=s*3.7
   box('books',x,3,8.5,4.6,6,1.05,1.08,2,3)
   obstacle(x,8.5,4.6,1.05)
   let idx=s<0?0:1
   billboard(seals[idx],x,1.84,7.93,1.35,1.35,0,1,-1)
   item('book'+idx,'Pull the '+sealNames[idx]+' book',x,7.83,1.8,2.55)
   for(let k of [1,5])box(gold,x,k,7.94,4.6,.048,.07)
   for(let z of [3.7,12.2]){
     box('books',s*4.85,1.82,z,2.3,3.64,.76,1,1,2)
     obstacle(s*4.85,z,2.3,.76)
   }
 }
 if(!g.open){
   box('books',0,3,8.5,2.82,6,1.05,1.12,1,3)
   obstacle(0,8.5,2.82,1.05)
   if(u.reveal)billboard('WRONG WAY',g.correct===0?3.7:-3.7,3.04,7.93,2.45,.55,0,1,-1)
   else billboard('THIS WAY',g.sign===0?-3.7:3.7,3.04,7.93,2,.48,0,1,-1)
 }else billboard('STAFF ONLY',0,4.66,8.38,2.8,.72,0,1,-1)
 billboard(seals[g.correct],0,1.85,.16,1.75,1.75,PI,1,-1.22)
 item('seal','Read the brass seal',0,.25,1.81,2.36)
 gate(0,15.5,true,'HOME')
 item('next','Enter the bedroom',0,15.3,1.55,2.36)
}
function bell(x,z,inv){
 let y=inv?6:0,s=inv?-1:1
 stand(x,z,inv)
 for(let i=0;i<7;i++){
   let w=.59-.062*i
   box(i===1?bronze:gold,x,y+s*(1.18+i*.06),z,w,.068,w,1.56)
 }
 box('light',x,y+s*1.64,z,.14,.105,.14,-1.3)
}
function bridge(){
 for(let s of [-1,1]){
   for(let z of [1,4,12,15])pillar(s*5.65,z,-4,14)
   stair(s*8,2,s>0?-1:1,1,18,3,.35,.6)
   stair(s*10,15,4,-1,18,3,.35,.6)
   for(let y of [-3,8])box('wood',s*9,y,8,2,.4,17)
   for(let z of [4,12]){
     box(gold,s*3.61,.64,z,4.76,.13,.13)
     box(bronze,s*3.61,.29,z,4.76,.52,.10)
   }
 }
 for(let j=0;j<4;j++){
   flat('tile',0,6,5+2*j,3.1,2,1,1,1.22)
   flat('rug',0,5.99,5+2*j,1.9,2,1,1,1.3)
   for(let s of [-1,1])box(gold,s*1.55,5.92,5+2*j,.12,.18,2)
 }
 bell(-1.95,3.36,false);bell(2.7,13.9,true)
 billboard('DO NOT RING',-1.95,.72,3.03,1.46,.4,0,1,-1)
 billboard('DO NOT RING',2.7,5.28,13.58,1.46,.4,PI,1,-1)
 item('nearBell','Ring the brass bell',-1.95,3.21,g.inv?4.5:1.5,2.65)
 item('farBell','Ring the upside-down bell',2.7,13.73,g.inv?4.48:1.48,2.75)
 gate(3.07,3.54,false,'EXIT');item('trap','Take the shortcut',3.07,3.24,1.56,2.43)
 gate(0,15.45,g.crossed,'HOME');item('next','Enter the music room',0,15.18,1.5,2.3)
}
const stations=[[-4.1,7.05],[0,12.16],[4.1,7.05]]
function musicRoom(){
 if(!g.open){stand(0,5.42);box("wood",0,1.34,5.42,.79,.42,.47);box(gold,0,1.59,5.42,.87,.062,.56);billboard("LISTEN",0,1.35,5.16,.68,.23,0,1,-1);item("tune","Play the music box",0,5.15,1.55,2.45)}
 if(g.bait===2&&!g.open){let [x,z]=stations[g.falseNote];billboard("THIS WAY",x,2.74,z,2,.55,0,1,-1)}
 for(let i=0;i<3;i++){
   let [x,z]=stations[i];stand(x,z)
   billboard(seals[i],x,1.75,z,1.18,1.18,0,1,g.seq.slice(0,g.step).includes(i)?-1.68:-.94)
   item('chime'+i,'Play the '+sealNames[i],x,z,1.63,2.61)
 }
 for(let s of [-1,1])frame(s*3.6,3.4,15.83,4,3.5,s<0?2:6,0,.65)
 gate(0,15.42,g.open,'SILENCE')
 item('next','Follow the whisper',0,15.2,1.56,2.35)
}
function endRoom(){
 for(let s of [-1,1]){
   stair(9*s,1,-2,1,22,3.5,.34,.7)
   for(let z of [1,6,11,15])pillar(s*5.7,z,-4,13)
   for(let j=0;j<4;j++)frame(s*6,2.7,2+4*j,3.43,3.8,(j+(s<0?0:3))%7,-s*PI/2,.85)
 }
 stand(0,6)
 box('wood',0,1.28,6,.97,.32,.62)
 for(let x of [-.23,.23]){
   box(gold,x,1.5,6,.39,.06,.39)
   box(dark,x,1.54,6,.18,.025,.18)
 }
 billboard('RECORD',0,1.29,5.67,.84,.24,0,1,-1.2)
 item('tape','Play the recording',0,5.62,1.43,2.55)
 gate(3.8,13.8,true,'EXIT')
 item('leave','Leave the house',3.8,13.5,1.53,2.52)
 frame(-1,2.7,14.81,5.6,5.45,g.open?4:0,0,1.06)
 item('last','Knock for your sister',-1,14.56,1.84,3.34)
}
function construct(){
 blocks=[];points=[];lights=[];beams=[]
 let n=g.room
 sky=[[22,23,26,.003],[26,20,24,.005],[249,204,162,.0017],[15,22,43,.006],[75,14,24,.003],[65,17,25,.003],[17,33,30,.003]][n]
 if(n!==2&&n!==4)for(let s of [-1,1])for(let z of [1,5,9,13])lights.push([5.24*s,2.12,z,n===3?1.85:3.48])
 if(n===0)for(let s of [-1,1])lights.push([2.2*s,2.42,9.31,3.4])
 if(n===1)for(let s of [-1,1])lights.push([s*1.6,2.19,7.64,3.05])
 if(n===4)for(let s of [-1,1])lights.push([s*2.18,2.52,9.5,5])
 if(n===3)lights.push([0,4.1,15,2.6])
 lens.build(()=>{
   if(n===2||n===4){
     let art=n===2?'art1':'art6'
     for(let i=0;i<4;i++){
       let a=i*PI/2
       billboard(art,-17*sin(a),2,8+17*cos(a),34.02,24,a,1,-1.21)
     }
     flat(art,0,13.98,8,34,34,1,1,-1)
     flat(art,0,-9.98,8,34,34,1,1,-.94)
   }
   roomShell()
   ;[gallery,archive,bridge,musicRoom,endRoom,bedroom,officeRoom][n]()
   tricksStatic()
   if(n<4&&!g.notes.includes(n)){
     const [x,z]=[[3.94,1.1],[-4.1,14.6],[-4.45,13.1],[4.86,14.7]][n]
     stand(x,z);item('note','Read the sealed letter',x,z,1.42,2.3)
   }
 },lightAt)
 glitter=Array.from({length:115},()=>[Math.random()*12-6,Math.random()*6,Math.random()*16])
}
function drawWorld(t){
 const n=g.room,angle=p.yaw
 let rise=n===0?(g.open&&p.z>10.47?min(1.98,(p.z-10.47)*.514):!g.knocks.length&&p.z<2.2?(2.2-p.z)*.74:0):0
 let roll=options.still?(g.inv?PI:0):p.roll
 lens.camera(p.x,1.59+rise+(1-cos(roll))*1.41+(options.still?0:p.bob),p.z,angle,p.pitch,roll,sky)
 
 for(let [x,y,z] of lights)halo(x,y,z,.96,'#ffac4c',.65+.05*sin(t*7+x))
 for(let [x,y,z] of beams)halo(x,y,z,3.3,'#ffb767',.56)
 for(let [x,y,z] of glitter)halo(x,(y+t*.105)%6,z,.009,'#ffd199',.41+.27*sin(z+t))
 for(let i of points){
   if(i.id==='note')billboard('letter',i.x,i.y,i.z,.63,.37,-angle,1,-1.09)
   if(/Bell|note|tape|chime|tune/.test(i.id)&&!(i.id==='nearBell'&&g.inv||i.id==='farBell'&&!g.inv)){
     halo(i.x,i.y+.18,i.z,.56,'#ffc36f',.53+.19*sin(t*3))
     for(let k=0;k<9;k++)halo(i.x+sin(k+t)*.29,i.y+.23+sin(k+2*t)*.4,i.z+cos(k+t)*.26,.027,'#ffdd88',.8)
   }
 }
 if(n===0&&g.reflect){
   billboard('guest',5.70,2.77,7,2.04,1.92,-PI/2,1,-.94)
 }
 if(n===0||n===4){
   let x=(n===0?-1.47:-2.38)+.064*sin(t)
   if(!u.friend)billboard('balloon',x,1.88+.083*sin(1.7*t),n===0?8.93:13.15,1.4,1.66,-angle,1,-1.16)
   if(n===0&&ring>0)halo(.2,1.86,9.56,1.62,'#fff2b6',ring)
 }
 if(n===2&&g.inv){
    for(let j=0;j<9;j++)halo(2.7*j/9,5.91,12+j*.09,.092,'#ffc76c',.9)
 }
 if(n===3&&!g.open&&g.hunting&&!u.pet){
   billboard('guest',g.hx,1.57,g.hz,3.16,3.19,-angle,1,-1)
   halo(g.hx-.09,2.84,g.hz,.16,'#ff7722',.8)
 }
 tricksDraw(t,n,angle,rise)
 lens.paint()
}

function bedGeometry(t){
   let z=u.bedZ,shake=u.chase&&!options.still?.085*sin(17*t):0
   billboard('wall',0,2.15,z-1.18,6.92,4.3,0,3,1,2)
   billboard('wood',0,.53,z-1.12,6.89,1.06,0,6)
   flat('rug',0,.067,z-.56,6.75,2.44,2,1,1.05)
   for(let s of [-1,1]){
     billboard('chair',s*2.4,.95-shake,z-.62,1.88,2.05,0,1,-.96)
     billboard('wall',s*3.4,2.09,z-.5,1.43,4.18,s*PI/2,1,1,2)
     lamp(s*2.45,2.66,z-.92)
   }
   billboard('bed',0,1.58+shake,z,3.45,3.27,0,1,-1.08)
   if(u.chase)billboard('eyes',0,1.59+shake,z+.06,1.35,.75,0,1,-1.28)
}
function bedroom(){
 if(!u.chase)bedGeometry(0)
 for(let s of [-1,1]){
   flat('rug',s*3.74,.023,13.38,3.28,3.78,1,1,-1.5)
   for(let x of [2.06,5.39])flat(gold,x*s,.03,13.38,.089,3.78,1,1,-1.5)
   for(let z of [11.52,15.24])flat(gold,3.74*s,.03,z,3.32,.096,1,1,-1.55)
   billboard('ESCAPE',s*3.7,1.7,15.71,2.52,.63,0,1,-1.2)
   pillar(s*2,11.1)
   if(u.trapped)billboard('chair',s*4.45,.96,7,1.62,2.1,0,1,-.85)
 }
 flat(gold,0,.025,11.48,11.98,.13,1,1,-1.4)
 if(u.trapped){
   for(let i=-6;i<=6;i++)box(bronze,i*.308,2.16,11.19,.054,4.3,.084)
   obstacle(0,11.1,3.82,.16)
 }
 gate(0,15.3,u.trapped,'HOME')
 item('next','Leave the bedroom',0,15.1,1.5,2.38)
 if(!u.chase&&!u.trapped)item('alarm','Wake the bedroom',0,2.1,1.5,3.36)
}
function officeRoom(){
 for(let s of [-1,1]){
   box('books',s*4.38,2.8,14.89,3.18,5.62,.72,1.1,1,2)
   billboard('chair',s*3.26,1.12,6.77,2.43,2.41,0,1,-.93)
   item('seat'+s,'Examine the empty chair',s*3.26,6.74,1.21,2)
 }
 frame(0,3.13,15.7,5.7,5.54,0)
 billboard('desk',0,1.45,9.35,4.29,3.1,0,1,-1.05)
 item('phone','Answer the phone',1.12,9.18,1.89,3.4)
 obstacle(0,9.4,3.72,.6)
}
function tricksStatic(){
 if(g.room===0){
   for(let i of [0,1]){
     let x=(i?1:-1)*(u['chair'+i]?4.85:3.93),z=u['chair'+i]?3.54:5.82
     billboard('chair',x,.92,z,1.76,2.03,i?-.37:.37,1,-.91)
     item('chair'+i,'Move the chair',x,z,1.02,2.13)
   }
   billboard('glass',2.73,1.88,8.32,2.24,3.75,0,1,-1.13)
   item('mirror','Touch the reflection',2.73,8.22,1.77,2.38)
 }
 if(g.room===1&&u.suspicious)for(let x of [-3.7,3.7])billboard('eyes',x,4.54,7.91,1.8,.9,0,1,-1)
 if(g.room===2&&!g.crossed&&!g.inv)billboard(u.floating?'FLOATING':'BROKEN',0,.59,3.75,1.92,.42,0,1,-1)
 if(g.room===4&&u.office&&u.drop===1)item('job','Take the holiday door',-3.86,8.69,1.6,2.63)
}
function extraTextures(){
 for(let [k,c,s] of [['heart','#ff5147','♥'],['token','#ffdf7e','⚿']]){
   texture(k,128,128,ctx=>{ctx.fillStyle=c;ctx.font='104px serif';ctx.textAlign='center';ctx.fillText(s,64,102)})
 }
 texture('eyes',256,128,c=>{
   for(let x of [68,188]){
     for(let [r,col] of [[54,'#2b0b0f'],[47,'#ffdc9b'],[31,'#d01d13'],[21,'#180911']]){
       c.fillStyle=col;c.beginPath();c.arc(x,64,r,0,7);c.fill()
     }
     c.fillStyle='white';c.fillRect(x+8,40,13,13)
   }
 })
 texture('spider',256,256,c=>{
   c.strokeStyle=c.fillStyle='#110716';c.lineWidth=10
   for(let s of [-1,1])for(let i=0;i<4;i++){
     c.beginPath();c.moveTo(128,124);c.lineTo(128+s*74,35+i*43);c.lineTo(128+s*116,70+i*52);c.stroke()
   }
   c.beginPath();c.arc(128,131,52,0,7);c.fill()
   c.fillStyle='#ff5533';for(let x of [103,139])c.fillRect(x,147,14,12)
 })
}
function tricksDraw(t,n,a,rise){
 if(n===0){
   let progress=clamp((u.mirrorTime-1.05)/2.8,0,1)
   let x=2.73+clamp((p.x-2.73)*.13,-.28,.28)*(1-progress)-progress*3.47
   let z=8.29-.51*sin(PI*progress)-progress*2.34
   if(progress<1){
     let h=(1.78+progress*.52)*(1-clamp((progress-.86)*6,0,1))
     billboard('guest',x,1.82-.62*progress+.05*sin(progress*41),z,h,h,0,1,-.84)
     if(u.mirrorTime&&progress<.13){
       let l=.4+.14*sin(t*11)
       quad('#190e10',[x+.094,1.99,z-.02],[x+.19,2,z-.02],[x+l+.054,2.61,z-.02],[x+l,2.65,z-.02])
     }
   }
 }
 if(n===1&&u.copy&&!g.open){
   let sign=(u.copyKind?g.correct:1-g.correct)?1:-1
   billboard('guest',sign*2.52,1.33,7.32,2.65,2.65,0,1,-1)
   halo(sign*3.69,1.85,7.82,.87,'#fff17e',.69)
 }
 if(n===2&&u.floating){
   let y=-3.8*(1-u.lift)**2+.003
   for(let j=0;j<4;j++){
     flat('tile',0,y,5+2*j,2.9,2,1,1,1.2)
     flat('rug',0,y+.012,5+2*j,1.93,2,1,1.2)
     for(let s of [-1,1])box(gold,1.43*s,y,5+2*j,.1,.14,2)
   }
 }
 if(n===3&&u.pet&&g.hunting){
   billboard('guest',g.hx,.72,g.hz,1.45,1.42,-a,1,-1.22)
   billboard('heart',g.hx,1.7+.08*sin(t*4),g.hz,.48,.48,-a,1,-1.4)
 }
 if(n===4&&u.office){
   let y=7*(1-u.drop*u.drop)
   for(let s of [-1,1])box(gold,-3.86+s*1.08,1.73+y,8.89,.16,3.45,.23)
   billboard('books',-3.86,1.56+y,8.89,2.1,3.1,0,1,-.94)
   billboard('OFFICE',-3.86,3.35+y,8.83,2.31,.58,0,1,-1.34)
   box(gold,-3.16,1.46+y,8.71,.15,.14,.17)
 }
 if(n===5){
   if(u.chase)bedGeometry(t)
   for(let s of [-1,1]){
     halo(s*2.45,2.66,u.bedZ-.92,1.03,'#ff8448',.61)
     halo(s*3.85,.33,13.47,1.82,'#ffc367',.8)
   }
   billboard(u.sleep?'SLEEPY':u.chase?'RUN':'ALARM',0,3.64,u.bedZ,2,.52,PI,1,-1.17)
 }
 if(n===6){halo(1.2,1.67,9.24,.8,'#ff3823',.58+.31*sin(t*7));halo(-1.1,2.38,9.22,1.5,'#83ffc2',.48)}
 if(u.friend&&follower&&n!==6){
   let jitter=(g.hunting&&!u.pet||u.angry>t)?.077:.012
   let x=follower.x+sin(t*32)*jitter,z=follower.z+cos(t*36)*jitter,y=(g.inv?3.98:2.05)+rise+.085*sin(t*2.4)
   billboard('balloon',x,y,z,.77,.96,-a,1,-1.17)
   if(u.key==='stolen')billboard('token',x,y-.54,z,.3,.3,-a,1,-1.33)
   if(u.heart>t)billboard('heart',x,y+.58,z,.24,.24,-a,1,-1.25)
   if(u.angry>t)billboard('eyes',x-sin(a)*.05,y+.17,z-cos(a)*.05,.34,.14,-a,1,-1.3)
 }
 if(u.swarm&&u.spiderEnd>t&&n===u.spiderRoom){
   for(let i=0;i<15;i++)flat('spider',sin(i*7.7+t*.93)*4.6,.046,1+((t*1.37+7*i)%13),.65,.58,1,1,-1)
 }
}
