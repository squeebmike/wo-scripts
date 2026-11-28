import assert from 'node:assert/strict';
import fs from 'node:fs';
// 2026-11-28: "We aren't live" -- the CMS list has dates only, so a show dated today read as live all day, and the
// Worker's real times never cleared that. After the merge, live is decided again from what is actually on now.
const s = fs.readFileSync(new URL('../homepage-redesign.js', import.meta.url), 'utf8');
const merge = s.slice(s.indexOf('function mergeCmsSchedule'), s.indexOf('function loadSchedule'));
assert.ok(merge.includes("cmsSchedule.live=false;cmsSchedule.liveTitle='';cmsSchedule.liveDescription='';cmsSchedule.liveUrl='';cmsSchedule.embedUrl='';"));
assert.ok(merge.indexOf('cmsSchedule.live=false') < merge.indexOf('cmsSchedule.activeEvent=cmsSchedule.events.find'));
assert.ok(merge.includes('if(candidate&&candidate.live&&'), 'a live show the CMS list lacks is added');
console.log('Homepage live card: not live all day: passed');
