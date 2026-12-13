(function(){
'use strict';

var API='https://still-resonance-4f87.swarnerauto.workers.dev';
var STORE_ID='0f9dd4bc-42a7-487e-a972-2905d24513e9';
var SUPABASE_URL='https://vroknjrxubsqyexngwus.supabase.co';
var SUPABASE_KEY='sb_publishable_wbpX2nL8l-4NbXtZNG_bjA_nabSYaJ5';
var SESSION_KEY='mp-foc-session-v1';
// PRH and Lunar are two separate comics distributors this store receives
// weekly FOC files from (not "books vs comics" -- both carry real single-
// issue comics, just different publisher lines). They're kept as two
// separate cycle lists behind a distributor toggle rather than interleaved
// under one "latest cycle" view, matching how the dashboard's own FOC Wall
// keeps them apart. PRH stays the default so a bookmarked/shared
// /preorders link (with no distributor in it) keeps showing exactly what
// it always has.
var state={distributor:'PRH',cycles:null,session:readJson(SESSION_KEY,null),filters:{q:'',publisher:'all',artist:'all',kind:'all',type:'all'},timer:null,cycleObserver:null,lazyReady:false,lastLazyScrollY:0,scrollBound:false,deepLinkHandled:false,loadingCycles:new Set()};

function trackPreorderEvent(name,params){try{window.dataLayer=window.dataLayer||[];if(typeof window.gtag==='function')window.gtag('event',name,params||{});else window.dataLayer.push(Object.assign({event:name},params||{}));}catch(_){}}
function preorderAnalyticsItem(match,quantity){return{item_id:String(match.sku.id||''),item_name:titleForFamily(match.family)+' · '+(match.sku.variantLabel||'Cover A'),item_category:'Comic preorder',price:Number(match.sku.priceCents||0)/100,quantity:Math.max(1,Number(quantity||1))};}

function readJson(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')||fallback;}catch(_){return fallback;}}
function saveJson(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(_){}}
function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(ch){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
function money(cents){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(cents||0)/100);}
// foc_date/onSaleDate come back as bare YYYY-MM-DD (no time) -- new Date()
// parses those as UTC midnight, and converting THAT to America/Los_Angeles
// rolls it back to the previous calendar day (e.g. Sep 14 renders as Sep
// 13). There's no real instant to convert for a date-only field, so those
// format in UTC (i.e. exactly the digits given); only real timestamps
// (customer_cutoff_at, which does carry a time) still convert to Pacific.
function dateLabel(value,withTime){if(!value)return'TBA';var dateOnly=/^\d{4}-\d{2}-\d{2}$/.test(value);var d=new Date(value);return new Intl.DateTimeFormat('en-US',{timeZone:dateOnly?'UTC':'America/Los_Angeles',weekday:'short',month:'short',day:'numeric',year:'numeric',hour:withTime?'numeric':undefined,minute:withTime?'2-digit':undefined,timeZoneName:withTime?'short':undefined}).format(d);}
function unique(values){return Array.from(new Set(values.filter(Boolean))).sort(function(a,b){return a.localeCompare(b);});}
function titleForFamily(family){return(family.seriesName||family.title)+(family.issueNumber?' #'+family.issueNumber:'');}
// A ratio cover the shop already holds a copy of: sold on our own item page
// (buy now or make an offer) instead of "Price coming soon".
function shopCopy(sku){return sku&&sku.shopHref&&/^\/item\/[^/?#]+$/.test(String(sku.shopHref))&&Number(sku.shopPriceCents)>0?{href:String(sku.shopHref),cents:Number(sku.shopPriceCents)}:null;}
function priceForSku(sku){var copy=shopCopy(sku);if(copy)return money(copy.cents)+' · in our shop';return sku.waitlistOnly?(sku.priceRequired?'Price confirmed if secured':money(sku.priceCents)+' if secured'):(sku.priceRequired?'Price coming soon':money(sku.priceCents));}
// Share the public server-rendered cover page on the canonical production host.
function shareUrlFor(skuId){return 'https://www.themanapocket.com/preorder/'+encodeURIComponent(skuId);}
function shareSku(family,sku,button){
  var name=titleForFamily(family)+' · '+(sku.variantLabel||'Cover A'),url=shareUrlFor(sku.id);
  function copied(){var original=button.textContent;button.textContent='Link copied ✓';trackPreorderEvent('share',{method:'copy_link',content_type:'comic_cover',item_id:String(sku.id)});setTimeout(function(){button.textContent=original;},1400);}
  function copyLink(){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(url).then(copied).catch(function(){window.prompt('Copy this link:',url);});window.prompt('Copy this link:',url);}
  if(navigator.share){try{return navigator.share({title:name+' | The Mana Pocket',text:'Preorder '+name+' at The Mana Pocket',url:url}).then(function(){trackPreorderEvent('share',{method:'native',content_type:'comic_cover',item_id:String(sku.id)});}).catch(function(error){if(!error||error.name!=='AbortError')return copyLink();});}catch(error){return copyLink();}}
  return copyLink();
}
function token(){return state.session&&state.session.access_token||'';}
function api(path,options){options=options||{};var headers=Object.assign({'Content-Type':'application/json'},options.headers||{});if(options.auth!==false&&token())headers.Authorization='Bearer '+token();return fetch(API+path,Object.assign({},options,{headers:headers})).then(async function(response){var data=await response.json().catch(function(){return{};});if(response.status===401&&state.session&&state.session.refresh_token&&!options.retried){await refreshSession();return api(path,Object.assign({},options,{retried:true}));}if(!response.ok)throw new Error(data.error||'The request could not be completed.');return data;});}
function auth(path,body){return fetch(SUPABASE_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(async function(response){var data=await response.json().catch(function(){return{};});if(!response.ok)throw new Error(data.msg||data.message||data.error_description||'Account request failed.');return data;});}
function setSession(session){state.session=session&&session.access_token?session:null;if(state.session)saveJson(SESSION_KEY,state.session);else{try{localStorage.removeItem(SESSION_KEY);}catch(_){}}}
async function refreshSession(){if(!state.session||!state.session.refresh_token)return;try{setSession(await auth('token?grant_type=refresh_token',{refresh_token:state.session.refresh_token}));}catch(_){setSession(null);}}
// The cart and My Pocket's saved pull list are deliberately separate. Adding
// an exact cover saves it to the account and also puts it in the cart, but
// removing it from the cart must never erase the collector's curated list.
function preorderCartLines(){return(window.WO&&typeof window.WO.getCart==='function'?window.WO.getCart():[]).filter(function(line){return line.kind==='preorder';});}
function preorderLineFor(match,qty){var family=match.family,sku=match.sku,cycle=match.cycle;return{id:'foc:'+sku.id,kind:'preorder',skuId:sku.id,cycleId:cycle.id,focDate:cycle.foc_date,name:(family.seriesName||family.title)+' · '+(sku.variantLabel||'Cover A'),image:sku.coverImageUrl||'',upc:sku.upc||'',price:Number(sku.priceCents||0)/100,available:sku.afterFoc?Math.max(0,Number(sku.afterFocLeft||0)):50,qty:Math.max(1,Math.min(sku.afterFoc?Math.max(1,Number(sku.afterFocLeft||0)):50,Number(qty||1)))};}
async function savePick(skuId,quantity){if(!token())return false;try{await api('/public/preorders/picks',{method:'PATCH',body:JSON.stringify({storeId:STORE_ID,skuId:skuId,quantity:quantity})});return true;}catch(error){console.warn('[Mana Pocket] Comic pull could not be saved:',error.message);return false;}}

// Every helper below used to read the single state.catalog; now it reads
// across state.cycles (one entry per open/closed FOC week, newest first --
// see loadCatalog). A cart can hold picks from more than one week at once,
// so anything id-keyed (findSku) has to search every week, not just one.
function allSkus(){return(state.cycles||[]).flatMap(function(entry){return(entry.families||[]).flatMap(function(family){return family.variants.map(function(sku){return{family:family,sku:sku,cycle:entry.cycle};});});});}
function findSku(id){var match=allSkus().find(function(entry){return entry.sku.id===id;});return match||null;}
function cycleById(id){var entry=(state.cycles||[]).find(function(e){return e.cycle.id===id;});return entry?entry.cycle:null;}
function cycleOpen(cycle){return!!(cycle&&cycle.status==='open'&&new Date(cycle.customer_cutoff_at).getTime()>Date.now());}
// After FOC the store keeps selling the copies it ordered that nobody has
// bought yet (the Worker sets afterFocOpen on the week, afterFoc/afterFocLeft
// on each ordered cover). Those weeks sit between open and expired.
function cycleRank(cycle){return cycleOpen(cycle)?0:(cycle&&cycle.afterFocOpen?1:2);}
function cycleSellMode(cycle){return cycle&&cycle.isOpen?true:(cycle&&cycle.afterFocOpen?'after':false);}
function sortCycleEntries(entries){return entries.sort(function(a,b){var ao=cycleOpen(a.cycle),bo=cycleOpen(b.cycle);if(cycleRank(a.cycle)!==cycleRank(b.cycle))return cycleRank(a.cycle)-cycleRank(b.cycle);var at=new Date(a.cycle.customer_cutoff_at).getTime()||0,bt=new Date(b.cycle.customer_cutoff_at).getTime()||0;return ao?at-bt:bt-at;});}
function onPreordersPage(){return(location.pathname.replace(/\/$/,'')||'/')==='/preorders';}
function mount(){
  // This file now loads site-wide (wo-ui.js's loadPreorderCartHelpers) so
  // its cart/checkout functions are reachable from the shared cart drawer
  // everywhere, not just on /preorders -- but the actual FOC Wall page (nav,
  // catalog fetch, DOM mount) must still only ever render on /preorders
  // itself, or every other page on the site would grow a comic-covers
  // section nobody asked for.
  if(!onPreordersPage())return;
  document.body.classList.add('mp-page-preorders');
  // preorders-loader.js adds html.mp-foc-boot (and its critical-CSS rules,
  // including one that squishes #navbarID .wo-team-btn to a bare 40x40 icon)
  // before this script has even loaded, so the real nav doesn't flash
  // full-size then shrink while the FOC app's own placeholder is up. Once
  // mount() runs, the real #mp-foc-app content is already in the DOM (either
  // built here or by the loader's own boot()), so that temporary state is
  // over -- leaving the class on permanently kept the My Pocket button
  // stuck at icon-only size on this page forever, unlike every other page.
  document.documentElement.classList.remove('mp-foc-boot');
  if(!document.getElementById('navbarID')){
    var nav=document.createElement('nav');nav.className='mp-foc-nav';nav.setAttribute('aria-label','Main navigation');
    nav.innerHTML='<a class="mp-foc-brand" href="/" aria-label="The Mana Pocket home"><img src="https://cdn.prod.website-files.com/65b15ee0228d06647ca7e4ce/6a7ce98ab3d4819b7565620e_the_mana_pocket_patch_1024x1024.png" alt="The Mana Pocket"></a><div><a href="/">Home</a><a href="/shop">Shop</a><button type="button" data-foc-theme>My Pocket</button></div>';
    document.body.prepend(nav);nav.querySelector('[data-foc-theme]').addEventListener('click',function(){if(token())location.href='/account';else if(window.WO&&typeof window.WO.openTheme==='function')window.WO.openTheme();});
  }
  var app=document.getElementById('mp-foc-app');
  if(!app){app=document.createElement('main');app.id='mp-foc-app';app.innerHTML='<div class="mp-foc-shell"><header><div class="mp-foc-eyebrow">The Mana Pocket · Comic preorders</div><h1 class="mp-foc-title">Preorder the cover you want.</h1><p class="mp-foc-intro">Choose your week, pick your covers, and pay before the deadline.</p><a class="mp-foc-pull-link" href="/preorders/pull-list">Want every issue? Start a pull list →</a><nav class="mp-foc-distributor-tabs" aria-label="Choose a distributor" data-distributor-tabs></nav></header><div data-foc-dynamic><div class="mp-foc-loading"><b>Opening the pull box…</b><span>Loading this week’s comic covers.</span></div></div></div>';var footer=document.querySelector('.footer-section,.Footer,.footer');if(footer)footer.parentNode.insertBefore(app,footer);else document.body.appendChild(app);}
  if(!state.scrollBound){state.scrollBound=true;window.addEventListener('scroll',bindCycleLazyLoading,{passive:true});}
  renderDistributorTabs();
  loadCatalog();
}

// Two distinct distributor accounts (see the state.distributor comment
// above) sharing this one page -- switching tabs is a full reload of the
// cycle list under the new distributor, same as changing which store this
// page is even pointed at, so nothing from the previous distributor's
// lazy-loaded weeks carries over.
function renderDistributorTabs(){
  var host=document.querySelector('[data-distributor-tabs]');if(!host)return;
  host.innerHTML=['PRH','Lunar'].map(function(d){return'<button type="button" class="mp-foc-distributor-tab'+(state.distributor===d?' active':'')+'" data-distributor="'+d+'" aria-pressed="'+(state.distributor===d)+'">'+esc(d)+'</button>';}).join('');
  host.querySelectorAll('[data-distributor]').forEach(function(button){button.addEventListener('click',function(){switchDistributor(button.dataset.distributor);});});
}
function switchDistributor(distributor){
  if(distributor===state.distributor)return;
  state.distributor=distributor==='Lunar'?'Lunar':'PRH';
  state.cycles=null;state.lazyReady=false;state.deepLinkHandled=true; // a deep-linked ?sku= only ever resolves against the distributor the page loaded with -- see ensureDeepLinkCatalog's cross-distributor fallback below, which runs once on first load
  if(state.cycleObserver){state.cycleObserver.disconnect();state.cycleObserver=null;}
  renderDistributorTabs();
  loadCatalog();
}

async function loadCatalog(){
  try{
    var data=await api('/public/preorders/weeks?summary=1&distributor='+encodeURIComponent(state.distributor)+'&store_id='+encodeURIComponent(STORE_ID),{auth:false});state.cycles=sortCycleEntries((data.cycles||[]).map(function(cycle){return{cycle:cycle,families:null,error:''};}));render();
    var requested=new URLSearchParams(location.search).get('cycle');var first=(requested&&state.cycles.find(function(entry){return entry.cycle.id===requested||entry.cycle.foc_date===requested;}))||state.cycles[0];
    if(first)await loadCycleCatalog(first.cycle.id);
    await ensureDeepLinkCatalog();state.lazyReady=true;render();handleDeepLink();
    // "Open pulls & pay" on the account page's saved-pulls card links here
    // with ?cart=1 -- without this, that link only scrolled to the FOC week
    // and left the customer to find and click the floating cart button
    // themselves to actually reach payment, which read as "does nothing."
    if(new URLSearchParams(location.search).get('cart')==='1'&&window.WO&&typeof window.WO.openCart==='function')window.WO.openCart();
  }
  catch(error){document.querySelector('[data-foc-dynamic]').innerHTML='<div class="mp-foc-empty"><h2>Comic preorders are getting bagged and boarded.</h2><p>'+esc(error.message)+'</p><a class="mp-foc-button ghost" href="/">Back to the shop</a></div>';}
}

async function loadCycleCatalog(cycleId){
  var entry=(state.cycles||[]).find(function(item){return item.cycle.id===cycleId;});
  if(!entry||Array.isArray(entry.families)||state.loadingCycles.has(cycleId))return;
  state.loadingCycles.add(cycleId);entry.error='';render();
  try{var data=await api('/public/preorders?store_id='+encodeURIComponent(STORE_ID)+'&distributor='+encodeURIComponent(state.distributor)+'&cycle='+encodeURIComponent(cycleId),{auth:false});entry.cycle=data.cycle;entry.families=data.families||[];}
  catch(error){entry.error=error.message||'This FOC could not be loaded.';}
  finally{state.loadingCycles.delete(cycleId);sortCycleEntries(state.cycles);render();}
}

// A shared link to one exact cover (?sku=...) doesn't say which distributor
// it came from, and the page only ever loads one distributor's weeks at a
// time -- if the sku isn't found under whichever distributor the page
// booted with (PRH, by default), try the other one once before giving up,
// so a shared Lunar cover link opened fresh still resolves instead of
// silently looking like a dead/removed preorder.
async function ensureDeepLinkCatalog(){
  var skuId=new URLSearchParams(location.search).get('sku');if(!skuId||findSku(skuId))return;
  for(var i=0;i<(state.cycles||[]).length;i++){if(!Array.isArray(state.cycles[i].families))await loadCycleCatalog(state.cycles[i].cycle.id);if(findSku(skuId))return;}
  if(state.deepLinkHandled)return; // already tried the fallback distributor once (switchDistributor sets this) -- don't loop
  state.distributor=state.distributor==='Lunar'?'PRH':'Lunar';
  renderDistributorTabs();
  var data=await api('/public/preorders/weeks?summary=1&distributor='+encodeURIComponent(state.distributor)+'&store_id='+encodeURIComponent(STORE_ID),{auth:false}).catch(function(){return{cycles:[]};});
  state.cycles=sortCycleEntries((data.cycles||[]).map(function(cycle){return{cycle:cycle,families:null,error:''};}));
  for(var j=0;j<state.cycles.length;j++){await loadCycleCatalog(state.cycles[j].cycle.id);if(findSku(skuId))return;}
}

function countdownHtml(cycle){
  if(!cycle.isOpen&&cycle.afterFocOpen)return'<b>LIMITED<small>COPIES LEFT</small></b>';
  var end=new Date(cycle.customer_cutoff_at).getTime();var delta=Math.max(0,end-Date.now());var parts=[['DAYS',Math.floor(delta/86400000)],['HRS',Math.floor(delta%86400000/3600000)],['MIN',Math.floor(delta%3600000/60000)],['SEC',Math.floor(delta%60000/1000)]];return parts.map(function(part){return'<b>'+String(part[1]).padStart(2,'0')+'<small>'+part[0]+'</small></b>';}).join('');
}
function filteredFamiliesFor(entry){
  // family.comicType is PRH's own ComicType column, already flowing through
  // loadCatalog -- carries far more than "comic": store report confirmed
  // real weekly FOC files mix in posters, non-book items, card/board games,
  // and boxed sets alongside actual issues under distinct ComicType values
  // ("Non-Book Item" for the poster/facsimile rows spotted live), with no
  // way to tell them apart while browsing. Built from unique() the same way
  // publishers/artists already are, so it always reflects whatever real
  // ComicType values are actually in this week's file instead of a
  // hardcoded guess at PRH's category list.
  var q=state.filters.q.toLowerCase();return entry.families.map(function(family){var variants=family.variants.filter(function(sku){var hay=[family.title,family.seriesName,family.writer,family.publisher,sku.variantLabel,sku.coverArtist,sku.description].join(' ').toLowerCase();return(!q||hay.indexOf(q)!==-1)&&(state.filters.publisher==='all'||family.publisher===state.filters.publisher)&&(state.filters.artist==='all'||sku.coverArtist===state.filters.artist)&&(state.filters.type==='all'||(family.comicType||'Comic')===state.filters.type)&&(state.filters.kind==='all'||(state.filters.kind==='first'&&family.isFirstIssue)||(state.filters.kind==='foil'&&sku.isFoil)||(state.filters.kind==='incentive'&&sku.isIncentive)||(state.filters.kind==='standard'&&!sku.isIncentive));});return Object.assign({},family,{variants:variants});}).filter(function(family){return family.variants.length;});
}
function weekPickerHtml(entries){
  var selected=location.hash.slice(1)||('foc-week-'+entries[0].cycle.id);
  return '<nav class="mp-foc-week-picker" aria-label="Choose an FOC week"><label for="mp-foc-week-select">FOC week</label><select id="mp-foc-week-select">'+[0,1,2].map(function(rank){
    var rows=entries.filter(function(entry){return cycleRank(entry.cycle)===rank;});if(!rows.length)return '';
    return '<optgroup label="'+['Open for preorders','Limited copies left','Closed weeks'][rank]+'">'+rows.map(function(entry){var id='foc-week-'+entry.cycle.id;return '<option value="'+esc(id)+'"'+(selected===id?' selected':'')+'>'+esc(dateLabel(entry.cycle.foc_date,false))+'</option>';}).join('')+'</optgroup>';
  }).join('')+'</select></nav>';
}
function render(){
  // Rebuilding another week must not move the week the visitor is reading.
  var visibleWeek=Array.from(document.querySelectorAll('[data-foc-week]')).find(function(week){return week.getBoundingClientRect().bottom>150;});
  var anchor=visibleWeek&&{id:visibleWeek.id,top:visibleWeek.getBoundingClientRect().top};
  if(!state.cycles||!state.cycles.length){
    document.querySelector('[data-foc-dynamic]').innerHTML='<div class="mp-foc-empty"><h2>No FOC weeks are open right now.</h2><p>Check back once the next Monday order is imported.</p></div>';
    return;
  }
  var publishers=unique(state.cycles.flatMap(function(e){return(e.families||[]).map(function(f){return f.publisher;});}));
  var artists=unique(allSkus().map(function(e){return e.sku.coverArtist;}));
  var types=unique(state.cycles.flatMap(function(e){return(e.families||[]).map(function(f){return f.comicType||'Comic';});}));
  document.querySelector('[data-foc-dynamic]').innerHTML=
    weekPickerHtml(state.cycles)+
    '<details class="mp-foc-filter-panel"><summary>Filter covers</summary><section class="mp-foc-controls" aria-label="Filter comic preorders"><input id="mp-foc-search" name="preorder_search" aria-label="Search comic preorders" data-filter="q" type="search" placeholder="Search title, creator, character…" value="'+esc(state.filters.q)+'"><select id="mp-foc-publisher" name="preorder_publisher" aria-label="Filter by publisher" data-filter="publisher"><option value="all">All publishers</option>'+publishers.map(function(v){return'<option'+(state.filters.publisher===v?' selected':'')+'>'+esc(v)+'</option>';}).join('')+'</select>'+(types.length>1?'<select id="mp-foc-type" name="preorder_type" aria-label="Filter by item type" data-filter="type"><option value="all">All types</option>'+types.map(function(v){return'<option'+(state.filters.type===v?' selected':'')+'>'+esc(v)+'</option>';}).join('')+'</select>':'')+'<select id="mp-foc-artist" name="preorder_artist" aria-label="Filter by cover artist" data-filter="artist"><option value="all">All cover artists</option>'+artists.map(function(v){return'<option'+(state.filters.artist===v?' selected':'')+'>'+esc(v)+'</option>';}).join('')+'</select><select id="mp-foc-kind" name="preorder_kind" aria-label="Filter by cover type" data-filter="kind"><option value="all">All covers</option><option value="standard"'+(state.filters.kind==='standard'?' selected':'')+'>Standard covers</option><option value="foil"'+(state.filters.kind==='foil'?' selected':'')+'>Foil covers</option><option value="first"'+(state.filters.kind==='first'?' selected':'')+'>#1 issues</option><option value="incentive"'+(state.filters.kind==='incentive'?' selected':'')+'>Incentives</option></select><button class="mp-foc-button ghost" data-account>'+(token()?'My preorders':'Sign in')+'</button></section></details>'+
    state.cycles.map(function(entry,index){return weekSectionHtml(entry,index>0,index);}).join('');
  bind();
  if(anchor){var replacement=document.getElementById(anchor.id);if(replacement)window.scrollBy({top:replacement.getBoundingClientRect().top-anchor.top,behavior:'instant'});}
  if(state.timer)clearInterval(state.timer);
  state.timer=setInterval(function(){
    document.querySelectorAll('[data-foc-countdown]').forEach(function(node){var cycle=cycleById(node.dataset.cycleId);if(cycle)node.innerHTML=countdownHtml(cycle);});
  },1000);
}
function weekSectionHtml(entry,withSeparator,index){
  var cycle=entry.cycle,loaded=Array.isArray(entry.families),families=loaded?filteredFamiliesFor(entry):[];
  var catalog=loaded?'<div class="mp-foc-result-line" data-result-line="'+esc(cycle.id)+'">'+resultLineText(families,cycle)+'</div><div data-foc-families="'+esc(cycle.id)+'">'+familyHtml(families,cycleSellMode(cycle))+'</div>':'<div class="mp-foc-empty mp-foc-cycle-gate"><h2>'+(state.loadingCycles.has(cycle.id)?'Opening this FOC…':entry.error?'Could not open this FOC':'Covers load as you reach them.')+'</h2><p>'+esc(entry.error||'This FOC will open automatically just before it scrolls into view.')+'</p><button class="mp-foc-button ghost" type="button" data-load-cycle="'+esc(cycle.id)+'" '+(state.loadingCycles.has(cycle.id)?'disabled':'')+'>'+(state.loadingCycles.has(cycle.id)?'Loading…':entry.error?'Try again':'Load now')+'</button></div>';
  return '<section id="foc-week-'+esc(cycle.id)+'" class="mp-foc-week'+(withSeparator?' mp-foc-week-sep':'')+'" data-foc-week="'+esc(cycle.id)+'" data-week-color="'+(index%4)+'">'+
    '<div class="mp-foc-deadline"><div><strong>'+(cycle.isOpen?'Orders close '+esc(dateLabel(cycle.customer_cutoff_at,true)):cycle.afterFocOpen?'FOC closed · limited copies left':'This FOC is closed')+'</strong><span>FOC '+esc(dateLabel(cycle.foc_date,false))+(!cycle.isOpen&&cycle.afterFocOpen?' · our order is in -- these are the copies coming that nobody has bought yet · once they’re gone, they’re gone':' · we place the distributor order every Monday · quantities, finishes, and covers are exact')+'</span></div><div class="mp-foc-countdown" data-foc-countdown data-cycle-id="'+esc(cycle.id)+'">'+countdownHtml(cycle)+'</div></div>'+
    catalog+
  '</section>';
}
function resultLineText(families,cycle){return'<span>'+families.length+' titles · '+families.reduce(function(n,f){return n+f.variants.length;},0)+' exact covers</span><span>FOC '+esc(dateLabel(cycle.foc_date,false))+'</span>';}
function familyHtml(families,cycleIsOpen){if(!families.length)return'<div class="mp-foc-empty"><h2>No covers match that search.</h2><p>Try clearing a filter.</p></div>';return families.map(function(family){var badges=(family.isFirstIssue?'<span class="mp-foc-badge hot">Issue #1</span>':'')+(family.isNewSeries?'<span class="mp-foc-badge">New series</span>':'')+(family.variants.some(function(v){return v.isFoil;})?'<span class="mp-foc-badge">Foil</span>':'')+(family.variants.some(function(v){return v.isIncentive;})?'<span class="mp-foc-badge ratio">Incentives</span>':'');return'<article class="mp-foc-family"><header class="mp-foc-family-head"><div><h2>'+esc(family.seriesName||family.title)+(family.issueNumber?' #'+esc(family.issueNumber):'')+'</h2><p>'+esc([family.writer&&'Written by '+family.writer,family.interiorArtist&&'Art by '+family.interiorArtist].filter(Boolean).join(' · '))+'</p><div class="mp-foc-badges">'+badges+'</div></div><div class="mp-foc-family-meta">'+esc(family.publisher)+'<br>On sale '+esc(dateLabel(family.onSaleDate,false))+'<br>'+family.variants.length+' cover'+(family.variants.length===1?'':'s')+'</div></header><div class="mp-foc-variants">'+family.variants.map(function(sku){return coverHtml(family,sku,cycleIsOpen);}).join('')+'</div></article>';}).join('');}
function coverHtml(family,sku,cycleIsOpen){
  var image=sku.coverImageUrl?'<img loading="lazy" decoding="async" src="'+esc(sku.coverImageUrl)+'" alt="'+esc((family.seriesName||family.title)+' '+sku.variantLabel)+'">':'<span>No cover image yet</span>';
  var ratio=sku.isIncentive?'<div class="mp-foc-ratio">'+esc(sku.orderRequirement||('1:'+sku.ratioThreshold+' incentive'))+'<div class="mp-foc-progress"><i style="width:'+Math.min(100,100*Number(sku.qualification&&sku.qualification.total||0)/Math.max(1,Number(sku.ratioThreshold||1)))+'%"></i></div>'+(sku.waitlistOnly?'Request list only · no charge':'Secured copies available')+'</div>':'';
  // cycleIsOpen: true (before FOC), 'after' (FOC closed, ordered copies
  // still for sale) or false. After FOC only covers the store ordered sell,
  // and only as many as are left.
  var after=cycleIsOpen==='after',afterLeft=Number(sku.afterFocLeft||0);
  if(after)cycleIsOpen=!!sku.afterFoc&&afterLeft>0;
  var action=after&&sku.afterFoc&&!afterLeft?'Sold out':!cycleIsOpen?'Preorder closed':sku.waitlistOnly?'Request one':(sku.canPreorder?'Preorder this cover':'Price coming soon');
  var copy=shopCopy(sku);
  var price=copy?money(copy.cents)+' · in our shop':sku.waitlistOnly?(sku.priceRequired?'Price confirmed if secured':money(sku.priceCents)+' if secured'):(sku.priceRequired?'Price coming soon':money(sku.priceCents));
  var actionAttr=sku.waitlistOnly?'data-waitlist="'+esc(sku.id)+'"':(sku.canPreorder?'data-add="'+esc(sku.id)+'"':'');
  var disabled=!cycleIsOpen||(!sku.waitlistOnly&&!sku.canPreorder);
  return'<section class="mp-foc-cover" data-sku-card="'+esc(sku.id)+'"><button class="mp-foc-cover-image" data-lightbox="'+esc(sku.id)+'" aria-label="Enlarge cover">'+image+'</button><h3><a href="'+esc(shareUrlFor(sku.id))+'">'+esc(sku.variantLabel||'Cover A')+'</a></h3><div class="mp-foc-badges">'+(sku.isFoil?'<span class="mp-foc-badge">Foil</span>':'')+(sku.isIncentive?'<span class="mp-foc-badge ratio">'+esc(sku.orderRequirement||'Incentive')+'</span>':'')+'</div><div class="artist">'+esc(sku.coverArtist?'Cover by '+sku.coverArtist:'Cover artist not listed')+'</div><div class="price '+(sku.priceRequired||sku.waitlistOnly?'request':'')+'">'+price+'</div><div class="release">UPC '+esc(sku.upc)+'<br>Releases '+esc(dateLabel(sku.onSaleDate,false))+'</div>'+(after&&sku.afterFoc?'<div class="mp-foc-left'+(afterLeft?'':' out')+'">'+(afterLeft?(afterLeft===1?'Last copy left':afterLeft+' copies left'):'Every copy is spoken for')+'</div>':'')+ratio+(copy?'<div class="actions"><a class="mp-foc-button" href="'+esc(copy.href)+'">Buy now or make an offer →</a></div>':'')+'<div class="actions"'+(copy?' hidden':'')+'><button class="mp-foc-button" '+actionAttr+' '+(disabled?'disabled':'')+'>'+action+'</button><input class="mp-foc-qty" name="preorder_quantity" data-qty="'+esc(sku.id)+'" type="number" value="1" min="1" max="'+(after&&afterLeft?Math.min(50,afterLeft):50)+'" aria-label="Quantity for '+esc((family.seriesName||family.title)+' '+sku.variantLabel)+'" '+(disabled&&!sku.waitlistOnly||(!sku.waitlistOnly&&!sku.canPreorder)?'disabled':'')+'></div><button type="button" class="mp-foc-button ghost" data-cover-share="'+esc(sku.id)+'" aria-label="Share '+esc(titleForFamily(family)+' '+(sku.variantLabel||'Cover A'))+'">Share this cover</button></section>';
}

function handleDeepLink(){if(state.deepLinkHandled)return;var params=new URLSearchParams(location.search),skuId=params.get('sku');if(!skuId)return;var match=findSku(skuId);if(!match)return;state.deepLinkHandled=true;state.filters.q=match.sku.upc||match.family.title;render();var card=document.querySelector('[data-sku-card="'+CSS.escape(skuId)+'"]');if(card)card.scrollIntoView({behavior:'smooth',block:'center'});if(params.get('add')==='1'&&match.sku.canPreorder){addPreorderLine(skuId,1);}else if(params.get('request')==='1'||match.sku.waitlistOnly){requestWaitlist(skuId,1);}else{openSkuDetail(skuId);}}

function bind(){
  var weekPicker=document.getElementById('mp-foc-week-select');
  if(weekPicker)weekPicker.addEventListener('change',function(){
    var week=document.getElementById(this.value);if(!week)return;
    history.replaceState(history.state,'','#'+week.id);
    week.scrollIntoView({behavior:'instant',block:'start'});
    loadCycleCatalog(week.dataset.focWeek);
  });

  document.querySelectorAll('.mp-foc-week-nav a').forEach(function(link){link.addEventListener('click',function(event){
    event.preventDefault();
    var id=link.getAttribute('href').slice(1),week=document.getElementById(id);
    if(!week)return;
    history.replaceState(history.state,'','#'+id);
    week.scrollIntoView({behavior:'instant',block:'start'});
    loadCycleCatalog(week.dataset.focWeek);
  });});
  document.querySelectorAll('[data-filter]').forEach(function(control){control.addEventListener(control.tagName==='INPUT'?'input':'change',function(){
    state.filters[control.dataset.filter]=control.value;
    state.cycles.forEach(function(entry){
      if(!Array.isArray(entry.families))return;
      var families=filteredFamiliesFor(entry);
      var host=document.querySelector('[data-foc-families="'+entry.cycle.id+'"]');if(host)host.innerHTML=familyHtml(families,cycleSellMode(entry.cycle));
      var line=document.querySelector('[data-result-line="'+entry.cycle.id+'"]');if(line)line.innerHTML=resultLineText(families,entry.cycle);
    });
    bindDynamic();
  });});
  bindDynamic();
  document.querySelector('[data-account]')?.addEventListener('click',function(){location.href=token()?'/account-preorders':'/login?next='+encodeURIComponent('/account-preorders');});
}
// Adds (or bumps) a preorder line directly in the shared window.WO cart --
// bypasses window.WO.addToCart because that helper only ever adds one unit
// at a time, and here the customer picked an exact quantity in the qty
// input next to the cover.
function addPreorderLine(skuId,qty,sourceEl){
  var match=findSku(skuId);if(!match)return;
  var cart=(window.WO&&typeof window.WO.getCart==='function'?window.WO.getCart():[]);
  var lineId='foc:'+skuId,existing=cart.find(function(l){return l.id===lineId;});
  var add=Math.max(1,Number(qty||1));
  // After FOC a cover can't go past the copies left (checkout checks too).
  var cap=match.sku.afterFoc?Math.max(1,Number(match.sku.afterFocLeft||0)):50;
  if(existing)existing.qty=Math.min(cap,Number(existing.qty||1)+add);
  else{var newLine=preorderLineFor(match,add);cart.push(newLine);}
  if(window.WO&&typeof window.WO.setCart==='function')window.WO.setCart(cart);
  var savedQuantity=existing?existing.qty:newLine.qty;
  savePick(skuId,savedQuantity);
  trackPreorderEvent('preorder_saved',{currency:'USD',value:Number(match.sku.priceCents||0)/100*savedQuantity,items:[preorderAnalyticsItem(match,savedQuantity)]});
  // Same flourish-toward-the-cart-icon as a regular add, not a forced-open
  // drawer -- someone picking exact covers is almost always about to add
  // another, and popping the drawer here would cut that off every time.
  if(window.WO&&typeof window.WO.playAddToCartFlourish==='function')window.WO.playAddToCartFlourish(sourceEl);
}
function bindDynamic(){
  document.querySelectorAll('[data-load-cycle]').forEach(function(button){button.addEventListener('click',function(){loadCycleCatalog(button.dataset.loadCycle);});});
  bindCycleLazyLoading();
  document.querySelectorAll('[data-add]').forEach(function(button){button.addEventListener('click',function(){var input=document.querySelector('[data-qty="'+button.dataset.add+'"]');addPreorderLine(button.dataset.add,Number(input&&input.value||1),button);button.textContent='Saved ✓';setTimeout(function(){button.textContent='Preorder this cover';},900);});});
  document.querySelectorAll('[data-waitlist]').forEach(function(button){button.addEventListener('click',function(){requestWaitlist(button.dataset.waitlist,Number(document.querySelector('[data-qty="'+button.dataset.waitlist+'"]')?.value||1));});});
  document.querySelectorAll('[data-cover-share]').forEach(function(button){button.addEventListener('click',function(){var match=allSkus().find(function(m){return m.sku.id===button.dataset.coverShare;});if(match)shareSku(match.family,match.sku,button);});});
  document.querySelectorAll('[data-lightbox]').forEach(function(button){button.addEventListener('click',function(){openSkuDetail(button.dataset.lightbox);});});
}

// Full detail view for one cover -- price, preorder deadline, release date,
// publisher, creators, and synopsis, same information a collector gets on
// the /shop page's own comic-preorder cards (shop-preorders.js openDetails).
// The plain cover-image-only lightbox this replaced didn't carry enough for
// someone to decide whether to preorder without leaving to search elsewhere.
function skuDetailHtml(family,sku,cycle){
  var creators=[family.writer&&'Writer: '+family.writer,family.interiorArtist&&'Artist: '+family.interiorArtist,sku.coverArtist&&'Cover: '+sku.coverArtist].filter(Boolean);
  var request=sku.waitlistOnly||!sku.canPreorder;
  var soldOut=!!sku.afterFoc&&!Number(sku.afterFocLeft||0);
  var action=soldOut?'<button class="mp-foc-button" type="button" disabled>Sold out</button>':request?'<a class="mp-foc-button" href="/preorders?sku='+encodeURIComponent(sku.id)+'&request=1">Request this cover</a>':'<button class="mp-foc-button" type="button" data-detail-add="'+esc(sku.id)+'">Preorder this cover</button>';
  return'<div class="mp-foc-detail"><div class="mp-foc-detail-media">'+(sku.coverImageUrl?'<img src="'+esc(sku.coverImageUrl)+'" alt="'+esc(titleForFamily(family)+' '+sku.variantLabel)+'">':'<span>Cover coming soon</span>')+'</div><div class="mp-foc-detail-copy"><p class="mp-foc-detail-kicker">Comic preorder · specific cover shown</p><h2>'+esc(titleForFamily(family))+'</h2><h3>'+esc(sku.variantLabel||'Cover A')+'</h3><div class="mp-foc-detail-grid"><span><b>Price</b>'+esc(priceForSku(sku))+'</span>'+(sku.afterFoc?'<span><b>Copies left</b>'+esc(soldOut?'Sold out':String(sku.afterFocLeft))+'</span>':'<span><b>Preorder deadline</b>'+esc(dateLabel(cycle.foc_date,false))+'</span>')+'<span><b>Release date</b>'+esc(dateLabel(sku.onSaleDate,false))+'</span><span><b>Publisher</b>'+esc([family.publisher,family.imprint].filter(Boolean).join(' · ')||'TBA')+'</span></div><p class="mp-foc-detail-creators">'+esc(creators.join(' · ')||'Creator details have not been supplied yet.')+'</p><h4>Synopsis</h4><p class="mp-foc-detail-synopsis">'+esc(sku.description||family.description||'The distributor has not supplied a synopsis yet. Check back as release information is updated.')+'</p><p class="mp-foc-detail-note">FOC means Final Order Cutoff—the distributor deadline. Adding this preorder saves the shown cover to My Pocket and also puts it in your cart; you are not charged until checkout.</p><div class="mp-foc-detail-actions">'+action+'<button class="mp-foc-button ghost" type="button" data-detail-save="'+esc(sku.id)+'">☆ Save for later</button><button class="mp-foc-button ghost" type="button" data-detail-share="'+esc(sku.id)+'">Share</button></div></div></div>';
}
function bindSkuDetail(overlay,match){
  var addBtn=overlay.querySelector('[data-detail-add]');
  if(addBtn)addBtn.addEventListener('click',function(){addPreorderLine(match.sku.id,1,addBtn);addBtn.textContent='Saved ✓';setTimeout(function(){addBtn.textContent='Preorder this cover';},900);});
  // Distinct from "Preorder this cover" above -- that adds to cart AND
  // saves the pick together (addPreorderLine calls savePick internally).
  // This calls savePick() alone: bookmark the cover to decide on later
  // without committing to buy it, same intent as backlist.js's own
  // save-for-later button on /books.
  var saveBtn=overlay.querySelector('[data-detail-save]');
  if(saveBtn)saveBtn.addEventListener('click',function(){
    requireSession(async function(){
      saveBtn.disabled=true;saveBtn.textContent='Saving…';
      var ok=await savePick(match.sku.id,1);
      saveBtn.disabled=false;
      saveBtn.textContent=ok?'★ Saved':'Could not save — try again';
      if(ok)setTimeout(function(){saveBtn.textContent='☆ Save for later';},1600);
    });
  });
  var shareBtn=overlay.querySelector('[data-detail-share]');
  if(shareBtn)shareBtn.addEventListener('click',function(){shareSku(match.family,match.sku,shareBtn);});
}
function openSkuDetail(skuId){var match=findSku(skuId);if(!match)return;trackPreorderEvent('view_item',{currency:'USD',value:Number(match.sku.priceCents||0)/100,items:[preorderAnalyticsItem(match,1)]});bindSkuDetail(dialog(skuDetailHtml(match.family,match.sku,match.cycle),'wide'),match);}

// The regular /shop catalog already has the full public PRH record. Let it
// add a preorder without sending the customer to a second catalog page.
// Sign-in happens in place so the same click writes both the shared cart and
// the collector's persistent My Pocket list.
function addExternalPreorder(payload,sourceEl,done){
  requireSession(async function(){
    try{
      var qty=Math.max(1,Math.min(50,Number(payload.quantity||1)));
      var line={id:'foc:'+payload.skuId,kind:'preorder',skuId:payload.skuId,cycleId:payload.cycleId,focDate:payload.focDate,name:payload.name||'Comic preorder',image:payload.image||'',upc:payload.upc||'',price:Number(payload.price||0),available:50,qty:qty};
      var cart=(window.WO&&typeof window.WO.getCart==='function'?window.WO.getCart():[]),existing=cart.find(function(item){return item.id===line.id;});
      if(existing)existing.qty=Math.min(50,Number(existing.qty||1)+qty);else cart.push(line);
      if(!await savePick(payload.skuId,existing?existing.qty:line.qty))throw new Error('My Pocket could not save this preorder. Please try again.');
      if(window.WO&&typeof window.WO.setCart==='function')window.WO.setCart(cart);
      if(window.WO&&typeof window.WO.playAddToCartFlourish==='function')window.WO.playAddToCartFlourish(sourceEl);
      if(done)done(null,existing?existing.qty:line.qty);
    }catch(error){if(done)done(error);else window.alert(error.message);}
  });
}
function bindCycleLazyLoading(){
  if(state.cycleObserver){state.cycleObserver.disconnect();state.cycleObserver=null;}
  if(!state.lazyReady||Math.abs(window.scrollY-state.lastLazyScrollY)<160||!('IntersectionObserver' in window))return;
  state.cycleObserver=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting)return;
      var button=entry.target.querySelector('[data-load-cycle]');
      if(!button)return;
      state.lastLazyScrollY=window.scrollY;
      state.cycleObserver.unobserve(entry.target);
      loadCycleCatalog(button.dataset.loadCycle);
    });
  },{rootMargin:'900px 0px 900px',threshold:0.01});
  var nextGate=document.querySelector('.mp-foc-cycle-gate');if(nextGate)state.cycleObserver.observe(nextGate);
}
// Mobile back-button support: reading a comic's detail dialog and hitting
// back used to leave /preorders entirely, since the browser had no idea a
// dialog was even open -- pushing a history entry on open means the phone's
// back button/gesture fires a popstate closeDialog() is already listening
// for, closing the dialog instead. Closing via the X/overlay/Escape removes
// that same listener without navigating, leaving one inert history entry a
// later real back press silently steps over (standard tradeoff for this
// pattern without a real client-side router).
function dialog(content,className){closeDialog();var overlay=document.createElement('div');overlay.className='mp-foc-overlay';overlay.innerHTML='<section class="mp-foc-dialog '+(className||'')+'" role="dialog" aria-modal="true"><button class="mp-foc-close" aria-label="Close">×</button>'+content+'</section>';document.body.appendChild(overlay);overlay.querySelector('.mp-foc-close').addEventListener('click',closeDialog);overlay.addEventListener('click',function(event){if(event.target===overlay)closeDialog();});document.addEventListener('keydown',escapeDialog);history.pushState({mpModal:true},'');window.addEventListener('popstate',closeDialog);return overlay;}
function closeDialog(){document.querySelector('.mp-foc-overlay')?.remove();document.removeEventListener('keydown',escapeDialog);window.removeEventListener('popstate',closeDialog);}
function escapeDialog(event){if(event.key==='Escape')closeDialog();}
function status(node,message,kind){node.innerHTML='<div class="mp-foc-status '+(kind||'')+'">'+esc(message)+'</div>';}
// Shows the same message as status(), plus a live "Resend confirmation
// email" button -- for the two moments a collector is stuck on an
// unconfirmed account: right after signing up, and when signing in fails
// because the account was never confirmed. Calls Supabase's own resend
// endpoint directly (same one the official client SDKs use), so it doesn't
// need a new Worker route.
function statusWithResend(node,message,email,kind){
  node.innerHTML='<div class="mp-foc-status '+(kind||'success')+'">'+esc(message)+'</div><button class="mp-foc-button ghost" type="button" data-resend-confirmation>Resend confirmation email</button>';
  var button=node.querySelector('[data-resend-confirmation]');
  button.addEventListener('click',function(){
    button.disabled=true;button.textContent='Sending…';
    auth('resend',{type:'signup',email:email}).then(function(){
      node.innerHTML='<div class="mp-foc-status success">If an unconfirmed account exists for this email, a new confirmation message was requested. Check your inbox and spam folder.</div>';
    }).catch(function(error){
      statusWithResend(node,error.message,email,'error');
    });
  });
}

function requireSession(next){if(token()){next();return;}openAuth(next);}
function openAuth(next){var overlay=dialog('<h2>Collector sign in</h2><p>Use one account to save your comic pulls, pay before FOC, and see purchased preorders.</p><form class="mp-foc-auth" data-auth-form><label for="mp-auth-name">Name <span>(new collectors)</span></label><input id="mp-auth-name" name="name" autocomplete="name" placeholder="Name"><label for="mp-auth-email">Email</label><input id="mp-auth-email" name="email" type="email" autocomplete="email" required placeholder="Email"><label for="mp-auth-password">Password</label><input id="mp-auth-password" name="password" type="password" autocomplete="current-password" minlength="8" required placeholder="Password · 8+ characters"><div data-auth-status></div><div class="mp-foc-cart-actions"><button class="mp-foc-button ghost" type="button" data-sign-up>Create account</button><button class="mp-foc-button" type="submit">Sign in</button></div></form>');var form=overlay.querySelector('[data-auth-form]'),out=overlay.querySelector('[data-auth-status]');async function perform(kind){var data=new FormData(form),email=String(data.get('email')||'').trim(),password=String(data.get('password')||''),name=String(data.get('name')||'').trim();if(!email||password.length<8){status(out,'Enter an email and a password with at least 8 characters.','error');return;}status(out,'Opening your pull box…');try{var session;if(kind==='signup'){var result=await auth('signup',{email:email,password:password,data:{full_name:name}});if(!result.access_token){statusWithResend(out,'If this email is new, check your inbox to confirm it. If you already have an account, sign in instead or reset your password.',email);return;}session=result;}else session=await auth('token?grant_type=password',{email:email,password:password});setSession(session);closeDialog();if(onPreordersPage())render();if(next)next();}catch(error){if(/confirm/i.test(error.message))statusWithResend(out,error.message,email,'error');else status(out,error.message,'error');}}form.addEventListener('submit',function(event){event.preventDefault();perform('signin');});overlay.querySelector('[data-sign-up]').addEventListener('click',function(){perform('signup');});}

function requestWaitlist(skuId,quantity){requireSession(async function(){var match=findSku(skuId);var overlay=dialog('<h2>Request this incentive</h2><p>'+esc((match.family.seriesName||match.family.title)+' · '+match.sku.variantLabel)+'</p><p>This is a request, not a purchase. You will not be charged unless The Mana Pocket secures a copy and offers it to you.</p><div data-request-status></div><button class="mp-foc-button" data-confirm-request>Join request list</button>');var out=overlay.querySelector('[data-request-status]');overlay.querySelector('[data-confirm-request]').addEventListener('click',async function(){try{status(out,'Saving your request…');var result=await api('/public/preorders/waitlist',{method:'POST',body:JSON.stringify({storeId:STORE_ID,skuId:skuId,quantity:quantity})});status(out,result.message,'success');trackPreorderEvent('preorder_request_saved',{items:[preorderAnalyticsItem(match,quantity)]});}catch(error){status(out,error.message,'error');}});});}

// The cart is shared with the regular shop cart (storefront-checkout.js,
// via window.WO / wo_cart_v1) -- these lines carry everything needed to
// check out (name/price/image/upc/skuId/cycleId/focDate) right on the
// line itself, precisely so this checkout never needs the /preorders
// catalog (state.cycles) to be loaded, since the customer could be
// finishing checkout from any page on the site.
//
// The checkout FORM itself (pickup/shipping picker, address, live rate,
// payment) is NOT built here -- it's storefront-checkout.js's own
// mp-sfc-panel modal, the exact same UI the regular shop cart uses, so a
// comic preorder never looks like a second, different-feeling checkout.
// This file only owns what's specific to comics: the FOC sign-in gate and
// walking a mixed-week cart through its checkouts one FOC cycle at a time.
//
// Checkout has to happen one FOC week at a time -- the Worker's checkout
// route validates every line against a single cycle_id, since each week is
// its own distributor order with its own cutoff. Grouping here is what lets
// someone add covers from two different weeks to one cart and still check
// out cleanly, as two real orders back to back.
function groupPreorderLinesByCycle(lines){
  var groups=[],byId={};
  lines.forEach(function(line){
    var key=line.cycleId;
    if(!byId[key]){byId[key]={cycleId:key,focDate:line.focDate,lines:[]};groups.push(byId[key]);}
    byId[key].lines.push(line);
  });
  return groups;
}
// Entry point called from storefront-checkout.js (window.WO.checkoutPreorderLines)
// once it's split kind:'preorder' lines out of the shared cart -- runs sign-in
// first, then each FOC week as its own back-to-back checkout/payment.
function checkoutPreorderLines(lines,onAllDone){trackPreorderEvent('preorder_checkout_started',{currency:'USD',value:lines.reduce(function(sum,line){return sum+Number(line.price||0)*Number(line.qty||1);},0),items:lines.map(function(line){return{item_id:String(line.skuId||line.id||''),item_name:String(line.name||'Comic preorder'),item_category:'Comic preorder',price:Number(line.price||0),quantity:Number(line.qty||1)};})});requireSession(function(){preorderCheckoutQueue(groupPreorderLinesByCycle(lines),0,onAllDone);});}
function preorderCheckoutQueue(groups,index,onAllDone){
  if(index>=groups.length){if(typeof onAllDone==='function')onAllDone();return;}
  if(!window.MPSFC||typeof window.MPSFC.openPreorderCheckout!=='function'){alert('Checkout is still loading -- give it a second and try again.');return;}
  var group=groups[index];
  window.MPSFC.openPreorderCheckout(group,index,groups.length,function(){
    if(window.WO&&typeof window.WO.getCart==='function'&&typeof window.WO.setCart==='function'){
      var paidIds={};group.lines.forEach(function(line){paidIds[line.id]=true;});
      window.WO.setCart(window.WO.getCart().filter(function(i){return !paidIds[i.id];}));
    }
    // Saved lines are removed by the Worker only after Stripe confirms the
    // charge. Abandoned payment sheets and missed webhooks cannot erase them.
    trackPreorderEvent('preorder_purchase_completed',{currency:'USD',value:group.lines.reduce(function(sum,line){return sum+Number(line.price||0)*Number(line.qty||1);},0),items:group.lines.map(function(line){return{item_id:String(line.skuId||line.id||''),item_name:String(line.name||'Comic preorder'),item_category:'Comic preorder',price:Number(line.price||0),quantity:Number(line.qty||1)};})});
    preorderCheckoutQueue(groups,index+1,onAllDone);
  });
}

function openAccount(){requireSession(async function(){var overlay=dialog('<h2>My preorders</h2><div data-account-status><div class="mp-foc-loading"><b>Checking the pull box…</b></div></div><div class="mp-foc-cart-actions"><button class="mp-foc-button ghost" data-sign-out>Sign out</button></div>','wide');overlay.querySelector('[data-sign-out]').addEventListener('click',function(){setSession(null);closeDialog();render();});var out=overlay.querySelector('[data-account-status]');try{var result=await api('/public/preorders/my?store_id='+encodeURIComponent(STORE_ID));out.innerHTML=result.orders.length?result.orders.map(orderHtml).join(''):'<p>You do not have any comic preorders yet.</p>';out.querySelectorAll('[data-cancel-order]').forEach(function(button){button.addEventListener('click',async function(){if(!confirm('Remove this unpaid preorder attempt?'))return;button.disabled=true;try{await api('/public/preorders/cancel',{method:'POST',body:JSON.stringify({storeId:STORE_ID,orderId:button.dataset.cancelOrder})});openAccount();}catch(error){alert(error.message);button.disabled=false;}});});}catch(error){status(out,error.message,'error');}});}
function orderHtml(order){return'<article class="mp-foc-account-order"><header><h3>'+esc(order.order_number)+'</h3><span class="status">'+esc(order.status.replaceAll('_',' '))+'</span></header><p>'+money(order.total_cents)+' · '+esc(order.fulfillment_method)+' · ordered '+esc(dateLabel(order.created_at,true))+'</p><div class="mp-foc-account-items">'+(order.items||[]).map(function(item){var title=item.sku_snapshot&&item.sku_snapshot.title||'Comic preorder cover';return'<img src="'+esc(item.sku_snapshot&&item.sku_snapshot.coverImageUrl||'')+'" title="'+esc(title)+'" alt="'+esc(title)+'">';}).join('')+'</div>'+(order.canCancel?'<button class="mp-foc-button ghost" data-cancel-order="'+esc(order.id)+'">Remove unpaid attempt</button>':'')+'</article>';}

// Entry point storefront-checkout.js calls once it splits kind:'preorder'
// lines out of the shared cart at checkout time -- exposed unconditionally
// (not gated to /preorders) since checkout can be started from any page.
window.WO=window.WO||{};
window.WO.checkoutPreorderLines=checkoutPreorderLines;
window.WO.addComicPreorder=addExternalPreorder;
// preorders.js owns the FOC sign-in session (a separate Supabase Auth
// token from any regular-shop identity) -- storefront-checkout.js needs a
// Bearer header from it to call the authenticated /public/preorders/checkout
// route, without knowing anything about how that session is stored.
window.WO.preorderAuthHeader=function(){var t=token();return t?{Authorization:'Bearer '+t}:{};};

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
