import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// RATIO COVERS: REQUEST INFO (store, 2026-12-15): after FOC a ratio cover with no website price says "Request info"
// and offers Email us / Text us links the customer sends. Before FOC the request list still runs, and a ratio cover
// with a shop copy keeps "Buy now or make an offer".
const source = fs.readFileSync('preorders.js', 'utf8');
const pick = name => source.match(new RegExp('function ' + name + '\\([^)]*\\)\\{[\\s\\S]*?\\n\\}|function ' + name + '\\([^)]*\\)\\{.*\\}'))[0];
const ctx = {};
vm.runInNewContext("var STORE_EMAIL='hintline@themanapocket.com',STORE_SMS='+13605251996';function money(c){return '$'+(c/100).toFixed(2);}" +
  [pick('shareUrlFor'), pick('shopCopy'), pick('ratioInfoLinks'), pick('priceForSku')].join('\n') + ';this.info=ratioInfoLinks;this.price=priceForSku;', ctx);

const after = { id:'k', isIncentive:true, priceRequired:true, waitlistOnly:false };
const links = ctx.info(after, 'Dungeon Crawler Carl #1 Cvr K');
assert.ok(links.email.startsWith('mailto:hintline@themanapocket.com?subject=Ratio%20cover%3A%20Dungeon%20Crawler%20Carl%20%231%20Cvr%20K&body='));
assert.ok(links.text.startsWith('sms:+13605251996?&body='));
assert.match(decodeURIComponent(links.text), /themanapocket\.com\/preorder\/k/);
assert.equal(ctx.price(after), 'Request info');

assert.equal(ctx.info({ ...after, waitlistOnly:true }, 'x'), null, 'before FOC the request list runs');
assert.equal(ctx.info({ ...after, priceRequired:false }, 'x'), null, 'a priced ratio cover sells');
assert.equal(ctx.info({ ...after, isIncentive:false }, 'x'), null);
assert.equal(ctx.info({ ...after, shopHref:'/item/abc', shopPriceCents:5000 }, 'x'), null, 'a shop copy keeps buy now');

assert.match(source, /\(info\?ratioInfoHtml\(info\):''\)\+'<div class="actions"'\+\(copy\|\|info\?' hidden':''\)/, 'the card shows the links and hides the stepper');
assert.match(source, /:info\?ratioInfoHtml\(info\):request\?/, 'the detail view shows the links, not the closed request list');
console.log('ratio request info checks passed');
