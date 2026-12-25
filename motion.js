(() => {
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let preference=null;
  try{const value=localStorage.getItem('portfolio-motion');if(value==='on'||value==='off')preference=value;}catch{}
  const reduced=()=>preference===null?media.matches:preference==='off';
  window.portfolioReduceMotion=reduced;
  function sync(notify=false){
    document.documentElement.dataset.motion=reduced()?'off':'on';
    const b=document.getElementById('motion-toggle');
    if(b){
      const sr=document.documentElement.lang.startsWith('sr');
      b.setAttribute('aria-pressed',String(!reduced()));
      b.title=sr?'Uključi ili isključi animacije':'Toggle animations';
      b.setAttribute('aria-label',sr?(reduced()?'Uključi animacije':'Isključi animacije'):(reduced()?'Enable animations':'Disable animations'));
      b.textContent=(sr?'Animacije':'Motion')+': '+(reduced()?(sr?'isklj.':'off'):(sr?'uklj.':'on'));
    }
    if(notify)dispatchEvent(new Event('portfolio-motion-change'));
  }
  document.getElementById('motion-toggle')?.addEventListener('click',()=>{
    preference=reduced()?'on':'off';
    try{localStorage.setItem('portfolio-motion',preference)}catch{}
    sync(true);
  });
  media.addEventListener?.('change',()=>{if(preference===null)sync(true)});
  new MutationObserver(()=>sync()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  sync();
})();
