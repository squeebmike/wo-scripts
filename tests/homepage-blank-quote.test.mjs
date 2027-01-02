import assert from 'node:assert/strict';
import fs from 'node:fs';
// 2027-01-02: "I need the pop up when in homepage to ask about blank. How it does on the other page." A blank tile on
// the home page opens the same "Request a quote" form as the art page, for that blank, and sends it to the same place.
const s = fs.readFileSync(new URL('../homepage-redesign.js', import.meta.url), 'utf8');
const pop = s.slice(s.indexOf('function openArtQuote'), s.indexOf('function fillArtShowcase'));
for (const f of ["input('name'", "input('email'", "input('price'", "input('message'", "delivery.name='delivery'"]) assert.ok(pop.includes(f), f);
assert.ok(pop.includes('itemId:dialog._itemId'), 'the request names the blank');
assert.ok(pop.includes("'COMMISSION REQUEST · '+dialog._itemName+'\\nDesired price: USD '+price"), 'same message format as the art page');
assert.ok(s.includes("var ART_REQUEST_URL='https://still-resonance-4f87.swarnerauto.workers.dev/public/storefront/request';"));
assert.ok(/if\(entry\.id\)\{[^}]*addEventListener\('click',function\(event\)\{if\(openArtQuote\(entry\)\)event\.preventDefault\(\);\}\)/.test(s), 'tile opens the pop-up; without an id it still links to the art page');
assert.ok(!/Math\.random\(\)[^\n]*openArtQuote/.test(s));
console.log('Homepage blank quote pop-up: passed');
