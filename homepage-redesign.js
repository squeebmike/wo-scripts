(function(){
'use strict';

var API_BASE='https://wo-checkout.swarnerauto.workers.dev';
var CONFIG=window.MANA_HOMEPAGE_CONFIG||{};
var scriptUrl=(document.currentScript&&document.currentScript.src)||'';
var assetBase=scriptUrl.replace(/homepage-redesign\.js(?:\?.*)?$/,'');
var SCHEDULE_URL=CONFIG.scheduleUrl||'https://still-resonance-4f87.swarnerauto.workers.dev/public/events';
var OFF_AIR_IMAGE='https://cdn.prod.website-files.com/65b15ee0228d06647ca7e4ce/6a7ceed727942e7f2a329aff_manapocketstorefront.avif';
var OFFLINE_STREAM_IMAGE=CONFIG.offlineStreamImage||assetBase+'assets/mana-pocket-offline.avif';

function getInventory(){
  if(window.ManaPocketInventory&&typeof window.ManaPocketInventory.get==='function')return window.ManaPocketInventory.get();
  if(!window.__MP_INVENTORY_PROMISE__){
    window.__MP_INVENTORY_PROMISE__=fetch(API_BASE+'/api/inventory',{headers:{Accept:'application/json'}})
      .then(function(response){if(!response.ok)throw new Error('Inventory unavailable');return response.json();})
      .then(function(payload){return(payload&&Array.isArray(payload.items)?payload.items:[]).filter(function(item){return item&&item.id&&Number(item.quantity||0)>0;});})
      .catch(function(error){window.__MP_INVENTORY_PROMISE__=null;throw error;});
  }
  return window.__MP_INVENTORY_PROMISE__;
}

function isHomepage(){
  return window.location.pathname==='/'||window.location.pathname==='/index.html';
}

function addStyles(){
  if(document.querySelector('link[data-mp-home-css]'))return;
  var link=document.createElement('link');
  link.rel='stylesheet';
  link.setAttribute('data-mp-home-css','');
  link.href=scriptUrl.replace(/homepage-redesign\.js(?:\?.*)?$/,'homepage-redesign.css');
  document.head.appendChild(link);
}

function el(tag,className,text){
  var node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}

function link(text,href,className){
  var node=el('a',className,text);
  node.href=href;
  return node;
}

function mapsHref(event){
  if(event&&event.mapsUrl)return event.mapsUrl;
  var location=String(event&&event.location||'').trim();
  return location?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(location):'';
}

function twitchParent(){
  var host=String(window.location&&window.location.hostname||'').trim().toLowerCase();
  return host||'themanapocket.com';
}

function embedHref(url){
  url=String(url||'').trim();if(!url)return'';
  var match=url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/))([\w-]{6,})/i);
  if(match)return'https://www.youtube.com/embed/'+match[1]+'?autoplay=1&mute=1&playsinline=1';
  try{
    var parsed=new URL(url,/^https?:/i.test(url)?undefined:'https://www.twitch.tv');
    var host=parsed.hostname.toLowerCase().replace(/^www\.|^m\./,'');
    var parts=parsed.pathname.split('/').filter(Boolean);
    var parent=encodeURIComponent(twitchParent());
    if(host==='clips.twitch.tv'&&parts[0]&&parts[0].toLowerCase()!=='embed'){
      return'https://clips.twitch.tv/embed?clip='+encodeURIComponent(parts[0])+'&parent='+parent+'&autoplay=true&muted=true';
    }
    if(host==='twitch.tv'){
      if(parts[0]&&parts[1]&&parts[1].toLowerCase()==='clip'&&parts[2]){
        return'https://clips.twitch.tv/embed?clip='+encodeURIComponent(parts[2])+'&parent='+parent+'&autoplay=true&muted=true';
      }
      if(parts[0]&&parts[0].toLowerCase()==='videos'&&parts[1]){
        return'https://player.twitch.tv/?video=v'+encodeURIComponent(parts[1].replace(/^v/i,''))+'&parent='+parent+'&autoplay=true&muted=true';
      }
      if(parts[0]&&!/^(?:directory|downloads|jobs|p|search|settings|subscriptions|videos)$/i.test(parts[0])){
        return'https://player.twitch.tv/?channel='+encodeURIComponent(parts[0])+'&parent='+parent+'&autoplay=true&muted=true';
      }
    }
    if(host==='player.twitch.tv'||(host==='clips.twitch.tv'&&parts[0]&&parts[0].toLowerCase()==='embed')){
      parsed.searchParams.set('parent',twitchParent());
      parsed.searchParams.set('autoplay','true');
      parsed.searchParams.set('muted','true');
      return parsed.toString();
    }
  }catch(error){}
  return/\/embed\//i.test(url)?url:'';
}

function twitchChannel(embedUrl){
  try{
    var parsed=new URL(String(embedUrl||''));
    return parsed.hostname.toLowerCase()==='player.twitch.tv'?String(parsed.searchParams.get('channel')||'').trim():'';
  }catch(error){return'';}
}

function loadTwitchPlayer(){
  if(window.Twitch&&window.Twitch.Player)return Promise.resolve(window.Twitch);
  if(window.__MP_TWITCH_PLAYER_PROMISE__)return window.__MP_TWITCH_PLAYER_PROMISE__;
  window.__MP_TWITCH_PLAYER_PROMISE__=new Promise(function(resolve,reject){
    var sdk=document.querySelector('script[data-mp-twitch-player]');
    if(!sdk){
      sdk=document.createElement('script');
      sdk.src='https://player.twitch.tv/js/embed/v1.js';
      sdk.async=true;
      sdk.setAttribute('data-mp-twitch-player','');
      document.head.appendChild(sdk);
    }
    sdk.addEventListener('load',function(){if(window.Twitch&&window.Twitch.Player)resolve(window.Twitch);else reject(new Error('Twitch player unavailable'));},{once:true});
    sdk.addEventListener('error',function(){reject(new Error('Twitch player failed to load'));},{once:true});
  }).catch(function(error){window.__MP_TWITCH_PLAYER_PROMISE__=null;throw error;});
  return window.__MP_TWITCH_PLAYER_PROMISE__;
}

function videoOrientation(value){
  value=String(value||'').trim().toLowerCase();
  return/portrait|vertical|9\s*[:x/]\s*16/.test(value)?'portrait':'landscape';
}

function isOnlineEvent(event){
  return Boolean(event&&(event.online===true||/online|livestream|whatnot|youtube|twitch/i.test([event.type,event.kicker].join(' '))));
}

function eventMoment(event,kind){
  if(!event)return null;
  var value=kind==='start'?(event.start||event.startsAt||event.startDate):(event.end||event.endsAt||event.endDate);
  if(!value&&kind==='start'&&event.date)value=event.date+(event.time?'T'+event.time:'T00:00:00');
  var date=value instanceof Date?new Date(value):new Date(value||'');
  return isNaN(date.getTime())?null:date;
}

function isEventActive(event,now){
  var start=eventMoment(event,'start');if(!start||start>now)return false;
  var end=eventMoment(event,'end');
  if(event.allDay){start.setHours(0,0,0,0);if(end)end.setHours(23,59,59,999);}
  if(!end){end=new Date(start);if(event.date&&!event.time)end.setHours(23,59,59,999);else end.setHours(end.getHours()+6);}
  return end>=now;
}

function prepareSchedule(data){
  data=data&&typeof data==='object'?data:{};
  var events=[];
  (Array.isArray(data.events)?data.events:[]).forEach(function(event){events.push(event);});
  (Array.isArray(data.appearances)?data.appearances:[]).forEach(function(event){if(events.indexOf(event)===-1)events.push(event);});
  var now=new Date();
  var active=data.activeEvent&&isEventActive(data.activeEvent,now)?data.activeEvent:events.find(function(event){return isEventActive(event,now);});
  var upcoming=events.filter(function(event){var start=eventMoment(event,'start');return start&&start>now;}).sort(function(a,b){return eventMoment(a,'start')-eventMoment(b,'start');});
  data.nextLive=upcoming.find(function(event){return isOnlineEvent(event);})||data.nextLive||null;
  data.nextInPerson=upcoming.find(function(event){return !isOnlineEvent(event);})||data.nextInPerson||null;
  if(active){
    active.online=isOnlineEvent(active);
    data.activeEvent=active;
    if(active.online){
      data.live=true;
      data.liveTitle=active.title||data.liveTitle;
      data.liveDescription=active.copy||active.description||[active.when,active.location].filter(Boolean).join(' · ')||data.liveDescription;
      data.liveUrl=active.href||active.url||data.liveUrl;
      data.embedUrl=embedHref(active.embedUrl||active.embed)||embedHref(active.href||active.url)||embedHref(data.embedUrl)||embedHref(data.liveUrl);
      data.videoOrientation=videoOrientation(active.videoOrientation||active.orientation||data.videoOrientation);
    }
  }
  // Keep the channel player in the hero between shows. Prefer an active
  // stream, then the next scheduled online show, then the most recent online
  // event with a playable URL. Twitch channels use our own offline poster and
  // reveal the embedded player only after Twitch reports that the channel is live.
  var onlineEvents=events.filter(isOnlineEvent);
  var recentOnline=onlineEvents.slice().sort(function(a,b){return(eventMoment(b,'start')||0)-(eventMoment(a,'start')||0);});
  var playerEvent=(active&&isOnlineEvent(active)?active:null)||data.nextLive||recentOnline.find(function(event){return embedHref(event.embedUrl||event.embed||event.href||event.url);})||null;
  if(!data.embedUrl&&playerEvent)data.embedUrl=embedHref(playerEvent.embedUrl||playerEvent.embed||playerEvent.href||playerEvent.url);
  if(playerEvent){
    data.playerTitle=playerEvent.title||data.playerTitle||'The Mana Pocket stream';
    data.playerDescription=playerEvent.copy||playerEvent.description||data.playerDescription||'';
    data.playerUrl=playerEvent.href||playerEvent.url||data.playerUrl||'';
    data.videoOrientation=videoOrientation(playerEvent.videoOrientation||playerEvent.orientation||data.videoOrientation);
  }
  if(data.embedUrl)data.embedUrl=embedHref(data.embedUrl)||data.embedUrl;
  if(data.live&&!data.embedUrl)data.embedUrl=embedHref(data.liveUrl);
  data.videoOrientation=videoOrientation(data.videoOrientation);
  return data;
}

function validImage(item){
  return item&&typeof item.image==='string'&&/^https?:\/\//i.test(item.image);
}

function categorySlug(item){
  var category=String(item&&item.category||'').toLowerCase();
  if(/sport|baseball|basketball|football|hockey/.test(category))return'sports-cards';
  if(/comic/.test(category))return'comics';
  if(/collectible|figure|toy/.test(category))return'collectibles';
  if(/pokemon|pokémon/.test(category))return'pokemon';
  if(/magic|mtg/.test(category))return'mtg';
  if(/supply|sleeve|binder|toploader|playmat/.test(category))return'supplies';
  return'all';
}

function productHref(item){
  return item&&item.id?'/shop?item='+encodeURIComponent(item.id):'/shop';
}

function money(value){
  return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(value)||0);
}

function meta(item){
  return[item.set,item.year,item.variant,item.condition].filter(Boolean).join(' · ');
}

function sectionHead(kicker,title,copy,href,cta){
  var head=el('div','mp-section-head');
  var group=el('div');
  group.appendChild(el('span','mp-section-kicker',kicker));
  group.appendChild(el('h2','mp-section-title',title));
  if(copy)group.appendChild(el('p','mp-section-copy',copy));
  head.appendChild(group);
  if(href)head.appendChild(link(cta||'Shop all →',href,'mp-text-link'));
  return head;
}

function productCard(item){
  var card=el('article','mp-product-card');
  // An item with its own dedicated page (e.g. a limited-run print with a
  // real Webflow page, set via the dashboard's "Custom Link URL" field --
  // see shapeStorefrontItem in ArSca and wo-checkout's own itemCard, which
  // already does the same thing) links straight there instead of /shop --
  // and skips Add to Cart, since it isn't meant to be bought through this
  // homepage widget's own cart flow.
  var hasCustomLink=!!item.linkUrl;
  var href=hasCustomLink?item.linkUrl:productHref(item);
  if(validImage(item)){
    var imageLink=link('',href,'mp-product-image-link');
    var image=el('img','mp-product-image');
    image.src=item.image;
    image.alt=item.name||'Collectible';
    image.loading='lazy';
    image.decoding='async';
    image.width=400;image.height=400;
    imageLink.appendChild(image);card.appendChild(imageLink);
  }else{
    var blank=el('div','mp-product-image');
    blank.setAttribute('aria-hidden','true');
    card.appendChild(blank);
  }
  var body=el('div','mp-product-body');
  body.appendChild(el('span','mp-card-kicker',item.category||'In the pocket'));
  var title=el('h3','mp-product-name');
  title.appendChild(link(item.name||'Inventory item',href,'mp-product-name-link'));
  body.appendChild(title);
  var details=meta(item);
  if(details)body.appendChild(el('p','mp-product-meta',details));
  body.appendChild(el('div','mp-product-price',money(item.price)));
  // Only ever reaches this widget at 0 stock when the item opted into
  // showSoldOut (ArSca's isStorefrontItemListable) -- every other sold-out
  // item just disappears from /api/inventory entirely, so this stays quiet
  // unless a staff member deliberately asked for a "sold out" card to keep
  // showing.
  if(Number(item.quantity)<=0){
    body.appendChild(el('span','mp-card-kicker','Sold Out'));
  }
  if(hasCustomLink){
    body.appendChild(link('View item →',href,'mp-product-add mp-product-add-link'));
  }else{
    var add=el('button','mp-product-add','Add to cart');
    add.type='button';
    add.addEventListener('click',function(){
      if(window.WO&&typeof window.WO.addToCart==='function'){
        window.WO.addToCart({id:item.id,name:item.name,price:Number(item.price)||0,image:item.image||'',available:Math.max(1,parseInt(item.quantity,10)||1)});
      }else{
        window.location.href='/shop';
      }
    });
    body.appendChild(add);
  }
  card.appendChild(body);
  return card;
}

function productRow(items){
  var row=el('div','mp-product-row');
  row.setAttribute('role','list');
  items.forEach(function(item){
    var card=productCard(item);
    card.setAttribute('role','listitem');
    row.appendChild(card);
  });
  return row;
}

function replacePromoMessage(){
  Array.prototype.forEach.call(document.querySelectorAll('.rotating-promo-text > div'),function(item){
    item.textContent='We ship tomorrow · Expert packing · Collector-grade care';
  });
}

function buildBroadcastStage(hero){
  var backdrop=document.querySelector('.image-8');
  if(!backdrop){
    backdrop=el('img','image-8');
    var pageContent=document.querySelector('.page-content');
    if(pageContent&&pageContent.parentNode)pageContent.parentNode.insertBefore(backdrop,pageContent);
  }
  backdrop.classList.add('mp-storefront-backdrop');
  backdrop.src=OFF_AIR_IMAGE;
  backdrop.removeAttribute('srcset');
  backdrop.removeAttribute('sizes');
  backdrop.alt='The Mana Pocket storefront after dark';
  backdrop.setAttribute('aria-hidden','true');
  backdrop.width=275;backdrop.height=206;
  backdrop.loading='eager';backdrop.decoding='async';backdrop.fetchPriority='high';
  var existing=document.getElementById('pocket-live');
  // Webflow includes a small server-rendered first-paint shell. It deliberately
  // has no redesign classes, so it must be replaced, not mistaken for an
  // already-hydrated live stage. That mistake left the raw headings/links in
  // flow and never moved the storefront image behind them on mobile.
  if(existing&&!existing.querySelector('.mp-broadcast-shell')){existing.remove();existing=null;}
  if(existing){
    var existingMedia=existing.querySelector('.mp-broadcast-media');
    if(existingMedia&&!existingMedia.contains(backdrop))existingMedia.insertBefore(backdrop,existingMedia.firstChild);
    hero.before(existing);renderBroadcast(existing,{live:false,events:[]});
    return existing;
  }
  var stage=el('section','mp-broadcast mp-broadcast--offair');stage.id='pocket-live';
  var media=el('div','mp-broadcast-media');
  media.appendChild(backdrop);
  var shade=el('div','mp-broadcast-shade');media.appendChild(shade);
  var shell=el('div','mp-shell mp-broadcast-shell');
  var copy=el('div','mp-broadcast-copy');
  copy.appendChild(el('span','mp-live-status','Stream offline · Shop online anytime'));
  copy.appendChild(el('h2','mp-broadcast-title','The Mana Pocket Is Always Open.'));
  copy.appendChild(el('p','mp-broadcast-text','Shop anytime. Watch our live show here, or catch the next one below. We ship tomorrow.'));
  var actions=el('div','mp-actions');actions.appendChild(link('Shop now →','/shop','mp-button'));actions.appendChild(link('See the schedule ↓','#pocket-calendar','mp-button mp-button--ghost'));actions.appendChild(link('Follow on Whatnot','https://www.whatnot.com/user/themanapocket/shows','mp-button mp-button--ghost'));
  copy.appendChild(actions);shell.appendChild(copy);stage.appendChild(media);stage.appendChild(shell);hero.before(stage);
  return stage;
}

function renderBroadcast(stage,data){
  if(!stage)return;
  data=prepareSchedule(data);
  var active=data&&data.activeEvent;
  var live=Boolean(data&&data.live);
  var hasPlayer=Boolean(data&&data.embedUrl);
  var inPerson=Boolean(active&&!isOnlineEvent(active));
  var hero=document.querySelector('.woh-hero');if(hero&&hero.parentNode===stage.parentNode){hero.before(stage);}
  stage.classList.toggle('mp-broadcast--shop-first',!live&&!inPerson);
  stage.classList.toggle('mp-broadcast--live',live);stage.classList.toggle('mp-broadcast--player',hasPlayer);stage.classList.toggle('mp-broadcast--inperson',inPerson);stage.classList.toggle('mp-broadcast--offair',!live&&!inPerson);
  stage.classList.toggle('mp-broadcast--portrait',hasPlayer&&data.videoOrientation==='portrait');stage.classList.toggle('mp-broadcast--landscape',hasPlayer&&data.videoOrientation!=='portrait');
  var shell=stage.querySelector('.mp-broadcast-shell');if(!shell)return;
  shell.innerHTML='';
  function streamViewer(){
    var viewer=el('div','mp-live-viewer mp-live-viewer--'+data.videoOrientation);
    var channel=twitchChannel(data.embedUrl);
    if(channel){
      viewer.classList.add('mp-live-viewer--twitch','is-offline');
      var still=document.createElement('img');still.className='mp-stream-offline-still';still.src=OFFLINE_STREAM_IMAGE;still.alt='Inside The Mana Pocket card, comic, and collectibles shop';still.decoding='async';still.fetchPriority='high';viewer.appendChild(still);
      viewer.appendChild(el('span','mp-stream-offline-badge','Offline · The Mana Pocket'));
      var host=el('div','mp-twitch-player-host');host.id='mp-twitch-player-'+Math.random().toString(36).slice(2);viewer.appendChild(host);
      function setOnline(online){
        viewer.classList.toggle('is-online',online);viewer.classList.toggle('is-offline',!online);
        viewer.dispatchEvent(new CustomEvent('mp:twitch-state',{detail:{online:online}}));
      }
      loadTwitchPlayer().then(function(Twitch){
        var player=new Twitch.Player(host.id,{width:'100%',height:'100%',channel:channel,parent:[twitchParent()],autoplay:true,muted:true});
        player.addEventListener(Twitch.Player.ONLINE,function(){setOnline(true);});
        player.addEventListener(Twitch.Player.PLAYING,function(){setOnline(true);});
        player.addEventListener(Twitch.Player.OFFLINE,function(){setOnline(false);});
      }).catch(function(){setOnline(false);});
    }else{
      var frame=document.createElement('iframe');frame.src=data.embedUrl;frame.title=data.liveTitle||data.playerTitle||'The Mana Pocket stream';frame.allow='autoplay; encrypted-media; picture-in-picture';frame.allowFullscreen=true;viewer.appendChild(frame);
    }
    return viewer;
  }
  // Keep the player full width, then place the useful show information below
  // it. The most recent event title is not reused while the channel is off.
  if(hasPlayer){
    var persistentViewer=streamViewer();shell.appendChild(persistentViewer);
    var playerCopy=el('div','mp-broadcast-copy mp-broadcast-player-copy');
    var playerStatus=el('span','mp-live-status'+(live?' mp-live-status--on':''),live?'Live now':'Channel player · Currently offline');playerCopy.appendChild(playerStatus);
    var playerTitle=el('h2','mp-broadcast-player-title',live?(data.liveTitle||'The Mana Pocket is live.'):'The Mana Pocket Live');playerCopy.appendChild(playerTitle);
    var playerText=el('p','mp-broadcast-text',live?(data.liveDescription||'Watch the show right here.'):'The player stays ready here between shows. Follow the channel to know when the lights come on.');playerCopy.appendChild(playerText);
    var playerActions=el('div','mp-actions');
    var playerLink=link(live?'Watch on the channel →':'Open the channel →',data.liveUrl||data.playerUrl||'https://www.twitch.tv/ShopTheManaPocket','mp-button');playerLink.target='_blank';playerLink.rel='noopener';playerActions.appendChild(playerLink);
    playerActions.appendChild(link('See the schedule ↓','#pocket-calendar','mp-button mp-button--ghost'));
    playerCopy.appendChild(playerActions);shell.appendChild(playerCopy);
    persistentViewer.addEventListener('mp:twitch-state',function(event){
      var online=Boolean(event.detail&&event.detail.online);
      playerStatus.className='mp-live-status'+(online?' mp-live-status--on':'');playerStatus.textContent=online?'Live now':'Channel player · Currently offline';
      playerTitle.textContent=online?(data.liveTitle||'The Mana Pocket is live.'):'The Mana Pocket Live';
      playerText.textContent=online?(data.liveDescription||'Watch the show right here.'):'The player stays ready here between shows. Follow the channel to know when the lights come on.';
      playerLink.textContent=online?'Watch on the channel →':'Open the channel →';
    });
    return;
  }
  if(live){
    // LIVE ON WHATNOT + TWITCH (store, 2027-01-02: "Keep twitch showing us live"). Whatnot can't play inside the
    // site, so the Twitch channel player stays here during a Whatnot show: it plays whenever Twitch is live too,
    // and the Whatnot button underneath is where people buy.
    var twinEmbed=embedHref('https://www.twitch.tv/shopthemanapocket');
    var heldEmbed=data.embedUrl;data.embedUrl=twinEmbed;
    var viewer=streamViewer();data.embedUrl=heldEmbed;
    viewer.classList.add('mp-live-viewer--whatnot-twin');
    var twinBadge=viewer.querySelector('.mp-stream-offline-badge');if(twinBadge)twinBadge.textContent='Live on Whatnot now';
    var liveCopy=el('div','mp-broadcast-copy');
    var liveStatus=el('span','mp-live-status mp-live-status--on','Live now on Whatnot');liveCopy.appendChild(liveStatus);
    liveCopy.appendChild(el('h2','mp-broadcast-title',data.liveTitle||'We are live at The Mana Pocket.'));
    if(data.liveDescription)liveCopy.appendChild(el('p','mp-broadcast-text',data.liveDescription));
    var liveActions=el('div','mp-actions');
    var liveLink=link('Shop the show on Whatnot →',data.liveUrl||'https://www.whatnot.com/user/themanapocket','mp-button');liveLink.target='_blank';liveLink.rel='noopener';liveActions.appendChild(liveLink);
    liveActions.appendChild(link('See the schedule ↓','#pocket-calendar','mp-button mp-button--ghost'));
    liveCopy.appendChild(liveActions);
    viewer.addEventListener('mp:twitch-state',function(event){
      var online=Boolean(event.detail&&event.detail.online);
      liveStatus.textContent=online?'Live now · Watch here, shop on Whatnot':'Live now on Whatnot';
    });
    shell.appendChild(viewer);shell.appendChild(liveCopy);
  }else if(inPerson){
    var eventCopy=el('div','mp-broadcast-copy');
    eventCopy.appendChild(el('span','mp-live-status mp-live-status--on','In person · Happening now'));
    eventCopy.appendChild(el('h2','mp-broadcast-title',active.title||'Come find The Mana Pocket.'));
    var details=[active.when,active.location,active.copy||active.description].filter(Boolean).join(' · ');
    if(details)eventCopy.appendChild(el('p','mp-broadcast-text',details));
    var eventActions=el('div','mp-actions');
    var map=mapsHref(active);if(map){var mapLink=link('Open in Maps →',map,'mp-button');mapLink.target='_blank';mapLink.rel='noopener';eventActions.appendChild(mapLink);}
    eventActions.appendChild(link('See the full schedule ↓','#pocket-calendar','mp-button mp-button--ghost'));
    eventCopy.appendChild(eventActions);shell.appendChild(eventCopy);
  }else{
    var copy=el('div','mp-broadcast-copy');copy.appendChild(el('span','mp-live-status','Stream offline · Shop online anytime'));
    copy.appendChild(el('h2','mp-broadcast-title','The Mana Pocket Is Always Open.'));
    copy.appendChild(el('p','mp-broadcast-text','Shop anytime. Watch our live show here, or catch the next one below. We ship tomorrow.'));
    var nextShows=el('div','mp-next-shows');
    function nextShowRow(labelText,event,emptyText){
      var row=el('div','mp-next-show');
      row.appendChild(el('span','mp-next-show-label',labelText));
      if(event){
        row.appendChild(el('strong','mp-next-show-title',event.title||'The Mana Pocket show'));
        var details=[event.when,event.location].filter(Boolean).join(' · ');
        if(details)row.appendChild(el('span','mp-next-show-details',details));
      }else row.appendChild(el('span','mp-next-show-empty',emptyText));
      return row;
    }
    var nextLive=data&&data.nextLive;var nextInPerson=data&&data.nextInPerson;
    nextShows.appendChild(nextShowRow('Next in person',nextInPerson,'No in-person date is scheduled yet.'));
    nextShows.appendChild(nextShowRow('Next online show',nextLive,'No online show is scheduled yet.'));
    copy.appendChild(nextShows);
    var actions=el('div','mp-actions');actions.appendChild(link('Shop now →','/shop','mp-button'));actions.appendChild(link('See the schedule ↓','#pocket-calendar','mp-button mp-button--ghost'));actions.appendChild(link('Follow on Whatnot',nextLive&&(nextLive.href||nextLive.url)||'https://www.whatnot.com/user/themanapocket/shows','mp-button mp-button--ghost'));copy.appendChild(actions);shell.appendChild(copy);
    var idleEmbed=embedHref('https://www.twitch.tv/shopthemanapocket');
    var previousEmbed=data.embedUrl;data.embedUrl=idleEmbed;
    var readyViewer=streamViewer();data.embedUrl=previousEmbed;readyViewer.classList.add('mp-live-viewer--ready');shell.insertBefore(readyViewer,copy);
    var status=copy.querySelector('.mp-live-status');
    readyViewer.addEventListener('mp:twitch-state',function(event){
      var online=Boolean(event.detail&&event.detail.online);
      readyViewer.classList.toggle('mp-live-viewer--ready',!online);
      stage.classList.toggle('mp-broadcast--player',online);stage.classList.toggle('mp-broadcast--live',online);stage.classList.toggle('mp-broadcast--offair',!online);
      status.className='mp-live-status'+(online?' mp-live-status--on':'');status.textContent=online?'Live on Twitch · Watch right here':'Stream offline · Shop online anytime';
    });
    var twitchLink=link('Watch on Twitch','https://www.twitch.tv/shopthemanapocket','mp-button mp-button--ghost');twitchLink.target='_blank';twitchLink.rel='noopener';actions.appendChild(twitchLink);
  }
}

function buildHero(mount){
  mount.innerHTML='';
  var shell=el('div','mp-shell mp-hero-grid');
  var copy=el('div','mp-hero-copy-wrap');
  copy.appendChild(el('span','mp-kicker','The Mana Pocket · Cards · Comics · Collectibles'));
  copy.appendChild(el('h1','mp-hero-title',CONFIG.heroTitle||'Built for the chase.'));
  copy.appendChild(el('p','mp-hero-copy',CONFIG.heroCopy||'Fresh cards, key books, strange finds, and the good stuff you never stopped looking for.'));
  var actions=el('div','mp-actions');
  actions.appendChild(link('Shop the pocket →',CONFIG.primaryHref||'/shop','mp-button'));
  actions.appendChild(link('Explore our comic worlds',CONFIG.secondaryHref||'/publishing','mp-button mp-button--ghost'));
  copy.appendChild(actions);
  var art=el('div','mp-hero-art');
  art.setAttribute('aria-label','Featured inventory');
  var main=el('div','mp-hero-card');
  main.setAttribute('data-mp-hero-main','');
  var miniOne=el('div','mp-hero-mini mp-hero-mini--one');
  miniOne.setAttribute('data-mp-hero-mini','');
  var miniTwo=el('div','mp-hero-mini mp-hero-mini--two');
  miniTwo.setAttribute('data-mp-hero-mini','');
  art.appendChild(main);art.appendChild(miniOne);art.appendChild(miniTwo);
  art.appendChild(el('span','mp-sticker','Collector owned'));
  shell.appendChild(copy);shell.appendChild(art);mount.appendChild(shell);
}

function fillHero(items){
  var heroImages=[];
  if(CONFIG.heroImage)heroImages.push({image:CONFIG.heroImage,name:CONFIG.heroImageAlt||'The Mana Pocket'});
  var candidates=items.filter(validImage);
  var featured=candidates.filter(function(item){
    return !/hat|cap|shirt|apparel|playmat|sleeve|binder|toploader|supply/i.test([item.name,item.category].join(' '));
  });
  featured.concat(candidates).forEach(function(item){
    if(heroImages.length>=3||heroImages.some(function(existing){return existing.image===item.image;}))return;
    heroImages.push(item);
  });
  var slots=[document.querySelector('[data-mp-hero-main]')].concat(Array.prototype.slice.call(document.querySelectorAll('[data-mp-hero-mini]')));
  slots.forEach(function(slot,index){
    if(!slot||!heroImages[index])return;
    var image=el('img');
    image.src=heroImages[index].image;
    image.alt=heroImages[index].name||'Featured inventory';
    image.decoding='async';
    image.width=400;image.height=400;
    if(index===0)image.fetchPriority='high';else image.loading='lazy';
    slot.appendChild(image);
  });
}

var CATEGORY_CONFIG=[
  {slug:'pokemon',label:'Pokémon',meta:'Singles · sealed · promos',href:'/shop?cat=pokemon'},
  {slug:'mtg',label:'Magic: The Gathering',meta:'Singles · sealed · decks',href:'/shop?cat=mtg'},
  {slug:'sports-cards',label:'Sports',meta:'Baseball · basketball · football',href:'/shop?cat=sports-cards'},
  {slug:'comics',label:'Comics',meta:'Keys · variants · signed books',href:'/shop?cat=comics'},
  {slug:'collectibles',label:'Collectibles',meta:'Figures · apparel · weird stuff',href:'/shop?cat=collectibles'},
  {slug:'supplies',label:'Supplies',meta:'Sleeves · toploaders · binders',href:'/shop?cat=supplies'}
];

function buildCategories(mount,items){
  mount.innerHTML='';
  var shell=el('div','mp-shell');
  shell.appendChild(sectionHead('Shop categories','Pick your aisle.','Big destinations, real inventory, zero dead-end routes.','/shop','Shop everything →'));
  var grid=el('div','mp-category-grid');
  CATEGORY_CONFIG.forEach(function(category){
    var card=link('',category.href,'mp-category');
    var media=el('span','mp-category-media');
    var match=items.find(function(item){return categorySlug(item)===category.slug&&validImage(item);});
    if(match){
      var image=el('img');image.src=match.image;image.alt='';image.loading='lazy';image.decoding='async';image.width=400;image.height=400;media.appendChild(image);
    }
    var copy=el('span','mp-category-copy');
    copy.appendChild(el('span','mp-category-label',category.label));
    copy.appendChild(el('span','mp-category-meta',category.meta+' →'));
    card.appendChild(media);card.appendChild(copy);grid.appendChild(card);
  });
  shell.appendChild(grid);mount.appendChild(shell);
}

function makeSection(className){
  var section=el('section','mp-section '+className);
  var shell=el('div','mp-shell');section.appendChild(shell);return{section:section,shell:shell};
}

function buildDynamicSections(categoryMount){
  var fresh=makeSection('mp-fresh');fresh.section.id='fresh-in-the-pocket';
  fresh.shell.appendChild(sectionHead('New arrivals','Fresh in the pocket','The stuff that just showed up.','/shop','Shop all new arrivals →'));
  fresh.shell.appendChild(el('div','mp-loading','Checking the latest inventory…'));

  // Presale ratio covers get their own row (store, 2027-01-01); hidden until the feed has something.
  var presale=makeSection('mp-presale');presale.section.id='presale-ratio-covers';presale.section.hidden=true;
  presale.shell.appendChild(sectionHead('Lock it in early','Presale & ratio covers','Ratio variants and tough covers you can grab before release.','/preorders#presale-ratio-covers','See all presale comics →'));

  var editorial=el('section','mp-editorial');
  var editorialShell=el('div','mp-shell');
  editorialShell.appendChild(el('span','mp-section-kicker','A collector support group, basically'));
  var title=el('h2','mp-editorial-title');
  title.appendChild(document.createTextNode("Your mom threw your collection away. We can't fix that. "));
  title.appendChild(el('span','', 'But we can help.'));
  editorialShell.appendChild(title);
  editorialShell.appendChild(link('Shop nostalgia →',CONFIG.nostalgiaHref||'/shop','mp-button mp-button--ghost'));
  editorial.appendChild(editorialShell);

  var pulled=makeSection('mp-pulled');pulled.section.id='pulled-at-the-pocket';
  pulled.shell.appendChild(sectionHead('From behind the counter','Pulled at the pocket','Pulls, collector stories, and the cards we cannot stop talking about.'));
  pulled.shell.appendChild(el('div','mp-loading','Setting up the feature wall…'));

  var caseSection=makeSection('mp-case');caseSection.section.id='shop-the-case';
  caseSection.shell.appendChild(sectionHead('Premium inventory','Shop the case','The locked-cabinet stuff, minus the awkward hovering.','/shop','Browse the full case →'));
  caseSection.shell.appendChild(el('div','mp-case-labels','Slabs · autos · keys · rares · weird stuff'));
  caseSection.shell.appendChild(el('div','mp-loading','Polishing the glass…'));

  var happening=makeSection('mp-happening');happening.section.id='pocket-calendar';
  happening.shell.appendChild(sectionHead('Where we will be','The Pocket calendar','Online shows, weekend stops, events, and the next place to find us.'));
  var happeningGrid=el('div','mp-happening-grid');
  happeningGrid.setAttribute('data-mp-schedule-grid','');
  happeningGrid.appendChild(el('div','mp-loading','Checking the calendar…'));
  happening.shell.appendChild(happeningGrid);

  categoryMount.after(fresh.section,presale.section,editorial,pulled.section,caseSection.section,happening.section);
  return{fresh:fresh,presale:presale,pulled:pulled,caseSection:caseSection,happening:happening};
}

function renderSchedule(section,data){
  var grid=section&&section.shell.querySelector('[data-mp-schedule-grid]');if(!grid)return;grid.innerHTML='';
  var dated=[];
  var undated=[];
  var entries=[];
  if(data&&data.nextLive&&!(Array.isArray(data.events)))entries.push(data.nextLive);
  (data&&Array.isArray(data.appearances)?data.appearances:[]).forEach(function(item){entries.push(item);});
  (data&&Array.isArray(data.events)?data.events:[]).forEach(function(item){entries.push(item);});
  entries.forEach(function(item){
    if(item&&/^\d{4}-\d{2}-\d{2}$/.test(item.date||''))dated.push(item);else if(item)undated.push(item);
  });

  var calendar=el('div','mp-calendar');
  var calendarHead=el('div','mp-calendar-head');
  var monthTitle=el('h3','mp-calendar-month');
  var monthControls=el('div','mp-calendar-controls');
  var previous=el('button','mp-calendar-nav','‹');previous.type='button';previous.setAttribute('aria-label','Previous month');
  var next=el('button','mp-calendar-nav','›');next.type='button';next.setAttribute('aria-label','Next month');
  monthControls.appendChild(previous);monthControls.appendChild(next);calendarHead.appendChild(monthTitle);calendarHead.appendChild(monthControls);
  var weekdays=el('div','mp-calendar-weekdays');
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(function(day){weekdays.appendChild(el('span','',day));});
  var days=el('div','mp-calendar-days');
  calendar.appendChild(calendarHead);calendar.appendChild(weekdays);calendar.appendChild(days);

  var agenda=el('aside','mp-calendar-agenda');
  var agendaLabel=el('span','mp-card-kicker','Selected day');
  var agendaTitle=el('h3','mp-calendar-agenda-title');
  var agendaItems=el('div','mp-calendar-agenda-items');
  agenda.appendChild(agendaLabel);agenda.appendChild(agendaTitle);agenda.appendChild(agendaItems);
  var layout=el('div','mp-calendar-layout');layout.appendChild(calendar);layout.appendChild(agenda);grid.appendChild(layout);

  var today=new Date();today.setHours(0,0,0,0);
  var nextScheduled=dated.map(function(item){var date=new Date(item.date+'T00:00:00');return isNaN(date.getTime())?null:date;}).filter(function(date){return date&&date>=today;}).sort(function(a,b){return a-b;})[0];
  var selected=nextScheduled?new Date(nextScheduled):new Date(today);
  var cursor=new Date(selected.getFullYear(),selected.getMonth(),1);
  function keyFor(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');}
  function eventsFor(date){var key=keyFor(date);return dated.filter(function(item){return item.date===key;});}
  function renderAgenda(date){
    agendaTitle.textContent=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'}).format(date);
    agendaItems.innerHTML='';
    var events=eventsFor(date);
    if(!events.length){agendaItems.appendChild(el('p','mp-calendar-empty','Nothing is booked for this day yet. Confirmed appearances and live shows will appear here.'));return;}
    events.forEach(function(item){agendaItems.appendChild(scheduleCard(item,'mp-calendar-event'));});
  }
  function renderMonth(){
    monthTitle.textContent=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(cursor);
    days.innerHTML='';
    var first=new Date(cursor.getFullYear(),cursor.getMonth(),1);
    var total=new Date(cursor.getFullYear(),cursor.getMonth()+1,0).getDate();
    for(var blank=0;blank<first.getDay();blank++)days.appendChild(el('span','mp-calendar-day mp-calendar-day--blank'));
    for(var day=1;day<=total;day++){
      (function(date){
        var button=el('button','mp-calendar-day');button.type='button';button.appendChild(el('span','mp-calendar-date',String(date.getDate())));
        var events=eventsFor(date);
        if(events.length){button.classList.add('mp-calendar-day--event');button.appendChild(el('span','mp-calendar-dot',events.length===1?events[0].title:events.length+' events'));}
        if(keyFor(date)===keyFor(today))button.classList.add('mp-calendar-day--today');
        if(keyFor(date)===keyFor(selected))button.classList.add('mp-calendar-day--selected');
        button.setAttribute('aria-label',new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric'}).format(date)+(events.length?' · '+events.length+' scheduled':' · nothing scheduled'));
        button.addEventListener('click',function(){selected=new Date(date);renderMonth();renderAgenda(selected);});days.appendChild(button);
      })(new Date(cursor.getFullYear(),cursor.getMonth(),day));
    }
  }
  previous.addEventListener('click',function(){cursor=new Date(cursor.getFullYear(),cursor.getMonth()-1,1);selected=new Date(cursor);renderMonth();renderAgenda(selected);});
  next.addEventListener('click',function(){cursor=new Date(cursor.getFullYear(),cursor.getMonth()+1,1);selected=new Date(cursor);renderMonth();renderAgenda(selected);});
  renderMonth();renderAgenda(selected);

  if(!undated.length&&!dated.length)undated=[{kicker:'Calendar update',title:'New dates are coming.',when:'Schedule in progress',copy:'Add and publish an event in Webflow under CMS → Pocket Events and it will appear here automatically.'}];
  if(!undated.length)return;
  var notices=el('div','mp-calendar-notices');
  notices.appendChild(el('h3','mp-calendar-notices-title','Upcoming & ongoing'));
  var noticeGrid=el('div','mp-calendar-notice-grid');
  undated.forEach(function(item){noticeGrid.appendChild(scheduleCard(item,'mp-happening-card'));});
  notices.appendChild(noticeGrid);grid.appendChild(notices);
}

function scheduleCard(item,className){
  var card=item.href?link('',item.href,className||'mp-happening-card'):el('article',className||'mp-happening-card');
  card.appendChild(el('span','mp-card-kicker',item.kicker));
  card.appendChild(el('h3','mp-happening-title',item.title));
  if(item.when)card.appendChild(el('strong','mp-happening-when',item.when));
  if(item.location)card.appendChild(el('span','mp-happening-location',item.location));
  if(item.copy)card.appendChild(el('p','mp-happening-copy',item.copy));
  if(item.cta)card.appendChild(el('span','mp-text-link',item.cta));
  return card;
}

function readCmsSchedule(){
  var source=document.querySelector('[data-mp-event-source]');
  if(!source)return null;
  var now=new Date();
  function fieldNode(item,name){return item.querySelector('[data-event-field="'+name+'"]');}
  function field(item,name){var node=fieldNode(item,name);return String(node&&node.textContent||'').trim();}
  function dateField(item,name){
    var node=fieldNode(item,name);if(!node)return'';
    return String(node.getAttribute('data-event-'+name+'-iso')||node.getAttribute('datetime')||node.textContent||'').trim();
  }
  function parseDate(value){var date=new Date(value);return isNaN(date.getTime())?null:date;}
  function dateKey(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');}
  function timeLabel(start,end,allDay){
    var datePart=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'}).format(start);
    if(allDay)return datePart+' · All day';
    var timePart=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'}).format(start);
    if(end)timePart+='–'+new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'}).format(end);
    return datePart+' · '+timePart;
  }
  var events=Array.prototype.map.call(source.querySelectorAll('.w-dyn-item'),function(item){
    var startValue=dateField(item,'start');var endValue=dateField(item,'end');
    var start=parseDate(startValue);if(!start)return null;
    var end=parseDate(endValue);
    var allDay=!/\d{1,2}:\d{2}|\b(?:am|pm)\b/i.test(startValue+' '+endValue);
    var type=field(item,'type');
    var online=/online|live/i.test(type);
    var href=field(item,'url');
    var embedUrl=field(item,'embed-url')||field(item,'embed');
    var mapsUrl=field(item,'maps-url')||field(item,'map-url');
    var orientation=field(item,'video-orientation')||field(item,'orientation')||field(item,'video-layout');
    return{
      date:dateKey(start),
      start:start,
      end:end,
      allDay:allDay,
      kicker:online?'Online live show':'In-person show',
      title:field(item,'title')||'The Mana Pocket event',
      when:timeLabel(start,end,allDay),
      location:field(item,'location'),
      copy:field(item,'description'),
      href:href||'',
      embedUrl:embedHref(embedUrl)||embedHref(href),
      videoOrientation:videoOrientation(orientation),
      mapsUrl:mapsUrl,
      cta:href?(online?'Watch or view show →':'View event details →'):'',
      online:online
    };
  }).filter(Boolean).sort(function(a,b){return a.start-b.start;});
  var activeEvent=events.find(function(event){return isEventActive(event,now);});
  var liveEvent=activeEvent&&activeEvent.online?activeEvent:null;
  var nextLive=events.find(function(event){return event.online&&event.start>now;});
  var nextInPerson=events.find(function(event){return !event.online&&event.start>now;});
  return{
    live:Boolean(liveEvent),
    liveTitle:liveEvent&&liveEvent.title,
    liveDescription:liveEvent&&[liveEvent.when,liveEvent.location].filter(Boolean).join(' · '),
    liveUrl:liveEvent&&liveEvent.href,
    embedUrl:liveEvent&&liveEvent.embedUrl,
    videoOrientation:liveEvent&&liveEvent.videoOrientation,
    activeEvent:activeEvent,
    nextLive:nextLive,
    nextInPerson:nextInPerson,
    events:events
  };
}

function mergeCmsSchedule(cmsSchedule,fileSchedule){
  if(!cmsSchedule)return fileSchedule;
  fileSchedule=fileSchedule&&typeof fileSchedule==='object'?fileSchedule:{};
  var precise=(Array.isArray(fileSchedule.events)?fileSchedule.events:[]).concat(Array.isArray(fileSchedule.appearances)?fileSchedule.appearances:[]);
  function clean(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
  function dateOnly(event){var date=eventMoment(event,'start');return date?date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0'):String(event&&event.date||'');}
  function match(event){
    var title=clean(event.title),date=dateOnly(event);
    return precise.find(function(candidate){return dateOnly(candidate)===date&&(clean(candidate.title)===title||clean(candidate.title).indexOf(title)>-1||title.indexOf(clean(candidate.title))>-1);});
  }
  cmsSchedule.events=(cmsSchedule.events||[]).map(function(event){
    var exact=match(event);if(!exact)return event;
    ['start','end','startsAt','endsAt','allDay'].forEach(function(key){if(exact[key]!==undefined)event[key]=exact[key];});
    var start=eventMoment(event,'start'),end=eventMoment(event,'end');
    if(start){
      event.date=start.getFullYear()+'-'+String(start.getMonth()+1).padStart(2,'0')+'-'+String(start.getDate()).padStart(2,'0');
      var datePart=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'}).format(start);
      var timePart=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'}).format(start);
      if(end)timePart+='–'+new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'}).format(end);
      event.when=datePart+' · '+timePart;
    }
    return event;
  });
  // A live show the schedule doesn't list (the Worker adds it while Whatnot says it's live).
  precise.forEach(function(candidate){if(candidate&&candidate.live&&!cmsSchedule.events.some(function(event){return event.href===candidate.href;}))cmsSchedule.events.push(candidate);});
  cmsSchedule.appearances=[];
  // 2026-11-28: the page's CMS list has dates only, so readCmsSchedule() calls a show dated today live all day.
  // With the Worker's real times merged in, that early guess has to go -- prepareSchedule() sets live again
  // only for a show that is actually on now (the Worker ends a Whatnot show's window unless Whatnot says it's live).
  cmsSchedule.live=false;cmsSchedule.liveTitle='';cmsSchedule.liveDescription='';cmsSchedule.liveUrl='';cmsSchedule.embedUrl='';
  cmsSchedule.activeEvent=cmsSchedule.events.find(function(event){return isEventActive(event,new Date());})||null;
  cmsSchedule.nextLive=null;cmsSchedule.nextInPerson=null;
  return cmsSchedule;
}

function loadSchedule(section,stage,reveal){
  function renderAll(data){data=prepareSchedule(data);renderBroadcast(stage,data);renderSchedule(section,data);updateStorefrontReveal(reveal,data);}
  var cmsSchedule=readCmsSchedule();
  fetch(SCHEDULE_URL+(SCHEDULE_URL.indexOf('?')===-1?'?':'&')+'v='+Math.floor(Date.now()/300000),{headers:{Accept:'application/json'}})
    .then(function(response){if(!response.ok)throw new Error('Schedule unavailable');return response.json();})
    .then(function(fileSchedule){renderAll(mergeCmsSchedule(cmsSchedule,fileSchedule));})
    .catch(function(){renderAll(cmsSchedule||{});});
}

var PRESALE_SHOWCASE_URL=CONFIG.presaleShowcaseUrl||'https://still-resonance-4f87.swarnerauto.workers.dev/public/storefront/presale-showcase';
var presaleIds={},freshState=null;
function isPresaleItem(item){return !!item&&(item.presaleShipsLater===true||presaleIds[String(item.id)]===true);}
function renderFresh(section,items){
  freshState={section:section,items:items};
  var old=section.shell.querySelector('.mp-loading');if(old)old.remove();
  var oldRow=section.shell.querySelector('.mp-product-row,.mp-empty');if(oldRow)oldRow.remove();
  var fresh=items.filter(function(item){return !isPresaleItem(item);}).slice().sort(function(a,b){return new Date(b.addedAt||b.updatedAt||0)-new Date(a.addedAt||a.updatedAt||0);}).filter(validImage).slice(0,8);
  section.shell.appendChild(fresh.length?productRow(fresh):el('div','mp-empty','Fresh inventory will appear here automatically.'));
}

function loadPresale(section){
  fetch(PRESALE_SHOWCASE_URL,{headers:{Accept:'application/json'}})
    .then(function(response){if(!response.ok)throw new Error('Presales unavailable');return response.json();})
    .then(function(data){
      var items=(data&&Array.isArray(data.items)?data.items:[]).filter(function(item){return item&&item.image&&item.url;});
      if(!items.length)return;
      items.forEach(function(item){presaleIds[String(item.id)]=true;});
      section.shell.appendChild(productRow(items.map(function(item){return{id:item.id,name:item.name,image:item.image,price:item.price,category:'Presale · ships on release',linkUrl:item.url};})));
      section.section.hidden=false;
      if(freshState&&freshState.items.some(isPresaleItem))renderFresh(freshState.section,freshState.items);
    })
    .catch(function(){});
}

function renderPulled(section,items){
  var old=section.shell.querySelector('.mp-loading');if(old)old.remove();
  function editorialScore(item){
    var words=[item.name,item.category,item.set,item.variant].join(' ').toLowerCase();
    var score=Number(item.price||0);
    if(/single|card|comic|original art|sketch|signed|graded|slab|rare|variant/.test(words))score+=160;
    if(/box|bundle|display|collection|deck|pack|sealed|case/.test(words))score-=220;
    if(item.isSealed===true||String(item.isSealed).toLowerCase()==='true')score-=260;
    return score;
  }
  var candidates=items.filter(validImage).sort(function(a,b){return editorialScore(b)-editorialScore(a);}).slice(0,2);
  var grid=el('div','mp-pull-grid');
  candidates.forEach(function(item,index){
    var card=el('article','mp-feature');
    var media=el('div','mp-feature-media');
    var image=el('img');image.src=item.image;image.alt=item.name||'Featured card';image.loading='lazy';media.appendChild(image);
    var body=el('div','mp-feature-body');
    body.appendChild(el('span','mp-card-kicker',index===0?'Featured pull':'Related from the case'));
    body.appendChild(el('h3','mp-feature-title',item.name));
    body.appendChild(el('p','mp-feature-copy',[item.category,meta(item),money(item.price)].filter(Boolean).join(' · ')));
    body.appendChild(link('Find it in the shop →',productHref(item),'mp-text-link'));
    card.appendChild(media);card.appendChild(body);
    grid.appendChild(card);
  });
  var social=link('','https://whatnot.com/invite/themanapocket','mp-feature mp-feature--social');
  var socialBody=el('div','mp-feature-body');
  socialBody.appendChild(el('span','mp-card-kicker','Live pulls'));
  socialBody.appendChild(el('h3','mp-feature-title','Watch the next one happen.'));
  socialBody.appendChild(el('p','mp-feature-copy','Follow The Mana Pocket for live sales, breaks, and the hits worth yelling about.'));
  socialBody.appendChild(el('span','mp-text-link','Watch on Whatnot →'));
  social.appendChild(socialBody);
  grid.appendChild(social);section.shell.appendChild(grid);
}

function isArtItem(item){
  var words=[item.name,item.category,item.set,item.variant].join(' ').toLowerCase();
  return /original art|original drawing|art print|artist print|poster|sketch|commission/.test(words);
}

// The art card (store, 2026-12-31: "the blanks should show up on the home page. Where's dougvana?"): prints for sale
// and the blanks in hand for commissions come from ArSca's /public/storefront/art-showcase. The generic shop list
// only holds the first page of items, so the Dougvana print was never in it. Until the feed answers (or if it fails)
// the card shows art found in that list, then the gallery link.
var ART_SHOWCASE_URL=CONFIG.artShowcaseUrl||'https://still-resonance-4f87.swarnerauto.workers.dev/public/storefront/art-showcase';
function artTile(entry,kind){
  var card=el('a','mp-art-tile mp-art-tile--'+kind);
  card.href=entry.url;
  if(entry.image&&/^https?:\/\//i.test(entry.image)){
    var image=el('img','mp-art-tile-image');
    image.src=entry.image;image.alt=entry.name||'';image.loading='lazy';image.decoding='async';image.width=320;image.height=400;
    card.appendChild(image);
  }else{
    card.appendChild(el('span','mp-art-tile-image mp-art-tile-image--empty'));
  }
  card.appendChild(el('span','mp-art-tile-name',entry.name||''));
  if(kind==='print'&&Number(entry.price)>0)card.appendChild(el('span','mp-art-tile-price','$'+Number(entry.price).toFixed(2)));
  return card;
}
// The blank quote pop-up on the home page (store, 2027-01-02: "I need the pop up when in homepage to ask about
// blank. How it does on the other page"). Same form and wording as the art page's "Request a quote" pop-up, sent to
// the same request endpoint with that blank's id. Nothing is charged: Shawn emails a quote first.
var ART_REQUEST_URL='https://still-resonance-4f87.swarnerauto.workers.dev/public/storefront/request';
var ART_STORE_ID='0f9dd4bc-42a7-487e-a972-2905d24513e9';
var artQuoteDialog=null;
function artQuoteStyle(){
  if(document.getElementById('mp-home-quote-style'))return;
  var style=document.createElement('style');style.id='mp-home-quote-style';
  style.textContent='.mp-home-quote{border:1px solid var(--mp-line-strong);border-radius:18px;background:var(--mp-panel);color:var(--mp-copy);padding:0;width:min(560px,calc(100vw - 24px));max-height:calc(100svh - 24px);overflow:auto}.mp-home-quote::backdrop{background:rgba(0,0,0,.66)}.mp-home-quote form{display:grid;gap:12px;padding:22px}.mp-home-quote h2{margin:0;padding-right:44px;color:var(--mp-copy)!important;font-size:clamp(24px,6vw,32px);line-height:1.1}.mp-home-quote-book{margin:0;font-weight:800;color:var(--mp-copy)}.mp-home-quote-how{margin:0;color:var(--mp-copy-soft);font-size:15px;line-height:1.5}.mp-home-quote label{display:grid;gap:6px;font-weight:700;color:var(--mp-copy);font-size:15px}.mp-home-quote input,.mp-home-quote select,.mp-home-quote textarea{box-sizing:border-box;width:100%;padding:12px;border:1px solid var(--mp-line-strong);border-radius:8px;background:var(--mp-panel-alt);color:var(--mp-copy);font:inherit;font-weight:400}.mp-home-quote-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.mp-home-quote-send{min-height:48px;border:0;border-radius:10px;background:var(--mp-action);color:var(--mp-action-copy);font:800 16px system-ui;cursor:pointer}.mp-home-quote-send:disabled{opacity:.6}.mp-home-quote-close{position:absolute;top:14px;right:14px;width:40px;height:40px;border:0;border-radius:999px;background:transparent;color:var(--mp-copy);font-size:28px;line-height:1;cursor:pointer}.mp-home-quote :focus-visible{outline:3px solid var(--mp-accent);outline-offset:2px}.mp-home-quote-status{margin:0;min-height:1.2em;color:var(--mp-copy)}.mp-art-tile--blank{cursor:pointer}';
  document.head.appendChild(style);
}
function field(labelText,input){var label=el('label','',labelText);label.appendChild(input);return label;}
function input(name,type,attrs){var node=el(type==='textarea'?'textarea':'input');node.name=name;if(type!=='textarea')node.type=type;Object.keys(attrs||{}).forEach(function(key){node.setAttribute(key,attrs[key]);});node.required=true;return node;}
function openArtQuote(entry){
  if(!window.HTMLDialogElement)return false;
  artQuoteStyle();
  if(!artQuoteDialog){
    var dialog=el('dialog','mp-home-quote');dialog.setAttribute('aria-labelledby','mp-home-quote-title');
    var form=el('form');form.noValidate=false;
    var close=el('button','mp-home-quote-close','×');close.type='button';close.setAttribute('aria-label','Close');close.addEventListener('click',function(){dialog.close();});
    var title=el('h2','','Request a quote');title.id='mp-home-quote-title';
    var book=el('p','mp-home-quote-book');
    form.appendChild(close);form.appendChild(title);form.appendChild(book);
    form.appendChild(el('p','mp-home-quote-how','Tell Shawn what you want drawn and your budget. He emails you a quote with your choices; you pick one and pay from that link, then we make it and ship it (or have it ready for pickup). Nothing is charged until you pay.'));
    form.appendChild(field('Your name',input('name','text',{maxlength:'160',autocomplete:'name'})));
    form.appendChild(field('Email',input('email','email',{maxlength:'200',autocomplete:'email'})));
    var row=el('div','mp-home-quote-row');
    row.appendChild(field('Budget min (USD)',input('minimum','number',{min:'0',max:'100000',step:'1',inputmode:'numeric'})));
    row.appendChild(field('Budget max (USD)',input('maximum','number',{min:'0',max:'100000',step:'1',inputmode:'numeric'})));
    form.appendChild(row);
    form.appendChild(field('What would you like drawn?',input('message','textarea',{minlength:'3',maxlength:'1500',rows:'4',placeholder:'Character, pose, color or black and white, anything else'})));
    var delivery=el('select');delivery.name='delivery';['Ship to me','Local pickup'].forEach(function(v){var o=el('option','',v);o.value=v;delivery.appendChild(o);});
    form.appendChild(field('Shipping or pickup',delivery));
    var send=el('button','mp-home-quote-send','Send quote request');send.type='submit';form.appendChild(send);
    var status=el('p','mp-home-quote-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');form.appendChild(status);
    form.addEventListener('submit',function(event){
      event.preventDefault();
      var data=new FormData(form),min=Number(data.get('minimum')),max=Number(data.get('maximum'));
      if(max<min){status.textContent='Budget max must be at least the budget min.';return;}
      send.disabled=true;status.textContent='Sending…';
      fetch(ART_REQUEST_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({storeId:ART_STORE_ID,itemId:dialog._itemId,name:data.get('name'),email:data.get('email'),message:'COMMISSION REQUEST · '+dialog._itemName+'\nBudget: USD '+min+'–'+max+'\n'+data.get('delivery')+'\n'+data.get('message')})})
        .then(function(response){return response.json().catch(function(){return{};}).then(function(result){if(!response.ok||!result.ok)throw new Error(result.error||'Could not send. Please retry.');});})
        .then(function(){status.textContent='Request sent. Shawn will email you a quote. Nothing has been charged.';form.reset();setTimeout(function(){if(dialog.open)dialog.close();},2500);})
        .catch(function(error){status.textContent=error.message;})
        .then(function(){send.disabled=false;});
    });
    dialog.addEventListener('click',function(event){if(event.target===dialog)dialog.close();});
    dialog.appendChild(form);document.body.appendChild(dialog);
    dialog._book=book;dialog._status=status;artQuoteDialog=dialog;
  }
  artQuoteDialog._itemId=entry.id;artQuoteDialog._itemName=entry.name||'Blank cover';
  artQuoteDialog._book.textContent=artQuoteDialog._itemName;artQuoteDialog._status.textContent='';
  artQuoteDialog.showModal();
  var first=artQuoteDialog.querySelector('input[name=name]');if(first)first.focus();
  return true;
}
function fillArtShowcase(showcase,data){
  var prints=(data&&data.prints)||[],blanks=(data&&data.blanks)||[];
  if(!prints.length&&!blanks.length)return false;
  showcase.replaceChildren();showcase.classList.remove('mp-art-showcase--fallback');
  if(prints.length){
    showcase.appendChild(el('span','mp-section-kicker','Prints available now'));
    var grid=el('div','mp-art-tiles mp-art-tiles--prints');
    prints.slice(0,3).forEach(function(entry){grid.appendChild(artTile(entry,'print'));});
    showcase.appendChild(grid);
  }
  if(blanks.length){
    var head=el('div','mp-art-blanks-head');
    head.appendChild(el('span','mp-section-kicker','Blanks for commissions'));
    head.appendChild(el('p','mp-section-copy','Pick a blank, tell Shawn what you want drawn and your budget. You get a quote before you pay.'));
    showcase.appendChild(head);
    var row=el('div','mp-art-tiles mp-art-tiles--blanks');
    blanks.slice(0,8).forEach(function(entry){
      var tile=artTile(entry,'blank');
      if(entry.id){tile.setAttribute('aria-haspopup','dialog');tile.addEventListener('click',function(event){if(openArtQuote(entry))event.preventDefault();});}
      row.appendChild(tile);
    });
    showcase.appendChild(row);
    showcase.appendChild(link('Request a cover →','https://www.themanapocket.com/shawnwarnerart#mp-art-request','mp-text-link'));
  }
  showcase.appendChild(link('Browse the gallery →','/shawnwarnerart','mp-text-link'));
  return true;
}
function renderOriginalArt(items){
  var section=document.querySelector('.art-section-bg');
  var inner=section&&section.querySelector('.art-section-inner');
  if(!section||!inner||inner.querySelector('.mp-art-showcase'))return;
  section.classList.add('mp-art-live');
  var showcase=el('div','mp-art-showcase');
  var artItems=items.filter(function(item){return validImage(item)&&isArtItem(item);}).slice(0,3);
  if(artItems.length){
    showcase.appendChild(el('span','mp-section-kicker','Available now'));
    var grid=el('div','mp-art-grid');
    artItems.forEach(function(item){grid.appendChild(productCard(item));});
    showcase.appendChild(grid);
  }else{
    showcase.classList.add('mp-art-showcase--fallback');
    showcase.appendChild(el('span','mp-section-kicker','From Shawn Warner'));
    showcase.appendChild(el('h3','mp-art-fallback-title','Originals, prints, and work in progress.'));
    showcase.appendChild(el('p','mp-section-copy','See current work and available releases in the art gallery.'));
    showcase.appendChild(link('Browse the gallery →','/shawnwarnerart','mp-text-link'));
  }
  inner.appendChild(showcase);
  if(typeof fetch!=='function')return;
  fetch(ART_SHOWCASE_URL,{headers:{Accept:'application/json'}})
    .then(function(response){if(!response.ok)throw new Error('Art showcase unavailable');return response.json();})
    .then(function(data){fillArtShowcase(showcase,data);})
    .catch(function(){});
}

function isCaseItem(item){
  var words=[item.name,item.category,item.set,item.variant,item.gradingCompany,item.isSigned?'signed':''].join(' ').toLowerCase();
  return Number(item.price||0)>=45||/slab|graded|psa|cgc|bgs|sgc|auto|signed|key|rare|one.of.one/.test(words);
}

function renderCase(section,items){
  var old=section.shell.querySelector('.mp-loading');if(old)old.remove();
  var caseItems=items.filter(function(item){return validImage(item)&&isCaseItem(item);}).sort(function(a,b){return Number(b.price||0)-Number(a.price||0);}).slice(0,8);
  section.shell.appendChild(caseItems.length?productRow(caseItems):el('div','mp-empty','Premium inventory will appear here automatically.'));
}

function addStorefrontReveal(){
  var existing=document.querySelector('.mp-storefront-reveal');if(existing)return existing;
  var footer=document.querySelector('.footer-section,.Footer,.footer');
  var anchor=footer;if(!anchor)return;
  var section=el('section','mp-storefront-reveal');
  var shell=el('div','mp-shell mp-storefront-reveal-shell');
  var copy=el('div','mp-storefront-reveal-copy');
  copy.appendChild(el('span','mp-live-status','The lights will come back on'));
  copy.appendChild(el('h2','mp-storefront-reveal-title','See you at the next show.'));
  copy.appendChild(el('p','mp-broadcast-text','Our next live show and in-person stop are waiting in the Pocket calendar.'));
  copy.appendChild(link('Check the Pocket calendar ↑','#pocket-calendar','mp-button mp-button--ghost'));
  shell.appendChild(copy);section.appendChild(shell);anchor.before(section);return section;
}

function updateStorefrontReveal(section,data){
  if(!section)return;
  data=prepareSchedule(data);
  var copy=section.querySelector('.mp-storefront-reveal-copy');if(!copy)return;
  copy.innerHTML='';
  var active=data.activeEvent;
  if(data.live){
    copy.appendChild(el('span','mp-live-status mp-live-status--on','Live now'));
    copy.appendChild(el('h2','mp-storefront-reveal-title','We are live. Jump back in.'));
    copy.appendChild(el('p','mp-broadcast-text',data.embedUrl?'The live player is waiting at the top of the page.':'The show is live now — open it to watch, shop, and join us.'));
    if(data.embedUrl){
      copy.appendChild(link('Back to the live player ↑','#pocket-live','mp-button mp-button--ghost'));
    }else{
      var watchLink=link('Watch and shop live →',data.liveUrl||'https://www.whatnot.com/user/themanapocket','mp-button');watchLink.target='_blank';watchLink.rel='noopener';copy.appendChild(watchLink);
    }
  }else if(active&&!isOnlineEvent(active)){
    copy.appendChild(el('span','mp-live-status mp-live-status--on','Live in person now'));
    copy.appendChild(el('h2','mp-storefront-reveal-title','Come find us today.'));
    copy.appendChild(el('p','mp-broadcast-text',[active.title,active.location].filter(Boolean).join(' · ')));
    copy.appendChild(link('Back to today’s show ↑','#pocket-live','mp-button mp-button--ghost'));
  }else{
    copy.appendChild(el('span','mp-live-status','The lights will come back on'));
    copy.appendChild(el('h2','mp-storefront-reveal-title','See you at the next show.'));
    copy.appendChild(el('p','mp-broadcast-text','Our next live show and in-person stop are waiting in the Pocket calendar.'));
    copy.appendChild(link('Check the Pocket calendar ↑','#pocket-calendar','mp-button mp-button--ghost'));
  }
}

function moveLegacyShowcaseToFooter(){
  var footer=document.querySelector('.footer-section,.Footer,.footer');
  var grid=document.querySelector('.instagram-grid');
  var section=grid&&grid.closest('.section-3');
  if(footer&&section)footer.before(section);
}

function showInventoryError(sections){
  [sections.fresh,sections.pulled,sections.caseSection].forEach(function(section){
    var loading=section.shell.querySelector('.mp-loading');
    if(!loading)return;
    loading.className='mp-empty';loading.textContent='Live inventory is taking a minute. The full shop is still available.';
    loading.appendChild(document.createTextNode(' '));loading.appendChild(link('Open the shop →','/shop','mp-text-link'));
  });
}

function init(){
  if(!isHomepage())return true;
  if(document.body&&document.body.classList.contains('mp-home-redesign'))return true;
  var hero=document.querySelector('.woh-hero');
  var categories=document.querySelector('.woh-cats');
  if(!document.body||!hero||!categories)return false;
  addStyles();
  document.body.classList.add('mp-home-redesign');
  replacePromoMessage();
  var broadcast=buildBroadcastStage(hero);
  buildHero(hero);
  buildCategories(categories,[]);
  var sections=buildDynamicSections(categories);
  var storefrontReveal=addStorefrontReveal();
  loadSchedule(sections.happening,broadcast,storefrontReveal);
  loadPresale(sections.presale);
  moveLegacyShowcaseToFooter();
  var inventoryRequest=getInventory();
  inventoryRequest
    .then(function(items){
      fillHero(items);
      buildCategories(categories,items);
      renderFresh(sections.fresh,items);
      renderPulled(sections.pulled,items);
      renderCase(sections.caseSection,items);
      renderOriginalArt(items);
    })
    .catch(function(){showInventoryError(sections);});
  return true;
}

if(!init()){
  var bootObserver=new MutationObserver(function(){if(init())bootObserver.disconnect();});
  bootObserver.observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',function(){if(init())bootObserver.disconnect();},{once:true});
}
})();
