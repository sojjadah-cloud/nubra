/* Rendering, navigation, search and filters. */
"use strict";
var lang="ar", activeCat="all", activeTab="live", query="", verifiedOnly=false;
var view="home", openCatId=null, openSectionId=null, scrolledForQuery=false;
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function normalize(s){return String(s).toLowerCase().replace(/[ً-ٰٟـ]/g,"").replace(/[إأآ]/g,"ا")
 .replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/(^|\s)ال/g,"$1").replace(/\s+/g," ").trim()}
function catOf(id){for(var i=0;i<CATS.length;i++)if(CATS[i].id===id)return CATS[i];return CATS[0]}
function num(n){return lang==="ar"?String(n).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d]}):String(n)}
function rating(e){var s=0;e.reviews.forEach(function(r){s+=r[0]});return (s/e.reviews.length).toFixed(1)}
function minPrice(e){return Math.min.apply(null,e.offerings.map(function(o){return o[3]}))}
function isRecommended(e){return e.badges.every(function(b){return b})&&+rating(e)>=4.5}
function queryWords(){return normalize(query).split(" ").filter(Boolean)}
function matchesText(hay){var words=queryWords();if(!words.length)return true;
 var h=normalize(hay);return words.every(function(w){return h.indexOf(w)>-1})}
function matches(e){
 if(activeCat!=="all"&&e.cat!==activeCat)return false;
 if(verifiedOnly&&!e.badges.every(function(b){return b}))return false;
 if(!query)return true;
 var c=catOf(e.cat);
 return matchesText([e.nameAr,e.nameEn,e.titleAr,e.titleEn,e.cityAr,e.cityEn,c.ar,c.en,c.aliases].join(" "));
}
function courseMatches(){
 var out=[];
 CATS.forEach(function(c){c.courses.forEach(function(course){
  if(matchesText(course[0]+" "+course[1]+" "+c.ar+" "+c.en+" "+c.aliases))
   out.push({cat:c,course:course});})});
 return out;
}
function renderResults(){
 var t=T[lang],box=$("search-results");
 if(!query){box.hidden=true;box.innerHTML="";return}
 var all=courseMatches(),shown=all.slice(0,60);
 box.hidden=false;
 box.innerHTML="<h3>"+esc(t.resultsTitle)+" · "+num(all.length)+" "+esc(t.resultsCount)+"</h3>"
  +(all.length?'<ul class="course-list two">'+shown.map(function(r){
     return "<li><b>"+esc(lang==="ar"?r.course[0]:r.course[1])+"</b><span>"
      +esc(lang==="ar"?r.course[1]:r.course[0])+" · "+esc(lang==="ar"?r.cat.ar:r.cat.en)+"</span></li>"}).join("")+"</ul>"
    +(all.length>60?'<p class="section-note" style="margin-top:12px">'+esc(t.resultsMore)+"</p>":"")
   :'<p class="empty">'+esc(t.noCourses)+"</p>");
}
function renderCats(){
 var t=T[lang];
 $("cats-grid").innerHTML=CATS.map(function(c){
  var first=c.courses.slice(0,5),rest=c.courses.length-first.length;
  return '<button type="button" class="card cat-card" data-cat="'+c.id+'"><h3>'+esc(lang==="ar"?c.ar:c.en)
   +'</h3><p class="cat-count">'+num(c.courses.length)+" "+esc(t.courseWord)+'</p><span class="chips">'
   +first.map(function(course){return '<span class="chip">'+esc(lang==="ar"?course[0]:course[1])+"</span>"}).join("")
   +(rest>0?'<span class="chip more">+'+num(rest)+" "+esc(t.moreWord)+"</span>":"")
   +"</span></button>"}).join("");
 Array.prototype.forEach.call($("cats-grid").querySelectorAll("[data-cat]"),function(b){
  b.addEventListener("click",function(){openCategory(b.getAttribute("data-cat"))})});
}
function renderCategory(){
 if(!openCatId)return;
 var t=T[lang],c=catOf(openCatId);
 $("cat-back-label").textContent=t.catBack;
 $("cat-title").textContent=lang==="ar"?c.ar:c.en;
 $("cat-note").textContent=t.catNote;
 $("cat-chips").innerHTML="<span>"+num(c.courses.length)+" "+esc(t.courseWord)+"</span><span>"
  +esc(lang==="ar"?c.en:c.ar)+"</span>";
 $("cat-list").innerHTML='<ul class="course-list two">'+c.courses.map(function(course){
   return "<li><b>"+esc(lang==="ar"?course[0]:course[1])+"</b><span>"
    +esc(lang==="ar"?course[1]:course[0])+"</span></li>"}).join("")+"</ul>";
}
function renderExperts(){
 var t=T[lang],grid=$("experts-grid"),list=EXPERTS.filter(matches);
 if(!list.length){grid.innerHTML='<p class="empty">'+esc(t.noExperts)+"</p>";return}
 grid.innerHTML=list.map(function(e){
  var i=EXPERTS.indexOf(e),name=lang==="ar"?e.nameAr:e.nameEn;
  var rec=isRecommended(e);
  return '<button type="button" class="card expert'+(rec?" rec":"")+'" data-expert="'+i+'">'
   +(rec?'<span class="rec-tag">'+esc(t.recTag)+"</span>":"")
   +'<span class="head"><span class="avatar" aria-hidden="true">'+esc(name.replace(/^(د\.|أ\.|م\.|Dr\.|Eng\.)\s*/,"").charAt(0))+"</span>"
   +'<span><h3>'+esc(name)+'</h3><p class="title">'+esc(lang==="ar"?e.titleAr:e.titleEn)+"</p></span></span>"
   +'<span class="badges">'+e.badges.map(function(b,j){
      return '<span class="badge'+(b?"":" off")+'">'+(b?"✓ ":"")+esc(t.badges[j])+"</span>"}).join("")+"</span>"
   +'<span class="meta"><span>★ '+rating(e)+" ("+e.reviews.length+")</span><span>"
   +esc(lang==="ar"?e.cityAr:e.cityEn)+"</span><span>"+num(e.years)+" "+esc(t.years)+"</span></span>"
   +'<span class="meta"><span class="price">'+esc(t.from)+" "+num(minPrice(e))+" "+esc(t.omr)+"</span>"
   +'<span class="'+(e.avail?"avail":"unavail")+'">'+esc(e.avail?t.available:t.unavailable)+"</span></span>"
   +"</button>"}).join("");
 Array.prototype.forEach.call(grid.querySelectorAll("[data-expert]"),function(btn){
  btn.addEventListener("click",function(){openExpert(+btn.getAttribute("data-expert"))})});
}
function renderFilters(){
 var t=T[lang];
 var items=[["all",t.all]].concat(CATS.map(function(c){return[c.id,lang==="ar"?c.ar:c.en]}));
 $("expert-filters").innerHTML=items.map(function(it){
  return '<button type="button" data-filter="'+it[0]+'" aria-pressed="'+(activeCat===it[0])+'">'+esc(it[1])+"</button>"}).join("")
  +'<button type="button" id="verified-toggle" aria-pressed="'+verifiedOnly+'">✓ '+esc(t.verifiedOnly)+"</button>";
 Array.prototype.forEach.call($("expert-filters").querySelectorAll("[data-filter]"),function(b){
  b.addEventListener("click",function(){activeCat=b.getAttribute("data-filter");renderFilters();renderExperts()})});
 $("verified-toggle").addEventListener("click",function(){
  verifiedOnly=!verifiedOnly;renderFilters();renderExperts()});
}
function renderLearn(){
 var t=T[lang];
 $("learn-tabs").innerHTML=Object.keys(t.tabs).map(function(k){
  return '<button type="button" data-tab="'+k+'" aria-pressed="'+(k===activeTab)+'">'+esc(t.tabs[k])+"</button>"}).join("");
 Array.prototype.forEach.call($("learn-tabs").querySelectorAll("[data-tab]"),function(b){
  b.addEventListener("click",function(){activeTab=b.getAttribute("data-tab");renderLearn()})});
 $("learn-grid").innerHTML=LEARN[activeTab].map(function(it){
  var title=lang==="ar"?it[0]:it[1],desc="",dur,price,extra="";
  if(activeTab==="live"){desc=lang==="ar"?it[2]:it[3];dur=it[4];price=it[5];extra=" · "+it[6]+" "+t.muscat}
  else if(activeTab==="recorded"){dur=it[2];price=it[3]}
  else{desc=lang==="ar"?it[2]:it[3];dur=it[4];price=it[5]}
  return '<article class="card learn-card"><span class="kind">'+esc(t.kinds[activeTab])+"</span>"
   +"<h3>"+esc(title)+"</h3>"+(desc?"<p>"+esc(desc)+"</p>":"")
   +'<div class="meta"><span>'+num(dur)+" "+esc(t.min)+extra+'</span><span class="price">'+num(price)+" "+esc(t.omr)+"</span></div></article>"}).join("");
}
function tileOf(id){
 for(var g=0;g<HUB.length;g++)for(var i=0;i<HUB[g].tiles.length;i++)
  if(HUB[g].tiles[i].id===id)return HUB[g].tiles[i];
 return null;
}
function renderHub(){
 var t=T[lang];
 $("hub-back-label").textContent=t.hubBack;
 $("hub-title").textContent=t.hubTitle;
 $("hub-note").textContent=t.hubNote;
 $("hub-chips").innerHTML=t.hubChips.map(function(c){return "<span>"+esc(c)+"</span>"}).join("");
 $("hub-groups").innerHTML=HUB.map(function(group){
  var gTitle=lang==="ar"?group.groupAr:group.groupEn;
  return '<section class="hub-group" aria-label="'+esc(gTitle)+'"><h2>'+esc(gTitle)
   +'</h2><div class="hub-grid">'+group.tiles.map(function(tile){
     var label=lang==="ar"?tile.ar:tile.en;
     var badge=lang==="ar"?tile.badgeAr:tile.badgeEn;
     return '<button type="button" class="hub-tile" data-section="'+tile.id+'" aria-label="'
      +esc(badge?label+" · "+badge:label)+'"><span class="tile '+group.tone+'" aria-hidden="true">'
      +icon(tile.icon,28)+(badge?'<span class="hub-badge'+(tile.alert?" alert":"")+'">'+esc(badge)+"</span>":"")
      +"</span><span>"+esc(label)+"</span></button>"}).join("")+"</div></section>"}).join("");
 Array.prototype.forEach.call($("hub-groups").querySelectorAll("[data-section]"),function(b){
  b.addEventListener("click",function(){openSection(b.getAttribute("data-section"))})});
}
function renderSection(){
 if(!openSectionId)return;
 var t=T[lang],tile=tileOf(openSectionId);
 if(!tile)return;
 $("section-back-label").textContent=t.sectionBack;
 var title=lang==="ar"?tile.ar:tile.en;
 $("section-body").innerHTML='<div class="panel" style="margin-top:0"><h2>'+esc(title)+'</h2>'
  +'<p class="desc">'+esc(lang==="ar"?tile.descAr:tile.descEn)+"</p>"
  +(tile.progress?'<div class="progress" role="progressbar" aria-valuenow="'+tile.progress
     +'" aria-valuemin="0" aria-valuemax="100" aria-label="'+esc(title)+'"><i style="width:'
     +tile.progress+'%"></i></div>':"")
  +'<div class="rows">'+tile.rows.map(function(r){
     var val=lang==="ar"?r[4]:r[5];
     return '<div class="row"><span><b>'+esc(lang==="ar"?r[0]:r[1])+"</b><small>"
      +esc(lang==="ar"?r[2]:r[3])+'</small></span><span class="val'+(val==="—"?" soft":"")+'">'
      +esc(val)+"</span></div>"}).join("")+"</div>"
  +'<p class="view-note">'+esc(t.viewNote)+"</p>"
  +'<div class="cta-row"><button type="button" class="btn btn-green" id="section-action">'
  +esc(lang==="ar"?tile.actionAr:tile.actionEn)+"</button></div></div>";
 $("section-action").addEventListener("click",function(){toast(T[lang].toast)});
}
var toastTimer=null;
function toast(msg){var el=$("toast");el.textContent=msg;el.className="toast show";
 clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.className="toast"},4200)}
var lastFocus=null;
function openSheet(html){
 lastFocus=document.activeElement;
 $("sheet").innerHTML=html;
 $("overlay").className="overlay open";
 var close=$("sheet-close");
 if(close){close.addEventListener("click",closeSheet);close.focus()}
}
function closeSheet(){
 $("overlay").className="overlay";
 if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
$("overlay").addEventListener("click",function(ev){if(ev.target===this)closeSheet()});
document.addEventListener("keydown",function(ev){
 if(ev.key==="Escape"&&$("overlay").className.indexOf("open")>-1)closeSheet()});
function openExpert(i){
 var t=T[lang],e=EXPERTS[i],name=lang==="ar"?e.nameAr:e.nameEn;
 openSheet('<button type="button" class="close" id="sheet-close" aria-label="'+esc(t.close)+'">✕</button>'
  +'<div class="head" style="display:flex;gap:12px;align-items:center"><span class="avatar" aria-hidden="true">'
  +esc(name.replace(/^(د\.|أ\.|م\.|Dr\.|Eng\.)\s*/,"").charAt(0))+"</span><span><h3>"+esc(name)
  +'</h3><p class="title" style="color:var(--dim);margin:0">'+esc(lang==="ar"?e.titleAr:e.titleEn)+"</p></span></div>"
  +'<p class="meta" style="margin-top:12px"><span>★ '+rating(e)+" ("+e.reviews.length+")</span><span>"
  +esc(lang==="ar"?e.cityAr:e.cityEn)+"</span><span>"+num(e.years)+" "+esc(t.years)+'</span><span class="'
  +(e.avail?"avail":"unavail")+'">'+esc(e.avail?t.available:t.unavailable)+"</span></p>"
  +'<p class="badges">'+e.badges.map(function(b,j){
     return '<span class="badge'+(b?"":" off")+'">'+(b?"✓ ":"")+esc(t.badges[j])+"</span>"}).join("")+"</p>"
  +"<p>"+esc(lang==="ar"?e.bioAr:e.bioEn)+"</p>"
  +"<h4>"+esc(t.services)+"</h4>"
  +e.offerings.map(function(o){
    return '<div class="offering"><span><b>'+esc(lang==="ar"?o[0]:o[1])+"</b><br>"
     +'<span class="meta">'+num(o[2])+" "+esc(t.min)+'</span></span><span class="price">'+num(o[3])+" "+esc(t.omr)
     +'</span><button type="button" class="btn btn-green book-btn">'+esc(t.book)+"</button></div>"}).join("")
  +"<h4>"+esc(t.reviews)+"</h4>"
  +e.reviews.map(function(r){return '<p class="review">★ '+r[0]+" — "+esc(lang==="ar"?r[1]:r[2])+"</p>"}).join(""));
 Array.prototype.forEach.call($("sheet").querySelectorAll(".book-btn"),function(b){
  b.addEventListener("click",function(){toast(T[lang].toast)})});
}
function openStart(){
 var t=T[lang],icons=["user","courses","live"];
 openSheet('<button type="button" class="close" id="sheet-close" aria-label="'+esc(t.close)+'">✕</button>'
  +"<h3>"+esc(t.startTitle)+'</h3><p style="color:var(--dim)">'+esc(t.startNote)+"</p>"
  +'<div class="start-actions">'+t.startActions.map(function(label,i){
    return '<button type="button" data-start="'+i+'"><span class="tile '+(i%2?"b":"a")+'" aria-hidden="true">'
     +icon(icons[i],24)+"</span>"+esc(label)+"</button>"}).join("")+"</div>");
 Array.prototype.forEach.call($("sheet").querySelectorAll("[data-start]"),function(b){
  b.addEventListener("click",function(){
   var i=+b.getAttribute("data-start");closeSheet();
   if(i===0)goHome("experts");
   else if(i===1)goHome("categories");
   else{activeTab="live";renderLearn();goHome("learning")}})});
}
function openOrg(){
 var t=T[lang];
 openSheet('<button type="button" class="close" id="sheet-close" aria-label="'+esc(t.close)+'">✕</button>'
  +"<h3>"+esc(t.orgTitle)+'</h3><p style="color:var(--dim)">'+esc(t.orgBody)+"</p>"
  +'<div class="org-steps">'+t.orgSteps.map(function(st){
    return "<div><b>"+esc(st[0])+"</b><span>"+esc(st[1])+"</span></div>"}).join("")+"</div>");
}
function showView(next){
 view=next;
 $("view-home").hidden=next!=="home";
 $("view-category").hidden=next!=="category";
 $("view-hub").hidden=next!=="hub";
 $("view-section").hidden=next!=="section";
 renderBottom();
 window.scrollTo({top:0,left:0,behavior:"instant"});
}
function goHome(anchor){
 showView("home");
 if(anchor){
  var el=document.getElementById(anchor);
  if(el)el.scrollIntoView({behavior:"smooth"});
 }
}
function openCategory(id){openCatId=id;renderCategory();showView("category")}
function openHub(){renderHub();showView("hub")}
function openSection(id){openSectionId=id;renderSection();showView("section")}
function renderBottom(){
 var t=T[lang];
 function btn(id,iconId,label,current){
  return '<button type="button" data-nav="'+id+'"'+(current?' aria-current="page"':"")
   +">"+icon(iconId,22)+esc(label)+"</button>"}
 $("bottomnav").innerHTML=
   btn("home","home",t.bottomHome,view==="home")
  +btn("discover","search",t.bottomDiscover,view==="category")
  +'<button type="button" class="start-btn" id="start-btn" aria-label="'+esc(t.start)
  +'"><span class="plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span>'
  +esc(t.start)+"</button>"
  +btn("expert","user",t.bottomExpert,view==="hub"||view==="section")
  +btn("more","dots",t.bottomMore,false);
 Array.prototype.forEach.call($("bottomnav").querySelectorAll("[data-nav]"),function(b){
  b.addEventListener("click",function(){
   var id=b.getAttribute("data-nav");
   if(id==="home")goHome(null);
   else if(id==="discover")goHome("categories");
   else if(id==="expert")openHub();
   else goHome("faq")})});
 $("start-btn").addEventListener("click",openStart);
}
function render(){
 var t=T[lang];
 document.documentElement.lang=lang;document.documentElement.dir=t.dir;
 $("skip-link").textContent=t.skip;
 $("lang-ar").setAttribute("aria-pressed",lang==="ar");
 $("lang-en").setAttribute("aria-pressed",lang==="en");
 $("search").placeholder=t.searchPh;
 $("search").setAttribute("aria-label",t.searchPh);
 $("topnav").innerHTML=t.nav.map(function(n){
  return '<button type="button" data-anchor="'+n[0]+'">'+esc(n[1])+"</button>"}).join("");
 Array.prototype.forEach.call($("topnav").querySelectorAll("[data-anchor]"),function(b){
  b.addEventListener("click",function(){goHome(b.getAttribute("data-anchor"))})});
 $("strip-text").textContent=t.strip;
 $("hero-title").textContent=t.heroTitle;$("hero-secondary").textContent=t.heroSecondary;
 $("hero-lead").textContent=t.heroLead;$("hero-cta1").textContent=t.cta1;$("hero-cta2").textContent=t.cta2;
 $("hero-chips").innerHTML=t.heroChips.map(function(c){return "<span>"+esc(c)+"</span>"}).join("");
 $("cats-title").textContent=t.catsTitle;$("cats-note").textContent=t.catsNote;
 renderResults();renderCats();
 $("experts-title").textContent=t.expertsTitle;$("experts-note").textContent=t.expertsNote;
 renderFilters();renderExperts();
 $("learn-title").textContent=t.learnTitle;$("learn-note").textContent=t.learnNote;renderLearn();
 $("quick").setAttribute("aria-label",t.quickLabel);
 var qIcons=["user","courses","rosette","shield"];
 $("quick").innerHTML=t.quick.map(function(label,i){
  return '<button type="button" data-quick="'+i+'" aria-label="'+esc(label)+'"><span class="tile '
   +(i%2?"b":"a")+'" aria-hidden="true">'+icon(qIcons[i],28)+"</span>"+esc(label)+"</button>"}).join("");
 Array.prototype.forEach.call($("quick").querySelectorAll("[data-quick]"),function(b){
  b.addEventListener("click",function(){
   var i=+b.getAttribute("data-quick");
   if(i===0){verifiedOnly=false;renderFilters();renderExperts();goHome("experts")}
   else if(i===1)goHome("categories");
   else if(i===2)openHub();
   else{verifiedOnly=true;renderFilters();renderExperts();goHome("experts")}})});
 $("group-band").innerHTML='<span class="tile b" aria-hidden="true">'+icon("users",26)+"</span>"
  +"<div><h3>"+esc(t.groupTitle)+"</h3><p>"+esc(t.groupBody)+"</p></div>";
 $("studio-title").textContent=t.studioTitle;
 $("studio-body").textContent=t.studioBody;
 $("studio-groups").innerHTML=HUB.map(function(g){
  return "<span>"+esc(lang==="ar"?g.groupAr:g.groupEn)+"</span>"}).join("");
 $("studio-open").textContent=t.studioOpen;
 $("how-title").textContent=t.howTitle;$("how-note").textContent=t.howNote;
 $("how-steps").innerHTML=t.howSteps.map(function(s,i){
  return '<article class="card step"><div class="num">'+num(i+1)+"</div><h3>"+esc(s[0])+"</h3><p>"+esc(s[1])+"</p></article>"}).join("");
 $("trust-title").textContent=t.trustTitle;$("trust-note").textContent=t.trustNote;
 $("trust-steps").innerHTML=t.trustSteps.map(function(s){
  return '<article class="card step"><h3>'+esc(s[0])+"</h3><p>"+esc(s[1])+"</p></article>"}).join("");
 $("faq-title").textContent=t.faqTitle;
 $("faq-list").innerHTML=t.faq.map(function(f){
  return "<details><summary>"+esc(f[0])+"</summary><p>"+esc(f[1])+"</p></details>"}).join("");
 $("footer-tag").textContent=t.footerTag;$("footer-accounts").textContent=t.accounts;
 $("footer-fine").textContent=t.fine;
 $("footer-links").innerHTML=t.footerLinks.map(function(l){
  return '<a href="#'+l[0]+'" data-anchor="'+l[0]+'">'+esc(l[1])+"</a><br>"}).join("")
  +'<button type="button" class="org-link" id="org-link">'+esc(t.orgLink)+"</button>";
 Array.prototype.forEach.call($("footer-links").querySelectorAll("[data-anchor]"),function(a){
  a.addEventListener("click",function(ev){ev.preventDefault();goHome(a.getAttribute("data-anchor"))})});
 $("org-link").addEventListener("click",openOrg);
 renderCategory();renderHub();renderSection();renderBottom();
}
$("hero-cta1").addEventListener("click",function(){goHome("experts")});
$("hero-cta2").addEventListener("click",openHub);
$("studio-open").addEventListener("click",openHub);
$("brand-btn").addEventListener("click",function(){goHome(null)});
$("footer-brand").addEventListener("click",function(){goHome(null)});
$("cat-back").addEventListener("click",function(){goHome("categories")});
$("hub-back").addEventListener("click",function(){goHome("studio")});
$("section-back").addEventListener("click",openHub);
$("lang-ar").addEventListener("click",function(){lang="ar";render()});
$("lang-en").addEventListener("click",function(){lang="en";render()});
$("search").addEventListener("input",function(){
 query=this.value.trim();
 renderResults();renderExperts();
 if(query&&view!=="home")showView("home");
 if(query&&!scrolledForQuery){
  scrolledForQuery=true;
  document.getElementById("categories").scrollIntoView({behavior:"smooth"});
 }
 if(!query)scrolledForQuery=false;
});
render();
