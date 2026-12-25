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
const ready=fetch('geoplac-places.tsv').then(r=>r.text()).then(s=>{places=s.trim().split('\n').map(row=>row.split('\t'));}).catch(()=>{})
function go([name,lat,lon]){title=name;$('q').value=name;$('suggest').replaceChildren();map.setView([+lat,+lon],15);begin()}
function search(){
 let s=norm($('q').value.trim()),box=$('suggest');box.replaceChildren()
 let res=s?[['Fruška gora',45.15,19.71],['Slano Kopovo',45.62,20.22],...places].filter(a=>norm(a[0]).startsWith(s)).slice(0,7):[['Novi Bečej',45.59861,20.13556],['Valjevo',44.267,19.881],['Fruška gora',45.15,19.71]]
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
function begin(){current=null;seq++;drawing=true;sample=false;poly=[];paint();draft()}
function draft(){
 refreshPin()
 $('msg').textContent=map.getZoom()<14?'Približi kartu pre crtanja.':poly.length<3?'Klikni na kartu da označiš uglove placa.':'Zatvori oblik klikom na prvu tačku.'
 $('panel').innerHTML='<h1>Označi zemljište</h1><p id="draft">Pronađi naselje ili unesi koordinate. Uvećaj kartu i označi najmanje tri ugla redom oko zemljišta.</p><div class="label">'+icon('pentagon')+'Tačke · '+poly.length+draftArea()+'</div><button id="finish" class="main" '+(poly.length<3?'disabled':'')+'>'+icon('check')+'Analiziraj zemljište</button><div class="buttons"><button class="secondary" id="undo">'+icon('undo-2')+'Vrati tačku</button><button id="empty" class="secondary">'+icon('trash-2')+'Obriši</button></div>'
 $('finish').onclick=finish;$('undo').onclick=()=>{poly.pop();paint();draft()};$('empty').onclick=begin
}
map.on('zoomend',()=>{if(drawing)draft()})
map.on('click',e=>{if(!drawing)return;if(map.getZoom()<14){map.setView(e.latlng,15);return}let p=[e.latlng.lng,e.latlng.lat];if(poly.length>=60){$('msg').textContent='Najviše 60 tačaka.';return}if(poly.some(q=>map.distance(ll(q),ll(p))<.35))return;poly.push(p);paint();draft()})
function finish(){if(poly.length<3)return;let m;try{m=assess(poly);if(m.len>8000)throw Error('Za prvi pregled izaberi obim do 8 km.')}catch(e){$('msg').textContent=e.message;return}drawing=false;paint();show(m)}
let current=null,pinned=null,tab=0
const names=['Vodotok','Šuma','Put','Škola','Apoteka','Javni prevoz','Klinika / bolnica','Pumpa','Klizište','Centar naselja']
const signs=['waves','trees','route','school','plus','bus','plus','fuel','mountain','map-pin']
const symbols={school:'M2 9 12 3 22 9M4 9V21H20V9M9 21V14H15V21M12 8V10',bus:'M5 18H19V6Q19 3 12 3T5 6ZM5 12H19M7 18V21M17 18V21M8 15H9M15 15H16',fuel:'M3 21H15M5 21V4H13V21M5 10H13M13 12H15Q17 12 17 14V17Q17 20 20 18V8L17 5'}
const img=k=>icon(k)||'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[k]+'"/></svg>'
const colors=['#1676b3','#167a49','#7356af','#935d16','#197451','#23668a','#b74b51','#7f578b','#ac5915','#345c55']
const fmt=(n,d=1)=>n.toLocaleString('sr-Latn',{maximumFractionDigits:d})
function draftArea(){try{return poly.length>=3?' · '+num(assess(poly).area)+' m²':''}catch{return ' · Proveri ivice'}}
function labelOf(q){return q.sample?q.title+' · primer':q.center.lat.toFixed(5)+', '+q.center.lng.toFixed(5)}
function same(){return current&&pinned&&JSON.stringify(current.p)===JSON.stringify(pinned.p)}
function refreshPin(){
 const a=$('pinned');a.replaceChildren()
 $('count').textContent=(pinned?current&&!same()?2:1:0)+'/2'
 if(!pinned)return
 a.innerHTML='<button id="backA"><b>A</b><span></span></button><button id="forget" aria-label="Ukloni iz poređenja">'+icon('x')+'</button>'
 $('backA').querySelector('span').textContent=labelOf(pinned)
 $('backA').onclick=()=>restore(pinned)
 $('forget').onclick=()=>{pinned=null;refreshPin();if(current)updateSave()}
}
function restore(o){poly=o.p.slice();title=o.title;sample=o.sample;$('q').value='';fit();finish();$('comparison').close()}
function updateSave(){
 const a=$('save');a.disabled=!current?.done
 a.textContent=!a.disabled?(pinned?(same()?'Označi drugi plac':'Uporedi A i B'):'Sačuvaj za poređenje'):'Prikupljam podatke…'
 a.onclick=()=>{if(!current?.done)return;if(pinned&&!same())return compare();pinned=current;begin();$('q').value='';$('msg').textContent='Plac A je sačuvan. Pronađi ili iscrtaj plac B.';mapFocus()}
 refreshPin()
}
function mapFocus(){document.querySelector('aside').scrollTop=0;if(innerWidth<731)$('map').scrollIntoView({behavior:'smooth'})}
function locate(i,q){
 const o=q.rows[i].out,m=q.m,hue=colors[i];details.clearLayers()
 let bounds=L.latLngBounds(q.p.map(ll))
 if(o.rings)for(let line of o.rings)L.polyline(line.map(p=>ll(m.ll(p))),{color:hue,weight:4}).addTo(details)
 if(o.b){let ends=[o.a,o.b].map(p=>ll(m.ll(p)));L.polyline(ends,{color:'white',weight:6}).addTo(details);L.polyline(ends,{color:hue,weight:3,dashArray:'5 6'}).addTo(details)}
 if(o.b||o.pt){let end=ll(m.ll(o.b||o.pt));bounds.extend(end);L.circleMarker(end,{color:'white',fillColor:hue,fillOpacity:1,radius:7}).bindTooltip(names[i]+' · '+q.rows[i].val,{permanent:true,direction:'top'}).addTo(details)}
 map.fitBounds(bounds,{padding:[54,76],maxZoom:17});if(innerWidth<731)$('map').scrollIntoView({behavior:'smooth'})
}
function row(i,val,desc,out,q){
 q.rows[i]={val,desc,out}
 let b=document.createElement('button'),hue=colors[i];b.className='entry';b.disabled=!out
 b.innerHTML='<span class="icon" style="--color:'+hue+';--bg:'+hue+'12">'+img(signs[i])+'</span><span>'+names[i]+'<small></small></span><b class="push"></b>'+(out?icon('arrow-up-right'):'')
 b.querySelector('small').textContent=desc;b.querySelector('b').textContent=val
 b.onclick=()=>{document.querySelectorAll('.entry').forEach(el=>el.classList.toggle('active',el===b));locate(i,q)}
 $(i<3||i>=8?'near':'poi').append(b)
}
const relNames=['Srednja visina','Raspon visina','Prosečan nagib','Ekspozicija']
function relVals(t){
 return !t?['—','—','—','—']:[num(t.mean)+' m',t.count>1?(Math.round(t.min)===Math.round(t.max)?'≈ '+num(t.mean):num(t.min)+'–'+num(t.max))+' m':'—',t.slope==null?'—':fmt(t.slope)+'°',t.aspect||'—']
}
function showTab(i){
 tab=i;['near','poi','rel'].forEach((k,j)=>{$(k).hidden=i!==j;$('tab'+j).setAttribute('aria-pressed',i===j)})
}
async function show(m){
 const id=++seq,p=poly.slice(),q=current={p,m,center:L.latLngBounds(p.map(ll)).getCenter(),sample,title,rows:[]}
 $('msg').textContent='';document.querySelector('aside').scrollTop=0
 $('panel').innerHTML=`<div class="flex"><h1>Analiza zemljišta</h1><button class="push" id="edit">Izmeni</button></div>
 <div class="label" id="label">${icon('map-pin')}</div>
 <div class="metrics"><div><small>Površina</small><b>${num(m.area)} m²</b><small>${fmt(m.area/10000,4)} ha</small></div><div><small>Obim</small><b>${met(m.len)}</b><small>${p.length} temena</small></div></div>
 <div class="tabs">${['Okolina','Usluge','Reljef'].map((v,i)=>'<button id="tab'+i+'">'+v+'</button>').join('')}</div>
 <div id="near"></div><div id="poi"></div><div id="rel"></div>
 <p id="note" class="note" role="status">Pretražujem okolinu…</p>
 <button class="main" id="save"></button><button class="secondary" id="new">${icon('pentagon')}Označi novi plac</button>
 <div class="buttons"><button id="pdf" class="secondary" disabled>${icon('printer')}Štampa / PDF</button><button class="secondary" disabled id="download">${icon('download')}GeoJSON</button></div>`
 $('label').append(labelOf(q));updateSave()
 for(let i=0;i<3;i++)$('tab'+i).onclick=()=>showTab(i)
 showTab(tab)
 $('new').onclick=()=>{begin();mapFocus()}
 $('edit').onclick=()=>{seq++;current=null;drawing=true;sample=false;paint();draft();mapFocus()}
 const ht=terrain(p,m).catch(()=>null).then(t=>{
  if(seq!==id)return
  q.terrain=t
  $('rel').innerHTML=t?'<div class="grid">'+relVals(t).map((v,i)=>'<div><small>'+(!i&&!t.count?'Visina kod prvog temena':relNames[i])+'</small><strong>'+v+'</strong></div>').join('')+'</div><p>Mapzen · oko '+t.cell+' m po ćeliji · broj uzoraka u granicama placa: '+t.count+'.</p><p>'+(t.count<4?'Premalo ćelija za nagib i ekspoziciju.':!t.aspect?'Nema izraženog prosečnog smera pada.':'Ekspozicija označava prosečan smer pada terena.')+' Orijentacioni podaci, uključuju uticaj okolnog terena.</p>':'<p>Visinski model nije dostupan. Proveri internet vezu.</p>'
 })
 const [data,pts]=await Promise.all([analyze(p,m).catch(()=>({fail:true,ans:Array(8).fill({d:1500})})),landslides,ready]);if(id!==seq)return
 q.fail=!!data.fail
 data.ans.forEach((o,i)=>{let yes=o.d<1500,desc=o.name||({canal:'Kanal',river:'Reka',stream:'Potok',wood:'Šumski poligon',track:'Atarski ili šumski put',service:'Pristupni put',minor:'Lokalni put',bus_stop:'Autobusko stajalište',bus_station:'Autobuska stanica',station:'Železnička stanica'})[o.v]||(i<3?'Kartirani put':'Kartirana lokacija')
 row(i,yes?(data.fail&&o.d?'≤ ':'')+met(o.d):'—',yes?(o.d===0&&!o.pt?'Presek sa placem':desc):data.fail?'Nepotpuni podaci':'Bez zapisa do 1,5 km',yes?o:null,q)})
 let best={d:5000}
 if(pts)for(let [x,y,town,code] of pts){let pt=m.xy([x,y]);if(Math.hypot(...pt)>10000)continue;let out=m.nearest([[pt]],false,best);if(out!==best)best={...out,town,code,pt}}
 let yes=best.d<5000
 row(8,yes?(best.d<100?'<100 m':'≈ '+met(Math.round(best.d/100)*100)):'—',yes?best.town+' · '+best.code:pts?'Bez zapisa do 5 km u izvodu':'Registar nedostupan',yes?best:null,q)
 let place=nearestPlace(places,m)
 row(9,place.name?met(place.d):'—',place.name||'Spisak nije dostupan',place.name?place:null,q)
 await ht;if(id!==seq)return
 q.note=(q.fail?'OSM je nepotpun. ':'')+'Vazdušne udaljenosti · OSM i GeoNames. BEWARE (2016) pokriva deo Srbije. Bez zapisa ne znači bez opasnosti.'
 $('note').textContent=q.note;q.done=true;updateSave()
 $('pdf').disabled=$('download').disabled=false
 $('pdf').onclick=()=>printReport([q]);$('download').onclick=()=>saveGeo([q])
}
function saveGeo(arr){
 const keys=['waterway','forest','road','school','pharmacy','transit','health','fuel','landslide','settlement']
 let features=arr.map(q=>({type:'Feature',properties:{label:labelOf(q),example:q.sample,area_m2:q.m.area,perimeter_m:q.m.len,osm_incomplete:q.fail,terrain:q.terrain,terrain_source:'Mapzen Terrain Tiles z12',...Object.fromEntries(q.rows.map((r,i)=>[keys[i],{distance_m:r.out?(i===8?Math.round(r.out.d/100)*100:Math.round(r.out.d*10)/10):null,label:r.val,detail:r.desc}])),notes:q.note},geometry:{type:'Polygon',coordinates:[[...q.p,q.p[0]]]}}))
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(features.length===1?features[0]:{type:'FeatureCollection',features})],{type:'application/geo+json'}));a.download='GeoPlac.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function table(arr){
 let el=document.createElement('table')
 function line(label,vals,small=[]){
  let tr=el.insertRow();[label,...vals].forEach((v,i)=>{let td=tr.insertCell();td.textContent=v;if(small[i-1]){let s=document.createElement('small');s.textContent=small[i-1];td.append(s)}})
 }
 line('Lokacija',arr.map((q,i)=>arr.length===1?'Plac':'Plac '+(i?'B':'A')),arr.map(labelOf))
 line('Površina',arr.map(q=>num(q.m.area)+' m²'))
 line('Obim',arr.map(q=>met(q.m.len)))
 for(let i of [0,1,2,8,9,3,4,5,6,7])line(names[i],arr.map(q=>q.rows[i].val),arr.map(q=>q.rows[i].desc))
 relNames.forEach((name,i)=>line(name,arr.map(q=>relVals(q.terrain)[i]),arr.map(q=>!i?(!q.terrain?'Model nedostupan':!q.terrain.count?'Kod prvog temena':q.terrain.count+' ćelija'):'')))
 return el
}
function footer(arr){
 const el=document.createElement('p');el.className='note'
 el.textContent=(arr.some(q=>q.fail)?'Deo OSM podataka nije učitan. ≤ označava gornju granicu. ':'')+'Vazdušne udaljenosti od ručno unetih granica. © OpenStreetMap saradnici · OpenFreeMap · OpenMapTiles · GeoNames · Mapzen Terrain Tiles (~27 m) · GeoLISS BEWARE 2016 (delimično). Crta označava nedostupan podatak ili izostanak zapisa u dometu. Ovo nije procena rizika niti katastarski izveštaj.'
 return el
}
function printReport(arr){
 document.getElementById('report')?.remove()
 let r=document.createElement('section');r.id='report'
 r.innerHTML='<h1>GeoPlac · '+(arr.length===2?'Poređenje placeva':'Analiza zemljišta')+'</h1><p>'+new Date().toLocaleDateString('sr-Latn')+'</p><div class="draws"></div>'
 for(let q of arr){
  let c=document.createElement('canvas');c.width=700;c.height=250;let g=c.getContext('2d')
  g.fillStyle='#eff6f0';g.fillRect(0,0,700,250)
  let pts=q.p.map(q.m.xy),dx=pts.map(a=>a[0]),dy=pts.map(a=>a[1]),mid=a=>(Math.max(...a)+Math.min(...a))/2
  let k=Math.min(450/(Math.max(...dx)-Math.min(...dx)),190/(Math.max(...dy)-Math.min(...dy)))
  g.beginPath();for(let [x,y] of pts)g.lineTo(350+k*(x-mid(dx)),115-k*(y-mid(dy)))
  g.closePath();g.strokeStyle='#145240';g.lineWidth=4;g.fillStyle='#c1ef8a';g.fill();g.stroke();g.fillStyle='#124f40';g.font='20px Arial';g.fillText('↑ N',630,35);g.fillText(q.center.lat.toFixed(5)+', '+q.center.lng.toFixed(5),18,238);r.querySelector('.draws').append(c)
 }
 r.append(table(arr),footer(arr));r.lastChild.prepend('Skice imaju zasebne razmere. ')
 document.body.append(r);document.body.classList.add('printout')
 const modal=$('comparison').open;if(modal)$('comparison').close()
 window.addEventListener('afterprint',()=>{document.body.classList.remove('printout');r.remove();if(modal&&!$('comparison').open)$('comparison').showModal()},{once:true})
 window.print()
}
function compare(){
 let box=$('matrix');box.replaceChildren()
 if(!pinned||!current||same()||!current.done){
  box.innerHTML='<p>'+(pinned?'Plac A je sačuvan. Izaberi drugi primer ili nacrtaj drugi plac i sačekaj analizu.':'Nakon analize izaberi „Sačuvaj za poređenje“, pa nacrtaj drugi plac ili izaberi primer.')+'</p><button class="main" id="continue">Nastavi</button>'
  $('continue').onclick=()=>$('comparison').close()
 }else{
  let both=[pinned,current]
  box.innerHTML='<div class="buttons"><button id="paper" class="secondary">Štampa / PDF</button><button id="pair" class="secondary">GeoJSON</button></div>'
  box.append(table(both),footer(both));$('paper').onclick=()=>printReport(both);$('pair').onclick=()=>saveGeo(both)
 }
 $('comparison').showModal();$('comparison').scrollTop=0
}
$('compare').onclick=compare;$('quit').onclick=()=>$('comparison').close()
function example(va){
 let x=va?19.881:20.132,y=va?44.267:45.598
 sample=true;title=va?'Valjevo':'Novi Bečej';$('q').value='';poly=[[-.0014,-.00048],[-.00082,.00083],[.00069,.00065],[.00114,-.00035],[.0001,-.00094]].map(([u,v])=>[x+u,y+v]);map.setView([y,x],16);finish()
}
$('nb').onclick=()=>example(false);$('va').onclick=()=>example(true);example(false)
