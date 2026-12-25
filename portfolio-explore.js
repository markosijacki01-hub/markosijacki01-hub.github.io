(() => {
  'use strict';
  document.addEventListener('click', e => {
    const button=e.target.closest('[data-viewer]');
    if(!button)return;
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    if(!panel)return;
    const open=button.getAttribute('aria-expanded')!=='true';
    const sr=document.documentElement.lang.startsWith('sr');
    button.setAttribute('aria-expanded',String(open));
    panel.hidden=!open;
    button.textContent=button.dataset.viewer==='geneva-points'?(open?(sr?'Sakrij oblak tačaka':'Hide point cloud'):(sr?'Učitaj oblak tačaka':'Load point cloud')):open?(sr?'Sakrij interaktivni model':'Hide interactive model'):(sr?'Učitaj interaktivni model':'Load interactive model');
    if(open&&!panel.firstChild){
      const iframe=document.createElement('iframe');
      iframe.title=button.dataset.viewer==='geneva-points'?(sr?'Ženeva: stvarni LiDAR oblak tačaka':'Geneva actual LiDAR point cloud'):button.dataset.viewer==='geneva'?(sr?'Ženeva: interaktivni 3D model':'Geneva interactive 3D model'):(sr?'Aletsch: interaktivni 3D model':'Aletsch interactive 3D model');
      iframe.src='./'+(button.dataset.viewer==='geneva-points'?'geneva-points.html':button.dataset.viewer+'-interactive-3d.html')+'?lang='+(sr?'sr':'en');
      iframe.loading='eager';
      iframe.allowFullscreen=true;
      panel.append(iframe);
    }
  });
})();
