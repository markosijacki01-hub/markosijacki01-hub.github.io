const rad=Math.PI/180
function frame(lon,lat){
 let s=Math.sin(lat*rad),d=1-.00669438*s*s,X=rad*6378137*Math.cos(lat*rad)/Math.sqrt(d),Y=rad*6335439.327/d**1.5
 return {xy:([x,y])=>[(x-lon)*X,(y-lat)*Y],ll:([x,y])=>[x/X+lon,y/Y+lat],X,Y}
}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function hit(a,b,c,d){return Math.max(Math.min(a[0],b[0]),Math.min(c[0],d[0]))<=Math.min(Math.max(a[0],b[0]),Math.max(c[0],d[0]))&&Math.max(Math.min(a[1],b[1]),Math.min(c[1],d[1]))<=Math.min(Math.max(a[1],b[1]),Math.max(c[1],d[1]))&&cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0}
function inside(p,r){let ok=false;for(let i=0,j=r.length-1;i<r.length;j=i++){
 let [x,y]=r[i],[u,v]=r[j];if((y>p[1])!==(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)ok=!ok
}return ok}
function closest(p,a,b){
 let x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)))
 return [a[0]+t*x,a[1]+t*y]
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function assess(poly){
 let f=frame(...poly[0]),r=poly.map(f.xy),area=0,len=0
 for(let i=0;i<r.length;i++){
 let a=r[i],b=r[(i+1)%r.length];area+=a[0]*b[1]-a[1]*b[0];len+=dist(a,b)
 for(let j=i+2;j<r.length;j++)if(!(i===0&&j===r.length-1)&&hit(a,b,r[j],r[(j+1)%r.length]))throw Error('Ivice se ukrštaju. Vrati poslednju tačku.')
 }
 if(Math.abs(area)<2)throw Error('Označi veću površinu.')
 function nearest(rings,filled,best){
  if(filled&&rings.reduce((sum,line)=>sum+Number(inside(r[0],line)),0)%2)return {d:0}
  function add(a,b){let d=dist(a,b);if(d<best.d)best={d,a,b}}
  for(let line of rings){
   if(inside(line[0],r))return {d:0}
   for(let j=0;j<line.length;j++){
    let a=line[j],b=line[j+1]
    for(let i=0;i<r.length;i++){
     let u=r[i],v=r[(i+1)%r.length]
     if(b&&hit(a,b,u,v))return {d:0}
     add(closest(a,u,v),a);if(b)add(u,closest(u,a,b))
    }
   }
  }
  return best
 }
 return {area:Math.abs(area)/2,len,nearest,...f}
}
function tile([x,y],z=14){let n=2**z;return [Math.floor((x+180)/360*n),Math.floor((1-Math.asinh(Math.tan(y*rad))/Math.PI)*n/2)]}
const cache=new Map()
let templ
async function getTile(x,y,z=14){
 const key=x+'-'+y,local=z===14&&(x>=9107&&x<=9109&&y>=5854&&y<=5856||x>=9095&&x<=9097&&y>=5939&&y<=5941)
 const id=z+'-'+key
 if(cache.has(id))return cache.get(id)
 const req=(async()=>{
 if(!local&&!templ)templ=fetch('https://tiles.openfreemap.org/planet',{signal:AbortSignal.timeout(8000)}).then(r=>r.json()).then(j=>j.tiles[0]).catch(e=>{templ=null;throw e})
 let url=local?'geoplac-data-'+key+'.pbf':(await templ).replace('{z}',z).replace('{x}',x).replace('{y}',y)
 let res=await fetch(url,{signal:AbortSignal.timeout(10000)});if(!res.ok)throw Error('tile');return decodeTile(await res.arrayBuffer())
 })()
 if(cache.size>85)cache.delete(cache.keys().next().value)
 cache.set(id,req);req.catch(()=>cache.delete(id));return req
}
async function analyze(poly,m){
 let radius=1500,west=Math.min(...poly.map(p=>p[0])),east=Math.max(...poly.map(p=>p[0])),south=Math.min(...poly.map(p=>p[1])),north=Math.max(...poly.map(p=>p[1]))
 let [l,t]=tile([west-radius/m.X,north+radius/m.Y]),[r,b]=tile([east+radius/m.X,south-radius/m.Y]),jobs=[]
 for(let x=l;x<=r;x++)for(let y=t;y<=b;y++)jobs.push(getTile(x,y).then(data=>({data,x,y})))
 let all=await Promise.allSettled(jobs),fail=all.filter(a=>a.status==='rejected').length,ans=Array.from({length:8},()=>({d:radius}))
 for(let a of all)if(a.status==='fulfilled'){
 let {data,x,y}=a.value
 let poi=data.poi
 for(let i=0;i<(poi?.length||0);i++){
  let f=poi.feature(i),q=f.properties,v=q.subclass||q.class
  let j=({school:3,pharmacy:4,bus_stop:5,bus_station:5,tram_stop:5,halt:5,clinic:6,hospital:6,fuel:7})[v]??(q.class==='railway'&&v==='station'?5:null)
  if(!Number.isInteger(j)||f.type!==1)continue
  let g=f.toGeoJSON(x,y,14).geometry
  for(let coord of g.type==='Point'?[g.coordinates]:g.coordinates){
   let pt=m.xy(coord),out=m.nearest([[pt]],false,ans[j])
   if(out!==ans[j])ans[j]={...out,v,name:q['name:sr-Latn']||q['name:latin']||q.name,pt}
  }
 }
 for(let k of ['waterway','water','landcover','transportation']){
 let layer=data[k];if(!layer)continue
 for(let i=0;i<layer.length;i++){
 let f=layer.feature(i),v=f.properties.class,j=k==='waterway'&&['river','stream','canal'].includes(v)||k==='water'&&v==='river'?0:k==='landcover'&&v==='wood'?1:k==='transportation'&&['motorway','trunk','primary','secondary','tertiary','minor','service','track','unclassified','residential'].includes(v)?2:-1
 if(j<0||ans[j].d===0)continue
 const g=f.toGeoJSON(x,y,14).geometry
 if(!/Polygon|LineString/.test(g.type))continue
 let parts=g.type==='MultiPolygon'?g.coordinates:g.type==='LineString'?[[g.coordinates]]:[g.coordinates]
 for(let part of parts){const rings=part.map(q=>q.map(m.xy));let out=m.nearest(rings,g.type.includes('Polygon'),ans[j]);if(out!==ans[j])ans[j]={...out,rings,v}}
 }
 }
 }
 return {ans,fail,total:all.length}
}

function nearestPlace(places,m){
 let best={d:Infinity}
 for(let [name,y,x] of places){
  const pt=m.xy([+x,+y])
  if(Math.hypot(...pt)>best.d+m.len/2)continue
  let o=m.nearest([[pt]],false,best)
  if(o!==best)best={...o,name,pt}
 }
 return best
}

const demCache=new Map()
async function gridData(x,y){
 const key=x+'-'+y
 if(demCache.has(key))return demCache.get(key)
 const work=(async()=>{
  const local=['2277-1463','2276-1463','2274-1485','2274-1484','2273-1485','2273-1484'].includes(key)
  const url=local?'geoplac-dem-'+key+'.png':'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/'+x+'/'+y+'.png'
  const res=await fetch(url,{signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error('DEM')
  const img=await createImageBitmap(await res.blob(),{colorSpaceConversion:'none'})
  if(img.width!==256||img.height!==256)throw Error('DEM')
  const c=document.createElement('canvas');c.width=c.height=256
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0);img.close()
  return ctx.getImageData(0,0,256,256).data
 })()
 if(demCache.size>=20)demCache.delete(demCache.keys().next().value)
 demCache.set(key,work);work.catch(()=>demCache.delete(key));return work
}
function gradient(w,e,n,s,dx,dy){
 const gx=(e-w)/(2*dx),gy=(n-s)/(2*dy)
 return [Math.atan(Math.hypot(gx,gy))/rad,gx,gy]
}
async function terrain(p,m){
 const size=256*4096,project=([x,y])=>[(x+180)*size/360,(1-Math.asinh(Math.tan(y*rad))/Math.PI)*size/2]
 const ring=p.map(project),xs=ring.map(t=>t[0]),ys=ring.map(t=>t[1])
 const l=Math.floor(Math.min(...xs)),r=Math.floor(Math.max(...xs)),t=Math.floor(Math.min(...ys)),b=Math.floor(Math.max(...ys))
 const tiles={},requests=[]
 for(let x=(l-1)>>8;x<=((r+1)>>8);x++)for(let y=(t-1)>>8;y<=((b+1)>>8);y++)requests.push(gridData(x,y).then(data=>tiles[x+':'+y]=data))
 await Promise.all(requests)
 function z(x,y){
  let a=tiles[(x>>8)+':'+(y>>8)],j=4*((y%256)*256+x%256)
  let h=a[j]*256+a[j+1]+a[j+2]/256-32768
  if(!Number.isFinite(h)||h < -50||h>3200)throw Error('DEM')
  return h
 }
 const dx=m.X*360/size,dy=m.Y*Math.cos(p[0][1]*rad)*360/size
 let heights=[],sl=0,gx=0,gy=0
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(inside([x+.5,y+.5],ring)){
  heights.push(z(x,y))
  let g=gradient(z(x-1,y),z(x+1,y),z(x,y-1),z(x,y+1),dx,dy)
  sl+=g[0];gx+=g[1];gy+=g[2]
 }
 const count=heights.length
 if(!count)heights.push(z(...ring[0].map(Math.floor)))
 const aspect=(Math.atan2(-gx,-gy)/rad+360)%360
 return {mean:heights.reduce((a,h)=>a+h,0)/heights.length,min:Math.min(...heights),max:Math.max(...heights),count,cell:Math.round(dx),slope:count>=4?sl/count:null,aspect:count>=4&&Math.atan(Math.hypot(gx,gy)/count)/rad>=2?['Sever','Severoistok','Istok','Jugoistok','Jug','Jugozapad','Zapad','Severozapad'][Math.round(aspect/45)%8]:null}
}
