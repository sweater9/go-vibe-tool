/* GoVibeTool V8 — category-first homepage discovery.
   Layers on the existing catalogue (tools.js / v2-tools.js / discovery.js). Tool IDs, standalone URLs (?tool=<id>),
   localStorage keys and openTool() behaviour are untouched; this file only changes how the homepage presents them.
   The homepage shows categories and search; a category opens its own view at ?category=<id> (history-aware). */
(function(){
"use strict";

/* ---------- Categories (every listed tool belongs to at least one) ---------- */
const V8_CATEGORIES=[
 {id:"agentic-tools",label:"Agentic Tools",icon:"sparkle",tone:"h-v",blurb:"Build, improve and compare AI prompts and workflows.",ids:["prompt-improver","ai-prompt-builder","prompt-diff","agentic-workflow-generator","ai-signals","fact-anchor-checker"]},
 {id:"productivity",label:"Productivity",icon:"bolt",tone:"h-a",blurb:"Plan, focus and decide faster.",cats:["Productivity"],exclude:["ai-prompt-builder","agentic-workflow-generator","prompt-diff","prompt-improver","percentage-change"]},
 {id:"pdf-tools",label:"PDF Tools",icon:"file",tone:"h-r",blurb:"Edit, compare, merge and fill PDFs locally in your browser.",cats:["PDF & Tables"],exclude:["table-converter"]},
 {id:"images-design",label:"Images & Design",icon:"image",tone:"h-b",blurb:"Resize, compress and style visuals, and read text from images.",cats:["Images & Design"],ids:["offline-ocr"]},
 {id:"privacy-security",label:"Privacy & Security",icon:"shield",tone:"h-g",blurb:"Redact, check and protect sensitive data.",cats:["Privacy & Safety"]},
 {id:"developer",label:"Developer",icon:"code",tone:"h-t",blurb:"Format, decode and sanitise code and data.",cats:["Developer"]},
 {id:"business-finance",label:"Business & Finance",icon:"briefcase",tone:"h-a",blurb:"Invoices, budgets and pricing maths.",cats:["Business","Money & Calculators"],ids:["percentage-change"]},
 {id:"writing-text",label:"Writing & Text",icon:"pen",tone:"h-b",blurb:"Clean, compare and polish text.",cats:["Writing & Text","Text"],ids:["table-converter"],exclude:["ai-signals","fact-anchor-checker"]},
 {id:"links-web",label:"Links & Web",icon:"link",tone:"h-v",blurb:"Clean, build and inspect links.",cats:["Links & Web"]}
];

/* Old category ids that earlier links and bookmarks may still use. */
const OLD_CATEGORY_IDS={"ai-prompts":"agentic-tools","files-pdf":"pdf-tools"};
const categorySlug=id=>OLD_CATEGORY_IDS[id]||id;
const categoryPath=id=>"category/"+categorySlug(id)+"/";
const categoryTitle=cat=>/\btools$/i.test(cat.label)?cat.label+" — GoVibeTool":cat.label+" tools — GoVibeTool";

/* Icon + tone per catalogue category for tool rows (icons live in the inline sprite in index.html). */
const ICONS={
 "Productivity":["sparkle","h-v"],"Text":["type","h-b"],"Writing & Text":["pen","h-b"],"Developer":["code","h-t"],
 "Privacy & Safety":["shield","h-g"],"Images & Design":["image","h-r"],"PDF & Tables":["file","h-r"],
 "Business":["briefcase","h-a"],"Money & Calculators":["calc","h-a"],"Links & Web":["link","h-b"]
};
const STOP=new Set("a an the to of for and or in on with my me i want need how do can you your is it this that from into by at as be".split(" "));

/* ---------- Helpers ---------- */
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.prototype.slice.call((r||document).querySelectorAll(s));
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const listed=t=>typeof isListed==="function"?isListed(t):true;
const allTools=()=>typeof tools!=="undefined"?tools.filter(listed):[];
const catalogId=id=>typeof retiredTools!=="undefined"&&retiredTools[id]?retiredTools[id]:allTools().some(t=>t[0]===id)?id:window.GVTStudios?.canonical[window.GVTStudios?.aliases[id]]||id;
const byId=id=>allTools().filter(t=>t[0]===catalogId(id))[0];
const ic=(name,cls)=>'<svg class="ic'+(cls?" "+cls:"")+'" aria-hidden="true" focusable="false"><use href="#i-'+name+'"/></svg>';
/* Per-tool icons where one category icon for every row would make the list hard to scan. */
const TOOL_ICONS={"habit-journal":["book","h-g"],"decision-matrix":["bulb","h-v"],"deadline-planner":["file","h-r"],"meeting-cost":["calc","h-a"],"habit-insights":["flask","h-b"],"focus-timer":["bolt","h-a"],"percentage-change":["calc","h-a"],"offline-ocr":["type","h-b"]};
const iconFor=t=>TOOL_ICONS[t[0]]||ICONS[t[1]]||["sparkle","h-v"];
const tok=s=>String(s||"").toLowerCase().replace(/[^a-z0-9+#.]+/g," ").trim().split(/\s+/).filter(Boolean);
const plural=n=>n+" "+(n===1?"tool":"tools");
const plain=e=>e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey;

function members(c){
 const out=new Set();
 allTools().forEach(t=>{
  if((c.exclude||[]).indexOf(t[0])>-1)return;
  const claimed=V8_CATEGORIES.some(o=>o!==c&&(o.ids||[]).indexOf(t[0])>-1);
  if((c.ids||[]).indexOf(t[0])>-1||((c.cats||[]).indexOf(t[1])>-1&&!claimed))out.add(t[0]);
 });
 return out;
}
function categoryTools(c){
 const ids=members(c);
 return allTools().map((t,i)=>({t:t,i:i})).filter(r=>ids.has(r.t[0]))
  .sort((a,b)=>(typeof toolTier==="function"?toolTier(a.t[0])-toolTier(b.t[0]):0)||a.i-b.i).map(r=>r.t);
}

/* ---------- Search: word-prefix AND matching, assisted by the curated intent index ---------- */
function searchTools(q){
 let words=tok(q).filter(w=>!STOP.has(w));
 if(!words.length)words=tok(q);
 if(!words.length)return null;
 const scores=new Map();
 allTools().forEach(t=>{
  const titleWords=tok(t[2]),allWords=tok([t[0].replace(/-/g," "),t[1],t[2],t[3]].join(" "));
  let ok=true,score=10;
  for(const w of words){
   if(!allWords.some(x=>x.indexOf(w)===0)){ok=false;break}
   score+=titleWords.some(x=>x.indexOf(w)===0)?3:1;
  }
  if(ok)scores.set(t[0],score);
 });
 if(typeof intentResults==="function"){
  intentResults(words.join(" ")).forEach((r,i)=>{
   if(r.score>=4&&r.tool&&(r.type==="Tool"||r.type==="Lab")&&!scores.has(r.tool)&&byId(r.tool))scores.set(r.tool,5-i*.1);
  });
 }
 return scores;
}

/* ---------- Tool rows (dense; same classes the existing tests/styles rely on) ---------- */
function card(t,isFav){
 const id=E(t[0]),title=E(t[2]),i=iconFor(t);
 return '<article class="toolcard" data-tool="'+id+'">'+
  '<button class="btn tool-open" type="button" data-open="'+id+'" aria-label="Open '+title+'" aria-describedby="d-'+id+'">'+
   '<span class="ico sm '+i[1]+'">'+ic(i[0])+'</span><span class="tc-text"><strong>'+title+'</strong><small id="d-'+id+'">'+E(t[3])+'</small></span><span class="tc-go" aria-hidden="true"><span class="tc-open">Open</span>'+ic("arrow")+'</span></button>'+
  '<button class="favorite-btn" type="button" data-fav="'+id+'" aria-pressed="'+(isFav?"true":"false")+'" aria-label="'+(isFav?"Remove "+title+" from favourites":"Add "+title+" to favourites")+'" title="'+(isFav?"Remove from favourites":"Add to favourites")+'">'+(isFav?"★":"☆")+'</button>'+
 '</article>';
}
const favs=()=>typeof discoveryLoad==="function"?discoveryLoad(DISCOVERY_FAV_KEY).map(catalogId):[];
toggleFavorite=function(id,event){if(event){event.stopPropagation();event.preventDefault()}const key=catalogId(id),fav=discoveryLoad(DISCOVERY_FAV_KEY),next=fav.some(x=>catalogId(x)===key)?fav.filter(x=>catalogId(x)!==key):[id,...fav].slice(0,12);discoverySave(DISCOVERY_FAV_KEY,next);renderCatalog();renderDiscoveryShelf()};
/* Re-render a list while keeping keyboard focus on the same favourite button. */
function keepFocus(box,fn){
 const ae=document.activeElement,id=ae&&ae.dataset&&ae.dataset.fav&&box.contains(ae)?ae.dataset.fav:null;
 fn();
 if(id){const b=box.querySelector('[data-fav="'+id+'"]');if(b)b.focus({preventScroll:true})}
}

/* ---------- Home: category tiles ---------- */
function renderTiles(){
 const host=$("#categoryGrid");if(!host)return;
 /* Hydrate the server-visible tiles in place to avoid shifting the homepage. */
 const existing=$$(".cat-tile[data-cat]",host);
 if(existing.length===V8_CATEGORIES.length&&V8_CATEGORIES.every((c,i)=>existing[i].dataset.cat===c.id)){
  V8_CATEGORIES.forEach((c,i)=>{
   const label=existing[i].querySelector(".ct-text small");
   if(label)label.textContent=plural(members(c).size);
  });
  return;
 }
 host.innerHTML=V8_CATEGORIES.map(c=>{
  const n=members(c).size;
  return '<a class="cat-tile" href="'+categoryPath(c.id)+'" data-cat="'+c.id+'"><span class="ico sm '+c.tone+'">'+ic(c.icon)+'</span>'+
   '<span class="ct-text"><strong>'+E(c.label)+'</strong><small>'+plural(n)+'</small></span><span class="ct-go" aria-hidden="true">'+ic("arrow")+'</span></a>';
 }).join("");
}

/* ---------- Home: search results (nothing is listed until the visitor searches) ---------- */
function renderSearch(){
 const box=$("#toolCatalog"),status=$("#searchStatus"),input=$("#toolSearch");
 if(!box||typeof tools==="undefined")return;
 const q=(input&&input.value||"").trim(),scores=q?searchTools(q):null;
 if(!scores){box.hidden=true;box.innerHTML="";if(status)status.innerHTML="";return}
 const fav=favs();
 const rows=allTools().map((t,i)=>({t:t,i:i})).filter(r=>scores.has(r.t[0]));
 rows.sort((a,b)=>scores.get(b.t[0])-scores.get(a.t[0])||(typeof toolTier==="function"?toolTier(a.t[0])-toolTier(b.t[0]):0)||a.i-b.i);
 keepFocus(box,()=>{
  box.innerHTML=rows.length?rows.map(r=>card(r.t,fav.indexOf(r.t[0])>-1)).join(""):
   '<div class="empty"><strong>No matching tools.</strong><br>Try fewer words, a broader task or pick a category above.</div>';
 });
 box.hidden=false;
 if(status)status.innerHTML='<span>Showing <strong>'+rows.length+'</strong> '+(rows.length===1?"tool":"tools")+' matching “<strong>'+E(q)+'</strong>”</span><button type="button" class="link-btn" id="clearSearch">Clear search</button>';
}
function renderAlso(q){
 const host=$("#intentResults");if(!host)return;
 q=(q||"").trim();
 const words=tok(q).filter(w=>!STOP.has(w)).join(" ");
 const hits=!words||typeof intentResults!=="function"?[]:intentResults(words).filter(r=>r.type!=="Tool"&&r.score>=8).slice(0,4);
 if(!hits.length){host.hidden=true;host.innerHTML="";return}
 host.innerHTML='<div class="also-label">Also in Learn, Labs &amp; Play</div>'+hits.map(r=>
  '<a class="also-hit" href="'+E(r.href)+'"><span class="also-type">'+E(r.type)+'</span><span class="also-text"><strong>'+E(r.title)+'</strong><small>'+E(r.summary)+'</small></span>'+ic("arrow")+'</a>').join("");
 host.hidden=false;
}

/* The catalogue renderer other scripts call (favourite toggles, storage events, load): refresh whatever is on screen. */
renderCatalog=function(){
 renderSearch();
 const cat=routeCategory(),view=$("#categoryView");
 if(cat&&view&&!view.hidden){
  const box=$("#categoryTools");
  if(box){const fav=favs();keepFocus(box,()=>{box.innerHTML=categoryTools(cat).map(t=>card(t,fav.indexOf(t[0])>-1)).join("")})}
 }
};
/* Featured tools no longer exist on the homepage; keep the legacy hook as a harmless no-op. */
renderFeatured=function(){};

/* ---------- Favourites + Recently used (compact, scrollable row) ---------- */
renderDiscoveryShelf=function(){
 const box=$("#discoveryShelf");if(!box||typeof discoveryLoad!=="function")return;
 const pick=k=>discoveryLoad(k).map(byId).filter(Boolean);
 const fav=pick(DISCOVERY_FAV_KEY),rec=pick(DISCOVERY_RECENT_KEY),cont=(window.GVTContinue&&window.GVTContinue.get())||[];
 if(!fav.length&&!rec.length&&!cont.length){
  box.innerHTML='<span class="shelf-empty">'+ic("sparkle")+'<span>Favourites and recently used tools appear here — saved only on this device.</span></span>';
  return;
 }
 const pill=(t,star)=>{const i=iconFor(t);return '<button type="button" class="pill" data-open="'+E(t[0])+'"><span class="ico xs '+i[1]+'">'+ic(i[0])+'</span>'+E(t[2])+(star?'<i aria-hidden="true">★</i>':"")+'</button>'};
 box.innerHTML=
  (fav.length?'<div class="shelf-group" role="group" aria-label="Favourites"><span class="shelf-label">★ Favourites</span>'+fav.map(t=>pill(t,true)).join("")+'</div>':"")+
  (cont.length?'<div class="shelf-group" role="group" aria-label="Continue playing"><span class="shelf-label">Continue playing</span>'+cont.map(c=>'<a class="pill" href="'+E(c.path)+'" aria-label="Continue '+E(c.title)+'. '+E(c.detail)+'"><span class="ico xs h-v">'+ic("sparkle")+'</span>'+E(c.title)+'<i>'+E(c.detail)+'</i></a>').join("")+'</div>':"")+
  (rec.length?'<div class="shelf-group" role="group" aria-label="Recently used"><span class="shelf-label">Recently used</span>'+rec.map(t=>pill(t,false)).join("")+'<button type="button" class="pill" data-clear-recent aria-label="Clear recently used tools from this device">Clear</button></div>':"");
};

addEventListener("pageshow",e=>{if(e.persisted)renderDiscoveryShelf()});
addEventListener("storage",e=>{if(e.key&&/^(it_play_|vibearcade:|vibe-(crown|loop)-)/.test(e.key))renderDiscoveryShelf()});

/* ---------- Category view (dedicated view at ?category=<id>) ---------- */
const baseTitle=(document.querySelector('meta[name="gvt-home-title"]')||{}).content||document.title;
const ROOT=new URL(".",document.baseURI).pathname; /* "/" on every page, because category pages set <base href="/"> */
let lastCategory=null;
function routeCategory(){
 const fromPath=location.pathname.match(/\/category\/([a-z-]+)\/?$/),raw=fromPath?fromPath[1]:new URLSearchParams(location.search).get("category"),id=raw&&categorySlug(raw);
 return V8_CATEGORIES.filter(c=>c.id===id)[0]||null;
}
function categoryViewHTML(cat,fav){
 const list=categoryTools(cat);fav=fav||[];
 return '<section class="cv-hero"><div class="wrap">'+
   '<a class="back-link" href="'+E(ROOT)+'" data-back>'+ic("arrow")+'<span>All categories</span></a>'+
   '<div class="cv-head"><span class="ico lg '+cat.tone+'">'+ic(cat.icon)+'</span>'+
    '<div class="cv-title"><h1 id="categoryTitle" tabindex="-1">'+E(cat.label)+'</h1><p>'+E(cat.blurb)+'</p></div>'+
    '<span class="count-badge cv-count"><b>'+list.length+'</b> '+(list.length===1?"tool":"tools")+'</span></div>'+
  '</div></section>'+
  '<section class="sec cv-list" aria-label="'+E(cat.label)+' tools"><div class="wrap"><div class="list" id="categoryTools">'+
   list.map(t=>card(t,fav.indexOf(t[0])>-1)).join("")+'</div></div></section>';
}
function renderCategoryView(cat){
 const host=$("#categoryView");if(!host)return;
 host.innerHTML=categoryViewHTML(cat,favs());
}
/* Used by scripts/build-categories.mjs to write each category's own page with the tool list already in the HTML. */
window.GVTCategories={list:()=>V8_CATEGORIES.map(c=>({id:c.id,label:c.label,blurb:c.blurb,title:categoryTitle(c),count:categoryTools(c).length,html:categoryViewHTML(c,[]),tools:categoryTools(c).map(t=>({id:t[0],name:t[2],description:t[3]}))})),homeTitle:baseTitle};
const inCategory=()=>{const v=$("#categoryView");return !!v&&!v.hidden};

/* Show whichever view the URL asks for. Pushing history entries is the caller's job. */
function applyRoute(opts){
 opts=opts||{};
 const home=$("#homeView"),view=$("#categoryView");if(!home||!view)return;
 const cat=routeCategory(),wasCategory=!view.hidden;
 if(cat){
  lastCategory=cat.id;
  renderCategoryView(cat);
  home.hidden=true;view.hidden=false;
  document.title=categoryTitle(cat);
  window.scrollTo({top:0,behavior:"auto"});
  const h=$("#categoryTitle");if(h&&!opts.initial)h.focus({preventScroll:true});
 }else{
  view.hidden=true;view.innerHTML="";home.hidden=false;
  document.title=baseTitle;
  if(wasCategory||opts.hash){
   const target=opts.hash?document.getElementById(opts.hash.slice(1)):$("#tools");
   if(target)target.scrollIntoView({block:"start",behavior:"auto"});else window.scrollTo({top:0,behavior:"auto"});
   if(!opts.hash&&lastCategory){const tile=$('.cat-tile[data-cat="'+lastCategory+'"]');if(tile)tile.focus({preventScroll:true})}
  }
 }
}
function openCategory(id){
 if(!V8_CATEGORIES.some(c=>c.id===id))return;
 history.pushState({v8:"category"},"",ROOT+categoryPath(id));
 applyRoute();
}
function openHome(hash){
 history.pushState({v8:"home"},"",ROOT+(hash||""));
 applyRoute({hash:hash});
}
function focusSearch(){
 const i=$("#toolSearch");if(!i)return;
 if(typeof window.closeMenu==="function")window.closeMenu();
 if(inCategory())openHome("#search");
 const s=$("#search");if(s)s.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"});
 i.focus({preventScroll:true});if(i.select)i.select();
}

/* ---------- Tool addresses and labels ----------
   Opening a tool adds ?tool=<id> to the address (on the homepage or a category page), so a tool can be bookmarked,
   shared and reopened; closing it removes the parameter. The small label above the tool's title shows the category
   the visitor sees in the lists, not the catalogue's older internal category name. */
function categoryLabelOf(id){const key=catalogId(id),c=V8_CATEGORIES.filter(c=>members(c).has(key))[0];return c?c.label:null}
let syncingTool=false,currentTool=null;
function toolParam(){return new URLSearchParams(location.search).get("tool")}
function setToolParam(id,push){
 const q=new URLSearchParams(location.search);
 if(id)q.set("tool",id);else q.delete("tool");
 const qs=q.toString(),url=location.pathname+(qs?"?"+qs:"")+location.hash;
 if(url===location.pathname+location.search+location.hash)return;
 try{history[push?"pushState":"replaceState"](Object.assign({},history.state,{gvtTool:id||null}),"",url)}catch(e){}
}
function labelWorkspace(id){
 const w=$("#workspace");if(!w)return;
 const tag=w.querySelector(".workspace-head .tag"),label=categoryLabelOf(id);
 if(tag&&label&&!tag.classList.contains("new-tag")&&tag.textContent!==label)tag.textContent=label;
}
function linkTools(){
 if(typeof openTool!=="function"||openTool.__gvtLinked)return;
 const prevOpen=openTool,prevClose=typeof closeTool==="function"?closeTool:null;
 openTool=function(id){
  const r=prevOpen.apply(this,arguments),w=$("#workspace");
  if(w&&w.classList.contains("active")&&byId(id)){currentTool=catalogId(id);labelWorkspace(id);if(!syncingTool)setToolParam(catalogId(id),toolParam()!==catalogId(id))}
  return r;
 };
 openTool.__gvtLinked=true;
 if(prevClose){closeTool=function(){const r=prevClose.apply(this,arguments);currentTool=null;if(!syncingTool&&toolParam())setToolParam(null,false);return r}}
 /* A ?tool=<id> address on first load is opened by the small script at the end of the page; opening it here too would run the tool twice. */
}
function syncToolFromURL(){
 const id=toolParam(),w=$("#workspace");if(!w)return;
 syncingTool=true;
 try{
  if(id&&byId(id)){if(!(w.classList.contains("active")&&currentTool===catalogId(id)))openTool(id)}
  else if(w.classList.contains("active")&&typeof closeTool==="function")closeTool();
 }finally{syncingTool=false}
 if(id&&byId(id))labelWorkspace(id);
}

function boot(){
 {const q=new URLSearchParams(location.search),raw=q.get("category"),cat=raw&&V8_CATEGORIES.filter(c=>c.id===categorySlug(raw))[0];if(cat){q.delete("category");const rest=q.toString();location.replace(ROOT+categoryPath(cat.id)+(rest?"?"+rest:"")+location.hash);return}} /* old ?category= links go to the category's own page */
 renderTiles();renderCatalog();renderDiscoveryShelf();
 applyRoute({initial:true});
 window.addEventListener("popstate",()=>{applyRoute();syncToolFromURL()});
 linkTools();

 /* Delegated actions: category tiles, Back, open a tool, toggle a favourite, clear search. */
 document.addEventListener("click",e=>{
  const a=e.target.closest("a");
  if(a&&plain(e)){
   if(a.classList.contains("cat-tile"))return; /* a real link to the category's own page */
   if(a.hasAttribute("data-back")){e.preventDefault();openHome();return}
   const href=a.getAttribute("href")||"";
   if(inCategory()&&href.charAt(0)==="#"&&href.length>1&&!a.classList.contains("skip")){e.preventDefault();openHome(href);return}
  }
  const open=e.target.closest("[data-open]");
  if(open&&typeof openTool==="function"){openTool(open.dataset.open);return}
  if(e.target.closest("[data-clear-recent]")){if(typeof discoverySave==="function"){discoverySave(DISCOVERY_RECENT_KEY,[]);renderDiscoveryShelf()}return}
  const fav=e.target.closest("[data-fav]");
  if(fav&&typeof toggleFavorite==="function"){toggleFavorite(fav.dataset.fav,e);return}
  if(e.target.closest("#clearSearch")){const i=$("#toolSearch");if(i){i.value="";renderAlso("");renderSearch();i.focus()}}
 });

 /* One search: live tool results + Learn/Labs/Play matches. */
 const input=$("#toolSearch"),form=$("#searchForm");
 if(input){
  const long=input.getAttribute("placeholder"),mq=matchMedia("(max-width: 640px)");
  const fit=()=>input.setAttribute("placeholder",mq.matches?"What do you want to do?":long);
  fit();mq.addEventListener("change",fit);
  input.addEventListener("input",()=>{renderSearch();renderAlso(input.value)});
  input.addEventListener("keydown",e=>{if(e.key==="Escape"&&input.value){input.value="";renderAlso("");renderSearch()}});
  if(input.value){renderSearch();renderAlso(input.value)}
 }
 if(form)form.addEventListener("submit",e=>{e.preventDefault();if(input)input.blur();const s=$("#searchStatus");if(s&&s.innerHTML)s.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"})});
 $$(".task-chip").forEach(b=>b.addEventListener("click",()=>{
  if(!input)return;
  input.value=b.dataset.q;renderSearch();renderAlso(input.value);
 }));

 /* "/" and Ctrl/⌘+K focus the search without leaving the page. Runs before the legacy handlers. */
 document.addEventListener("keydown",e=>{
  const tag=(document.activeElement&&document.activeElement.tagName)||"";
  const typing=/^(input|textarea|select)$/i.test(tag)||(document.activeElement&&document.activeElement.isContentEditable);
  const slash=e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!typing;
  const k=(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k";
  if(slash||k){e.preventDefault();e.stopImmediatePropagation();focusSearch()}
 },true);
 const ns=$(".nav-search");if(ns)ns.addEventListener("click",focusSearch);

 /* Accessible mobile menu. */
 const btn=$(".menu-toggle"),panel=$("#primaryNav");
 function closeMenu(returnFocus){
  document.documentElement.classList.remove("menu-open");
  if(btn){btn.setAttribute("aria-expanded","false");if(returnFocus===true)btn.focus()}
 }
 window.closeMenu=closeMenu;
 if(btn&&panel){
  btn.addEventListener("click",()=>{
   if(btn.getAttribute("aria-expanded")==="true")closeMenu();
   else{document.documentElement.classList.add("menu-open");btn.setAttribute("aria-expanded","true")}
  });
  panel.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&btn.getAttribute("aria-expanded")==="true")closeMenu(true)});
  document.addEventListener("click",e=>{if(btn.getAttribute("aria-expanded")==="true"&&!e.target.closest("nav"))closeMenu()});
  matchMedia("(min-width: 861px)").addEventListener("change",()=>closeMenu());
 }

 /* Active state for the in-page links: Tools by default, About while the About section is in view. */
 const links=$$(".navlinks a"),tl=links.filter(a=>a.getAttribute("href")==="#tools")[0],al=links.filter(a=>a.getAttribute("href")==="#about")[0];
 const setCurrent=a=>{links.forEach(l=>l.removeAttribute("aria-current"));if(a)a.setAttribute("aria-current","page")};
 const about=$("#about");
 if(about&&tl&&al&&"IntersectionObserver" in window){
  new IntersectionObserver(es=>{es.forEach(en=>setCurrent(en.isIntersecting?al:tl))},{rootMargin:"-40% 0px -45% 0px"}).observe(about);
 }
}
/* The script sits at the end of <body>, so the DOM above already exists: render immediately to avoid any flash of
   the legacy full-catalogue render that v2-tools.js performs while later scripts load. */
if($("#categoryGrid"))boot();else document.addEventListener("DOMContentLoaded",boot);
})();
