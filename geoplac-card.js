function drawPlac(){
const panels=document.querySelectorAll('.plac-map')
if(!panels.length)return
const render=(canvas,layers)=>{
const c=canvas.getContext('2d'),size=2100,x=20.132,y=45.598,xy=(u,v)=>[500+(u-x)*16384/360*size,300-(v-y)*16384/360*size/Math.cos(y*Math.PI/180)]
c.fillStyle='#1d3230';c.fillRect(0,0,1000,600)
for(let k of ['landuse','landcover','water','waterway','transportation','building'])for(let {l,a,b} of layers){
let layer=l[k];if(!layer)continue
for(let i=0;i<layer.length;i++){
let f=layer.feature(i),v=f.properties.class
c.fillStyle=c.strokeStyle=k==='building'?'#627572':k.startsWith('water')?'#166484':k==='transportation'?'#adbbb0':v==='wood'?'#2e654d':v==='grass'?'#436352':v==='farmland'?'#4a5444':'#293d3a'
c.lineWidth=k==='transportation'?(v==='primary'||v==='secondary'?7:2.6):2
c.beginPath()
const g=f.toGeoJSON(a,b,14).geometry
function trace(line){if(typeof line[0][0]==='number')line.forEach((p,j)=>c[j?'lineTo':'moveTo'](...xy(...p)));else line.forEach(trace)}
if(f.type===1)continue
trace(g.coordinates);if(f.type===3)c.fill('evenodd');else c.stroke()
}}
let path=[[-.0014,-.00048],[-.00082,.00083],[.00069,.00065],[.00114,-.00035],[.0001,-.00094]].map(([u,v])=>xy(x+u,y+v))
c.beginPath();path.forEach(([u,v])=>c.lineTo(u,v));c.closePath();c.strokeStyle='#c8ff68';c.lineWidth=7;c.fillStyle='#c8ff6855';c.fill();c.stroke()
for(let p of path){c.beginPath();c.arc(...p,10,0,2*Math.PI);c.fillStyle='white';c.fill();c.stroke()}
}
Promise.all([9107,9108,9109].flatMap(a=>[5854,5855,5856].map(async b=>({a,b,l:decodeTile(await(await fetch('./geoplac-data-'+a+'-'+b+'.pbf')).arrayBuffer())})))).then(ls=>panels.forEach(p=>render(p,ls)))
}
function placPreview(){return '<canvas class="plac-map" width="1000" height="600" aria-label="Novi Bečej"></canvas><small class="plac-credit">© OpenStreetMap · OpenFreeMap</small>'}
function placDetails(en){
return `<section class="section wrap" id="geoplac"><div class="gp-layout"><div><div class="eyebrow">WEB GIS · ${en?'SERBIA':'SRBIJA'}</div><h2>GeoPlac 2.0</h2>
<p>${en?'How far is a plot from a stream, a forest or a road? GeoPlac lets buyers and landowners draw a boundary on a map and check the surroundings before a site visit.':'Koliko je plac udaljen od potoka, šume ili puta? GeoPlac pomaže kupcima i vlasnicima zemljišta da pre obilaska provere šta se nalazi u okolini.'}</p>
<h3>${en?'What the prototype does':'Kako radi prototip'}</h3><p>${en?'Search for a settlement or enter coordinates, then mark the corners of a plot. The app calculates area, perimeter and the shortest straight-line distances to mapped features. Select a result to see it on the map. Export the outline as GeoJSON or print a PDF report.':'Pronađi naselje ili unesi koordinate i označi uglove placa. Aplikacija računa površinu, obim i najkraću vazdušnu udaljenost do kartiranih objekata. Klik na rezultat prikazuje ga na karti. Granicu možeš izvesti kao GeoJSON, a izveštaj sačuvati kao PDF preko štampe.'}</p>
<h3>${en?'Compare two plots':'Poređenje dva placa'}</h3><p>${en?'Save one plot, then draw another to compare elevation, slope, aspect and distances to schools, pharmacies, public transport, healthcare and fuel stations. Export both plots together as GeoJSON or print the comparison as a PDF.':'Sačuvaj prvi plac i iscrtaj drugi. Uporedi visinu, nagib, ekspoziciju i udaljenosti do škola, apoteka, stanica javnog prevoza, zdravstvenih ustanova i pumpi. Oba placa možeš izvesti u GeoJSON ili sačuvati poređenje kao PDF preko štampe.'}</p>
<a class="gp-go" href="./geoplac.html?v=5212510" target="_blank" rel="noopener">${en?'Open GeoPlac in Serbian':'Otvori GeoPlac'} ↗</a></div>
<div><div class="gp-map">${placPreview()}</div><p class="gp-small">${en?'Novi Bečej · Example of a manually drawn area. The outline is illustrative.':'Novi Bečej · Primer ručno označene površine. Granica je ilustrativna.'}</p>
<h3>${en?'Data and limitations':'Podaci i ograničenja'}</h3><p class="gp-small">${en?'Distances use OpenStreetMap and GeoNames. Terrain estimates use Mapzen tiles (~27 m). Landslide records come from BEWARE (2016), with partial coverage of Serbia. Missing records do not establish safety. Verify parcel boundaries with the cadastre.':'Udaljenosti se računaju prema podacima OpenStreetMap-a i GeoNames-a. Procena reljefa koristi Mapzen model (~27 m). Evidencija klizišta BEWARE iz 2016. pokriva deo Srbije. Izostanak zapisa ne potvrđuje bezbednost terena. Za tačne granice proveri katastar.'}</p></div></div></section>`
}
