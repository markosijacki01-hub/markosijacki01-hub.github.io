(() => {
  'use strict';
  const sr=new URLSearchParams(location.search).get('lang')==='sr',t=(a,b)=>sr?b:a;
  document.documentElement.lang=sr?'sr-Latn':'en';
  const $=id=>document.getElementById(id),canvas=$('cloud'),ctx=canvas.getContext('2d');
  const fmt=n=>n.toLocaleString(sr?'sr-Latn-RS':'en-US');
  const info={
    1:['Unclassified','Neklasifikovano','#94a3b8'],2:['Ground','Teren','#b8a585'],3:['Vegetation','Vegetacija','#38c77e'],
    6:['Building roofs','Krovovi','#ff6974'],9:['Water','Voda','#43c4eb'],14:['Power lines','Dalekovodi','#ffd34f'],
    15:['Transmission towers','Stubovi dalekovoda','#ad8cff'],17:['Bridge decks','Mostovske ploče','#ff9e4f'],
    26:['Building façades','Fasade','#da80ed'],27:['Bridge supports','Stubovi mostova','#f9ecd3']
  };
  const color=Object.fromEntries(Object.entries(info).map(([k,v])=>[k,v[2]]));
  let data,meta,active=new Set(),buttons=new Map(),yaw=-.68,pitch=.7,zoom=1,drag=null,queued=false,interactive=false,pointSize=1.6,mode='class';
  const initView=()=>{yaw=-.68;pitch=.7;zoom=1;schedule()};
  $('title').textContent=t('Geneva · measured LiDAR point cloud','Ženeva · stvarni LiDAR oblak tačaka');
  $('description').textContent=t('Drag to rotate, use the zoom controls, select classes independently. Elevation is visually exaggerated 2×.','Prevuci za rotaciju, koristi kontrole zumiranja i pojedinačno uključi klase. Vertikalno preuveličanje 2×.');
  $('view-label').textContent=t('Class colors · 2× vertical exaggeration','Boje klasa · vertikalno preuveličanje 2×');
  function button(container,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);$(container).append(b);return b}
  button('controls',t('Reset view','Početni pogled'),initView);
  button('controls',t('Top view','Pogled odozgo'),()=>{yaw=0;pitch=Math.PI/2;zoom=1;schedule()});
  button('controls',t('Zoom +','Uvećaj'),()=>{zoom=Math.min(4,zoom*1.2);schedule()});
  button('controls',t('Zoom −','Umanji'),()=>{zoom=Math.max(.45,zoom/1.2);schedule()});
  button('controls',t('Show all','Prikaži sve'),()=>{meta?.classes.forEach(c=>active.add(c.code));sync()});
  button('controls',t('Hide all','Sakrij sve'),()=>{active.clear();sync()});
  const modeBtn=button('controls',t('Color: classification','Boja: klasifikacija'),()=>{mode=mode==='class'?'height':'class';modeBtn.textContent=mode==='class'?t('Color: classification','Boja: klasifikacija'):t('Color: elevation','Boja: visina');$('view-label').textContent=mode==='class'?t('Class colors · 2× vertical exaggeration','Boje klasa · vertikalno preuveličanje 2×'):t('Elevation: blue → yellow · 2× vertical exaggeration','Visina: plava → žuta · vertikalno preuveličanje 2×');schedule()});
  function sync(){
    if(!meta)return;
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(active.has(k))));
    const selected=meta.classes.filter(c=>active.has(c.code)).reduce((a,c)=>a+c.sample,0);
    $('status').textContent=fmt(selected)+' / '+fmt(meta.sample)+' '+t('sampled points visible','uzorkovanih tačaka vidljivo')+' · '+active.size+' / '+meta.classes.length+' '+t('classes','klasa');
    schedule();
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}
  function draw(){
    queued=false;if(!data||!ctx)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const d=Math.min(devicePixelRatio||1,1.5);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
    ctx.setTransform(d,0,0,d,0,0);
    ctx.fillStyle='#101820';ctx.fillRect(0,0,w,h);
    const bg=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)/1.5);bg.addColorStop(0,'#192a36');bg.addColorStop(1,'#101820');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const scale=Math.min(w,h)*.83*zoom/1000;
    function project(x,y,z){const X=x*co-y*si,Y=x*si+y*co;return [w*.5+X*scale,h*.55+(Y*sp-z*cp)*scale,Y*cp+z*sp]}
    // Schematic orientation grid in local metres below the measured tile.
    ctx.strokeStyle='#8198ac22';ctx.lineWidth=.7;
    for(let i=-500;i<=500;i+=100){for(const line of [[i,-500,i,500],[-500,i,500,i]]){const a=project(line[0],line[1],-3),b=project(line[2],line[3],-3);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}
    // Approximate depth sort in 96 buckets, using the original local XYZ of every selected sampled point.
    const stride=interactive?3:1,bins=Array.from({length:96},()=>[]),n=data.length/4,screenX=new Float32Array(n),screenY=new Float32Array(n);
    for(let i=0;i<n;i+=stride){
      const k=i*4,cls=data[k+3];if(!active.has(cls))continue;
      const x=data[k]-500,y=500-data[k+1],z=data[k+2]*2;
      const p=project(x,y,z);if(p[0]<-3||p[0]>w+3||p[1]<-3||p[1]>h+3)continue;
      screenX[i]=p[0];screenY[i]=p[1];bins[Math.max(0,Math.min(95,Math.floor((p[2]+800)/1600*96)))].push(i);
    }
    const size=Math.max(.8,Math.min(3,pointSize*zoom*.82));
    let previous='';
    for(const bin of bins)for(const i of bin){const k=i*4,cls=data[k+3];const c=mode==='class'?color[cls]:'hsl('+Math.round(215-160*Math.min(1,data[k+2]/95))+',83%,57%)';if(c!==previous){ctx.fillStyle=c;previous=c;}ctx.fillRect(screenX[i]-size/2,screenY[i]-size/2,size,size)}
    // Compass axes reflect current orbit; no fabricated geospatial points.
    const origin=[35,h-38];for(const [label,dx,dy,col] of [['E',co,si*sp,'#f69886'],['N',si,-co*sp,'#82ddab']]){ctx.strokeStyle=col;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(...origin);ctx.lineTo(origin[0]+dx*25,origin[1]+dy*25);ctx.stroke();ctx.font='bold 11px system-ui';ctx.fillText(label,origin[0]+dx*28,origin[1]+dy*28)}
  }
  function stop(){drag=null;interactive=false;schedule()}
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;drag=[e.clientX,e.clientY];interactive=true;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.008; pitch=Math.max(.1,Math.min(Math.PI/2,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY];schedule()});
  ['pointerup','pointercancel','lostpointercapture'].forEach(e=>canvas.addEventListener(e,stop));
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom=Math.max(.45,Math.min(4,zoom-e.deltaY*.002));schedule()},{passive:false});
  canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.12;if(e.key==='ArrowRight')yaw+=.12;if(e.key==='ArrowUp')pitch=Math.min(Math.PI/2,pitch+.13);if(e.key==='ArrowDown')pitch=Math.max(.1,pitch-.13);if(e.key==='+')zoom=Math.min(4,zoom*1.15);if(e.key==='-')zoom=Math.max(.45,zoom/1.15);schedule()});
  new ResizeObserver(schedule).observe(canvas);
  Promise.all([fetch('./geneva-point-sample.json').then(r=>{if(!r.ok)throw Error('metadata');return r.json()}),fetch('./geneva-point-sample.bin').then(r=>{if(!r.ok)throw Error('points');return r.arrayBuffer()})]).then(([m,buf])=>{
    meta=m;data=new Float32Array(buf);if(data.length!==meta.sample*4)throw Error('point count mismatch');
    meta.classes.forEach(({code,count})=>{const name=info[code]?.[sr?1:0]||String(code);active.add(code);const b=button('classes','',()=>{active.has(code)?active.delete(code):active.add(code);sync()});const dot=document.createElement('span');dot.className='class-chip';dot.style.setProperty('--col',color[code]);dot.setAttribute('aria-hidden','true');b.append(dot,document.createTextNode(name));const span=document.createElement('span');span.className='class-n';span.textContent=fmt(count);b.append(span);b.title=t('Original class '+code+' · '+fmt(count)+' source points','Izvorna klasa '+code+' · '+fmt(count)+' izvornih tačaka');buttons.set(code,b)});
    $('source').textContent='swisstopo swissSURFACE3D · 2025 · Tile 2499-1115 · LV95 (EPSG:2056) · '+fmt(meta.total)+' '+t('source points','izvornih tačaka');
    $('sampling').textContent=t('Deterministic random sample with rare classes retained or capped. The displayed point proportions are not the source class distribution.','Determinističko slučajno uzorkovanje; retke klase zadržane ili ograničene. Udeli prikazanih tačaka nisu izvorna raspodela klasa.');
    sync();
  }).catch(()=>{$('status').textContent=t('Unable to load point data. Reload the viewer.','Nije moguće učitati tačke. Osveži prikaz.')});
})();
