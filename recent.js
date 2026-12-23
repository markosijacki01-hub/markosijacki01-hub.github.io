let fgActive=0;
function renderRecentProjects(){
 const en=lang==="en";
 return `<section class="section alt recent-projects" id="recent-projects"><div class="wrap">
 ${heading(en?"GIS PORTFOLIO":"GIS PORTFOLIO",en?"Recent projects":"Noviji radovi",en?"Independent geospatial research · December 2026":"Samostalna geoprostorna istraživanja · decembar 2026.")}
 <div class="recent-nav"><a class="btn btn-secondary" href="#fruska-gora">${en?"Fruška Gora · Landslides":"Fruška gora · Klizišta"}</a><a class="btn btn-secondary" href="#novi-becej">${en?"Novi Bečej · Flooding":"Novi Bečej · Poplave"}</a></div>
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

function renderWorkflowDemos(){
 const en=lang==="en",t=(a,b)=>en?a:b;
 return `<div class="workflow-demos">
 <article class="detail-card workflow-demo">
 <div class="workflow-demo-head"><div><h3>${t("Feature extraction & digitization","Ekstrakcija i digitalizacija objekata")}</h3><p>${t("Identify an object and capture its location as a point feature with coordinates and attributes.","Identifikacija objekta i unošenje njegove lokacije kao tačkastog entiteta sa koordinatama i atributima.")}</p></div><span class="workflow-tool">MicroStation · GIS</span></div>
 <div class="feature-demo">
 <div class="feature-map" role="group" aria-label="${t("Illustrative extraction map","Ilustrativna karta ekstrakcije")}">
 <div class="map-lawn lawn-a"></div><div class="map-lawn lawn-b"></div><div class="map-building"></div><div class="map-road"><i></i></div>
 <div class="map-parking"><i></i><i></i><i></i><i></i><i></i><i></i></div>
 <span class="map-north" aria-hidden="true">N ↑</span>
 <button type="button" class="feature-target parking-target" data-feature="parking" aria-label="${t("Extract parking location","Ekstrahuj parking")}" aria-pressed="false"><span class="feature-cross"></span><b>P</b></button>
 <button type="button" class="feature-target manhole-target" data-feature="manhole" aria-label="${t("Extract manhole location","Ekstrahuj šaht")}" aria-pressed="false"><span class="feature-cross"></span><b>⊕</b></button>
 <span class="feature-map-caption">${t("Illustrative local grid","Ilustrativna lokalna mreža")}</span>
 </div>
 <div class="feature-information"><h4>${t("Feature attributes","Atributi objekta")}</h4><p>${t("Select a parking location or manhole on the diagram.","Izaberi parking ili šaht na prikazu.")}</p><dl><dt>${t("Feature class","Klasa objekta")}</dt><dd id="extract-type">—</dd><dt>X (m)</dt><dd id="extract-x">—</dd><dt>Y (m)</dt><dd id="extract-y">—</dd></dl><div id="extract-status" aria-live="polite" class="workflow-status">${t("Awaiting selection","Čeka izbor")}</div></div>
 </div><p class="source">${t("Synthetic example: coordinates are illustrative and do not represent real geographic locations.","Sintetički primer: koordinate su ilustrativne i ne predstavljaju stvarne geografske lokacije.")}</p>
 </article>
 <article class="detail-card workflow-demo">
 <div class="workflow-demo-head"><div><h3>${t("Matching & object validation","Matching i validacija objekata")}</h3><p>${t("Compare the reference view with the mapped feature and verify whether the bridge or underpass classification corresponds.","Poređenje referentnog prikaza sa kartiranim objektom i provera da li oznaka nadvožnjaka ili podvožnjaka odgovara stvarnom tipu objekta.")}</p></div><span class="workflow-tool">MicroStation · QA/QC</span></div>
 <div class="matching-grid">
 <div class="matching-frame"><div class="matching-label">${t("Reference view · schematic","Referentni prikaz · šema")}</div><div class="bridge-scene" aria-label="${t("Illustration of an elevated road above a lower roadway","Ilustracija izdignutog puta preko nižeg kolovoza")}"><div class="bridge-horizon"></div><div class="bridge-road"></div><div class="bridge-column column-left"></div><div class="bridge-column column-right"></div><div class="bridge-deck"></div><div class="bridge-edge"></div><div class="bridge-target"></div></div><p>${t("Target: elevated road crossing","Ciljni objekat: izdignuti putni prelaz")}</p></div>
 <div class="matching-frame"><div class="matching-label">${t("Mapped feature · schematic","Kartirani objekat · šema")}</div><div class="matching-map"><div class="matching-line lower"></div><div class="matching-line upper"></div><div class="matching-square"></div><span class="matching-tag" id="matching-tag">${t("Overpass","Nadvožnjak")}</span></div><p>${t("Change the attribute to test its match.","Promeni atribut da proveriš podudaranje.")}</p></div></div>
 <div class="matching-controls"><label for="matching-type">${t("Mapped object type","Tip kartiranog objekta")}</label><select id="matching-type"><option value="overpass">${t("Overpass","Nadvožnjak")}</option><option value="underpass">${t("Underpass","Podvožnjak")}</option></select><button class="btn btn-secondary" id="check-match" type="button">${t("Validate feature","Validiraj objekat")}</button><output id="match-status" class="workflow-status" aria-live="polite">${t("Ready to compare","Spremno za proveru")}</output></div>
 <p class="source">${t("Original schematic demonstration of the validation task, not Street View imagery or a client project.","Originalna šematska demonstracija zadatka validacije, ne Street View snimak ni klijentski projekat.")}</p>
 </article>
 </div>`;
}
function bindWorkflowDemos(){
 const en=lang==="en",t=(a,b)=>en?a:b;
 const features={parking:{title:t("Parking location","Parking"),x:"128.40",y:"76.25"},manhole:{title:t("Manhole","Šaht"),x:"154.80",y:"42.60"}};
 document.querySelectorAll("[data-feature]").forEach(b=>{const activate=()=>{const f=features[b.dataset.feature];document.querySelectorAll("[data-feature]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.getElementById("extract-type").textContent=f.title;document.getElementById("extract-x").textContent=f.x;document.getElementById("extract-y").textContent=f.y;document.getElementById("extract-status").textContent=t("Point captured · illustrative","Tačka evidentirana · ilustracija");document.getElementById("extract-status").dataset.result="success"};b.addEventListener("click",activate)});
 const select=document.getElementById("matching-type"),status=document.getElementById("match-status");
 select?.addEventListener("change",()=>{document.getElementById("matching-tag").textContent=select.options[select.selectedIndex].text;status.textContent=t("Ready to compare","Spremno za proveru");delete status.dataset.result});
 document.getElementById("check-match")?.addEventListener("click",()=>{const ok=select.value==="overpass";status.textContent=ok?t("Match confirmed","Podudaranje potvrđeno"):t("Mismatch · review feature type","Nepodudaranje · proveri tip objekta");status.dataset.result=ok?"success":"warning"});
}
