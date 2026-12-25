(() => {
  "use strict";
  const reduce=()=>window.portfolioReduceMotion?.() ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  let c,ctx,w=0,h=0,scale=1,timer=0,last=0,ro;
  const elevation=(x,y)=>{
    let z=0;
    for(const [a,b,amp,spread] of [[-.25,-.12,.64,.18],[.31,.13,.46,.14],[-.4,.35,.28,.09],[.33,-.42,.32,.10]])
      z+=amp*Math.exp(-((x-a)**2+(y-b)**2)/spread);
    return z+.035*Math.sin(x*17+y*6)*Math.cos(y*15-x*7);
  };
  function resize(){if(!c)return;w=c.clientWidth;h=c.clientHeight;const r=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(w*r);c.height=Math.round(h*r);ctx.setTransform(r,0,0,r,0,0);scale=Math.min(w/1.78,h/1.2);paint(0);}
  function paint(ms){if(!ctx||!w||!h)return;ctx.clearRect(0,0,w,h);
    const theta=.65+(reduce()?0:Math.sin(ms*.00078)*.24);
    function point(u,v){const x=u*Math.cos(theta)-v*Math.sin(theta),y=u*Math.sin(theta)+v*Math.cos(theta);return [w*.54+x*scale,h*.60+y*scale*.47-elevation(u,v)*scale*.68]}
    for(let i=0;i<=31;i++)for(let axis=0;axis<2;axis++){
      ctx.beginPath();for(let j=0;j<=42;j++){let p=-.85+i/31*1.7,q=-.85+j/42*1.7;const a=axis?point(p,q):point(q,p);j?ctx.lineTo(...a):ctx.moveTo(...a)}ctx.strokeStyle=i%5===0?"rgba(255,71,81,.57)":"rgba(235,43,53,.26)";ctx.lineWidth=i%5===0?1.1:.55;ctx.stroke();
    }
    for(let n=0;n<2;n++){ctx.beginPath();for(let i=0;i<=85;i++){let u=-.85+i/85*1.7,v=n?.47+.08*Math.sin(u*7.5):.12+.1*Math.sin(u*7)+.055*Math.cos(u*13);const q=point(u,v);i?ctx.lineTo(...q):ctx.moveTo(...q)}ctx.strokeStyle=n?"rgba(255,151,151,.40)":"rgba(255,100,112,.72)";ctx.lineWidth=n?1:2;ctx.setLineDash(n?[6,5]:[]);ctx.lineDashOffset=reduce()?0:-ms*.035;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0}
  }
  function tick(t){if(!c||!c.isConnected)return; if(document.visibilityState==="visible"&&c.getBoundingClientRect().bottom>0&&t-last>30){paint(t);last=t}if(!reduce())timer=requestAnimationFrame(tick);}
  function bind(){const next=document.getElementById('hero-terrain');if(next===c)return;cancelAnimationFrame(timer);ro?.disconnect();c=next;ctx=c?.getContext('2d');if(!ctx)return;ro=new ResizeObserver(resize);ro.observe(c);resize();if(!reduce())timer=requestAnimationFrame(tick);}
  bind();new MutationObserver(bind).observe(document.getElementById('main'),{childList:true});
  addEventListener('portfolio-motion-change',()=>{cancelAnimationFrame(timer);paint(0);if(!reduce())timer=requestAnimationFrame(tick)});
  // Subtle card response to the pointer without hiding text or blocking clicks.
  document.addEventListener('pointermove',e=>{const card=e.target.closest('.collection-card,.project-tile');if(!card||e.pointerType!=='mouse')return;const r=card.getBoundingClientRect();card.style.setProperty('--px',((e.clientX-r.left)/r.width*100)+'%');card.style.setProperty('--py',((e.clientY-r.top)/r.height*100)+'%')},{passive:true});
})();

