// Renderer timing check. Run with Node, at the project root. No DOM or GPU needed.
// Use the same room geometry and lighting with synthetic opaque textures.
// Measures CPU render time only. Browser compositing, sound and decoding are excluded.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync('dist/'+n+'.js','utf8')
const source=['lens','architecture','antics','house'].map(read).join('\n;\n').split('initMischief();input();home();resize()')[0]
let sizes=0,framesDrawn=0
const ctx={
 createImageData(w,h){sizes++;return {data:new Uint8ClampedArray(4*w*h)}},
 getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4).fill(235)}},
 createRadialGradient(){return {addColorStop(){}}},drawImage(){},fillRect(){},putImageData(){framesDrawn++}
}
const mockCanvas={getContext:t=>t==='2d'?ctx:null,firstElementChild:{style:{}},dataset:{},style:{},classList:{remove(){},toggle(){},add(){}}}
const doc={documentElement:mockCanvas,getElementById:()=>mockCanvas,createElement:()=>({...mockCanvas})}
function test(){
 options.audio=false;options.memes=0;active=true;options.still=false
 award=()=>{};save=()=>{}
 // Simulate texture dimensions and memory accesses in the fallback.
 for(let j=0;j<7;j++)texture('art'+j,1024,512,()=>{})
 for(let k of ['chair','guest','glass','bed','desk','balloon','border','wall','wood','tile','rug','light','books'])texture(k,512,512,()=>{})
 let nextMs=1000,samples=[],results=[],pixels=0
 const adaptive=typeof qualityStep==='function'
 function scene(n){
   g=fresh();g.falseNote=1;g.bait=0;enter(n)
   if(n===2){u.lift=1;u.floating=true}
   if(n===3){g.hunting=true;g.heard=true}
   u.friend=true
 }
 function shot(j){
   let move=(j%60)<36
   if(move){
     p.yaw=.95*sin(j*.107);p.z=3+1.32*sin(j*.21);p.x=1.3*cos(j*.122);p.pitch=.1*cos(j*.077)
   }
   let start=performance.now()
   loop(nextMs)
   let dt=performance.now()-start
   nextMs+=max(1,Math.ceil(dt/(1000/60)))*(1000/60)
   assert(Number.isFinite(p.x)&&Number.isFinite(p.z))
   return dt
 }
 scene(0);resize()
 for(let j=0;j<60;j++)shot(j)
 reset()
 for(let n of [0,1,5,2,3,4,6]){
   scene(n)
   for(let j=0;j<60;j++){
      const t=shot(j);samples.push(t);pixels+=mock.width*mock.height
   }
 }
 samples.sort((a,b)=>a-b)
 console.log(JSON.stringify({frames:samples.length,painted:count(),allocations:alloc(),meanPixels:round(pixels/samples.length),medianMs:+samples[210].toFixed(2),p95Ms:+samples[398].toFixed(2),over33ms:samples.filter(n=>n>33).length,totalMs:round(samples.reduce((a,b)=>a+b,0))}))
 if(adaptive)assert(alloc()<8,'excessive render-target reallocations')
}
new Function('document','matchMedia','localStorage','assert','innerWidth','innerHeight','requestAnimationFrame','mock','alloc','count','reset',source+'\n;('+test.toString()+')()')(doc,()=>({matches:false}),{setItem(){},getItem(){}},assert,1366,768,()=>{},mockCanvas,()=>sizes,()=>framesDrawn,()=>{sizes=0;framesDrawn=0})
