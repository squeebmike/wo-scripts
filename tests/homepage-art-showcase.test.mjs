import assert from 'node:assert/strict';
import fs from 'node:fs';
// 2026-12-31: "the blanks should show up on the home page. Where's dougvana?" The art card fills from ArSca's
// art-showcase feed (prints, then in-stock blanks with a request link) and keeps the old fallback if it fails.
const s = fs.readFileSync(new URL('../homepage-redesign.js', import.meta.url), 'utf8');
const part = s.slice(s.indexOf('var ART_SHOWCASE_URL'), s.indexOf('function isCaseItem'));
assert.match(part, /\/public\/storefront\/art-showcase/);
assert.ok(part.includes(".catch(function(){})"), 'a failed feed leaves the fallback card');
// Run fillArtShowcase against a tiny DOM.
function node(tag) { return { tag, className:'', textContent:'', children:[], classList:{ remove(){}, add(){} }, appendChild(c){ this.children.push(c); return c; }, replaceChildren(){ this.children = []; }, setAttribute(){} }; }
const document = { createElement: node };
const el = (tag, cls, text) => { const n = node(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const link = (text, href, cls) => { const n = el('a', cls, text); n.href = href; return n; };
const CONFIG = {};
const fill = new Function('document', 'el', 'link', 'CONFIG', part + '\nreturn fillArtShowcase;')(document, el, link, CONFIG);
const show = node('div');
assert.equal(fill(show, { prints:[], blanks:[] }), false, 'nothing to show keeps the fallback');
assert.equal(fill(show, { prints:[{ name:'Dougvana Poster /100', image:'https://x/y.jpg', price:40, url:'https://www.themanapocket.com/dougvana-print' }], blanks:[{ name:'AVENGERS #1 BLANK COVER VARIANT A', image:'', url:'https://www.themanapocket.com/shawnwarnerart#mp-art-request' }] }), true);
const flat = JSON.stringify(show);
assert.ok(flat.indexOf('Dougvana Poster') < flat.indexOf('AVENGERS #1 BLANK'), 'prints before blanks');
assert.ok(flat.includes('$40.00') && flat.includes('Request a cover') && flat.includes('#mp-art-request'));
console.log('Homepage art showcase: prints, blanks, request link, fallback: passed');
