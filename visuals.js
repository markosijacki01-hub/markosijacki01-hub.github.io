/* Lightweight, dependency-free 3D visualizations. Schematic globe and synthetic point cloud. */
(() => {
  "use strict";
  const DEG=Math.PI/180;
  const reduce=()=>window.portfolioReduceMotion?.() ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const safeCtx=c=>c&&c.getContext?c.getContext("2d"):null;
  function sizeCanvas(c,ctx){
    const rect=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);
    const w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height));
    if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
    ctx.setTransform(d,0,0,d,0,0);return [w,h];
  }
  function bindOrbit(el,state,paint,opts={}){
    let active=false,x=0,y=0,moved=false;
    const stop=()=>{active=false;el.classList.remove("dragging")};
    el.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;active=true;moved=false;x=e.clientX;y=e.clientY;el.setPointerCapture?.(e.pointerId);el.classList.add("dragging");opts.pause?.()});
    el.addEventListener("pointermove",e=>{if(!active)return;const dx=e.clientX-x,dy=e.clientY-y;moved=moved||Math.abs(dx)+Math.abs(dy)>2;x=e.clientX;y=e.clientY;state.yaw+=dx*(opts.rate||.01);state.pitch=clamp(state.pitch+dy*.007,opts.minPitch??-.9,opts.maxPitch??.9);paint()});
    el.addEventListener("pointerup",stop);el.addEventListener("pointercancel",stop);el.addEventListener("lostpointercapture",stop);
    el.addEventListener("keydown",e=>{const map={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,-.09],ArrowDown:[0,.09]};if(map[e.key]){e.preventDefault();opts.pause?.();state.yaw+=map[e.key][0];state.pitch=clamp(state.pitch+map[e.key][1],opts.minPitch??-.9,opts.maxPitch??.9);paint()}if(opts.zoom&&(e.key==="+"||e.key==="-")){e.preventDefault();state.zoom=clamp(state.zoom+(e.key==="+"?.1:-.1),.65,2);paint()}});
    if(opts.zoom)el.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();state.zoom=clamp(state.zoom-e.deltaY*.001,.65,2);paint()},{passive:false});
  }
  function initGlobe(){
    const c=document.getElementById("portfolio-globe"),ctx=safeCtx(c);if(!ctx)return ()=>{};
    const state={yaw:-21*DEG,pitch:44*DEG}, base={...state};
    const geo=window.portfolioWorld;const inset=document.getElementById("serbia-inset"),insetCtx=safeCtx(inset);
    let running=!reduce(),raf=0,last=0,alive=true,visible=true;
    const play=document.getElementById("globe-spin"),reset=document.getElementById("globe-reset");
    const sync=()=>{play.setAttribute("aria-pressed",String(running));play.textContent=running?play.dataset.pause:play.dataset.play};
    const sphere=(lon,lat)=>{const l=lon*DEG+state.yaw,p=lat*DEG,xx=Math.cos(p)*Math.sin(l), yy=Math.sin(p),zz=Math.cos(p)*Math.cos(l),cp=Math.cos(state.pitch),sp=Math.sin(state.pitch);return [xx,yy*cp-zz*sp,yy*sp+zz*cp]};
    function paint(time=0){
      if(!alive)return;
      const [w,h]=sizeCanvas(c,ctx);ctx.clearRect(0,0,w,h);const r=Math.min(w*.39,h*.43),cx=w*.5,cy=h*.5+2;
      // Soft atmospheric lighting and orthographic latitude/longitude graticule.
      const halo=ctx.createRadialGradient(cx,cy,r*.72,cx,cy,r*1.26);halo.addColorStop(0,"#b9151ca0");halo.addColorStop(.55,"#45141465");halo.addColorStop(1,"#0c090b00");ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
      ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
      const fill=ctx.createRadialGradient(cx-r*.32,cy-r*.35,r*.05,cx,cy,r*1.02);fill.addColorStop(0,"#381717");fill.addColorStop(.55,"#1f1212");fill.addColorStop(1,"#101010");ctx.fillStyle=fill;ctx.fillRect(0,0,w,h);
      // A dot-sampled sphere conveys geographic coordinates without claiming continental detail.
      for(let lat=-86;lat<=86;lat+=3.6){const step=3.6/Math.max(.19,Math.cos(lat*DEG));for(let lon=-180;lon<180;lon+=step){const [x,y,z]=sphere(lon,lat);if(z<0)continue;const light=.13+.36*z;ctx.fillStyle="rgba(255,66,53,"+light.toFixed(2)+")";const s=.75+z*.85;ctx.fillRect(cx+x*r-s/2,cy-y*r-s/2,s,s)}}
      function trace(points,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();let pen=false;for(const [lon,lat] of points){const [x,y,z]=sphere(lon,lat);if(z<.006){pen=false;continue}if(!pen){ctx.moveTo(cx+x*r,cy-y*r);pen=true}else ctx.lineTo(cx+x*r,cy-y*r)}ctx.stroke()}
      if(geo){
        // Densely sampled Natural Earth land polygons provide real continent silhouettes.
        for(const [lon,lat] of geo.dots){const [x,y,z]=sphere(lon,lat);if(z<0)continue;const s=clamp(r*.012,1.1,3.2);ctx.fillStyle="rgba(255,91,76,"+(.55+.39*z).toFixed(2)+")";ctx.fillRect(cx+x*r-s*.5,cy-y*r-s*.5,s,s)}
        for(const poly of geo.land)for(const ring of poly)trace(ring,"#fa7565af",.72);
        for(const poly of geo.serbiaConstitutional)for(const ring of poly)trace(ring,"#fff4ef",1.8);
      }
      for(let lon=-180;lon<180;lon+=30){const a=[];for(let p=-89;p<=89;p+=2)a.push([lon,p]);trace(a,"#ee3b3046",.8)}
      for(let lat=-75;lat<=75;lat+=15){const a=[];for(let l=-180;l<=180;l+=2)a.push([l,lat]);trace(a,lat===0?"#ff74658e":"#ee3b3046",lat===0?1.3:.7)}
      ctx.restore();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="#f74d4192";ctx.lineWidth=1.5;ctx.stroke();
      // Marker is Serbia's approximate national center, not a precise survey coordinate.
      const [mx,my,mz]=sphere(21,44);if(mz>.05){const px=cx+mx*r,py=cy-my*r,ring=reduce()?10:10+3*Math.sin(time*.002);ctx.beginPath();ctx.arc(px,py,ring,0,Math.PI*2);ctx.strokeStyle="#ff5745ba";ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fillStyle="#fff4ee";ctx.shadowBlur=18;ctx.shadowColor="#ff526f";ctx.fill();ctx.shadowBlur=0;
      const tx=clamp(px+30,13,w-104),ty=clamp(py-28,18,h-50);ctx.strokeStyle="#ff7965a4";ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(tx-6,ty+14);ctx.lineTo(tx+8,ty+14);ctx.stroke();ctx.fillStyle="#fff4f0";ctx.font="600 13px system-ui";ctx.fillText(c.dataset.region,tx,ty+5)}
      // Draw an orbital ellipse outside the sphere to communicate its three-dimensional form.
      ctx.save();ctx.translate(cx,cy);ctx.rotate(-.39);ctx.strokeStyle="#e6463645";ctx.setLineDash([3,6]);ctx.beginPath();ctx.ellipse(0,0,r*1.19,r*.32,0,.03,Math.PI*.98);ctx.stroke();ctx.restore();
    }
    function paintInset(){
      if(!geo||!insetCtx||!inset)return;const [w,h]=sizeCanvas(inset,insetCtx);insetCtx.clearRect(0,0,w,h);const polygons=geo.serbiaConstitutional,all=polygons.flat(2),minX=Math.min(...all.map(a=>a[0])),maxX=Math.max(...all.map(a=>a[0])),minY=Math.min(...all.map(a=>a[1])),maxY=Math.max(...all.map(a=>a[1])),correction=Math.cos(44*DEG);
      const scale=Math.min((w-22)/((maxX-minX)*correction),(h-18)/(maxY-minY));const ox=(w-(maxX-minX)*correction*scale)/2,oy=(h-(maxY-minY)*scale)/2;
      function draw(polys,fill,stroke,dash=[]){insetCtx.fillStyle=fill;insetCtx.strokeStyle=stroke;insetCtx.lineWidth=1.3;insetCtx.setLineDash(dash);for(const poly of polys){insetCtx.beginPath();for(const ring of poly){ring.forEach(([lon,lat],i)=>{const x=ox+(lon-minX)*correction*scale,y=oy+(maxY-lat)*scale;i?insetCtx.lineTo(x,y):insetCtx.moveTo(x,y)});insetCtx.closePath()}insetCtx.fill("evenodd");insetCtx.stroke()}}
      draw(geo.serbiaConstitutional,"#c53028","#fff0ed");insetCtx.setLineDash([]);
    }
    function loop(t){if(!alive)return;const dt=last?Math.min(65,t-last):0;if(!last||dt>=28){last=t;if(running&&visible){state.yaw+=dt*.00016;paint(t)}}raf=requestAnimationFrame(loop)}
    bindOrbit(c,state,()=>paint(performance.now()),{rate:.009,pause:()=>{running=false;sync()},minPitch:-1.2,maxPitch:1.2});
    play.addEventListener("click",()=>{running=!running;sync()});reset.addEventListener("click",()=>{Object.assign(state,base);running=false;sync();paint(performance.now())});
    const ro=new ResizeObserver(()=>{paint(performance.now());paintInset()});ro.observe(c);if(inset)ro.observe(inset);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting});io.observe(c);
    sync();paint();paintInset();raf=requestAnimationFrame(loop);return ()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect()};
  }
  const palette={ground:"#79b7bd",building:"#f5ca81",vegetation:"#73e0a1",road:"#b5a1ef"};
  function data(){
    let seed=4319;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const points=[];const push=(x,y,z,k)=>points.push({x,y,z,k,i:.45+.55*rnd()});
    const height=(x,y)=>1.1*Math.sin(x*.11)+.68*Math.cos(y*.16)+.22*Math.sin(y*.2+x*.15);
    // Terrain, roads, three block-shaped roofs, tree canopy and trunks: synthetic geometry only.
    for(let j=0;j<90;j++)for(let i=0;i<105;i++){const x=(i-52)*.56+(rnd()-.5)*.35,y=(j-45)*.56+(rnd()-.5)*.35;push(x,y,height(x,y),Math.abs(y-1)<2.8?"road":"ground")}
    const buildings=[[-12,-11,10,8,8],[2,10,12,7,12],[14,-7,9,11,6],[-16,9,6,7,4]];
    buildings.forEach(([cx,cy,w,l,h])=>{const base=height(cx,cy);for(let i=0;i<370;i++){const x=cx+(rnd()-.5)*w,y=cy+(rnd()-.5)*l;push(x,y,base+h+Math.abs(x-cx)*.12,"building")}for(let i=0;i<270;i++){const s=Math.floor(rnd()*4),a=rnd()-.5,z=base+rnd()*h;push(cx+(s<2?(s===0?-.5:.5):a)*w,cy+(s>=2?(s===2?-.5:.5):a)*l,z,"building")}});
    const trees=[[-24,-15],[-22,-21],[-20,-5],[-6,-22],[0,-20],[7,-18],[20,-20],[24,-15],[23,9],[20,16],[11,20],[6,19],[-9,19],[-24,14],[-22,21],[0,2]];
    trees.forEach(([cx,cy])=>{const h=3+rnd()*4,ground=height(cx,cy);for(let i=0;i<160;i++){const u=rnd()*2-1,a=rnd()*Math.PI*2,r=1.5+1.1*rnd(),rr=Math.sqrt(1-u*u);push(cx+Math.cos(a)*rr*r,cy+Math.sin(a)*rr*r,ground+h+u*1.8,"vegetation")}for(let i=0;i<22;i++)push(cx+(rnd()-.5)*.3,cy+(rnd()-.5)*.3,ground+rnd()*h,"vegetation")});
    return points;
  }
  function initCloud(){
    const c=document.getElementById("point-cloud"),ctx=safeCtx(c);if(!ctx)return ()=>{};
    const points=data(),state={yaw:-.68,pitch:.63,zoom:1},base={...state},mode=document.getElementById("cloud-mode"),count=document.getElementById("cloud-count"),zoom=document.getElementById("cloud-zoom");
    const toggles=[...document.querySelectorAll("[data-cloud-class]")];
    const active=new Set(["ground","building","vegetation","road"]);
    let alive=true,queued=false;
    function paint(){
      if(!alive)return;queued=false;const [w,h]=sizeCanvas(c,ctx);ctx.clearRect(0,0,w,h);
      const bg=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.max(w,h)*.68);bg.addColorStop(0,"#272323");bg.addColorStop(1,"#111111");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const sin=Math.sin(state.yaw),cos=Math.cos(state.yaw),sinP=Math.sin(state.pitch),cosP=Math.cos(state.pitch);
      const scale=Math.min(w/85,h/53)*state.zoom,centerX=w*.5,centerY=h*.54;
      function project(x,y,z){const rx=x*cos-y*sin,ry=x*sin+y*cos;return [centerX+rx*scale,centerY+(ry*sinP-z*cosP)*scale,ry*cosP+z*sinP]}
      ctx.lineWidth=.75;ctx.strokeStyle="#a94f462e";
      function line(x1,y1,x2,y2){const a=project(x1,y1,-2),b=project(x2,y2,-2);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
      for(let n=-30;n<=30;n+=6){line(-30,n,30,n);line(n,-30,n,30)}
      // Painter's ordering gives the orthographic projection real depth, without remote dependencies.
      const visible=[];for(const p of points){if(!active.has(p.k))continue;const v=project(p.x,p.y,p.z);if(v[0]<-4||v[0]>w+4||v[1]<-4||v[1]>h+4)continue;visible.push([v,p])}
      visible.sort((a,b)=>a[0][2]-b[0][2]);
      const scheme=mode.value;for(const [v,p] of visible){let color=palette[p.k];if(scheme==="elevation"){const h=clamp((p.z+2)/17,0,1);color="hsl("+(202-h*171)+",76%,"+(42+h*18)+"%)"}else if(scheme==="intensity"){const l=Math.round(38+p.i*43);color="hsl(185,14%,"+l+"%)"}ctx.globalAlpha=.62+p.i*.32;ctx.fillStyle=color;const s=clamp(scale*.26*(p.k==="ground"?.76:1.13),1,3.4);ctx.fillRect(v[0]-s/2,v[1]-s/2,s,s)}
      ctx.globalAlpha=1;const n=points.filter(p=>active.has(p.k)).length;count.textContent=n.toLocaleString(document.documentElement.lang==="en"?"en-US":"sr-Latn-RS");zoom.value=state.zoom;
      // Axis triad gives an orientation cue.
      const org=[38,h-36];ctx.font="600 11px system-ui";
      for(const [vec,label,color] of [[[9,0,0],"X","#e7a67d"],[[0,9,0],"Y","#78dba5"],[[0,0,9],"Z","#72d2e8"]]){const p0=project(0,0,0),p1=project(...vec),dx=(p1[0]-p0[0])*.55,dy=(p1[1]-p0[1])*.55;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...org);ctx.lineTo(org[0]+dx,org[1]+dy);ctx.stroke();ctx.fillText(label,org[0]+dx+4,org[1]+dy+4)}
    }
    function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
    bindOrbit(c,state,schedule,{minPitch:.08,maxPitch:1.45,zoom:true,rate:.01});
    mode.addEventListener("change",schedule);toggles.forEach(t=>t.addEventListener("change",()=>{if(t.checked)active.add(t.dataset.cloudClass);else active.delete(t.dataset.cloudClass);schedule()}));
    zoom.addEventListener("input",()=>{state.zoom=Number(zoom.value);schedule()});
    document.getElementById("cloud-reset").addEventListener("click",()=>{Object.assign(state,base);zoom.value=1;mode.value="classification";toggles.forEach(t=>{t.checked=true;active.add(t.dataset.cloudClass)});schedule()});
    const ro=new ResizeObserver(schedule);ro.observe(c);paint();return ()=>{alive=false;ro.disconnect()};
  }
  function initReveals(){
    if(reduce()||!("IntersectionObserver" in window))return ()=>{};
    const targets=[...document.querySelectorAll(".section-heading,.project-intro,.research-detail,.za-comparison,.credential-feature,.lab-demo,.project-tile")];
    const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("revealed");io.unobserve(e.target)}})},{threshold:.08});
    targets.forEach(el=>{el.classList.add("reveal-on-scroll");io.observe(el)});return ()=>io.disconnect();
  }

  function initContours(){
    const c=document.getElementById("contour-field"),ctx=safeCtx(c);if(!ctx)return ()=>{};
    let alive=true,raf=0,last=0,w=0,h=0,segments=[],hexTexture=null,visible=true;
    const reduceMotion=reduce(),N=28,M=60;
    // A synthetic continuous scalar field; marching squares draws true isolines of that field.
    function field(x,y){
      const g=(a,b,sx,sy)=>Math.exp(-((x-a)**2/sx+(y-b)**2/sy));
      return 2.25*g(.74,.38,.065,.14)+1.7*g(.12,.86,.10,.08)-1.2*g(.38,.32,.055,.10)+.73*g(.90,.95,.085,.1)+.25*Math.sin(x*17+y*5)+.12*Math.cos(y*18-x*10);
    }
    function build(){
      [w,h]=sizeCanvas(c,ctx);segments=[];
      const r=9,dy=Math.sqrt(3)*r;
      hexTexture=new Path2D();
      for(let col=-1;col<w/(1.5*r)+1;col++)for(let row=-1;row<h/dy+1;row++){
        const x=col*1.5*r,y=(row+(col%2)*.5)*dy;
        for(let i=0;i<6;i++){const a=i*Math.PI/3,px=x+r*Math.cos(a),py=y+r*Math.sin(a);i?hexTexture.lineTo(px,py):hexTexture.moveTo(px,py)}hexTexture.closePath();
      }
      const values=Array.from({length:N+1},(_,j)=>Array.from({length:M+1},(_,i)=>field(i/M,j/N)));
      for(let level=-.75;level<2.4;level+=.15){
        const paths=[];
        for(let j=0;j<N;j++)for(let i=0;i<M;i++){
          const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],vals=[values[j][i],values[j][i+1],values[j+1][i+1],values[j+1][i]],hit=[];
          for(let k=0;k<4;k++){const l=(k+1)%4;if((vals[k]<level)===(vals[l]<level))continue;const t=(level-vals[k])/(vals[l]-vals[k]);hit.push([(corners[k][0]+(corners[l][0]-corners[k][0])*t)*w/M,(corners[k][1]+(corners[l][1]-corners[k][1])*t)*h/N])}
          if(hit.length===2)paths.push([hit[0],hit[1]]);else if(hit.length===4){paths.push([hit[0],hit[1]],[hit[2],hit[3]])}
        }
        segments.push({level,paths});
      }
    }
    function paint(t){
      if(!alive)return;
      ctx.clearRect(0,0,w,h);
      if(hexTexture){const fade=ctx.createLinearGradient(0,0,w,0);fade.addColorStop(0,"#73737303");fade.addColorStop(.48,"#72727213");fade.addColorStop(1,"#8d8d8d32");ctx.strokeStyle=fade;ctx.lineWidth=.65;ctx.stroke(hexTexture)}
      const scan=reduceMotion?w*.63:(t*.24)%(w+240)-120;
      ctx.save();
      if(!reduceMotion){
        ctx.translate(w*.5+w*.032*Math.sin(t*.00075),h*.5+h*.023*Math.cos(t*.00085));
        ctx.scale(1.09,1.09);ctx.translate(-w*.5,-h*.5);
      }
      ctx.lineWidth=.85;
      for(let k=0;k<segments.length;k++){
        const set=segments[k];ctx.strokeStyle=k%5===0?"rgba(239,55,41,.46)":"rgba(223,52,38,.24)";ctx.beginPath();
        for(const [a,b] of set.paths){ctx.moveTo(...a);ctx.lineTo(...b)}ctx.stroke();
        // The sweep lights segments and survey vertices in sequence, like digitizing contour lines.
        if(!reduceMotion){ctx.lineWidth=1.35;ctx.strokeStyle="rgba(255,72,51,.7)";ctx.beginPath();for(let j=0;j<set.paths.length;j++){const [a,b]=set.paths[j],x=(a[0]+b[0])*.5;if(Math.abs(x-scan)>55)continue;ctx.moveTo(...a);ctx.lineTo(...b);if((j+k)%11===0){ctx.fillStyle="#ff6856";ctx.fillRect(a[0]-1.3,a[1]-1.3,2.6,2.6)}}ctx.stroke()}
      }
      // Illustrative cartographic network: river and roads, not measurements.
      const water=new Path2D(); for(let i=0;i<=120;i++){const u=i/120, yy=u*h,xx=w*(.26+.075*Math.sin(u*7.2)+.028*Math.cos(u*17)); i?water.lineTo(xx,yy):water.moveTo(xx,yy)}
      ctx.strokeStyle="rgba(255,69,80,.065)";ctx.lineWidth=9;ctx.stroke(water);ctx.strokeStyle="rgba(255,83,86,.23)";ctx.lineWidth=1.8;ctx.stroke(water);
      if(!reduceMotion){ctx.setLineDash([3,16]);ctx.lineDashOffset=-t*.055;ctx.strokeStyle="rgba(255,108,93,.62)";ctx.lineWidth=2;ctx.stroke(water);ctx.setLineDash([]);ctx.lineDashOffset=0;}
      const road=new Path2D();road.moveTo(w*.05,h*.81);road.bezierCurveTo(w*.30,h*.71,w*.51,h*.35,w*.92,h*.18);ctx.setLineDash([5,9]);ctx.lineDashOffset=reduceMotion?0:-t*.045;ctx.strokeStyle="rgba(255,103,100,.33)";ctx.lineWidth=1;ctx.stroke(road);ctx.setLineDash([]);ctx.lineDashOffset=0;
      for(let k=0;k<4;k++){const r=new Path2D(), y=h*(.18+k*.20);r.moveTo(w*.49,y);r.lineTo(w*.63,y+h*.06);r.lineTo(w*.82,y-h*.04);ctx.strokeStyle="rgba(255,98,94,.12)";ctx.stroke(r)}
      ctx.restore();
      if(!reduceMotion){const grad=ctx.createLinearGradient(scan-45,0,scan+45,0);grad.addColorStop(0,"rgba(239,48,37,0)");grad.addColorStop(.5,"rgba(239,48,37,.17)");grad.addColorStop(1,"rgba(239,48,37,0)");ctx.fillStyle=grad;ctx.fillRect(scan-45,0,90,h);ctx.strokeStyle="rgba(255,73,50,.27)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(scan,0);ctx.lineTo(scan,h);ctx.stroke()}
    }
    const ro=new ResizeObserver(()=>{build();paint(performance.now())});ro.observe(c);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting});io.observe(c);
    build();paint(0);function tick(t){if(!alive)return;if(visible&&t-last>30){last=t;paint(t)}raf=requestAnimationFrame(tick)}if(!reduceMotion)raf=requestAnimationFrame(tick);return ()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect()};
  }

  let cleanups=[];
  window.initPortfolioVisuals=()=>{cleanups.forEach(f=>f());cleanups=[initContours(),initGlobe(),initCloud(),initReveals()]};
  addEventListener("portfolio-motion-change",()=>{cleanups[0]?.();cleanups[3]?.();cleanups[0]=initContours();cleanups[3]=initReveals();});
})();


