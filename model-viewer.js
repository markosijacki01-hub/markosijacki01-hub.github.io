(() => {
  'use strict';
  const sr=new URLSearchParams(location.search).get('lang')==='sr';
  const t=(en,rs)=>sr?rs:en;
  document.documentElement.lang=sr?'sr-Latn':'en';
  const name=document.body.dataset.model;
  const geneva=name==='geneva';
  const gd=document.getElementById(document.body.dataset.plot);
  const header=document.getElementById('model-toolbar');
  header.innerHTML='<h1>'+ (geneva?t('Geneva · interactive surface model','Ženeva · interaktivni model površine'):t('Aletsch · interactive terrain','Aletsch · interaktivni reljef'))+'</h1><p>'+ (geneva?t('Filter derived surface classes. Hidden cells create gaps in the visualization. This is a 4 m grid, not raw LiDAR points.','Filtriraj izvedene klase površine. Skrivene ćelije ostavljaju praznine. Ovo je mreža 4 m, a ne sirove LiDAR tačke.'):t('Drag to rotate; scroll or pinch to zoom. Historical ice extents are displayed on modern terrain.','Prevuci za rotaciju; skroluj ili zumiraj prstima. Istorijski obuhvati leda prikazani su na savremenom reljefu.'))+'</p><div class="controls"></div><div class="status" role="status" aria-live="polite"></div>';
  const controls=header.querySelector('.controls'),status=header.querySelector('.status');
  function button(label,action,color){const b=document.createElement('button');b.type='button';if(color){const dot=document.createElement('span');dot.className='chip';dot.style.setProperty('--class-color',color);dot.setAttribute('aria-hidden','true');b.append(dot);}b.append(document.createTextNode(label));b.addEventListener('click',action);controls.append(b);return b;}
  function canvasFallback(original, target) {
    const canvas=document.createElement('canvas');canvas.className='fallback-terrain';canvas.tabIndex=0;
    canvas.setAttribute('aria-label',t('Interactive projected terrain. Drag or use arrow keys to rotate.','Interaktivni projektovani reljef. Prevuci ili koristi strelice za rotaciju.'));
    target.style.display='none';target.parentNode.append(canvas);
    const ctx=canvas.getContext('2d'),z=original.z,classes=original.surfacecolor,rows=z.length,cols=z[0].length;
    const sample=Math.max(1,Math.ceil(Math.max(rows,cols)/160));
    let min=Infinity,max=-Infinity;
    for(const row of z)for(const val of row)if(Number.isFinite(val)){min=Math.min(min,val);max=Math.max(max,val)}
    const palette=['#101820','#87939D','#31B879','#B8DEEF','#56B4E9','#F4CC70','#FF912F','#E63946'];
    let active=new Set([1,2,3,4,5,6,7]),yaw=-.62,pitch=.64,zoom=1,queued=false;
    const xspan=geneva?1000:18.94,yspan=geneva?1000:25.94,depth=Math.max(xspan,yspan),exag=geneva?2.5:1;
    const ratioX=xspan/depth,ratioY=yspan/depth;
    function color(v){if(geneva)return palette[v]||palette[0];if(v===2)return '#38BDF8';if(v===3)return '#F97316';if(v===4)return '#FDE047';const g=Math.round(75+Math.min(1,Math.max(0,v))*120);return 'rgb('+g+','+g+','+g+')';}
    function draw(){
      queued=false;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#101820';ctx.fillRect(0,0,w,h);
      const scale=Math.min(w,h)*.83*zoom,cy=h*.54,cp=Math.cos(pitch),sp=Math.sin(pitch),co=Math.cos(yaw),si=Math.sin(yaw);
      function project(i,j,value){const X=(j/(cols-1)-.5)*ratioX,Y=(i/(rows-1)-.5)*ratioY,Z=(value-min)/depth*exag;const x=X*co-Y*si,y=X*si+Y*co;return [w*.5+x*scale,cy+(y*sp-Z*cp)*scale,y*cp+Z*sp];}
      const cells=[];
      for(let i=0;i<rows-1;i+=sample)for(let j=0;j<cols-1;j+=sample){
        const i2=Math.min(rows-1,i+sample),j2=Math.min(cols-1,j+sample),cat=classes[i][j];
        if(geneva&&!active.has(cat))continue;
        const val=[z[i][j],z[i][j2],z[i2][j2],z[i2][j]];
        if(!val.every(Number.isFinite))continue;
        const pts=[project(i,j,val[0]),project(i,j2,val[1]),project(i2,j2,val[2]),project(i2,j,val[3])];
        cells.push([pts.reduce((a,p)=>a+p[2],0)/4,pts,cat]);
      }
      cells.sort((a,b)=>a[0]-b[0]);
      for(const [,pts,cat] of cells){ctx.fillStyle=color(cat);ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;ctx.beginPath();pts.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke();}
      ctx.fillStyle='#aebdc8';ctx.font='12px system-ui';ctx.fillText(t('Compatibility mode · sampled terrain rendering','Kompatibilni režim · uzorkovani prikaz reljefa'),12,h-14);
    }
    function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}
    let last=null;
    canvas.addEventListener('pointerdown',e=>{last=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener('pointermove',e=>{if(!last)return;yaw+=(e.clientX-last[0])*.008; pitch=Math.max(.13,Math.min(Math.PI/2,pitch+(e.clientY-last[1])*.007));last=[e.clientX,e.clientY];schedule()});
    ['pointerup','pointercancel','lostpointercapture'].forEach(k=>canvas.addEventListener(k,()=>last=null));
    canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom=Math.max(.55,Math.min(3,zoom-e.deltaY*.002));schedule()},{passive:false});
    canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.12;if(e.key==='ArrowRight')yaw+=.12;if(e.key==='ArrowUp')pitch=Math.min(Math.PI/2,pitch+.1);if(e.key==='ArrowDown')pitch=Math.max(.13,pitch-.1);if(e.key==='+')zoom=Math.min(3,zoom*1.15);if(e.key==='-')zoom=Math.max(.55,zoom/1.15);schedule()});
    new ResizeObserver(schedule).observe(canvas);schedule();
    return {reset(){yaw=-.62;pitch=.64;zoom=1;schedule()},top(){yaw=0;pitch=Math.PI/2;zoom=1;schedule()},zoom(f){zoom=Math.max(.55,Math.min(3,zoom*f));schedule()},filter(set){active=new Set(set);schedule()}};
  }
  function ready(){
    if(!gd?.data?.length||!gd._fullLayout){requestAnimationFrame(ready);return;}
    const original=gd.data[0];
    const camera=JSON.parse(JSON.stringify(gd.layout.scene.camera));
    let supported=false;try{let test=document.createElement('canvas');supported=!!(test.getContext('webgl2')||test.getContext('webgl'));}catch(e){}
    const fallback=supported?null:canvasFallback(original,gd);
    button(t('Reset view','Početni pogled'),()=>fallback?fallback.reset():Plotly.relayout(gd,{'scene.camera':camera}));
    button(t('Top view','Pogled odozgo'),()=>fallback?fallback.top():Plotly.relayout(gd,{'scene.camera':{eye:{x:0,y:0,z:2.2},up:{x:0,y:1,z:0}}}));
    if(fallback){button(t('Zoom in','Uvećaj'),()=>fallback.zoom(1.18));button(t('Zoom out','Umanji'),()=>fallback.zoom(1/1.18));}
    if(!geneva){
      const legend=document.createElement('div');legend.className='model-legend';
      [[t('Common extent','Zajednički obuhvat'),'#38BDF8'],[t('1973 only','Samo 1973.'),'#F97316'],[t('2023 only','Samo 2023.'),'#FDE047']].forEach(([label,color])=>{const item=document.createElement('span'),dot=document.createElement('i');dot.style.background=color;item.append(dot,document.createTextNode(label));legend.append(item)});header.append(legend);
    }
    if(geneva){
      const classes=original.surfacecolor;
      const z=original.z;
      const active=new Set([1,2,3,4,5,6,7]);
      const rows=[
        [1,t('Other surface','Ostala površina'),'#87939D'],[2,t('Vegetation','Vegetacija'),'#31B879'],
        [3,t('Roofs 0–5 m','Krovovi 0–5 m'),'#B8DEEF'],[4,t('Roofs 5–10 m','Krovovi 5–10 m'),'#56B4E9'],
        [5,t('Roofs 10–20 m','Krovovi 10–20 m'),'#F4CC70'],[6,t('Roofs 20–40 m','Krovovi 20–40 m'),'#FF912F'],
        [7,t('Roofs ≥40 m','Krovovi ≥40 m'),'#E63946']
      ];
      const toggles=new Map();
      let pending=false;
      function paint(){
        if(pending)return;
        pending=true;requestAnimationFrame(()=>{
          pending=false;
          const masked=z.map((row,i)=>row.map((value,j)=>active.has(classes[i][j])?value:null));
          if(fallback)fallback.filter(active);else Plotly.restyle(gd,{z:[masked],connectgaps:false},[0]);
          toggles.forEach((b,k)=>b.setAttribute('aria-pressed',String(active.has(k))));
          status.textContent=active.size+' / 7 '+t('surface classes visible','klasa površine vidljivo');
        });
      }
      rows.forEach(([id,label,color])=>{const b=button(label,()=>{active.has(id)?active.delete(id):active.add(id);paint()},color);b.setAttribute('aria-pressed','true');toggles.set(id,b)});
      button(t('Show all','Prikaži sve'),()=>{rows.forEach(([id])=>active.add(id));paint()});
      button(t('Clear classes','Sakrij klase'),()=>{active.clear();paint()});
      paint();
    }
    if(!fallback)Plotly.relayout(gd,{title:{text:''},margin:{l:0,r:0,b:0,t:12},autosize:true});
    window.addEventListener('resize',()=>{if(!fallback)Plotly.Plots.resize(gd)},{passive:true});
  }
  ready();
})();
