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
 let all=await Promise.allSettled(jobs),fail=all.filter(a=>a.status==='rejected').length,ans=[{d:radius},{d:radius},{d:radius}]
 for(let a of all)if(a.status==='fulfilled'){
 let {data,x,y}=a.value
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
