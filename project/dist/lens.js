// Shared geometry, +Y up and +Z north. WebGL 2 and a CPU rasterizer use the
// same textures, depth ordering, camera and lighting. No external dependencies.
'use strict'
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), PI=Math.PI,
 {sin,cos,abs,min,max,hypot,floor,round,sqrt}=Math
const lens=(()=>{
 let screen=$('scene'),device=null,out,W,H,F,X,Y,img,depth,pix,cache={},fixed=[],moving=[],glows=[],batch,props
 // Avoid forcing a slow software GL implementation when acceleration is disabled.
 if(typeof WebGL2RenderingContext!=='undefined'){
   try{
     const gl=screen.getContext('webgl2',{antialias:false,alpha:false,depth:true,failIfMajorPerformanceCaveat:true})
     if(gl){
       device=createDevice(gl)
       screen.addEventListener('webglcontextlost',e=>e.preventDefault())
       screen.addEventListener('webglcontextrestored',()=>{
         device=createDevice(gl)
         for(let chain of Object.values(cache))device.upload(chain)
         device.stage(fixed)
         if(active)drawWorld(clock)
       })
     }
   }catch(e){
     // A canvas that has acquired GL can no longer obtain a 2D context.
     device=null
     const replacement=screen.cloneNode(false)
     screen.replaceWith(replacement);screen=replacement
   }
 }
 if(!device)out=screen.getContext('2d',{alpha:false})
 const brushes=new Map()
 let glowCount=0,frameCached=false
 let old=null,bgPixels,bgDepth
 let sx,cx,sy,cy,sr,cr,px,py,pz,fog
 function size(scale=1){
   let r=min(device?min(2,window.devicePixelRatio||1):1.4,Math.sqrt((device?2073600:890000)/max(1,innerWidth*innerHeight)))*scale
   let w=max(1,round(innerWidth*r)),h=max(1,round(innerHeight*r))
   if(w===W&&h===H)return
   W=screen.width=w;H=screen.height=h
   X=W/2;Y=H/2;F=min(H*.78,W*1.03)
   if(device)return
   old=null;frameCached=false;bgPixels=new Uint32Array(W*H);bgDepth=new Float32Array(W*H)
   img=out.createImageData(W,H);pix=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H)
 }
 function texture(key,w,h,draw){
   let c=document.createElement('canvas');c.width=w;c.height=h
   let ctx=c.getContext('2d',{willReadFrequently:true});draw(ctx,w,h)
   let chain=[]
   for(;;){
     chain.push({w,h,data:new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)})
     if(device||w<8||h<8)break
     w>>=1;h>>=1;ctx.globalCompositeOperation='copy';ctx.drawImage(c,0,0,w*2,h*2,0,0,w,h)
   }
   cache[key]=chain
   if(device)device.upload(chain)
 }
 function surface(key){
   if(!cache[key])texture(key,1,1,c=>{c.fillStyle=key;c.fillRect(0,0,1,1)})
   return cache[key]
 }
 function build(fn,lighting){
   old=null;frameCached=false;fixed=[];batch=fixed;props=lighting;fn();batch=moving
   if(device)device.stage(fixed)
 }
 function quad(key,a,b,c,d,repeat=1,v=1,light=1){
   let t=surface(key)
   function vert(p,u,v){
     let l=typeof light==='number'?(light<0?[-light,-light,-light]:props(p,light)):light
     return [p[0],p[1],p[2],u,v,...l]
   }
   batch.push([t,vert(a,0,0),vert(b,repeat,0),vert(c,repeat,v),vert(d,0,v)])
 }
 function camera(x,y,z,yaw,pitch,roll,env){
   px=x;py=y;pz=z;sy=sin(yaw);cy=cos(yaw);sx=sin(pitch);cx=cos(pitch);sr=sin(roll);cr=cos(roll)
   fog=env;moving.length=0;glowCount=0
 }
 // Scratch vertices are reused across all visible faces, including near clipping.
 const corners=Array.from({length:4},()=>new Float64Array(9))
 const cuts=[new Float64Array(9),new Float64Array(9)],polygon=new Array(6)
 function transform(v,a){
   let x=a[0]-px,y=a[1]-py,z=a[2]-pz,l=cy*x-sy*z,b=sy*x+cy*z,h=cx*y-sx*b
   v[0]=cr*l+sr*h;v[1]=sr*l-cr*h;v[2]=cx*b+sx*y
 }
 function project(p){
   let iz=1/p[2],fade=1/(1+p[2]*p[2]*fog[3])
   p[0]=X+F*p[0]*iz;p[1]=Y+F*p[1]*iz;p[2]=iz
   p[3]*=iz;p[4]*=iz;p[5]*=fade;p[6]*=fade;p[7]*=fade;p[8]=1-fade
 }
 const left=new Float64Array(9),right=new Float64Array(9),dl=new Float64Array(9),dr=new Float64Array(9)
 function edge(a,b,y,q,d){
   let k=1/(b[1]-a[1])
   for(let i=0;i<9;i++){d[i]=(b[i]-a[i])*k;q[i]=a[i]+d[i]*(y-a[1])}
 }
 function tri(chain,a,b,c){
   if(b[1]<a[1]){let t=a;a=b;b=t}
   if(c[1]<b[1]){let t=b;b=c;c=t}
   if(b[1]<a[1]){let t=a;a=b;b=t}
   let low=max(0,Math.ceil(a[1])),hi=min(H,Math.ceil(c[1]))
   if(low>=hi)return
   let det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
   if(abs(det)<.001)return
   let tex=chain[0],lod=0
   if(chain.length>1){
    let ratio=abs((a[3]*(b[4]*c[2]-c[4]*b[2])+b[3]*(c[4]*a[2]-a[4]*c[2])+c[3]*(a[4]*b[2]-b[4]*a[2]))/(a[2]*b[2]*c[2]*det))*tex.w*tex.h
    while(ratio>3&&lod<chain.length-1){ratio*=.25;lod++}
    tex=chain[lod]
   }
   const {data,w,h}=tex,wm=w-1,hm=h-1,red=fog[0],green=fog[1],blue=fog[2]
   edge(a,c,low,det>0?left:right,det>0?dl:dr)
   for(let side=0;side<2;side++){
     let end=side?hi:min(hi,Math.ceil(b[1]))
     if(low>=end)continue
     edge(side?b:a,side?c:b,low,det>0?right:left,det>0?dr:dl)
     for(;low<end;low++){
       let start=max(0,Math.ceil(left[0])),stop=min(W,Math.ceil(right[0]))
       if(stop>start){
         let t=start-left[0],k=1/(right[0]-left[0]),dz=(right[2]-left[2])*k,du=(right[3]-left[3])*k*w,dv=(right[4]-left[4])*k*h
         let drd=(right[5]-left[5])*k,dgn=(right[6]-left[6])*k,dbl=(right[7]-left[7])*k,df=(right[8]-left[8])*k
         let iz=left[2]+dz*t,u=left[3]*w+du*t,v=left[4]*h+dv*t,r=left[5]+drd*t,g=left[6]+dgn*t,bv=left[7]+dbl*t,f=left[8]+df*t
         let offset=low*W
         for(let j=offset+start,last=offset+stop;j<last;j++){
           if(iz>depth[j]){
             let z=1/iz,col=data[((v*z&hm)*w)+(u*z&wm)]
             if(col>>>31){
               depth[j]=iz
               pix[j]=0xff000000|min(255,(col&255)*r+red*f)|(min(255,((col>>8)&255)*g+green*f)<<8)|(min(255,((col>>16)&255)*bv+blue*f)<<16)
             }
           }
           iz+=dz;u+=du;v+=dv;r+=drd;g+=dgn;bv+=dbl;f+=df
         }
       }
       for(let j=0;j<9;j++){left[j]+=dl[j];right[j]+=dr[j]}
     }
   }
 }
 function draw(s){
   const near=.045
   let code=31,mask=0
   for(let j=0;j<4;j++){
     const a=corners[j];transform(a,s[j+1])
     let x=F*a[0],y=F*a[1],z=a[2],rx=X*z,ry=Y*z
     let out=(x< -rx?1:0)|(x>rx?2:0)|(y< -ry?4:0)|(y>ry?8:0)|(z<near?16:0)
     mask|=out;code&=out
   }
   if(code)return
   for(let j=0;j<4;j++){
     let v=s[j+1],a=corners[j]
     a[3]=v[3];a[4]=v[4];a[5]=v[5];a[6]=v[6];a[7]=v[7]
   }
   let count=4,verts=corners
   if(mask&16){
     let cur=corners[3],n=0
     verts=polygon;count=0
     for(let j=0;j<4;j++){
       let next=corners[j]
       if((cur[2]>=near)!==(next[2]>=near)){
         const t=(near-cur[2])/(next[2]-cur[2]),p=cuts[n++]
         for(let i=0;i<8;i++)p[i]=cur[i]+t*(next[i]-cur[i])
         verts[count++]=p
       }
       if(next[2]>=near)verts[count++]=next
       cur=next
     }
   }
   for(let j=0;j<count;j++)project(verts[j])
   for(let j=2;j<count;j++)tri(s[0],verts[0],verts[j-1],verts[j])
 }
 function halo(x,y,z,r,col,power=.5){
   const item=glows[glowCount]||(glows[glowCount]=[])
   item[0]=x;item[1]=y;item[2]=z;item[3]=r;item[4]=col;item[5]=power;glowCount++
 }
 function screenPos(x,y,z){
   let a=corners[0];transform(a,[x,y,z]);if(a[2]<=.08)return
   let u=X+F*a[0]/a[2],v=Y+F*a[1]/a[2]
   if(u<0||u>=W||v<0||v>=H||(!device&&depth[floor(v)*W+floor(u)]>1/(a[2]-.25)))return
   return [u,v,F/a[2]]
 }
 function paint(){
   if(device){
     device.render(moving,glows,glowCount,fog,W,H,F,px,py,pz,sy,cy,sx,cx,sr,cr)
     return
   }
   // Write a scenery snapshot only once the camera has actually stopped.
   const still=old&&old[0]===px&&old[1]===py&&old[2]===pz&&old[3]===sx&&old[4]===sy&&old[5]===sr&&old[6]===cx&&old[7]===cy&&old[8]===cr
   if(still&&frameCached){pix.set(bgPixels);depth.set(bgDepth)}
   else {
     pix.fill(0xff000000|(fog[2]<<16)|(fog[1]<<8)|fog[0]);depth.fill(0)
     for(let i=fixed.length-1;i>=0;i--)draw(fixed[i])
     if(still){bgPixels.set(pix);bgDepth.set(depth);frameCached=true}
     else{old=[px,py,pz,sx,sy,sr,cx,cy,cr];frameCached=false}
   }
   for(let s of moving)draw(s)
   out.putImageData(img,0,0)
   out.globalCompositeOperation='lighter'
   for(let j=0;j<glowCount;j++){
     let [x,y,z,r,c,a]=glows[j]
     let t=screenPos(x,y,z);if(!t)continue
     let [u,v,k]=t,R=min(W,r*k)
     out.globalAlpha=a
     if(R<2.7){out.fillStyle=c;out.fillRect(u,v,max(1,R),max(1,R));continue}
     let brush=brushes.get(c)
     if(!brush){
       brush=document.createElement('canvas');brush.width=brush.height=128
       let ctx=brush.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
       g.addColorStop(0,c);g.addColorStop(.2,c+'68');g.addColorStop(1,c+'00')
       ctx.fillStyle=g;ctx.fillRect(0,0,128,128);brushes.set(c,brush)
     }
     out.drawImage(brush,u-R,v-R,R*2,R*2)
   }
   out.globalAlpha=1;out.globalCompositeOperation='source-over'
 }
 return {size,texture,quad,camera,halo,paint,build,screenPos,get accelerated(){return !!device},get angle(){return Math.atan(X/F)}}
})()

// The room mesh lives on the GPU until a puzzle changes the architecture.
// Only moving props and a single batch of light sprites are streamed per frame.
function createDevice(gl){
 const vertexSource=`#version 300 es
 layout(location=0) in vec3 point;
 layout(location=1) in vec2 uv;
 layout(location=2) in vec3 tint;
 uniform vec3 eye;
 uniform vec4 tilt;
 uniform vec4 lensInfo;
 uniform bool glow;
 out vec2 texcoord;
 out vec3 colour;
 void main(){
   texcoord=uv;
   colour=tint;
   if(glow){
     gl_Position=vec4(point,1.0);
     return;
   }
   vec3 d=point-eye;
   float lateral=tilt.y*d.x-tilt.x*d.z;
   float forwardZ=tilt.x*d.x+tilt.y*d.z;
   float height=tilt.w*d.y-tilt.z*forwardZ;
   float z=tilt.w*forwardZ+tilt.z*d.y;
   vec2 projected=vec2(lensInfo.w*lateral+lensInfo.z*height,
                       lensInfo.w*height-lensInfo.z*lateral);
   gl_Position=vec4(projected*lensInfo.xy,1.001*z-0.090045,z);
 }`
 const fragmentSource=`#version 300 es
 precision highp float;
 in vec2 texcoord;
 in vec3 colour;
 uniform sampler2D material;
 uniform vec4 mist;
 uniform bool glow;
 out vec4 pixel;
 void main(){
   if(glow){
     float radius=length(texcoord);
     float power=max(0.0,1.0-radius)*.51+max(0.0,1.0-5.0*radius)*.49;
     pixel=vec4(colour*power,1.0);
     return;
   }
   vec4 surface=texture(material,texcoord);
   if(surface.a<.50)discard;
   float z=1.0/gl_FragCoord.w;
   pixel=vec4(mix(mist.rgb,surface.rgb*colour,1.0/(1.0+mist.a*z*z)),1.0);
 }`
 const program=gl.createProgram()
 for(let [type,src] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const uniform=name=>gl.getUniformLocation(program,name)
 const eye=uniform('eye'),tilt=uniform('tilt'),lensInfo=uniform('lensInfo'),mist=uniform('mist'),glow=uniform('glow')
 gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE)
 function upload(chain){
   const {w,h,data}=chain[0]
   const t=gl.createTexture()
   gl.bindTexture(gl.TEXTURE_2D,t)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data.buffer))
   gl.generateMipmap(gl.TEXTURE_2D);chain.gpu=t
 }
 function mesh(){
   const vao=gl.createVertexArray(),buf=gl.createBuffer()
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   for(let [id,n,offset] of [[0,3,0],[1,2,12],[2,3,20]]){
     gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.FLOAT,false,32,offset)
   }
   return {vao,buf,calls:[],used:0}
 }
 const scene=mesh(),dynamic=mesh(),sprites=mesh()
 const order=[1,2,3,1,3,4],groups=new Map()
 let scratch=new Float32Array(65536)
 function capacity(n){
   if(n*48>scratch.length)scratch=new Float32Array(n*96)
 }
 function commit(mesh,cursor){
   mesh.used=cursor/8
   if(!cursor)return
   gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf)
   gl.bufferData(gl.ARRAY_BUFFER,scratch,mesh===scene?gl.STATIC_DRAW:gl.STREAM_DRAW,0,cursor)
 }
 function pack(mesh,list){
   capacity(list.length)
   for(let group of groups.values())group.length=0
   for(let i=list.length-1;i>=0;i--){
     const q=list[i],k=q[0]
     if(!groups.has(k))groups.set(k,[])
     groups.get(k).push(q)
   }
   let ptr=0,idx=0
   for(let [key,group] of groups){
     if(!group.length)continue
     let call=mesh.calls[idx]||(mesh.calls[idx]=[])
     call[0]=key.gpu;call[1]=ptr/8;call[2]=group.length*6;idx++
     for(let quad of group){
       for(let i=0;i<6;i++){
         const vert=quad[order[i]]
         for(let j=0;j<8;j++)scratch[ptr++]=vert[j]
       }
     }
   }
   mesh.calls.length=idx
   commit(mesh,ptr)
 }
 function submit(mesh){
   if(!mesh.used)return
   gl.bindVertexArray(mesh.vao)
   for(let call of mesh.calls){
     gl.bindTexture(gl.TEXTURE_2D,call[0]);gl.drawArrays(gl.TRIANGLES,call[1],call[2])
   }
 }
 const corners=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]
 function render(list,lights,count,fog,w,h,f,x,y,z,sy,cy,sx,cx,sr,cr){
   if(gl.isContextLost())return
   gl.viewport(0,0,w,h)
   gl.clearColor(fog[0]/255,fog[1]/255,fog[2]/255,1)
   gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
   gl.uniform3f(eye,x,y,z);gl.uniform4f(tilt,sy,cy,sx,cx);gl.uniform4f(lensInfo,2*f/w,2*f/h,sr,cr)
   gl.uniform4f(mist,fog[0]/255,fog[1]/255,fog[2]/255,fog[3])
   gl.uniform1i(glow,0)
   submit(scene);pack(dynamic,list);submit(dynamic)
   let ptr=0
   capacity(count)
   for(let i=0;i<count;i++){
     const a=lights[i],dx=a[0]-x,dy=a[1]-y,dz=a[2]-z
     const side=cy*dx-sy*dz,forward=sy*dx+cy*dz,up=cx*dy-sx*forward,dist=cx*forward+sx*dy
     if(dist<=.09)continue
     const k=f/dist,u=(cr*side+sr*up)*k,v=(cr*up-sr*side)*k
     if(abs(u)>w*.5||abs(v)>h*.5)continue
     let R=min(w,a[3]*k),small=R<2.7
     if(small)R=max(.8,R*.68)
     const zn=1.001-.090045/max(.046,dist-.25),rgb=parseInt(a[4].slice(1),16),weight=a[5]/255
     for(let j=0;j<12;j+=2){
       const vx=corners[j],vy=corners[j+1]
       scratch[ptr++]=2*(u+vx*R)/w;scratch[ptr++]=2*(v+vy*R)/h;scratch[ptr++]=zn
       scratch[ptr++]=small?0:vx;scratch[ptr++]=small?0:vy
       scratch[ptr++]=(rgb>>16)*weight;scratch[ptr++]=((rgb>>8)&255)*weight;scratch[ptr++]=(rgb&255)*weight
     }
   }
   if(ptr){
     commit(sprites,ptr);gl.bindVertexArray(sprites.vao)
     gl.depthMask(false);gl.enable(gl.BLEND);gl.uniform1i(glow,1)
     gl.drawArrays(gl.TRIANGLES,0,sprites.used)
     gl.disable(gl.BLEND);gl.depthMask(true)
   }
 }
 return {upload,render,stage:fixed=>pack(scene,fixed)}
}
