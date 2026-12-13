import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const checkout=read('storefront-checkout.js'),pre=read('preorders.js'),shop=read('shop-preorders.js');

// Make an offer: one item, the customer's price, a card HOLD (not a charge).
assert.match(checkout,/window\.MPSFC\.openOffer=openOffer/,'item pages open offers through the shared checkout');
assert.match(checkout,/shopBody\.offer=\{itemId:String\(offerCtx\.item\.id\),amountCents:offerCents\(\),message:value\('mp-sfc-offer-note'\)\}/,'the offer, amount and message go to the server');
assert.match(checkout,/if\(offer\)\{shopBody\.redeemPoints=0;/,'points are never spent on an offer');
assert.match(checkout,/status!=='requires_capture'/,'a held card (requires_capture) is the success state for an offer');
assert.match(checkout,/\/public\/storefront\/offer\/held/,'the browser tells the server the card is held');
assert.match(checkout,/cents>=list/,'an offer at or above the price is sent to the cart instead');
assert.match(checkout,/not charged/,'the customer is told the card is held, not charged');
// The offer success path must not clear the shared cart.
const offerBranch=checkout.slice(checkout.indexOf("if(mode==='offer'){\n      if(!result.paymentIntent"),checkout.indexOf("trackCheckoutPurchase(result.paymentIntent"));
assert.ok(offerBranch.length>0);assert.doesNotMatch(offerBranch,/setCart|removeItem\(CART_KEY\)|clearDraft/);

// Ratio covers the shop holds a copy of link to our own item page.
for(const [name,src] of [['preorders.js',pre],['shop-preorders.js',shop]]){
  const fn=src.match(/function shopCopy\(sku\)\{[^\n]*\}\n/)[0];
  const shopCopy=vm.runInNewContext(fn+';shopCopy');
  assert.deepEqual({...shopCopy({shopHref:'/item/abc-123',shopPriceCents:4500})},{href:'/item/abc-123',cents:4500},name);
  assert.equal(shopCopy({shopHref:'https://evil.test/item/x',shopPriceCents:4500}),null,name+': only our own item pages');
  assert.equal(shopCopy({shopHref:'/item/x',shopPriceCents:0}),null,name+': needs a price');
  assert.match(src,/in our shop/,name);
  assert.match(src,/Buy now or make an offer/,name);
}
console.log('Make an offer checkout and in-shop ratio cover links passed');
