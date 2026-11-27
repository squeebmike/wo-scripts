import assert from 'node:assert/strict';
import fs from 'node:fs';
// 2026-11-27: while a Whatnot show is live, every page shows a LIVE NOW ON WHATNOT pill linking to it.
const ui=fs.readFileSync(new URL('../wo-ui.js',import.meta.url),'utf8');
assert.ok(ui.includes("var MP_LIVE_NOW_API='https://still-resonance-4f87.swarnerauto.workers.dev/public/live-now';"));
assert.ok(ui.includes('function mountLiveBanner(){')&&ui.includes("if(document.body)mountLiveBanner();else document.addEventListener('DOMContentLoaded',mountLiveBanner,{once:true});"));
assert.ok(/!\/\^https:\\\/\\\/www\\\.whatnot\\\.com\\\/\/\.test/.test(ui),'only ever links to whatnot.com');
assert.ok(ui.includes('ti.textContent=String(d.title'),'the show title goes in as text, never HTML');
assert.ok(ui.includes('.mp-live{position:fixed;left:16px;bottom:16px;'),'bottom-left, off the chat bubble');
console.log('Live on Whatnot banner: passed');
