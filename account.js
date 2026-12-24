(function(){
'use strict';

var API='https://still-resonance-4f87.swarnerauto.workers.dev';
var STORE_ID='0f9dd4bc-42a7-487e-a972-2905d24513e9';
var SUPABASE_URL='https://vroknjrxubsqyexngwus.supabase.co';
var SUPABASE_KEY='sb_publishable_wbpX2nL8l-4NbXtZNG_bjA_nabSYaJ5';
var AUTH_REDIRECT_URL='https://themanapocket.com/account';
var RECOVERY_REDIRECT_URL='https://themanapocket.com/account-profile';
// Same key preorders.js uses -- signing in on either page signs in on both.
var SESSION_KEY='mp-foc-session-v1';
var state={session:readJson(SESSION_KEY,null),cache:{},authRedirectType:''};

// One shared script drives every /account* page (real distinct URLs, not a
// tabbed single page) -- which section renders is decided purely by
// location.pathname. Keeps one auth/session/api implementation instead of
// duplicating it across eight files, while still giving each area its own
// bookmarkable URL like the site spec calls for.
var SECTIONS=[
  {path:'/account',key:'overview',label:'Overview',protected:true},
  {path:'/account?section=credit',key:'credit',label:'Credit & rewards',protected:true},
  {path:'/account-orders',key:'orders',label:'Orders',protected:true},
  {path:'/account-preorders',key:'preorders',label:'Comic Preorders',protected:true},
  {path:'/account-consignments',key:'consignments',label:'Consignments',protected:true},
  {path:'/account?section=alerts',key:'alerts',label:'My alerts',protected:true},
  {path:'/account-wishlist',key:'wishlist',label:'Wishlist',protected:true},
  {path:'/account-profile',key:'profile',label:'Account Settings',protected:true},
  {path:'/login',key:'login',label:'Sign In',protected:false},
  {path:'/signup',key:'signup',label:'Create Account',protected:false},
];
function currentPath(){return(location.pathname.replace(/\/$/,'')||'/');}
function currentSection(){var tab=new URLSearchParams(location.search).get('section');if(currentPath()==='/account'&&['alerts','credit'].indexOf(tab)>=0)return SECTIONS.find(function(s){return s.key===tab;});return SECTIONS.find(function(s){return s.path===currentPath();})||null;}

function readJson(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')||fallback;}catch(_){return fallback;}}
function saveJson(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(_){}}
function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(ch){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
function money(amount){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(amount||0));}
// Same fix as preorders.js's dateLabel: a bare YYYY-MM-DD has no real
// instant to convert to Pacific time, and doing so anyway rolls it back a
// calendar day.
function dateLabel(value,withTime){if(!value)return'';var dateOnly=/^\d{4}-\d{2}-\d{2}$/.test(value);var d=new Date(value);return new Intl.DateTimeFormat('en-US',{timeZone:dateOnly?'UTC':'America/Los_Angeles',month:'short',day:'numeric',year:'numeric',hour:withTime?'numeric':undefined,minute:withTime?'2-digit':undefined}).format(d);}
function token(){return state.session&&state.session.access_token||'';}

function api(path,options){
  options=options||{};
  var headers=Object.assign({'Content-Type':'application/json'},options.headers||{});
  if(token())headers.Authorization='Bearer '+token();
  return fetch(API+path,Object.assign({},options,{headers:headers})).then(async function(response){
    var data=await response.json().catch(function(){return{};});
    if(response.status===401&&state.session&&state.session.refresh_token&&!options.retried){
      await refreshSession();
      return api(path,Object.assign({},options,{retried:true}));
    }
    if(!response.ok)throw new Error(data.error||'The request could not be completed.');
    return data;
  });
}
function auth(path,body){
  return fetch(SUPABASE_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(async function(response){
    var data=await response.json().catch(function(){return{};});
    if(!response.ok)throw new Error(data.msg||data.message||data.error_description||'Account request failed.');
    return data;
  });
}
// PUT /auth/v1/user is how Supabase Auth changes an email or password on an
// existing session -- changing the email sends a confirmation link to the
// new address and the change does not take effect until it's clicked.
function updateUser(body){
  return fetch(SUPABASE_URL+'/auth/v1/user',{method:'PUT',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify(body)}).then(async function(response){
    var data=await response.json().catch(function(){return{};});
    if(!response.ok)throw new Error(data.msg||data.message||data.error_description||'Could not update your account.');
    return data;
  });
}
function setSession(session){
  state.cache={};
  state.session=session&&session.access_token?session:null;
  if(state.session)saveJson(SESSION_KEY,state.session);else{try{localStorage.removeItem(SESSION_KEY);}catch(_){}}
  window.dispatchEvent(new CustomEvent('mp:session-change'));
}
function consumeAuthRedirectSession(){
  if(!location.hash||location.hash.indexOf('access_token=')===-1)return;
  var params=new URLSearchParams(location.hash.slice(1));
  var accessToken=params.get('access_token');
  if(!accessToken)return;
  state.authRedirectType=params.get('type')||'';
  var expiresIn=Number(params.get('expires_in')||3600);
  setSession({
    access_token:accessToken,
    refresh_token:params.get('refresh_token')||'',
    token_type:params.get('token_type')||'bearer',
    expires_in:expiresIn,
    expires_at:Math.floor(Date.now()/1000)+expiresIn
  });
  // Remove credentials from the visible URL and browser history immediately.
  history.replaceState(null,document.title,location.pathname+location.search);
}
async function refreshSession(){
  if(!state.session||!state.session.refresh_token)return;
  try{setSession(await auth('token?grant_type=refresh_token',{refresh_token:state.session.refresh_token}));}catch(_){setSession(null);}
}

function mount(){
  if(document.getElementById('mp-acct-app'))return;
  var section=currentSection();if(!section)return;
  document.body.classList.add('mp-page-account');
  if(!document.getElementById('navbarID')){
    var nav=document.createElement('nav');nav.className='mp-acct-nav';nav.setAttribute('aria-label','Main navigation');
    nav.innerHTML='<a class="mp-acct-brand" href="/" aria-label="The Mana Pocket home"><img src="https://cdn.prod.website-files.com/65b15ee0228d06647ca7e4ce/6a7ce98ab3d4819b7565620e_the_mana_pocket_patch_1024x1024.png" alt="The Mana Pocket"></a><div><a href="/">Home</a><a href="/shop">Shop</a><a href="/preorders">Comic Preorders</a><button type="button" data-acct-theme>My Pocket</button></div>';
    document.body.prepend(nav);
    nav.querySelector('[data-acct-theme]').addEventListener('click',function(){if(window.WO&&typeof window.WO.openTheme==='function')window.WO.openTheme();});
  }
  var app=document.createElement('main');app.id='mp-acct-app';
  var footer=document.querySelector('.footer-section,.Footer,.footer');
  if(footer)footer.parentNode.insertBefore(app,footer);else document.body.appendChild(app);

  if(section.protected&&!token()){
    location.replace('/login?next='+encodeURIComponent(currentPath()+location.search));
    return;
  }
  if(!section.protected&&token()&&(section.key==='login'||section.key==='signup')){
    location.replace(nextParam()||'/account');
    return;
  }
  if(section.key==='login')renderAuthPage(app,'signin');
  else if(section.key==='signup')renderAuthPage(app,'signup');
  else renderAccountShell(app,section);
}

function nextParam(){
  var value=new URLSearchParams(location.search).get('next');
  return value&&value.charAt(0)==='/'?value:'';
}

function statusHtml(message,kind){return message?'<div class="mp-acct-status'+(kind?' '+kind:'')+'">'+esc(message)+'</div>':'';}
function renderResend(node,message,email,kind){
  node.innerHTML=statusHtml(message,kind||'success')+'<button class="mp-acct-button ghost" type="button" data-resend>Resend confirmation email</button>';
  var button=node.querySelector('[data-resend]');
  button.addEventListener('click',function(){
    button.disabled=true;button.textContent='Sending…';
    auth('resend?redirect_to='+encodeURIComponent(AUTH_REDIRECT_URL),{type:'signup',email:email}).then(function(){
      node.innerHTML=statusHtml('If an unconfirmed account exists for this email, a new confirmation message was requested. Check your inbox and spam folder.','success');
    }).catch(function(error){renderResend(node,error.message,email,'error');});
  });
}

// One shared sign-in/sign-up page for both /login and /signup -- the mode
// just decides which form is primary and which is the secondary "or" link,
// since collectors mixing up the two URLs is the actual failure mode this
// avoids (each still fully works for either action).
function renderAuthPage(app,mode){
  var isSignup=mode==='signup';
  app.innerHTML='<div class="mp-acct-shell mp-acct-shell-narrow">'+
    '<div class="mp-acct-eyebrow">The Mana Pocket</div><h1 class="mp-acct-title">'+(isSignup?'Create Account':'Sign In')+'</h1>'+
    '<p class="mp-acct-intro">One account covers comic preorders, shop orders, rewards, and your in-store history.</p>'+
    '<form class="mp-acct-auth" data-auth-form>'+
      (isSignup?'<input name="name" autocomplete="name" placeholder="Name">':'')+
      '<input name="email" type="email" autocomplete="email" required placeholder="Email">'+
      '<input name="password" type="password" autocomplete="'+(isSignup?'new-password':'current-password')+'" minlength="8" required placeholder="Password · 8+ characters">'+
      '<div data-auth-status></div>'+
      '<button class="mp-acct-button" type="submit">'+(isSignup?'Create account':'Sign in')+'</button>'+
    '</form>'+
    '<p class="mp-acct-switch">'+(isSignup?'Already have an account? <a href="/login">Sign in</a>':'New here? <a href="/signup">Create an account</a> · <button type="button" class="mp-acct-link-button" data-forgot-password>Forgot password?</button>')+'</p>'+
  '</div>';
  var form=app.querySelector('[data-auth-form]'),out=app.querySelector('[data-auth-status]');
  form.addEventListener('submit',async function(event){
    event.preventDefault();
    var data=new FormData(form),email=String(data.get('email')||'').trim(),password=String(data.get('password')||''),name=String(data.get('name')||'').trim();
    if(!email||password.length<8){out.innerHTML=statusHtml('Enter an email and a password with at least 8 characters.','error');return;}
    out.innerHTML=statusHtml('Working…');
    try{
      var session;
      if(isSignup){
        var result=await auth('signup?redirect_to='+encodeURIComponent(AUTH_REDIRECT_URL),{email:email,password:password,data:{full_name:name}});
        if(!result.access_token){renderResend(out,'If this email is new, check your inbox to confirm it. If you already have an account, sign in instead or reset your password.',email);return;}
        session=result;
      }else session=await auth('token?grant_type=password',{email:email,password:password});
      setSession(session);
      location.href=nextParam()||'/account';
    }catch(error){
      if(/confirm/i.test(error.message))renderResend(out,error.message,email,'error');
      else out.innerHTML=statusHtml(error.message,'error');
    }
  });
  var forgot=app.querySelector('[data-forgot-password]');
  if(forgot)forgot.addEventListener('click',function(){renderPasswordRecovery(app);});
}

function renderPasswordRecovery(app){
  app.innerHTML='<div class="mp-acct-shell mp-acct-shell-narrow"><div class="mp-acct-eyebrow">The Mana Pocket</div><h1 class="mp-acct-title">Reset Password</h1><p class="mp-acct-intro">Enter the email on your account. We will send a secure reset link.</p><form class="mp-acct-auth" data-recovery-form><input name="email" type="email" autocomplete="email" required placeholder="Email"><div data-recovery-status></div><button class="mp-acct-button" type="submit">Send reset link</button></form><p class="mp-acct-switch"><a href="/login">Back to sign in</a></p></div>';
  var form=app.querySelector('[data-recovery-form]'),out=app.querySelector('[data-recovery-status]');
  form.addEventListener('submit',async function(event){
    event.preventDefault();var email=String(new FormData(form).get('email')||'').trim();
    if(!email){out.innerHTML=statusHtml('Enter your account email.','error');return;}
    out.innerHTML=statusHtml('Sending…');
    try{await auth('recover?redirect_to='+encodeURIComponent(RECOVERY_REDIRECT_URL),{email:email});out.innerHTML=statusHtml('If an account exists for that email, the reset link is on its way. Check spam too.','success');}
    catch(error){out.innerHTML=statusHtml(error.message,'error');}
  });
}

function renderAccountShell(app,section){
  function sectionLink(s){return '<a href="'+s.path+'" class="'+(s.key===section.key?'active':'')+'"'+(s.key===section.key?' aria-current="page"':'')+'>'+esc(s.label)+'</a>'; }
  var primary=['overview','orders','preorders','wishlist'];
  app.innerHTML='<div class="mp-acct-shell">'+
    '<div class="mp-acct-eyebrow">The Mana Pocket</div><h1 class="mp-acct-title">My Pocket</h1>'+
    '<nav class="mp-acct-tabs" aria-label="Account sections">'+SECTIONS.filter(function(s){return primary.indexOf(s.key)>=0;}).map(sectionLink).join('')+'<a href="/preorders/pull-list">My Pull List</a><a href="/monthly-box">My Comic Box</a><details class="mp-acct-more"'+(primary.indexOf(section.key)<0?' open':'')+'><summary>More account options</summary><div>'+SECTIONS.filter(function(s){return s.protected&&primary.indexOf(s.key)<0;}).map(sectionLink).join('')+'<button type="button" class="mp-acct-theme-tab" data-account-theme>Change theme</button></div></details></nav>'+
    '<div id="mp-acct-panel" class="mp-acct-panel"><div class="mp-acct-loading">Loading…</div></div>'+
    '<div class="mp-acct-actions mp-acct-signout"><button class="mp-acct-button ghost" type="button" data-sign-out>Sign out</button></div>'+
  '</div>';
  app.querySelector('[data-account-theme]').addEventListener('click',function(){if(window.WO&&window.WO.openTheme)window.WO.openTheme();});
  app.querySelector('[data-sign-out]').addEventListener('click',function(){setSession(null);location.href='/login';});
  loadSection(section.key);
}

function panel(){return document.getElementById('mp-acct-panel');}

function loadSection(key){
  if(key==='overview')return loadOverview();
  if(key==='credit')return loadOverview(true);
  if(key==='orders')return loadOrders();
  if(key==='preorders')return loadPreorders();
  if(key==='consignments')return loadConsignments();
  if(key==='wishlist')return loadWishlist();
  if(key==='profile')return renderProfile();
  if(key==='alerts')return loadBookAlerts();
}

async function loadBookAlerts(){
  var host=panel(),offset=0;
  host.innerHTML='<h2 class="mp-acct-subhead">My alerts</h2><p class="mp-acct-intro">Book updates requested with your verified account email. Each alert sends once. These are separate from the newsletter.</p><div data-alert-list class="mp-acct-list"></div><div data-alert-status role="status"></div><button class="mp-acct-button ghost" data-more-alerts hidden>Load more alerts</button><p><a href="/comics/search">Find another comic</a></p>';
  var list=host.querySelector('[data-alert-list]'),out=host.querySelector('[data-alert-status]'),more=host.querySelector('[data-more-alerts]');
  var events={preorder_open:'Preorders opening',preorder_cutoff:'Preorder cutoff reminder',in_stock:'Shop arrival or restock'};
  var labels={active:'Watching',checking:'Checking availability',sending:'Delivery in progress',sent:'Sent',unsubscribed:'Stopped',failed:'Needs attention'};
  async function load(){
    more.disabled=true;out.innerHTML=statusHtml('Loading alerts…');
    try{
      var result=await api('/public/account/book-alerts?offset='+offset);
      if(offset===0&&!result.alerts.length)list.innerHTML='<div class="mp-acct-empty">No book alerts for this email yet. Use Book alerts on a comic or book page to get started.</div>';
      result.alerts.forEach(function(alert){
        var card=document.createElement('article');card.className='mp-acct-order';
        card.innerHTML='<h3>'+esc(alert.book)+'</h3><p>'+esc(events[alert.event]||alert.event)+'</p><span class="mp-acct-status-pill" data-alert-state>'+esc(labels[alert.status]||alert.status)+'</span>'+(alert.sent_at?'<p>Sent '+esc(dateLabel(alert.sent_at,true))+'</p>':'')+(['active','checking','sending'].indexOf(alert.status)>=0?'<p><button class="mp-acct-button ghost" data-cancel-alert>Stop this alert</button></p>':'');
        var cancel=card.querySelector('[data-cancel-alert]');
        if(cancel)cancel.addEventListener('click',async function(){
          cancel.disabled=true;out.innerHTML='';
          try{await api('/public/account/book-alerts',{method:'PATCH',body:JSON.stringify({id:alert.id})});card.querySelector('[data-alert-state]').textContent='Stopped';cancel.remove();out.innerHTML=statusHtml(alert.status==='sending'?'Stopped. An email already being delivered may still arrive.':'Alert stopped.','success');}
          catch(error){out.innerHTML=statusHtml(error.message,'error');cancel.disabled=false;}
        });
        list.appendChild(card);
      });
      offset=result.nextOffset;more.hidden=offset===null;out.innerHTML='';
    }catch(error){out.innerHTML=statusHtml(error.message,'error');more.hidden=false;more.textContent='Retry loading alerts';}
    finally{more.disabled=false;}
  }
  more.addEventListener('click',load);await load();
}

async function loadOverview(){
  var host=panel(),creditsOnly=currentSection().key==='credit';host.innerHTML='<div class="mp-acct-loading">Loading your account…</div>';
  var paths=['/public/account/summary?store_id=','/public/account/orders?store_id=','/public/preorders/my?store_id=','/public/preorders/pull-list?store_id=','/public/monthly-box?store_id='];
  var names=['summary','orders','preorders','pulls','boxes'];
  var results=await Promise.allSettled(paths.slice(0,creditsOnly?1:5).map(function(path,i){return state.cache[names[i]]?Promise.resolve(state.cache[names[i]]):api(path+encodeURIComponent(STORE_ID));}));
  results.forEach(function(r,i){if(r.status==='fulfilled')state.cache[names[i]]=r.value;});
  var summary=state.cache.summary,c=summary&&summary.customer;
  var balances=summary?'<section aria-label="Credit and rewards"><h2 class="mp-acct-subhead">Credit &amp; rewards</h2><div class="mp-acct-cards">'+
    '<div class="mp-acct-card"><span>Loyalty points</span><strong>'+(c?Number(c.loyaltyPointsBalance||0).toLocaleString():'Not linked')+'</strong></div>'+
    '<div class="mp-acct-card"><span>Trade-in credit</span><strong>'+(c?money(c.tradeCreditBalance):'Not linked')+'</strong></div>'+
    '<div class="mp-acct-card"><span>Gift card balance</span><strong>'+(summary.linked?money((summary.giftCards||[]).reduce(function(sum,g){return sum+Number(g.balance||0);},0)):'Not linked')+'</strong></div></div>'+
    (summary.giftCards&&summary.giftCards.length?'<div class="mp-acct-list">'+summary.giftCards.map(function(g){return '<div class="mp-acct-row"><span>Gift card •••• '+esc(String(g.code).slice(-4))+'</span><strong>'+money(g.balance)+'</strong></div>';}).join('')+'</div>':'')+
    (summary.linked?'<p class="mp-acct-intro">Balances from your linked shop account. Points, trade credit, and gift cards are separate balances.</p>':'<div class="mp-acct-note warn">Link your phone to see in-store purchases and balances. <a href="/account-profile">Link my phone</a></div>')+'</section>':statusHtml('Your balances could not be loaded. Please try again.','error');
  if(creditsOnly){host.innerHTML=balances;return;}
  var orders=state.cache.orders,preorders=state.cache.preorders,pulls=state.cache.pulls;
  var tasks=[];
  var boxes=state.cache.boxes;
  if(boxes){var invoices=(boxes.boxes||[]).filter(function(b){return b.status==='invoiced'||b.status==='payment_pending';});if(invoices.length)tasks.push(accountTaskHtml('/monthly-box','Comic box invoices',invoices.length+' invoice'+(invoices.length===1?'':'s')+' to review and pay'));var dispatch=(boxes.boxes||[]).filter(function(b){return b.status==='paid';});if(dispatch.length)tasks.push(accountTaskHtml('/monthly-box','Paid comic boxes',dispatch.length+' box'+(dispatch.length===1?'':'es')+' awaiting fulfillment'));}

  if(pulls&&pulls.activityAvailable!==false&&(pulls.holds||[]).length)tasks.push(accountTaskHtml('/preorders/pull-list','Books set aside',(pulls.holds||[]).length+' held book'+(pulls.holds.length===1?'':'s')+' · pay at pickup'));
  if(orders){var unpaid=(orders.orders||[]).filter(function(o){return o.canResumePayment;});if(unpaid.length)tasks.push(accountTaskHtml('/account-orders','Unfinished checkout',unpaid.length+' shop order'+(unpaid.length===1?'':'s')+' awaiting payment'));}
  if(preorders){var due=(preorders.orders||[]).filter(function(o){return o.canPay;});if(due.length)tasks.push(accountTaskHtml('/account-preorders','Preorder payment',due.length+' unpaid preorder'+(due.length===1?'':'s')+' can be completed'));
    var ready=(preorders.orders||[]).reduce(function(n,o){return n+(o.items||[]).filter(function(i){return i.status==='ready_for_pickup';}).length;},0);if(ready)tasks.push(accountTaskHtml('/account-preorders','Preorder books received',ready+' item'+(ready===1?'':'s')+' recorded ready for pickup'));
    (preorders.picks||[]).filter(function(list){return list.isOpen&&(list.items||[]).length;}).slice(0,3).forEach(function(list){var cutoff=list.cycle&&(list.cycle.customer_cutoff_at||list.cycle.foc_date);tasks.push(accountTaskHtml('/account-preorders','Saved covers to review',(list.items||[]).length+' selected cover'+(list.items.length===1?'':'s')+(cutoff?' · cutoff '+dateLabel(cutoff,!/^\d{4}-\d{2}-\d{2}$/.test(cutoff)):' · not paid yet')));});
  }
  var failures=results.filter(function(r){return r.status==='rejected';}).length;
  host.innerHTML='<section><h2 class="mp-acct-subhead">Your next steps</h2>'+(tasks.length?'<div class="mp-acct-task-grid">'+tasks.join('')+'</div>':'<p class="mp-acct-intro">'+(failures?'Some account details could not be loaded. Open the sections below to retry.':'No payment or pickup actions are currently recorded. Explore your lists below.')+'</p>')+'</section>'+
    '<nav class="mp-acct-quick-links" aria-label="My Pocket shortcuts">'+accountTaskHtml('/preorders/pull-list','My Pull List',pulls?(pulls.subscriptions||[]).filter(function(x){return x.active!==false&&!x.requested;}).length+' active series':'Manage regular series')+accountTaskHtml('/account-preorders','Preorders & saved covers','Review exact covers and payment status')+accountTaskHtml('/account-orders','Orders','Payments, pickup and shipping')+accountTaskHtml('/monthly-box','My Comic Box','Month-end or release-focused delivery')+'</nav>'+balances+
    (orders&&(orders.orders||[]).length?'<h2 class="mp-acct-subhead">Recent shop orders</h2>'+orders.orders.slice(0,3).map(orderCardHtml).join(''):'')+'<p><a href="/account?section=alerts">Manage book alerts</a> · <a href="/account-profile">Profile &amp; contact preferences</a></p>';
  bindOrderActions(host);
}
function accountTaskHtml(href,title,detail){return '<a class="mp-acct-task" href="'+esc(href)+'"><strong>'+esc(title)+'</strong><span>'+esc(detail)+'</span><span aria-hidden="true">→</span></a>';}
function accountStatus(value){var names={pending:'Payment pending',completed:'Payment completed',paid:'Paid',payment_pending:'Payment pending',payment_failed:'Payment needs attention',processing:'Processing',reserved:'Reserved',confirmed:'Confirmed',ready:'Ready',ready_for_pickup:'Ready for pickup',fulfilled:'Fulfilled',shipped:'Shipped',picked_up:'Picked up',cancelled:'Cancelled',refunded:'Refunded'};return names[value]||String(value||'Awaiting shop update').replace(/_/g,' ');}
function safeTrackingUrl(value){try{var url=new URL(value);return url.protocol==='https:'?url.href:'';}catch(e){return '';}}
function bindOrderActions(host){host.querySelectorAll('[data-resume-shop-order]').forEach(function(button){button.addEventListener('click',async function(){var out=button.parentElement.querySelector('[role="status"]');button.disabled=true;out.textContent='Loading secure payment…';try{if(!window.MPSFC||typeof window.MPSFC.openExistingStorefrontPayment!=='function')throw new Error('Secure checkout is still loading. Please try again.');var result=await api('/public/storefront/resume',{method:'POST',body:JSON.stringify({storeId:STORE_ID,orderId:button.dataset.resumeShopOrder})});var record=(state.cache.orders&&state.cache.orders.orders||[]).find(function(o){return o.id===button.dataset.resumeShopOrder;});result.analytics={currency:'USD',value:Number(result.amountCents||0)/100,items:(record&&record.items||[]).map(function(i){return {item_name:i.title,quantity:Number(i.quantity||1),price:Number(i.unit_price||0)};})};window.MPSFC.openExistingStorefrontPayment(result,function(){state.cache.orders=null;loadSection(currentSection().key);});out.textContent='';}catch(error){out.textContent=error.message;}finally{button.disabled=false;}});});}

async function loadOrders(){
  var host=panel();host.innerHTML='<div class="mp-acct-loading">Loading your orders…</div>';
  try{
    var result=state.cache.orders||await api('/public/account/orders?store_id='+encodeURIComponent(STORE_ID));
    state.cache.orders=result;
    var orders=result.orders||[];
    host.innerHTML=orders.length?orders.map(orderCardHtml).join(''):'<div class="mp-acct-empty">No shop orders on this account yet. <a href="/shop">Explore the shop</a>.</div>';
    bindOrderActions(host);
  }catch(error){host.innerHTML=statusHtml(error.message,'error');}
}
function orderCardHtml(order){
  var methodLabel={pickup_fedway:'Pickup · Federal Way Commons',pickup_kitsap:'Local meetup · Kitsap County',shipping:'Shipping'}[order.fulfillment_method]||order.fulfillment_method;
  return '<article class="mp-acct-order"><header><div><h3>'+esc(order.confirmation_number)+'</h3><span class="mp-acct-sub">'+esc(methodLabel)+' · ordered '+esc(dateLabel(order.created_at,true))+'</span></div><span class="mp-acct-status-pill">'+esc(order.fulfillment_status==='pending'?'Awaiting fulfillment':accountStatus(order.fulfillment_status))+'</span></header>'+
    '<div class="mp-acct-row"><span>Payment</span><strong>'+esc(accountStatus(order.paymentStatus))+'</strong></div>'+(safeTrackingUrl(order.shipping_tracking_url||order.tracking_url)?'<p><a class="mp-acct-button ghost" href="'+esc(safeTrackingUrl(order.shipping_tracking_url||order.tracking_url))+'" target="_blank" rel="noopener noreferrer">Track shipment</a></p>':'')+(order.canResumePayment?'<div class="mp-acct-actions"><button class="mp-acct-button" data-resume-shop-order="'+esc(order.id)+'">Resume secure payment</button><span role="status" aria-live="polite"></span></div>':'')+
    (order.total!=null?'<div class="mp-acct-row"><span>Total</span><strong>'+money(order.total)+'</strong></div>':'')+
    (order.items&&order.items.length?'<div class="mp-acct-items">'+order.items.map(function(item){return'<div class="mp-acct-item-line">'+(item.image_url?'<img src="'+esc(item.image_url)+'" alt="">':'<span class="mp-acct-item-noimg"></span>')+'<div class="mp-acct-item-info"><span>'+esc(item.title)+' ×'+Number(item.quantity||1)+'</span><span>'+money(item.unit_price)+' each</span></div></div>';}).join('')+'</div>':'')+
  '</article>';
}

async function reconcilePreorderCart(result){
  if(!window.WO||typeof window.WO.getCart!=='function'||typeof window.WO.setCart!=='function')return false;
  var settled={},saved={};
  (result.orders||[]).forEach(function(order){if(!/^(paid|reserved|confirmed|processing|ready|ready_for_pickup|fulfilled|shipped|picked_up|completed)$/.test(String(order.status||'')))return;(order.items||[]).forEach(function(item){var sku=item.sku||{};settled[sku.id||item.sku_id]=true;});});
  (result.picks||[]).forEach(function(list){(list.items||[]).forEach(function(item){var sku=item.sku||{};saved[sku.id||item.sku_id]=Number(item.quantity||1);});});
  var cart=window.WO.getCart(),clean=cart.filter(function(line){return line.kind!=='preorder'||!settled[line.skuId];});
  if(clean.length!==cart.length)window.WO.setCart(clean);
  var pending=clean.filter(function(line){return line.kind==='preorder'&&line.skuId&&!settled[line.skuId]&&saved[line.skuId]!==Number(line.qty||1);});
  if(!pending.length)return false;
  var outcomes=await Promise.all(pending.map(function(line){return api('/public/preorders/picks',{method:'PATCH',body:JSON.stringify({storeId:STORE_ID,skuId:line.skuId,quantity:Math.max(1,Number(line.qty||1))})}).then(function(){return true;}).catch(function(){return false;});}));
  return outcomes.some(Boolean);
}
async function loadPreorders(){
  var host=panel();host.innerHTML='<div class="mp-acct-loading">Loading your comic preorders…</div>';
  try{
    var result=state.cache.preorders||await api('/public/preorders/my?store_id='+encodeURIComponent(STORE_ID));
    if(!state.cache.preorders&&await reconcilePreorderCart(result))result=await api('/public/preorders/my?store_id='+encodeURIComponent(STORE_ID));
    state.cache.preorders=result;
    var orders=result.orders||[],picks=(result.picks||[]).filter(function(list){return(list.items||[]).length;});
    var saved=picks.length?'<div class="mp-acct-saved-head"><div><h2 class="mp-acct-subhead">Saved comic preorders</h2><p class="mp-acct-intro">Build your list before paying. Cart changes do not remove saved comics; they stay here until payment succeeds or you remove them. FOC means Final Order Cutoff—the distributor deadline.</p></div><div class="mp-acct-actions"><button class="mp-acct-button ghost" type="button" data-picks-add-all>Add all to cart</button><button class="mp-acct-button" type="button" data-picks-pay-selected>Pay selected</button></div></div><div class="mp-acct-action-status" data-picks-status aria-live="polite"></div>'+picks.map(pickListCardHtml).join(''):'';
    var currentOrders=orders.filter(function(order){return!/^(cancelled|refunded)$/.test(String(order.status||''));}),pastOrders=orders.filter(function(order){return/^(cancelled|refunded)$/.test(String(order.status||''));});
    var purchased=(currentOrders.length?'<h2 class="mp-acct-subhead">Comic preorder orders</h2>'+currentOrders.map(preorderCardHtml).join(''):'<div class="mp-acct-empty">No active comic preorder orders yet. <a class="mp-acct-link" href="/preorders">Browse available preorder covers</a>.</div>')+(pastOrders.length?'<details class="mp-acct-past-orders"><summary>Past cancelled or refunded attempts ('+pastOrders.length+')</summary>'+pastOrders.map(preorderCardHtml).join('')+'</details>':'');
    host.innerHTML=saved+purchased;
    host.onclick=handlePreorderAction;
  }catch(error){host.innerHTML=statusHtml(error.message,'error');}
}
function pickListCardHtml(list){
  var cycle=list.cycle||{},items=list.items||[],total=items.reduce(function(sum,item){return sum+Number(item.quantity||0)*Number(item.sku&&item.sku.customer_price_cents||0);},0);
  return '<article class="mp-acct-order mp-acct-saved-pulls" data-pick-list="'+esc(list.id)+'"><header><div><h3>'+items.reduce(function(n,item){return n+Number(item.quantity||0);},0)+' saved comic'+(items.length===1?'':'s')+'</h3><span class="mp-acct-sub">Preorder deadline '+esc(dateLabel(cycle.foc_date))+' · '+(list.isOpen?'open':'expired — ordering disabled')+'</span></div><span class="mp-acct-status-pill">unpaid</span></header>'+items.map(function(item){var sku=item.sku||{};return'<div class="mp-acct-item-line mp-acct-pick-line" data-saved-sku="'+esc(sku.id||item.sku_id||'')+'"><label class="mp-acct-pick-check"><input type="checkbox" data-pick-select="'+esc(sku.id||item.sku_id||'')+'" '+(list.isOpen?'':'disabled')+'><span class="sr-only">Select '+esc(sku.title||'comic')+'</span></label>'+(sku.cover_image_url?'<img src="'+esc(sku.cover_image_url)+'" alt="">':'<span class="mp-acct-item-noimg"></span>')+'<div class="mp-acct-item-info"><span>'+esc(sku.title||'')+(sku.variant_label?' · '+esc(sku.variant_label):'')+' ×'+Number(item.quantity||1)+'</span><span>'+money(Number(sku.customer_price_cents||0)/100)+' each · releases '+esc(dateLabel(sku.on_sale_date))+'</span></div><div class="mp-acct-pick-actions">'+(list.isOpen?'<button class="mp-acct-mini" type="button" data-pick-add="'+esc(sku.id||item.sku_id||'')+'">Add to cart</button><button class="mp-acct-mini primary" type="button" data-pick-pay="'+esc(sku.id||item.sku_id||'')+'">Pay for this</button>':'')+'<button class="mp-acct-mini danger" type="button" data-pick-remove="'+esc(sku.id||item.sku_id||'')+'">Remove</button></div></div>';}).join('')+'<div class="mp-acct-row"><span>Saved-list subtotal</span><strong>'+money(total/100)+'</strong></div><div class="mp-acct-actions">'+(list.isOpen?'<button class="mp-acct-button ghost" type="button" data-pick-list-add="'+esc(list.id)+'">Add this week to cart</button><button class="mp-acct-button" type="button" data-pick-list-pay="'+esc(list.id)+'">Pay for this week</button>':'')+'<a class="mp-acct-button ghost" href="/preorders?cycle='+esc(cycle.id||'')+'">View this week</a><span class="mp-acct-action-status" aria-live="polite"></span></div></article>';
}

function findSavedPick(skuId){var lists=state.cache.preorders&&state.cache.preorders.picks||[];for(var i=0;i<lists.length;i++){for(var j=0;j<(lists[i].items||[]).length;j++){var item=lists[i].items[j],sku=item.sku||{};if((sku.id||item.sku_id)===skuId)return{list:lists[i],item:item};}}return null;}
function savedPickLine(record){var list=record.list,item=record.item,cycle=list.cycle||{},sku=item.sku||{},skuId=sku.id||item.sku_id;return{id:'foc:'+skuId,kind:'preorder',skuId:skuId,cycleId:cycle.id,focDate:cycle.foc_date,name:[sku.title,sku.variant_label].filter(Boolean).join(' · ')||'Saved comic pull',image:sku.cover_image_url||'',upc:sku.upc||'',price:Number(sku.customer_price_cents||0)/100,available:50,qty:Math.max(1,Math.min(50,Number(item.quantity||1)))};}
function savedLines(test){var lines=[];(state.cache.preorders&&state.cache.preorders.picks||[]).forEach(function(list){if(!list.isOpen)return;(list.items||[]).forEach(function(item){var record={list:list,item:item};if(!test||test(record))lines.push(savedPickLine(record));});});return lines;}
function addSavedLinesToCart(lines){if(!window.WO||typeof window.WO.getCart!=='function'||typeof window.WO.setCart!=='function')throw new Error('The cart is still loading. Please try again in a moment.');var cart=window.WO.getCart(),byId={};cart.forEach(function(line){byId[line.id]=line;});lines.forEach(function(line){if(byId[line.id])byId[line.id].qty=line.qty;else{cart.push(line);byId[line.id]=line;}});window.WO.setCart(cart);}
function paySavedLines(lines,out){if(!lines.length)throw new Error('Select at least one open comic to pay for.');if(!window.WO||typeof window.WO.checkoutPreorderLines!=='function')throw new Error('Secure checkout is still loading. Please try again in a moment.');if(out)out.textContent='Opening secure checkout…';window.WO.checkoutPreorderLines(lines,function(){state.cache.preorders=null;loadPreorders();});}
function preorderCardHtml(order){
  var status=String(order.status||'');
  var payable=(status==='payment_pending'||status==='payment_failed')&&order.canPay;
  var cancelLabel='Remove unpaid attempt';
  var actions=(payable?'<button class="mp-acct-button" type="button" data-preorder-pay="'+esc(order.id)+'">Pay now</button>':'')+(order.canCancel?'<button class="mp-acct-button ghost danger" type="button" data-preorder-cancel="'+esc(order.id)+'" data-cancel-label="'+esc(cancelLabel)+'">'+esc(cancelLabel)+'</button>':'');
  return '<article class="mp-acct-order"><header><div><h3>'+esc(order.order_number)+'</h3><span class="mp-acct-sub">ordered '+esc(dateLabel(order.created_at,true))+' · preorder deadline '+esc(dateLabel(order.cycle&&order.cycle.foc_date))+'</span></div><span class="mp-acct-status-pill">'+esc(accountStatus(order.status))+'</span></header>'+
    '<div class="mp-acct-row"><span>Total</span><strong>'+money(Number(order.total_cents||0)/100)+'</strong></div>'+
    (order.items&&order.items.length?'<div class="mp-acct-items">'+order.items.map(function(item){var sku=item.sku||{};return'<div class="mp-acct-item-line">'+(sku.cover_image_url?'<img src="'+esc(sku.cover_image_url)+'" alt="">':'<span class="mp-acct-item-noimg"></span>')+'<div class="mp-acct-item-info"><span>'+esc(sku.title||'')+(sku.variant_label?' · '+esc(sku.variant_label):'')+' ×'+Number(item.quantity||1)+'</span><span>'+money(Number(item.unit_price_cents||0)/100)+' each · '+esc(accountStatus(item.status))+' · releases '+esc(dateLabel(sku.on_sale_date))+'</span></div></div>';}).join('')+'</div>':'')+
    (order.items&&order.items.some(function(item){return item.status==='ready_for_pickup';})?'<p class="mp-acct-note">Some books are recorded ready for pickup. Check the item statuses or contact the shop.</p>':'')+
    (safeTrackingUrl(order.shipping_tracking_url)?'<p><a href="'+esc(safeTrackingUrl(order.shipping_tracking_url))+'" target="_blank" rel="noopener noreferrer">Track shipment</a></p>':'')+
    (actions?'<div class="mp-acct-actions mp-acct-order-actions">'+actions+'<span class="mp-acct-action-status" aria-live="polite">'+((status==='payment_pending'||status==='payment_failed')&&!order.canPay?'FOC closed — this unpaid attempt can be removed, but not charged.':'')+'</span></div>':'')+
  '</article>';
}

async function handlePreorderAction(event){
  var addOne=event.target.closest('[data-pick-add]'),payOne=event.target.closest('[data-pick-pay]'),removeOne=event.target.closest('[data-pick-remove]'),addList=event.target.closest('[data-pick-list-add]'),payList=event.target.closest('[data-pick-list-pay]'),addAll=event.target.closest('[data-picks-add-all]'),paySelected=event.target.closest('[data-picks-pay-selected]');
  if(addOne||payOne||removeOne||addList||payList||addAll||paySelected){
    var savedCard=event.target.closest('.mp-acct-saved-pulls'),savedOut=(savedCard&&savedCard.querySelector('.mp-acct-action-status'))||document.querySelector('[data-picks-status]');
    try{
      if(removeOne){var removeId=removeOne.dataset.pickRemove;if(!window.confirm('Remove this comic from your saved pulls? It will also be removed from the cart.'))return;removeOne.disabled=true;if(savedOut)savedOut.textContent='Removing saved pull…';await api('/public/preorders/picks',{method:'DELETE',body:JSON.stringify({storeId:STORE_ID,skuIds:[removeId]})});if(window.WO&&typeof window.WO.getCart==='function'&&typeof window.WO.setCart==='function')window.WO.setCart(window.WO.getCart().filter(function(line){return line.id!=='foc:'+removeId;}));state.cache.preorders=null;await loadPreorders();return;}
      var lines=[];
      if(addOne||payOne){var one=findSavedPick((addOne||payOne).getAttribute(addOne?'data-pick-add':'data-pick-pay'));if(one&&one.list.isOpen)lines=[savedPickLine(one)];}
      else if(addList||payList){var listId=(addList||payList).getAttribute(addList?'data-pick-list-add':'data-pick-list-pay');lines=savedLines(function(record){return record.list.id===listId;});}
      else if(addAll)lines=savedLines();
      else if(paySelected){var selected={};document.querySelectorAll('[data-pick-select]:checked').forEach(function(input){selected[input.dataset.pickSelect]=true;});lines=savedLines(function(record){var sku=record.item.sku||{};return selected[sku.id||record.item.sku_id];});}
      if(!lines.length)throw new Error('Select at least one open comic.');
      if(addOne||addList||addAll){addSavedLinesToCart(lines);if(savedOut)savedOut.textContent=lines.length+' saved comic'+(lines.length===1?'':'s')+' added to your cart. Your saved list is unchanged.';}
      else paySavedLines(lines,savedOut);
    }catch(error){if(savedOut){savedOut.textContent=error.message;savedOut.classList.add('error');}else window.alert(error.message);}
    return;
  }
  var pay=event.target.closest('[data-preorder-pay]'),cancel=event.target.closest('[data-preorder-cancel]');
  if(!pay&&!cancel)return;
  var button=pay||cancel,card=button.closest('.mp-acct-order'),out=card.querySelector('.mp-acct-action-status'),orderId=button.getAttribute(pay?'data-preorder-pay':'data-preorder-cancel');
  if(cancel&&!window.confirm('Remove this unpaid preorder attempt? This cannot be undone.'))return;
  button.disabled=true;out.textContent=pay?'Opening secure payment…':'Cancelling…';out.classList.remove('error');
  try{
    if(pay){
      var payment=await api('/public/preorders/resume',{method:'POST',body:JSON.stringify({orderId:orderId})});
      if(!window.MPSFC||typeof window.MPSFC.openExistingPreorderPayment!=='function')throw new Error('The secure payment form is still loading. Please try again in a moment.');
      window.MPSFC.openExistingPreorderPayment(payment,function(){state.cache.preorders=null;loadPreorders();});
      out.textContent='';button.disabled=false;
    }else{
      var result=await api('/public/preorders/cancel',{method:'POST',body:JSON.stringify({orderId:orderId})});
      out.textContent=result.status==='refunded'?'Refund issued.':'Order cancelled.';state.cache.preorders=null;window.setTimeout(loadPreorders,700);
    }
  }catch(error){out.textContent=error.message;out.classList.add('error');button.disabled=false;}
}

async function loadConsignments(){
  var host=panel();host.innerHTML='<div class="mp-acct-loading">Loading your consignments…</div>';
  try{
    var result=state.cache.consignments||await api('/public/account/consignments?store_id='+encodeURIComponent(STORE_ID));
    state.cache.consignments=result;
    if(!result.linked){host.innerHTML='<div class="mp-acct-note warn">We could not match a consignor record to your account yet. If you consign items with us, <a href="/account-profile">link your phone number</a> or contact the store to confirm the email/phone on file matches your account.</div>';return;}
    var items=result.items||[];
    host.innerHTML=(result.consignor?'<div class="mp-acct-note">Consigning as '+esc(result.consignor.name)+' · store keeps '+Number(result.consignor.storeSplitPercent||0)+'% on sale.</div>':'')+
    (items.length?items.map(consignmentRowHtml).join(''):'<div class="mp-acct-empty">No consigned items on file yet.</div>');
  }catch(error){host.innerHTML=statusHtml(error.message,'error');}
}
function consignmentRowHtml(item){
  return '<article class="mp-acct-order"><header><div><h3>'+esc(item.item_name)+'</h3><span class="mp-acct-sub">'+esc(item.inventory_sku||'')+' · added '+esc(dateLabel(item.added_at))+'</span></div><span class="mp-acct-status-pill">'+esc(String(item.status||'').replace(/_/g,' '))+'</span></header>'+
    '<div class="mp-acct-row"><span>List price</span><strong>'+money(item.list_price)+'</strong></div>'+
    (item.status==='sold'?'<div class="mp-acct-row"><span>Sold for</span><strong>'+money(item.sale_price)+'</strong></div><div class="mp-acct-row"><span>Payout</span><strong>'+(item.paid_out?'Paid '+esc(dateLabel(item.paid_out_at)):'Pending')+'</strong></div>':'')+
  '</article>';
}

async function loadWishlist(){
  var host=panel();host.innerHTML='<div class="mp-acct-loading">Loading your wishlist…</div>';
  try{
    var results=await Promise.all([
      state.cache.wishlist||api('/public/account/wishlist?store_id='+encodeURIComponent(STORE_ID)),
      state.cache.backlistPicks||api('/public/backlist/picks?store_id='+encodeURIComponent(STORE_ID)),
    ]);
    state.cache.wishlist=results[0];state.cache.backlistPicks=results[1];
    var items=results[0].items||[],picks=(results[1].picks||[]).filter(function(p){return p.sku;});
    var saved=picks.length?'<div class="mp-acct-saved-head"><div><h2 class="mp-acct-subhead">Saved books</h2><p class="mp-acct-intro">Books you saved for later from the full PRH catalog. Saving here never adds them to your cart.</p></div></div><div class="mp-acct-action-status" data-saved-books-status aria-live="polite"></div>'+picks.map(savedBookRowHtml).join(''):'';
    host.innerHTML=saved+(items.length?'<h2 class="mp-acct-subhead">Want list</h2><p class="mp-acct-intro">Items you have asked the store to keep an eye out for. Call or stop by to add more — self-service adding is coming soon.</p>'+items.map(wishlistRowHtml).join(''):(picks.length?'':'<div class="mp-acct-empty">Nothing saved yet. Save a book from <a class="mp-acct-link" href="/books">the full catalog</a>, or ask the store to add a card, comic, or set you are hunting for.</div>'));
    host.onclick=handleSavedBookAction;
  }catch(error){host.innerHTML=statusHtml(error.message,'error');}
}
function wishlistRowHtml(item){
  return '<article class="mp-acct-order"><header><div><h3>'+esc(item.item)+'</h3>'+(item.notes?'<span class="mp-acct-sub">'+esc(item.notes)+'</span>':'')+'</div><span class="mp-acct-status-pill">'+esc(item.status||'active')+'</span></header>'+
    (item.maxprice?'<div class="mp-acct-row"><span>Up to</span><strong>'+money(item.maxprice)+'</strong></div>':'')+
  '</article>';
}
function savedBookRowHtml(pick){
  var sku=pick.sku||{},title=sku.backlist_titles||{},price=Number(sku.customer_price_cents||sku.msrp_cents||0);
  return '<article class="mp-acct-order mp-acct-saved-pulls"><div class="mp-acct-item-line">'+(title.cover_image_url?'<img src="'+esc(title.cover_image_url)+'" alt="">':'<span class="mp-acct-item-noimg"></span>')+
    '<div class="mp-acct-item-info"><span>'+esc(title.title||'Saved book')+(sku.format_name?' · '+esc(sku.format_name):'')+'</span><span>'+money(price/100)+'</span></div></div>'+
    '<div class="mp-acct-actions"><button class="mp-acct-mini" type="button" data-saved-book-add="'+esc(sku.id)+'" data-saved-book-title="'+esc(title.title||'Saved book')+'" data-saved-book-image="'+esc(title.cover_image_url||'')+'" data-saved-book-price="'+price+'">Add to cart</button><button class="mp-acct-mini danger" type="button" data-saved-book-remove="'+esc(sku.id)+'">Remove</button></div>'+
  '</article>';
}
// The backlist cart is deliberately its own key (mp-backlist-cart-v1, see
// backlist.js), separate from window.WO's shared regular/preorder cart --
// this account page writes to it directly the same shape backlist.js does,
// rather than threading a third cart kind through the shared checkout.
function addBacklistLineToCart(line){
  var key='mp-backlist-cart-v1',cart=readJson(key,[]),existing=cart.find(function(l){return l.id===line.id;});
  if(existing)existing.qty=Math.min(20,Number(existing.qty||1)+1);else cart.push(line);
  saveJson(key,cart);
}
async function handleSavedBookAction(event){
  var addBtn=event.target.closest('[data-saved-book-add]'),removeBtn=event.target.closest('[data-saved-book-remove]');
  if(!addBtn&&!removeBtn)return;
  var out=document.querySelector('[data-saved-books-status]');
  try{
    if(addBtn){
      var skuId=addBtn.dataset.savedBookAdd;
      addBacklistLineToCart({id:'backlist:'+skuId,kind:'backlist',skuId:skuId,name:addBtn.dataset.savedBookTitle,image:addBtn.dataset.savedBookImage,price:Number(addBtn.dataset.savedBookPrice||0)/100,qty:1});
      addBtn.textContent='Added ✓';setTimeout(function(){addBtn.textContent='Add to cart';},1200);
      if(out)out.textContent='Added to your cart. Visit /books to check out.';
      return;
    }
    if(removeBtn){
      if(!window.confirm('Remove this book from your saved list?'))return;
      removeBtn.disabled=true;if(out)out.textContent='Removing…';
      await api('/public/backlist/picks',{method:'DELETE',body:JSON.stringify({storeId:STORE_ID,skuIds:[removeBtn.dataset.savedBookRemove]})});
      state.cache.backlistPicks=null;await loadWishlist();
    }
  }catch(error){if(out){out.textContent=error.message;out.classList.add('error');}else window.alert(error.message);}
}

function renderProfile(){
  var host=panel();
  var email=state.session&&state.session.user&&state.session.user.email||'';
  var linkedPhone=state.cache.summary&&state.cache.summary.customer&&state.cache.summary.customer.phone;
  host.innerHTML='<h3 class="mp-acct-subhead">Change email</h3>'+
    '<form class="mp-acct-auth" data-email-form><input name="email" type="email" autocomplete="email" required placeholder="New email" value="'+esc(email)+'"><div class="mp-acct-actions"><button class="mp-acct-button" type="submit">Update email</button></div><div data-email-status></div></form>'+
    '<h3 class="mp-acct-subhead">Change password</h3>'+
    '<form class="mp-acct-auth" data-password-form><input name="password" type="password" autocomplete="new-password" minlength="8" required placeholder="New password · 8+ characters"><div class="mp-acct-actions"><button class="mp-acct-button" type="submit">Update password</button></div><div data-password-status></div></form>'+
    '<h3 class="mp-acct-subhead">Link my phone</h3>'+
    '<p class="mp-acct-intro">Connects the rewards and store credit a cashier attaches to your phone number at the register to this account, and unlocks your in-store history, consignments, and want list here.</p>'+
    (linkedPhone?'<div class="mp-acct-note">Currently linked to '+esc(linkedPhone)+'. Verifying a new number below moves the link to that number instead.</div>':'')+
    '<form class="mp-acct-auth" data-phone-form><input name="phone" type="tel" autocomplete="tel" required placeholder="Phone number"><p class="mp-acct-fineprint">By continuing, you agree to receive a one-time SMS/text message with your verification code from The Mana Pocket. Msg &amp; data rates may apply. Reply STOP to cancel, HELP for help. See our <a href="https://themanapocket.com/privacy-policy" target="_blank">Privacy Policy</a> and <a href="https://themanapocket.com/terms-and-conditions" target="_blank">Terms</a>.</p><div class="mp-acct-actions"><button class="mp-acct-button" type="submit">Send code</button></div><div data-phone-status></div></form>'+
    '<form class="mp-acct-auth" data-code-form hidden><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required placeholder="6-digit code"><div class="mp-acct-actions"><button class="mp-acct-button" type="submit">Confirm</button></div><div data-code-status></div></form>';

  var themeButton=host.querySelector('[data-open-theme]');
  if(themeButton)themeButton.addEventListener('click',function(){if(window.WO&&typeof window.WO.openTheme==='function')window.WO.openTheme();});

  var emailForm=host.querySelector('[data-email-form]'),emailOut=host.querySelector('[data-email-status]');
  emailForm.addEventListener('submit',async function(event){
    event.preventDefault();
    var newEmail=String(new FormData(emailForm).get('email')||'').trim();
    emailOut.innerHTML=statusHtml('Saving…');
    try{
      await updateUser({email:newEmail});
      emailOut.innerHTML=statusHtml('Check '+newEmail+' for a link to confirm the change. Your sign-in email stays the same until you click it.','success');
    }catch(error){emailOut.innerHTML=statusHtml(error.message,'error');}
  });

  var passwordForm=host.querySelector('[data-password-form]'),passwordOut=host.querySelector('[data-password-status]');
  passwordForm.addEventListener('submit',async function(event){
    event.preventDefault();
    var newPassword=String(new FormData(passwordForm).get('password')||'');
    passwordOut.innerHTML=statusHtml('Saving…');
    try{
      await updateUser({password:newPassword});
      passwordOut.innerHTML=statusHtml('Password updated.','success');
      passwordForm.reset();
    }catch(error){passwordOut.innerHTML=statusHtml(error.message,'error');}
  });

  var phoneForm=host.querySelector('[data-phone-form]'),codeForm=host.querySelector('[data-code-form]'),phoneOut=host.querySelector('[data-phone-status]'),codeOut=host.querySelector('[data-code-status]');
  var phoneValue='';
  phoneForm.addEventListener('submit',async function(event){
    event.preventDefault();
    phoneValue=String(new FormData(phoneForm).get('phone')||'').trim();
    phoneOut.innerHTML=statusHtml('Sending your code…');
    try{
      await api('/public/account/phone/start-verify',{method:'POST',body:JSON.stringify({storeId:STORE_ID,phone:phoneValue})});
      phoneOut.innerHTML=statusHtml('Code sent — check your texts.','success');
      codeForm.hidden=false;
    }catch(error){phoneOut.innerHTML=statusHtml(error.message,'error');}
  });
  codeForm.addEventListener('submit',async function(event){
    event.preventDefault();
    var code=String(new FormData(codeForm).get('code')||'').trim();
    codeOut.innerHTML=statusHtml('Confirming…');
    try{
      var summary=await api('/public/account/phone/confirm-verify',{method:'POST',body:JSON.stringify({storeId:STORE_ID,phone:phoneValue,code:code})});
      state.cache={summary:summary};
      codeOut.innerHTML=statusHtml('Phone linked! Your rewards, in-store history, consignments, and want list are now connected.','success');
    }catch(error){codeOut.innerHTML=statusHtml(error.message,'error');}
  });
}

consumeAuthRedirectSession();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
