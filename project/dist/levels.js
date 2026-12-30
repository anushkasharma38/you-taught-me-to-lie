'use strict'
// Paths use the same 1672 × 941 coordinates as the original illustrations.
// Each point stores foot position, apparent height and optional gravity angle.
// A landmark's focus point can be above or beside its walking destination.
const Atlas=(()=>{
 const worlds=[
 {title:'The Hanging Gallery',theme:'Trust',tint:'#ffda82',
 art:'world0.webp',start:0,
 points:[[856,775,148],[608,744,135],[316,453,103],[235,447,102],[452,446,97],[776,457,91],[1130,470,91],[1270,323,80],[1326,326,83],[1204,336,80],[1026,748,127],[430,837,155]],
 paths:['11 1 0 10','1 2 3','2 4 5 6 7 8','7 9'],
 objects:[[3,231,359,'door','Library'],[4,350,265,'frame','Landscape painting'],[8,1321,237,'door','Blue door'],[9,1542,182,'clock','Sun clock'],[10,1348,727,'spark','Brass globe']],
 memory:'When I was little my sister tied a red balloon to my wrist, so she could always find me.',
 intro:'Never touch the blue door.',pass:'“You found the sky. I can change that.”'},
 {title:'The Folded City',theme:'Observation',tint:'#ffe9ab',art:'world1.webp',start:0,
 points:[[414,813,107],[589,542,78],[777,453,72],[642,386,69],[436,288,64],[374,259,64],[847,392,62],[956,174,54],[983,426,66],[1242,342,65],[1380,318,67],[895,511,73],[1018,587,80],[1074,679,85],[1051,816,89],[244,825,106]],
 paths:['15 0 1 2','2 3 4 5','2 6 7','2 8 9 10','2 11 12 13 14'],
 objects:[[5,336,194,'Leaf','Cypress'],[7,965,130,'wind','Weather vane'],[10,1445,242,'phone','Telephone'],[14,1081,748,'door','Sunlit tunnel'],[15,128,704,'spark','Balcony']],
 memory:'We drew a map of the whole city on the back of a ticket. She added a bridge in red ink.',
 intro:'Nothing moves unless you let it.',pass:'“You noticed the change. Let’s try something harder.”'},
 {title:'The Three Reflections',theme:'Deception',tint:'#a4e2ff',art:'world2.webp',start:0,
 points:[[843,789,106],[842,728,97],[800,613,86],[575,512,80],[438,415,78],[351,405,77],[700,291,70],[750,222,68],[1069,562,80],[1164,501,83],[1211,496,78],[952,397,75],[735,293,70],[1022,398,74],[1455,557,78],[1536,574,80],[1565,624,83],[1542,678,88],[1454,731,89],[1276,789,98],[1101,814,104],[972,821,103],[417,544,90],[276,611,93],[249,653,93],[684,465,80],[824,422,79]],
 paths:['0 1 2 3 4 5','4 6 12 7','2 8 9 10 14 15 16 17 18 19 20 21 0','12 11 13 9','3 25 26 11','3 22 23 24'],
 objects:[[5,342,290,'Wave','Sea'],[7,758,139,'Sun','Sunset'],[10,1206,386,'Leaf','Forest'],[15,1546,462,'door','Star arch'],[24,270,577,'spark','Last lantern']],
 memory:'The lake showed me two children. In every photograph from that summer I stand alone.',
 intro:'One of us will betray you.',pass:'“I forged the {source}. You kept coming back to it.”'},
 {title:'The Upside-Down House',theme:'Memory',tint:'#ffd580',art:'world3.webp',start:0,
 points:[[951,790,134],[701,780,134],[383,832,130],[125,640,117],[240,553,112],[357,542,105],[404,491,102],[775,486,102],[875,477,101],[945,357,92],[848,242,90],[620,246,92],[389,255,102],[147,290,108],[879,551,113],[1277,541,115],[1395,540,116],[1534,602,123],[1427,642,126],[1223,829,133],[741,172,87],[822,132,85],[925,131,85],[1008,55,84,180],[1190,57,87,180],[571,244,90]],
 paths:['0 1 2 3 4 5 6 7 8 9 10 11 25 12 13','7 14 15 16 17 18 19 0','11 20 21 22 23 24'],
 objects:[[13,112,165,'disc','Gramophone'],[7,804,384,'phone','Telephone'],[16,1418,425,'Wave','Aquarium'],[24,1264,137,'chair','Chair'],[17,1586,467,'door','Lift'],[1,683,660,'spark','Piano']],
 memory:'My sister used to hide under this piano when the storm came. I played until the house stopped shaking.',
 intro:'Let me remember for you.',pass:'“I turned the house over. You still remembered.”'},
 {title:'Garden of the Watchers',theme:'Obedience',tint:'#ffbb85',art:'world4.webp',start:0,
 points:[[859,797,118],[883,757,105],[922,672,99],[971,657,95],[1036,562,89],[1252,546,81],[1388,465,78],[1334,442,78],[1182,360,72],[1250,277,62],[1302,275,62],[1551,391,70],[767,448,76],[674,446,77],[535,563,80],[290,598,88],[1084,560,88]],
 paths:['0 1 2 3 4 16 5 6 7 8 9 10','6 11','4 12 13 14 15'],
 objects:[[15,222,506,'Eye','West eye'],[12,717,367,'Eye','Middle eye'],[10,1303,212,'Eye','East eye'],[11,1559,302,'door','Ivy arch'],[16,1085,388,'spark','Red tree'],[4,1006,507,'drop','Lily pond']],
 memory:'Three golden eyes watched over her bed. One day I painted their lids shut. That night she vanished.',
 intro:'It only hurts the first time.',pass:'“When you close my eyes, I have to listen.”'},
 {title:'The Last Departure',theme:'Manipulation',tint:'#ffe1ac',art:'world5.webp',start:0,
 points:[[318,812,132],[397,734,124],[386,636,114],[481,581,104],[475,510,92],[404,404,81],[477,350,68],[402,348,69],[245,415,85],[98,445,90],[563,525,93],[672,463,87],[909,436,81],[1188,405,78],[1359,410,86],[1456,494,100],[1387,507,99],[1254,639,108],[1168,771,123],[997,834,128],[549,702,119]],
 paths:['0 1 2 3 4 5 6 7','5 8 9','4 10 11 12 13 14 15 16 17 18 19','1 20 3','13 16'],
 objects:[[7,372,280,'switch','North lever'],[2,487,586,'switch','South lever'],[15,1541,459,'switch','East lever'],[14,1546,345,'train','Night train'],[9,131,366,'spark','Ticket booth']],
 memory:'The ticket has two names in my handwriting. Hers is fading. Mine has been crossed out.',
 intro:'I watch where you look.',pass:'“You kept checking the {fed}. Now I know what to change.”'},
 {title:'The Last Eclipse',theme:'The final lie',tint:'#ffaa6d',art:'world6.webp',start:0,
 points:[[840,805,148],[502,768,130],[375,623,108],[303,518,95],[150,444,86],[111,379,80],[175,301,76],[498,467,86],[714,429,78],[814,444,79],[961,488,83],[1389,592,93],[1240,748,120],[1509,516,91],[1554,422,83],[1461,312,74],[1534,298,72],[335,288,72],[403,269,60],[340,243,58],[245,800,141],[640,409,68],[686,346,58],[531,300,56],[577,292,49],[575,201,48],[515,144,44]],
 paths:['0 1 2 3 4 5 6 17 18 19','3 7 8 9 10 11 12 0','11 13 14 15 16','1 20','8 21 22 23 24 25 26'],
 objects:[[6,154,207,'Moon','Black arch'],[9,843,355,'Leaf','Tree'],[16,1549,229,'Sun','Golden gate'],[26,557,141,'Star','Hidden stair'],[20,249,738,'spark','Poppies']],
 memory:'I made this place so I would never lose her. It learned to speak in my voice. It learned to lie.',
 intro:'You showed me exactly what to change.',pass:'“But you taught me to lie.”'}
 ]
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const mix=(a,b,t)=>[0,1,2,3].map(k=>(a[k]||0)*(1-t)+(b[k]||0)*t)
 function network(w){
  const edges=[],paths=w.points.map(()=>w.points.map(()=>Infinity)),next=paths.map(r=>r.slice())
  for(const path of w.paths){
   const p=path.split(' ').map(Number)
   p.forEach((a,i)=>{
    if(!i)return
    const b=p[i-1];edges.push([b,a])
    paths[a][b]=paths[b][a]=dist(w.points[a],w.points[b])
    next[a][b]=b;next[b][a]=a
   })
  }
  for(let i=0;i<paths.length;i++)paths[i][i]=0
  for(let k=0;k<paths.length;k++)for(let i=0;i<paths.length;i++)for(let j=0;j<paths.length;j++)
   if(paths[i][k]+paths[k][j]<paths[i][j]){paths[i][j]=paths[i][k]+paths[k][j];next[i][j]=next[i][k]}
  function project(p){
   let min=Infinity,hit
   for(const [i,j] of edges){
    const a=w.points[i],b=w.points[j],x=b[0]-a[0],y=b[1]-a[1]
    const t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)))
    const point=mix(a,b,t),d=dist(point,p)
    if(d<min){min=d;hit={point,i,j,d}}
   }
   return hit
  }
  function route(p,dest){
   const a=project(p),b=typeof dest==='number'?{i:dest,j:dest,point:w.points[dest]}:project(dest)
   let best=Infinity,ans=[]
   if(a.i===b.i&&a.j===b.j)return [b.point]
   for(const u of [a.i,a.j])for(const v of [b.i,b.j]){
    const length=dist(p,w.points[u])+paths[u][v]+dist(b.point,w.points[v])
    if(length>=best)continue
    best=length;let i=u;ans=[w.points[i]]
    while(i!==v){i=next[i][v];ans.push(w.points[i])}
    if(dist(b.point,w.points[v])>.01)ans.push(b.point)
   }
   return ans
  }
  return {edges,route,project,paths}
 }
 const net=worlds.map(network)
 const city=[0,1].map(i=>network({...worlds[1],paths:[...worlds[1].paths,i?'7 10':'5 7']}))
 const pond=network({...worlds[4],paths:worlds[4].paths.slice(0,2)})
 const eclipse=network({...worlds[6],paths:worlds[6].paths.slice(0,3)})
 function roads(room){
  if(room.n===1)return city[Number(room.flipped)]
  if(room.n===4&&!room.bridge)return pond
  if(room.n===6&&!room.secret)return eclipse
  return net[room.n]
 }
 return {worlds,net,mix,dist,roads}
})()
if(typeof module!=='undefined')module.exports=Atlas
