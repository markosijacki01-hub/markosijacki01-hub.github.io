let fgActive=0;
function renderRecentProjects(){
 const en=lang==="en";
 return `<section class="section alt recent-projects" id="projects"><div class="wrap">
 ${heading(en?"GIS PORTFOLIO":"GIS PORTFOLIO",en?"Recent projects":"Noviji radovi",en?"Independent geospatial research · December 2026":"Samostalna geoprostorna istraživanja · decembar 2026.")}
 <div class="recent-nav"><a class="btn btn-secondary" href="#fruska-gora">${en?"Fruška Gora · Landslides":"Fruška gora · Klizišta"}</a><a class="btn btn-secondary" href="#novi-becej">${en?"Novi Bečej · Flooding":"Novi Bečej · Poplave"}</a><a class="btn btn-secondary" href="#archive-projects">${en?"Earlier academic work":"Stariji akademski radovi"}</a></div>
 ${renderLandslideProject()}${renderFloodProject()}
 </div></section>`;
}
function renderLandslideProject(){
 const en=lang==="en", tr=(a,b)=>en?a:b;
 const title=tr("Fruška Gora — Landslide susceptibility","Fruška gora — podložnost klizištima");
 const maps=[
 ["susceptibility",tr("Susceptibility map","Karta podložnosti"),tr("Five relative susceptibility classes. Hatched regions use a reduced model without geology; water is excluded.","Pet relativnih klasa podložnosti. Šrafirane zone koriste redukovani model bez geologije; voda je izuzeta.")],
 ["sensitivity",tr("Sensitivity analysis","Analiza osetljivosti"),tr("Pixel-wise agreement with the baseline across nine classifications (baseline plus eight perturbations). Green indicates greater agreement, not measured accuracy.","Slaganje klasifikacija sa osnovnim modelom kroz devet klasifikacija (osnovna i osam izmena). Zelena označava veće slaganje, ne izmerenu tačnost.")],
 ["robust",tr("Robust high-susceptibility zones","Robustne zone visoke podložnosti"),tr("Number of alternative scenarios (0–8) assigning high or very high susceptibility. Areas without geology are excluded.","Broj alternativnih scenarija (0–8) koji daju visoku ili veoma visoku podložnost. Zone bez geologije su izuzete.")]
 ];
 const inputs=[
 ["terrain",tr("Elevation, hillshade and slope","Visine, senčenje i nagib"),tr("Copernicus GLO-30 terrain derivatives, calculated locally in Python.","Reljefni derivati Copernicus GLO-30, izračunati lokalno u Pythonu.")],
 ["geology",tr("Geological units","Geološke jedinice"),tr("Source geology polygons before clipping to the study area.","Izvorni geološki poligoni pre isecanja na područje istraživanja.")],
 ["environment",tr("Land cover, rainfall and water","Zemljišni pokrivač, padavine i vode"),tr("Input layers from ESA WorldCover, CHIRPS and JRC Global Surface Water.","Ulazni slojevi ESA WorldCover, CHIRPS i JRC Global Surface Water.")]
 ];
 const weights=[["36.7%",tr("Geology / lithology","Geologija / litologija")],["34.2%",tr("Slope","Nagib")],["19.0%",tr("Mean annual rainfall","Srednje godišnje padavine")],["10.1%",tr("Land cover","Zemljišni pokrivač")]];
 const cls=[["#247d67",tr("Very low","Veoma niska"),"0.015%","23.2"],["#a6d96a",tr("Low","Niska"),"10.53%","15,930.9"],["#dedc75",tr("Moderate","Umerena"),"78.32%","118,502.8"],["#fdae61",tr("High","Visoka"),"11.13%","16,846.4"],["#d73027",tr("Very high","Veoma visoka"),"0.003%","3.9"]];
 return `<article class="recent-project fg-project" id="fruska-gora">
 ${heading(tr("LANDSLIDE SCREENING","ANALIZA KLIZIŠTA"),title,tr("Multi-criteria modelling, terrain analysis and sensitivity testing in Python and Google Earth Engine.","Višekriterijumsko modeliranje, analiza reljefa i testiranje osetljivosti u Pythonu i Google Earth Engine-u."))}
 <div class="fg-gallery"><div class="fg-tabs" role="tablist" aria-label="${tr("Study maps","Karte istraživanja")}">${maps.map(([file,label],i)=>`<button type="button" id="fg-tab-${i}" role="tab" aria-controls="fg-panel-${i}" aria-selected="${fgActive===i}" tabindex="${fgActive===i?0:-1}" data-fg-tab="${i}">${label}</button>`).join("")}</div>
 ${maps.map(([file,label,caption],i)=>`<div class="fg-map-panel" id="fg-panel-${i}" role="tabpanel" aria-labelledby="fg-tab-${i}" ${fgActive===i?"":"hidden"}>${studyCover("fruska-gora-"+file+".webp",label,caption)}</div>`).join("")}
 <div class="fg-gallery-controls"><button class="btn btn-secondary" type="button" data-fg-step="-1" aria-label="${tr("Previous map","Prethodna karta")}">←</button><span id="fg-position" aria-live="polite">${fgActive+1} / 3</span><button class="btn btn-secondary" type="button" data-fg-step="1" aria-label="${tr("Next map","Sledeća karta")}">→</button></div></div>
 <div class="fg-metrics">${[["11.14%",tr("High / very high · full model","Visoka / veoma visoka · puni model")],["86.77%",tr("Mean high-zone Jaccard overlap","Srednji Jaccard preklop visokih zona")],["9,290.52 ha",tr("High in all eight alternative scenarios","Visoka u svih osam alternativnih scenarija")]].map(([n,l])=>`<div class="detail-card"><strong>${n}</strong><span>${l}</span></div>`).join("")}</div>
 <div class="recent-details">
 <article class="detail-card"><h3>${tr("Methodology","Metodologija")}</h3><p>${tr("National park boundary plus a 7 km buffer; WGS 84 / UTM 34N, 30 m grid. Terrain derivatives, geology, land cover and long-term precipitation were aligned, scored on a 1–5 ordinal scale and combined by weighted overlay. The composite index was divided into five classes.","Granica nacionalnog parka sa pojasom od 7 km; WGS 84 / UTM 34N, mreža 30 m. Reljefni derivati, geologija, pokrivač i dugoročne padavine usklađeni su, ocenjeni skalom 1–5 i spojeni ponderisanim preklapanjem. Indeks je podeljen u pet klasa.")}</p>
 ${weights.map(([w,m])=>`<div class="recent-weight"><strong>${w}</strong><span>${m}</span></div>`).join("")}
 <p class="source">${tr("Weights adapted from","Ponderi prilagođeni prema")} <a href="https://doi.org/10.2298/GABP1374091M" target="_blank" rel="noopener noreferrer">Marjanović et al. (2013)</a>${tr("; exploratory adaptation, not a replication or calibrated model.","; preliminarna adaptacija, a ne reprodukcija ili kalibrisani model.")}</p></article>
 <article class="detail-card"><h3>${tr("Classification results","Rezultati klasifikacije")}</h3><p>${tr("Full model: 151,307.19 ha of classified land. A further 21,040.11 ha lacks geology and is shown separately with reduced, renormalized weights.","Puni model: 151.307,19 ha klasifikovanog kopna. Dodatnih 21.040,11 ha bez geologije prikazano je odvojeno, sa redukovanim i ponovo normalizovanim ponderima.")}</p>
 ${cls.map(([c,l,p,a])=>`<div class="fg-class"><i style="background:${c}"></i><span>${l}</span><strong>${p}</strong><small>${a} ha</small></div>`).join("")}</article>
 <article class="detail-card"><h3>${tr("Sensitivity & robustness","Osetljivost i robustnost")}</h3><p>${tr("Each of the four weights was varied independently by ±25% and renormalized. Across the eight alternatives, mean class agreement was 94.21% (94.86% including the baseline); the high/very high area share ranged from 7.91% to 12.66%. The average Jaccard overlap of high zones was 86.77%. These metrics assess stability, not predictive accuracy.","Svaki od četiri pondera nezavisno je izmenjen za ±25% i ponovo normalizovan. U osam alternativa prosečno slaganje klasa je 94,21% (94,86% sa osnovnim modelom), a udeo visokih i veoma visokih klasa kreće se od 7,91% do 12,66%. Prosečni Jaccard preklop visokih zona iznosi 86,77%. Metrike mere stabilnost, a ne prediktivnu tačnost.")}</p></article>
 <article class="detail-card"><h3>${tr("Data and processing","Podaci i obrada")}</h3><p>${tr("Copernicus GLO-30 DSM; MRE geology and protected areas; ESA WorldCover 2021; CHIRPS v3 mean annual rainfall (1991–2020, ~5.6 km); JRC Global Surface Water. Invalid DEM values were detected and replaced by a new Copernicus acquisition. Raster alignment, masking, area statistics and layout were performed in Python.","Copernicus GLO-30 DSM; geologija i zaštićena područja MRE; ESA WorldCover 2021; CHIRPS v3 srednje godišnje padavine (1991–2020, oko 5,6 km); JRC Global Surface Water. Nevalidan DEM zamenjen je novim Copernicus podacima. Usklađivanje rastera, maskiranje, statistika površina i dizajn izvedeni su u Pythonu.")}</p><div class="pill-list"><span>Python</span><span>Rasterio</span><span>GeoPandas</span><span>Google Earth Engine</span><span>Matplotlib</span></div></article></div>
 <details class="fg-inputs"><summary>${tr("Explore input maps and terrain derivatives","Pogledaj ulazne karte i reljefne derivate")}</summary><div class="fg-input-grid">${inputs.map(([file,label,caption])=>studyCover("fruska-gora-"+file+".webp",label,caption)).join("")}</div></details>
 <p class="note">${tr("Preliminary, unvalidated relative susceptibility model. No independent landslide inventory was used to measure accuracy; 30 m output cells do not imply 30 m precision for every input. The surface model may include trees and buildings, and rainfall is coarse and long-term. The results are not event probabilities, an official hazard map, or a basis for engineering decisions.","Preliminarni, nevalidirani model relativne podložnosti. Nije korišćen nezavisan inventar klizišta za proveru tačnosti; izlazna mreža 30 m ne znači da svi ulazi imaju tu preciznost. Digitalni model površine može uključiti vegetaciju i zgrade, a padavine su grube rezolucije i dugoročne. Rezultati nisu verovatnoće događaja, zvanična karta hazarda niti osnova za inženjerske odluke.")}</p>
 </article>`;
}
function bindRecentProjects(){
 const tabs=[...document.querySelectorAll("[data-fg-tab]")];
 function select(i,focus=false){
  fgActive=(i+tabs.length)%tabs.length;
  tabs.forEach((b,j)=>{b.setAttribute("aria-selected",String(j===fgActive));b.tabIndex=j===fgActive?0:-1;document.getElementById("fg-panel-"+j).hidden=j!==fgActive;});
  const current=document.getElementById("fg-panel-"+fgActive);
  current.classList.remove("fg-enter");void current.offsetWidth;current.classList.add("fg-enter");
  document.getElementById("fg-position").textContent=(fgActive+1)+" / "+tabs.length;
  if(focus)tabs[fgActive].focus();
 }
 tabs.forEach((b,i)=>{b.addEventListener("click",()=>select(i));b.addEventListener("keydown",e=>{const n={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];if(n!==undefined){e.preventDefault();select(n,true)}})});
 document.querySelectorAll("[data-fg-step]").forEach(b=>b.addEventListener("click",()=>select(fgActive+Number(b.dataset.fgStep))));
 // Only animate after interaction; links and content stay accessible without motion.
 document.querySelectorAll(".recent-nav a, a[href^='#']").forEach(a=>a.addEventListener("click",()=>{
  const target=document.getElementById(a.hash.slice(1));if(target){target.classList.remove("section-enter");void target.offsetWidth;target.classList.add("section-enter");}
 }));
 document.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>{if(d.open){const body=d.querySelector("div");if(body){body.classList.remove("fg-enter");void body.offsetWidth;body.classList.add("fg-enter")}}}));
}
