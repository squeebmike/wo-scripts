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

// 2027-01-02: "Keep twitch showing us live." During a Whatnot show (Whatnot can't play in the page) the Twitch
// channel player stays in the live card, with the Whatnot show button underneath.
{
  const live = s.slice(s.indexOf('  if(live){'), s.indexOf('  }else if(inPerson){'));
  assert.ok(live.includes("var twinEmbed=embedHref('https://www.twitch.tv/shopthemanapocket');"), 'the Twitch player is kept during a Whatnot show');
  assert.ok(live.includes('var viewer=streamViewer();data.embedUrl=heldEmbed;'), 'same player as between shows, then the show data is restored');
  assert.ok(live.includes("link('Shop the show on Whatnot →',data.liveUrl"), 'the buy button goes to the live Whatnot show');
  assert.ok(live.includes("'Live now · Watch here, shop on Whatnot'"), 'when Twitch is live too, the card says so');
  console.log('Homepage live card: Twitch stays on during a Whatnot show: passed');
}
