const $=x=>document.getElementById(x),icon=x=>icons[x],ll=p=>[p[1],p[0]],num=n=>n.toLocaleString('sr-Latn',{maximumFractionDigits:0}),met=d=>d>=1000?(d/1000).toFixed(2).replace('.',',')+' km':d>0&&d<1?'<1 m':num(d)+' m'
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const map=L.map('map',{zoomControl:false,minZoom:7,maxZoom:19,maxBounds:[[40,16],[48,26]],doubleClickZoom:false,preferCanvas:true}).setView([45.598,20.132],16)
map.attributionControl.setPrefix(false);L.control.scale({imperial:false}).addTo(map)
const credits='<a href="https://openfreemap.org/">OpenFreeMap</a> · © OpenMapTiles · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'
map.attributionControl.addAttribution(credits)
const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri · Maxar · Earthstar Geographics · GIS Community'}),street=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19})
const backup=L.gridLayer({maxNativeZoom:14,minZoom:7,opacity:1,zIndex:1})
backup.createTile=function({x,y,z},done){
 let el=document.createElement('canvas');el.width=el.height=512;let ctx=el.getContext('2d')
 getTile(x,y,z).then(data=>{
 ctx.fillStyle='#eceddf';ctx.fillRect(0,0,512,512)
 for(let k of ['landuse','landcover','water','waterway','transportation','building']){
 let layer=data[k];if(!layer)continue
 for(let i=0;i<layer.length;i++){let f=layer.feature(i),c=f.properties.class
 let color=k==='building'?'#c7c2b7':k==='water'||k==='waterway'?'#89cbe3':k==='transportation'?'#fff':c==='wood'?'#83b991':c==='grass'?'#bcdaa4':c==='farmland'?'#e9e4bb':'#e1e2d5'
 ctx.beginPath();for(let ring of f.loadGeometry())ring.forEach((p,j)=>ctx[j?'lineTo':'moveTo'](p.x*512/f.extent,p.y*512/f.extent))
 ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=k==='transportation'?2.4:1;f.type===3?ctx.fill('evenodd'):ctx.stroke()
 }}done(null,el)
 }).catch(e=>done(e,el));return el}
let fallback=false
function layer(useSat){[sat,street].forEach(l=>map.removeLayer(l));if(map.hasLayer(backup))map.removeLayer(backup);fallback=false;(useSat?sat:street).addTo(map);$('sat').classList.toggle('on',useSat);$('street').classList.toggle('on',!useSat)}
for(let l of [street,sat])l.on('tileerror',()=>{if(map.hasLayer(l)&&!fallback){fallback=true;backup.addTo(map).bringToBack();l.setZIndex(3);$('msg').textContent='Deo podloge je nedostupan. Koristi se i vektorska karta.'}})
layer(true)
$('street').onclick=()=>layer(false);$('sat').onclick=()=>layer(true);$('plus').onclick=()=>map.zoomIn();$('minus').onclick=()=>map.zoomOut()
$('info').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close()
let places=[],landslides=fetch('geoplac-beware.json').then(r=>r.json()).catch(()=>null),poly=[],drawing=false,seq=0,title='',sample=false
const shapes=L.layerGroup().addTo(map),details=L.layerGroup().addTo(map)
const norm=s=>s.toLowerCase().replace(/đ/g,'dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
fetch('geoplac-places.tsv').then(r=>r.text()).then(s=>{places=s.trim().split('\n').map(row=>row.split('\t'));places.unshift(['Fruška gora',45.15,19.71],['Slano Kopovo',45.62,20.22])})
function go([name,lat,lon]){title=name;$('q').value=name;$('suggest').replaceChildren();map.setView([+lat,+lon],15);begin()}
function search(){
 let s=norm($('q').value.trim()),box=$('suggest');box.replaceChildren()
 let res=s?places.filter(a=>norm(a[0]).startsWith(s)).slice(0,7):[['Novi Bečej',45.59861,20.13556],['Valjevo',44.267,19.881],['Fruška gora',45.15,19.71]]
 let m=s.match(/^(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)$/)
 if(m&&m[1]>=41.8&&m[1]<=46.4&&m[2]>=18.7&&m[2]<=23.1)res=[[s,m[1],m[2]]]
 for(let a of res){let b=document.createElement('button');b.innerHTML=icon('map-pin');b.append(a[0]);let small=document.createElement('small');small.textContent=(+a[1]).toFixed(3)+', '+(+a[2]).toFixed(3);b.append(small);b.onclick=()=>go(a);box.append(b)}
 if(!res.length)box.innerHTML='<p style="padding:14px">Probaj naziv naselja ili koordinate.</p>'
}
$('q').onfocus=search;$('q').oninput=search;$('q').onkeydown=e=>{if(e.key==='Enter')$('suggest').querySelector('button')?.click();if(e.key==='Escape')$('suggest').replaceChildren()};$('clear').onclick=()=>{$('q').value='';$('q').focus();search()}
document.addEventListener('click',e=>{if(!e.target.closest('.search'))$('suggest').replaceChildren()})
$('country').onclick=()=>{map.fitBounds([[41.85,18.8],[46.24,23.02]]);title='';$('q').value='';begin()}
function fit(){if(poly.length>=2)map.fitBounds(poly.map(ll),{padding:[70,90],maxZoom:17});else if(poly.length)map.setView(ll(poly[0]),17);else map.setView(map.getCenter(),16)}
$('home').onclick=fit
function paint(){
 shapes.clearLayers();details.clearLayers();$('map').classList.toggle('drawing',drawing)
 if(!poly.length)return
 const style={color:'#ceff68',weight:3,fillColor:'#bdff48',fillOpacity:.27,interactive:false}
 if(poly.length>1){let fn=poly.length>2?L.polygon:L.polyline;fn(poly.map(ll),{...style,color:'#304431',weight:5,fill:false}).addTo(shapes);fn(poly.map(ll),style).addTo(shapes)}
 poly.forEach((p,i)=>{let dot=L.circleMarker(ll(p),{radius:!i&&drawing?8:5,weight:2,color:'#24513d',fillColor:'white',fillOpacity:1,bubblingMouseEvents:false}).addTo(shapes);if(i===0&&drawing)dot.on('click',finish)})
}
function begin(){seq++;drawing=true;sample=false;poly=[];paint();draft()}
function draft(){
 $('msg').textContent=map.getZoom()<14?'Približi kartu pre crtanja.':poly.length<3?'Klikni na kartu da označiš uglove placa.':'Zatvori oblik klikom na prvu tačku.'
 $('panel').innerHTML='<h1>Označi zemljište</h1><p id="draft">Pronađi naselje ili unesi koordinate. Uvećaj kartu i označi najmanje tri ugla redom oko zemljišta.</p><div class="label">'+icon('pentagon')+'Broj tačaka · '+poly.length+'</div><button id="finish" class="main" '+(poly.length<3?'disabled':'')+'>'+icon('check')+'Analiziraj zemljište</button><div class="buttons"><button class="secondary" id="undo">'+icon('undo-2')+'Vrati tačku</button><button id="empty" class="secondary">'+icon('trash-2')+'Obriši</button></div>'
 $('finish').onclick=finish;$('undo').onclick=()=>{poly.pop();paint();draft()};$('empty').onclick=begin
}
map.on('zoomend',()=>{if(drawing)draft()})
map.on('click',e=>{if(!drawing)return;if(map.getZoom()<14){map.setView(e.latlng,15);return}let p=[e.latlng.lng,e.latlng.lat];if(poly.length>=60){$('msg').textContent='Najviše 60 tačaka.';return}if(poly.some(q=>map.distance(ll(q),ll(p))<.35))return;poly.push(p);paint();draft()})
function finish(){if(poly.length<3)return;let m;try{m=assess(poly);if(m.len>8000)throw Error('Za prvi pregled izaberi obim do 8 km.')}catch(e){$('msg').textContent=e.message;return}drawing=false;paint();show(m)}
function row(i,val,desc,out,m){
 const [name,ico,hue,bg]=[['Vodotok','waves','#1676b3','#e7f4ff'],['Šuma','trees','#167a49','#e4f5e9'],['Put','route','#7356af','#f0edff'],['Klizište','mountain','#ac5915','#fff0de']][i]
 let b=document.createElement('button');b.className='entry';b.disabled=!out;b.innerHTML='<span class="icon" style="--color:'+hue+';--bg:'+bg+'">'+icon(ico)+'</span><span>'+name+'<small></small></span><b class="push">'+val+'</b>'+(out?icon('arrow-up-right'):'')
 b.querySelector('small').textContent=desc
 b.onclick=()=>{details.clearLayers();let bounds=L.latLngBounds(poly.map(ll))
 if(out.rings)for(let line of out.rings)L.polyline(line.map(p=>ll(m.ll(p))),{color:hue,weight:4}).addTo(details)
 if(out.b){let ends=[out.a,out.b].map(p=>ll(m.ll(p)));L.polyline(ends,{color:'white',weight:6}).addTo(details);L.polyline(ends,{color:hue,weight:3,dashArray:'5 6'}).addTo(details);bounds.extend(ends[1]);L.circleMarker(ends[1],{color:'white',fillColor:hue,fillOpacity:1,radius:7}).bindTooltip(name+' · '+val,{permanent:true,direction:'top'}).addTo(details)}
 map.fitBounds(bounds,{padding:[70,100],maxZoom:17});if(innerWidth<731)$('map').scrollIntoView({behavior:'smooth'})}
 $('list').append(b)
}
async function show(m){
 const id=++seq;let p=poly.slice();$('msg').textContent=''
 $('panel').innerHTML='<h1>Analiza zemljišta</h1><div class="label" id="label">'+icon('map-pin')+'</div><div class="metrics"><div><small>Površina</small><b>'+num(m.area)+' m²</b></div><div><small>Obim</small><b>'+met(m.len)+'</b></div></div><h2>Udaljenosti od placa</h2><div id="list"><p class="note">Pretražujem okolinu…</p></div><p class="note" id="note"></p><button class="main" id="new">'+icon('pentagon')+'Označi novi plac</button><div class="buttons"><button id="pdf" class="secondary">'+icon('printer')+'Štampa / PDF</button><button class="secondary" id="download">'+icon('download')+'GeoJSON</button></div>'
 let center=L.latLngBounds(p.map(ll)).getCenter()
 $('label').append(sample?title+' · primer':center.lat.toFixed(5)+', '+center.lng.toFixed(5))
 $('new').onclick=()=>{begin();if(innerWidth<731)$('map').scrollIntoView({behavior:'smooth'})};$('pdf').onclick=()=>window.print()
 $('download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'Feature',properties:{area_m2:m.area,perimeter_m:m.len,example:sample},geometry:{type:'Polygon',coordinates:[[...p,p[0]]]}})],{type:'application/geo+json'}));a.download='GeoPlac.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 const [data,pts]=await Promise.all([analyze(p,m),landslides]);if(id!==seq)return
 $('list').replaceChildren()
 data.ans.forEach((o,i)=>{let yes=o.d<1500,desc=({canal:'Kanal',river:'Reka',stream:'Potok',wood:'Šumski poligon',track:'Atarski ili šumski put',service:'Pristupni put',minor:'Lokalni put'})[o.v]||'Kartirani put'
 row(i,yes?(data.fail?'do ':'')+met(o.d):'—',yes?(o.d===0?'Presek sa placem':desc):data.fail?'Nepotpuni podaci':'Bez zapisa do 1,5 km',yes?o:null,m)})
 let best={d:5000}
 if(pts)for(let [x,y,town,code] of pts){let pt=m.xy([x,y]);if(Math.hypot(...pt)>10000)continue;let out=m.nearest([[pt]],false,best);if(out!==best)best={...out,town,code}}
 let yes=best.d<5000
 row(3,yes?(best.d<100?'&lt;100 m':'≈ '+met(Math.round(best.d/100)*100)):'—',yes?best.town+' · '+best.code:pts?(!pts.some(([x,y])=>map.distance([y,x],center)<20000)?'Nema zapisa u okolini (20 km)':'Bez zapisa do 5 km u izvodu'):'Registar nedostupan',yes?best:null,m)
 $('note').textContent=(data.fail?'Deo karte nije učitan. Udaljenosti su nepotpune. ':'')+'Približne udaljenosti po OSM-u. BEWARE (2016) pokriva deo Srbije. Izostanak zapisa ne isključuje opasnost.'
}
function example(va){
 let x=va?19.881:20.132,y=va?44.267:45.598
 sample=true;title=va?'Valjevo':'Novi Bečej';$('q').value='';poly=[[-.0014,-.00048],[-.00082,.00083],[.00069,.00065],[.00114,-.00035],[.0001,-.00094]].map(([u,v])=>[x+u,y+v]);map.setView([y,x],16);finish()
}
$('nb').onclick=()=>example(false);$('va').onclick=()=>example(true);example(false)
