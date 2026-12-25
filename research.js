"use strict";
const banatText = {
 en: {
 title:"Central Banat District — Geospatial development analysis",
 short:"Central Banat District",
 subtitle:"Demographic, economic and renewable-energy suitability analysis",
 tag:"REGIONAL DEVELOPMENT · GEOSPATIAL ANALYSIS · 2026",
 intro:"An academic study of development indicators across the five municipalities of Central Banat District: Zrenjanin, Novi Bečej, Nova Crnja, Žitište and Sečanj. The analysis connects demographic and socioeconomic conditions with spatial opportunities for solar and wind energy development.",
 cover:"Development indicators · Census 2022",
 goal:"Research objective", objective:"Identify spatial disparities in population, population aging, depopulation, economic conditions, urbanization and education, and assess potential development opportunities through multi-criteria renewable energy mapping.",
 mapsTitle:"Development indicators — thematic map atlas",
 mapsIntro:"Six original thematic maps from the presentation, with English descriptions and translated legend guides.",
 source:"Source: Marko Šijački, Analysis of Development Indicators in Central Banat District (2026). Original map artwork and labels are in Serbian.",
 legend:"Legend guide", common:"Municipal boundaries · district boundary · municipality names",
 synthesis:"Research findings",
 findings:[["Demographic disparities","Zrenjanin is the main urban and demographic center. The remaining municipalities are predominantly rural, with older populations and declining demographic indicators."],["Economic and educational disparities","The maps show a center–periphery pattern in gross wages, urbanization and higher education. Zrenjanin stands out as the district's economic center."],["Development opportunities","The study recommends creating jobs outside Zrenjanin, retaining younger residents, investing in rural infrastructure and education, and further investigating suitable renewable-energy locations."]],
 renewable:"Renewable energy — multi-criteria AHP suitability",
 energyLead:"As part of the regional development analysis, solar and wind suitability maps identify areas that merit further consideration. The solar exercise was adapted into a wind-energy model.",
 technical:"Original analysis maps and translated legends", solarOriginal:"Solar energy suitability — original map", windOriginal:"Wind energy suitability — original map",
 solarLegend:[["#da2025","Unfavorable (2)"],["#ffae51","Moderately favorable (3)"],["#a9db76","Favorable (4)"],["#178636","Very favorable (5)"]],
 windLegend:[["#da2025","Unfavorable"],["#ffb461","Moderately favorable"],["#ffffb5","Favorable"],["#a8d975","Very favorable"],["#171e91","Exceptionally favorable"]],
 energyCommon:"Roads · settlements · district boundary",
 studyNote:"Academic analysis based on the periods shown in the presentation; it is not a current official regional development assessment.",
 zaMethod:"Research methods and findings",
 zaTopics:[["Study area and terrain","Zaovine Lake is an artificial reservoir on Tara Mountain, created on the Beli Rzav. The presentation describes a depth of up to 110 m and an elevation of approximately 880 m. Sentinel-2 imagery and terrain analysis characterize the landscape; slopes exceeding 25° indicate steep terrain."],["Land-cover and vegetation analysis","ESA WorldCover (10 m) was used to classify land cover. Forests dominate the study area. NDVI images from summer 2020 and 2025 compare vegetation conditions, with higher values in forested areas and lower values near the shoreline. Forest-cover loss was mapped for 2000–2023."],["Thermal and solar exposure","Landsat 8/9 imagery from summer 2024 illustrates land surface temperature patterns; forests and water are typically cooler than exposed surfaces in the mapped scene. Terrain aspect and modeled insolation indicate relative solar exposure on a normalized 0–1 scale."],["Hydrological change and accessibility","The NDWI comparison delineates the reservoir at high and low water extent. Rapid fluctuations and reported landslides around Mandići are discussed in the presentation, but the comparison does not establish a causal relationship. Hiking trails were extracted from OpenStreetMap through Overpass."]],
 zaConclusion:"The study combines terrain, vegetation, thermal conditions and water extent to characterize the reservoir and its surroundings. It demonstrates the practical use of satellite imagery and GIS for environmental monitoring.",
 slanoCover:"Final suitability map of Slano Kopovo",
 slanoCaption:"Original master’s research map · proposed temporary observation locations",
 zaCover:"Zaovine Lake — vegetation index (NDVI), 2025",
 zaCaption:"Original thematic map from the academic presentation",
 overviewTitle:"Three geospatial research projects", overviewIntro:"Original maps and research findings from my master's thesis and academic presentations.",
 },
 sr: {
 title:"Srednjobanatski okrug — geoprostorna analiza razvoja",
 short:"Srednjobanatski okrug",
 subtitle:"Demografska, ekonomska i analiza pogodnosti za obnovljive izvore energije",
 tag:"REGIONALNI RAZVOJ · GEOPROSTORNA ANALIZA · 2026.",
 intro:"Akademska analiza indikatora razvoja pet opština Srednjobanatskog okruga: Zrenjanin, Novi Bečej, Nova Crnja, Žitište i Sečanj. Istraživanje povezuje demografske i socioekonomske pokazatelje sa prostornim mogućnostima razvoja solarne energije i energije vetra.",
 cover:"Indikatori razvoja · Popis 2022.",
 goal:"Cilj istraživanja", objective:"Utvrditi prostorne razlike u broju stanovnika, starenju, depopulaciji, ekonomskim uslovima, urbanizaciji i obrazovanju, kao i potencijalne razvojne mogućnosti pomoću višekriterijumske analize obnovljivih izvora energije.",
 mapsTitle:"Indikatori razvoja — atlas tematskih karata",
 mapsIntro:"Šest originalnih tematskih karata iz prezentacije, sa objašnjenjima i vodičem kroz legende.",
 source:"Izvor: Marko Šijački, Analiza indikatora razvoja Srednjobanatskog okruga (2026). Prikazane su originalne autorske karte.",
 legend:"Vodič kroz legendu", common:"Granice opština · granica okruga · nazivi opština",
 synthesis:"Rezultati istraživanja",
 findings:[["Demografske razlike","Zrenjanin predstavlja glavni urbani i demografski centar. Ostale opštine su pretežno ruralne, sa starijim stanovništvom i nepovoljnijim demografskim pokazateljima."],["Ekonomske i obrazovne razlike","Karte bruto zarada, urbanizacije i visokog obrazovanja ukazuju na odnos centra i periferije. Zrenjanin se izdvaja kao ekonomski centar okruga."],["Mogućnosti razvoja","U radu se preporučuju otvaranje radnih mesta van Zrenjanina, zadržavanje mladih, ulaganje u ruralnu infrastrukturu i obrazovanje, kao i dalje razmatranje pogodnih lokacija za obnovljive izvore energije."]],
 renewable:"Obnovljivi izvori energije — višekriterijumska AHP analiza",
 energyLead:"U okviru regionalne analize razvoja, karte pogodnosti za solarne elektrane i vetroelektrane izdvajaju područja za dalje razmatranje. Model za vetroelektrane nastao je prilagođavanjem vežbe za solarne elektrane.",
 technical:"Originalne analitičke karte i legende", solarOriginal:"Pogodnost za solarne elektrane — originalna karta", windOriginal:"Pogodnost za vetroelektrane — originalna karta",
 solarLegend:[["#da2025","Nepovoljno (2)"],["#ffae51","Srednje povoljno (3)"],["#a9db76","Povoljno (4)"],["#178636","Veoma povoljno (5)"]],
 windLegend:[["#da2025","Nepovoljno"],["#ffb461","Srednje povoljno"],["#ffffb5","Povoljno"],["#a8d975","Veoma povoljno"],["#171e91","Izuzetno povoljno"]],
 energyCommon:"Putevi · naselja · granica okruga",
 studyNote:"Akademska analiza zasnovana na periodima prikazanim u prezentaciji; nije aktuelna zvanična procena regionalnog razvoja.",
 zaMethod:"Metode i rezultati istraživanja",
 zaTopics:[["Istraživano područje i reljef","Zaovinsko jezero je veštačka akumulacija na Tari, nastala na Belom Rzavu. U prezentaciji se navodi dubina do 110 m i nadmorska visina oko 880 m. Sentinel-2 snimci i analiza reljefa karakterišu predeo; nagibi veći od 25° ukazuju na strme padine."],["Zemljišni pokrivač i vegetacija","Za klasifikaciju zemljišnog pokrivača korišćen je ESA WorldCover (10 m). Šume dominiraju istraživanim područjem. NDVI snimci iz leta 2020. i 2025. prikazuju stanje vegetacije, sa višim vrednostima u šumama i nižim uz obalu. Gubitak šumskog pokrivača kartiran je za period 2000–2023."],["Termalne karakteristike i osunčanost","Landsat 8/9 snimci iz leta 2024. prikazuju prostorni raspored temperature površine, pri čemu su šume i voda uglavnom hladnije od ogoljenih površina na karti. Ekspozicija i model osunčanosti ukazuju na relativnu izloženost sunčevom zračenju na normalizovanoj skali 0–1."],["Hidrološke promene i pristupačnost","Poređenje NDWI izdvaja akumulaciju pri visokoj i niskoj vodnoj površini. U prezentaciji su razmatrane nagle oscilacije nivoa vode i prijavljena klizišta kod Mandića, ali poređenje ne dokazuje uzročno-posledičnu vezu. Planinske staze izdvojene su iz OpenStreetMap-a preko Overpass-a."]],
 zaConclusion:"Istraživanje povezuje reljef, vegetaciju, termalne karakteristike i vodenu površinu radi karakterizacije akumulacije i njenog okruženja. Prikazuje praktičnu primenu satelitskih snimaka i GIS-a u monitoringu životne sredine.",
 slanoCover:"Finalna karta pogodnosti Slanog Kopova",
 slanoCaption:"Originalna karta master rada · predložene privremene osmatračke lokacije",
 zaCover:"Zaovinsko jezero — indeks vegetacije (NDVI), 2025.",
 zaCaption:"Originalna tematska karta iz akademske prezentacije",
 overviewTitle:"Tri geoprostorna istraživačka projekta", overviewIntro:"Originalne karte i rezultati istraživanja iz master rada i akademskih prezentacija.",
 }
};
const banatMaps=[
 {file:"population-2022.png",en:["Population, 2022","Population by municipality — Census 2022","The choropleth map compares the population of the five municipalities. Zrenjanin has the largest population; the other municipalities have considerably smaller populations. Legend values are population totals."],sr:["Broj stanovnika, 2022.","Broj stanovnika po opštinama — Popis 2022.","Koropletna karta poredi broj stanovnika pet opština. Zrenjanin ima najviše stanovnika, dok ostale opštine imaju znatno manje stanovnika. Vrednosti u legendi predstavljaju ukupan broj stanovnika."],values:["8,147","10,544","13,412","19,886","105,722"]},
 {file:"aging-index-2022.png",en:["Aging index","Population aging index, 2022","The index expresses the population aged 65 and over relative to the population aged 0–14, multiplied by 100. Higher values indicate an older population structure."],sr:["Indeks starenja","Indeks starenja stanovništva, 2022.","Indeks predstavlja odnos stanovništva starog 65 i više godina prema stanovništvu starom 0–14 godina, pomnožen sa 100. Više vrednosti ukazuju na stariju starosnu strukturu."],legend:[["#fff","135.7–140"],["#f7b1b7","150–160"],["#e63e46","160–170"],["#a31824","170–177.2"]]},
 {file:"depression-2002.png",en:["Demographic depression, 2002","Index of demographic depression (Idd), 2002","Lower index values indicate more pronounced demographic depression in the study. The numerical legend is specific to this map; its colors should not be compared directly with the separately classified 2022 map."],sr:["Demografska depresija, 2002.","Indeks demografske depresije (Idd), 2002.","Niže vrednosti indeksa u radu ukazuju na izraženiju demografsku depresiju. Numerička legenda odnosi se na ovu kartu; boje se ne mogu direktno porediti sa zasebno klasifikovanom kartom za 2022."],legend:[["#e73033","0.34"],["#f6a84a","0.36"],["#ffefae","0.45"],["#a3ce72","0.52"]]},
 {file:"depression-2022.png",en:["Demographic depression, 2022","Index of demographic depression (Idd), 2022","The second time point illustrates lower index values than in the 2002 map, reflecting adverse demographic change. Compare numeric values rather than colors across the two maps."],sr:["Demografska depresija, 2022.","Indeks demografske depresije (Idd), 2022.","Drugi vremenski presek prikazuje niže vrednosti indeksa u odnosu na kartu iz 2002, što ukazuje na nepovoljne demografske promene. Između karata treba porediti numeričke vrednosti, a ne boje."],legend:[["#e73033","0.23"],["#f6a84a","0.25"],["#ffefae","0.30"],["#a3ce72","0.34"]]},
 {file:"salary-population.png",en:["Wages & population","Average gross wages and population, May 2022","The two-variable map compares average gross monthly wages (RSD) and population size in the categories printed on the original map; it is not a wage-to-population ratio."],sr:["Zarade i stanovništvo","Prosečne bruto zarade i broj stanovnika, maj 2022.","Karta sa dve promenljive poredi prosečne mesečne bruto zarade (RSD) i broj stanovnika u kategorijama označenim na originalnoj karti; nije količnik zarade i broja stanovnika."],enLegend:[["#f02d36","Wages >86,000 RSD; population >40,000"],["#2355b1","Wages <86,000 RSD; population <40,000"]],srLegend:[["#f02d36","Zarade >86.000 RSD; stanovnika >40.000"],["#2355b1","Zarade <86.000 RSD; stanovnika <40.000"]]},
 {file:"urban-education.png",en:["Urbanization & education","Urban and higher-educated population, 2022","The bivariate classification compares the share of urban population and the share of higher-educated population, showing spatial disparities across the district."],sr:["Urbanizacija i obrazovanje","Udeo urbanog i visokoobrazovanog stanovništva, 2022.","Klasifikacija sa dve promenljive poredi udeo urbanog i visokoobrazovanog stanovništva i prikazuje prostorne razlike u okrugu."],enLegend:[["#203c8b","Urban >45%; higher education >10%"],["#f1d9ad","Urban >45%; higher education <10%"],["#de313b","Urban <45%; higher education <10%"]],srLegend:[["#203c8b","Urbano >45%; visokoobrazovano >10%"],["#f1d9ad","Urbano >45%; visokoobrazovano <10%"],["#de313b","Urbano <45%; visokoobrazovano <10%"]]}
];
let banatSelected=0;
function studyCover(file,title,caption) {
 return '<figure class="study-cover"><button type="button" class="map-image-btn" data-extra-map="'+file+'" data-extra-title="'+title+'"><img src="'+A+file+'" alt="'+title+'" loading="lazy"><span>'+text[lang].mapZoom+'</span></button><figcaption><strong>'+title+'</strong><small>'+caption+'</small></figcaption></figure>';
}
function legendGuide(entries) {
 return '<div class="legend research-legend">'+entries.map(([color,label])=>'<div><i style="background:'+color+'"></i><span>'+label.replace(/</g,"&lt;")+'</span></div>').join("")+'</div>';
}
function researchCards(title,items,conclusion="") {
 return '<div class="research-findings"><h3>'+title+'</h3><div class="research-findings-grid">'+items.map(([h,p])=>'<article class="detail-card"><h4>'+h+'</h4><p>'+p+'</p></article>').join("")+'</div>'+(conclusion?'<p class="note">'+conclusion+'</p>':'')+'</div>';
}
function renderBanatAtlas() {
 const b=banatText[lang],m=banatMaps[banatSelected],l=m[lang];
 $("banat-tabs").innerHTML=banatMaps.map((m,i)=>'<button role="tab" type="button" aria-selected="'+(i===banatSelected)+'" tabindex="'+(i===banatSelected?0:-1)+'" data-banat-index="'+i+'">'+m[lang][0]+'</button>').join("");
 const guide=m[lang+"Legend"]||m.legend;
 $("banat-layer").innerHTML='<button class="map-image-btn" data-extra-map="banat__'+m.file+'" data-extra-title="'+l[1]+'"><img src="'+A+'banat__'+m.file+'" alt="'+l[1]+'"><span>'+text[lang].mapZoom+'</span></button><article class="atlas-info"><h3>'+l[1]+'</h3><p>'+l[2]+'</p><h4>'+b.legend+'</h4>'+(guide?legendGuide(guide.map(([c,v])=>[c,lang==="sr"&&m.legend?v.replace(/\./g,","):v])):'<p class="population-values">'+m.values.map(v=>lang==="sr"?v.replace(/,/g,"."):v).join(" · ")+'</p>')+'<p class="source">'+b.common+'</p><p class="source">'+b.source+'</p></article>';
 $("banat-layer").querySelector("[data-extra-map]").addEventListener("click",e=>openExtraMap(e.currentTarget));
 $("banat-tabs").querySelectorAll("button").forEach(btn=>{
  const select=i=>{banatSelected=i;renderBanatAtlas();$("banat-tabs").querySelector('[data-banat-index="'+i+'"]').focus()};
  btn.addEventListener("click",()=>select(Number(btn.dataset.banatIndex)));
  btn.addEventListener("keydown",e=>{if(["ArrowRight","ArrowLeft","Home","End"].includes(e.key)){e.preventDefault();select(e.key==="Home"?0:e.key==="End"?banatMaps.length-1:(banatSelected+(e.key==="ArrowRight"?1:-1)+banatMaps.length)%banatMaps.length)}});
 });
}
function banatOpening(){
 const b=banatText[lang];
 return heading(b.tag,b.title,b.intro)+studyCover("banat__population-2022.png",b.cover,b.source)+'<article class="detail-card study-objective"><h3>'+b.goal+'</h3><p>'+b.objective+'</p></article><div class="atlas research-atlas"><div class="atlas-head"><div><h3>'+b.mapsTitle+'</h3><p>'+b.mapsIntro+'</p></div></div><div class="atlas-tabs" role="tablist" id="banat-tabs" aria-label="'+b.mapsTitle+'"></div><div class="atlas-body" id="banat-layer" role="tabpanel"></div></div>'+researchCards(b.synthesis,b.findings,b.studyNote)+'<div class="section-heading research-subheading"><h3>'+b.renewable+'</h3><p>'+b.energyLead+'</p></div>';
}
function technicalEnergyMaps(){
 const b=banatText[lang];
 return '<div class="research-findings"><h3>'+b.technical+'</h3><div class="research-findings-grid energy-technical-grid">'+[["solar-technical.png",b.solarOriginal,b.solarLegend],["wind-technical.png",b.windOriginal,b.windLegend]].map(([file,title,legend])=>'<article class="detail-card technical-map">'+studyCover("banat__"+file,title,b.energyCommon)+legendGuide(legend)+'</article>').join("")+'</div></div>';
}

