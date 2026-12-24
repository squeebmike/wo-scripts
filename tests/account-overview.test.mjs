import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../account.js',import.meta.url),'utf8');
const fn=source.slice(source.indexOf('async function loadOverview(){'),source.indexOf('async function loadOrders(){'));
async function run({fail=false,credit=false}={}){
 const host={innerHTML:'',querySelectorAll:()=>[]},calls=[];
 const context={panel:()=>host,currentSection:()=>({key:credit?'credit':'overview'}),state:{cache:{}},STORE_ID:'store',esc:s=>String(s||'').replaceAll('<','&lt;'),money:n=>'$'+n,dateLabel:()=> 'Jan 1',statusHtml:String,orderCardHtml:()=>'<article>Recent order</article>',URL,
 api:async path=>{calls.push(path);if(fail)throw Error('offline');if(path.includes('/monthly-box'))return{boxes:[{status:'invoiced'},{status:'paid'}]};if(path.includes('summary'))return{linked:false,customer:null,giftCards:[]};if(path.includes('/account/orders'))return{orders:[{canResumePayment:true}]};if(path.includes('/preorders/my'))return{orders:[{canPay:true,items:[{status:'ready_for_pickup'}]}],picks:[{isOpen:true,items:[{}],cycle:{foc_date:'2099-01-01'}}]};return{activityAvailable:true,holds:[{id:'owned'}],subscriptions:[{active:true,requested:false},{active:false}]};}};
 vm.createContext(context);vm.runInContext(fn,context);await context.loadOverview();return{host,calls,context};
}
const live=await run();
for(const title of ['Books set aside','Unfinished checkout','Preorder payment','Preorder books received','Saved covers to review','1 active series','Not linked','Comic box invoices','Paid comic boxes'])assert.ok(live.host.innerHTML.includes(title),title);
assert.equal(live.calls.length,5);
assert.doesNotMatch(live.host.innerHTML,/Gift card ••••/);
const failed=await run({fail:true});assert.match(failed.host.innerHTML,/Some account details could not be loaded/);assert.doesNotMatch(failed.host.innerHTML,/No payment or pickup actions/);
const credit=await run({credit:true});assert.equal(credit.calls.length,1);assert.doesNotMatch(credit.host.innerHTML,/Your next steps/);
assert.equal(live.context.safeTrackingUrl('javascript:alert(1)'),'');assert.equal(live.context.safeTrackingUrl('https://carrier.example/track'),'https://carrier.example/track');
console.log('Account dashboard: actual actions, stopped series, unlinked balances, partial failures and credit-only requests checked');
