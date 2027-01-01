import assert from 'node:assert/strict';
import fs from 'node:fs';
// 2027-01-01: "pre sale ratio should have its own section on home page to scroll through. And it'll take you to all
// pre sale comics if someone clicks in... or into the book." Presales come from ArSca's presale-showcase feed, get
// their own row (hidden until there is something), link into each book and to the presale section on /preorders, and leave Fresh.
const s = fs.readFileSync(new URL('../homepage-redesign.js', import.meta.url), 'utf8');
assert.match(s, /sectionHead\('Lock it in early','Presale & ratio covers',[^)]*'\/preorders#presale-ratio-covers','See all presale comics →'\)/);
assert.match(s, /presale\.section\.hidden=true/);
assert.match(s, /categoryMount\.after\(fresh\.section,presale\.section,/);
assert.match(s, /loadPresale\(sections\.presale\);/);
const part = s.slice(s.indexOf('var PRESALE_SHOWCASE_URL'), s.indexOf('function renderPulled'));
assert.match(part, /\/public\/storefront\/presale-showcase/);
assert.match(part, /linkUrl:item\.url/);
assert.ok(part.includes('.catch(function(){})'), 'a failed feed just leaves the row hidden');
// Fresh skips presale copies.
const validImage = i => !!i.image, productRow = list => ({ className:'mp-product-row', list });
const shell = { kids:[], querySelector(){ return null; }, appendChild(c){ this.kids.push(c); } };
const renderFresh = new Function('validImage', 'productRow', 'el', 'CONFIG', part + '\nreturn renderFresh;')(validImage, productRow, (t, c, x) => ({ c, x }), {});
renderFresh({ shell }, [{ id:'p', image:'x', presaleShipsLater:true, addedAt:'2027-01-01' }, { id:'n', image:'y', addedAt:'2026-12-31' }]);
assert.deepEqual(shell.kids[0].list.map(i => i.id), ['n']);
const pre = fs.readFileSync(new URL('../preorders.js', import.meta.url), 'utf8');
assert.match(pre, /function presaleShowcaseMount\(app\)/);
assert.match(pre, /\/public\/storefront\/presale-showcase/);
assert.match(pre, /presaleShowcaseMount\(app\);/);
console.log('Homepage presale & ratio row: passed');
