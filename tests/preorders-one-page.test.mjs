import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Store, 2026-12-13: one preorder page with PRH and Lunar together, sorted by
// deadline; deadline countdown + big books on top; bigger covers with the
// quantity on the card and one running cart; subscribe on every #1; email
// sign-up; phone first.
const source = fs.readFileSync('preorders.js', 'utf8');
const css = fs.readFileSync('preorders.css', 'utf8');
const loader = fs.readFileSync('preorders-loader.js', 'utf8');
const pick = name => source.match(new RegExp('function ' + name + '\\([^)]*\\)\\{.*\\}'))[0];

assert.match(source, /var DISTRIBUTORS=\['PRH','Lunar'\];/);
assert.match(source, /DISTRIBUTORS\.map\(function\(d\)\{return weeksFor\(d\)/, 'both distributors load together');
assert.match(source, /distributor='\+encodeURIComponent\(entry\.distributor\|\|'PRH'\)\+'&cycle='/, 'each cycle loads from its own distributor');
assert.doesNotMatch(source, /switchDistributor|renderDistributorTabs/, 'no distributor tabs any more');
assert.match(loader, /data-distributor-tabs/, 'the loader shell is unchanged (its pinned hash stays the same)');
assert.match(css, /\.mp-foc-distributor-tabs\[hidden\]/);

// Deadline grouping: 12:01 AM Monday reads as Sunday 11:59 PM.
{
  const ctx = { dateLabel: v => v };
  vm.runInNewContext([pick('cutoffInstant'), pick('pacificDay'), pick('deadlineText')].join('\n') + ';this.day=pacificDay;this.text=deadlineText;', ctx);
  assert.equal(ctx.day('2026-12-14T08:01:00Z'), '2026-12-13');
  assert.match(ctx.text('2026-12-14T08:01:00Z'), /Sunday, Dec 13.*11:59/);
}
// Same-deadline cycles from both distributors share one section.
{
  const ctx = { state: { cycles: [] }, Date, Intl };
  vm.runInNewContext([pick('cycleOpen'), pick('cycleRank'), pick('sortCycleEntries'), pick('cutoffInstant'), pick('pacificDay'), source.match(/function deadlineGroups\(\)\{[\s\S]*?\n\}/)[0]].join('\n') + ';this.groups=deadlineGroups;', ctx);
  const soon = new Date(Date.now() + 3 * 864e5).toISOString(), later = new Date(Date.now() + 10 * 864e5).toISOString();
  ctx.state.cycles = [
    { cycle: { id: 'prh-later', status: 'open', isOpen: true, customer_cutoff_at: later } },
    { cycle: { id: 'prh-soon', status: 'open', isOpen: true, customer_cutoff_at: soon } },
    { cycle: { id: 'lunar-soon', status: 'open', isOpen: true, customer_cutoff_at: soon } },
  ];
  const groups = ctx.groups();
  assert.equal(groups.length, 2);
  assert.deepEqual(Array.from(groups[0].members, m => m.cycle.id), ['prh-soon', 'lunar-soon'], 'soonest deadline first, both distributors in it');
  assert.match(groups[0].cycle.id, /^d-/);
}
// #1s: real first issues only, not collected editions.
{
  const ctx = {};
  vm.runInNewContext([pick('titleForFamily'), pick('isNumberOne')].join('\n') + ';this.one=isNumberOne;this.title=titleForFamily;', ctx);
  assert.equal(ctx.one({ seriesName: 'Barbie', issueNumber: '1', isFirstIssue: true }), true);
  assert.equal(ctx.one({ seriesName: '', title: 'Daredevil Epic Collection: Guardian Devil', issueNumber: '1', isFirstIssue: true }), false);
  assert.equal(ctx.one({ seriesName: '', title: 'Zorro Directors Cut #1', issueNumber: '1', isFirstIssue: true }), true);
  assert.equal(ctx.title({ seriesName: '', title: 'Absolute Black Canary #1 (One Shot)', issueNumber: '1' }), 'Absolute Black Canary #1 (One Shot)');
}
// Article match for the big-books strip.
{
  const ctx = {};
  vm.runInNewContext(pick('bookKey') + ';this.key=bookKey;', ctx);
  assert.equal(ctx.key('Hulk War: Infernal Rage #1'), ctx.key('HULK WAR: INFERNAL RAGE #01'));
  assert.equal(ctx.key('No number'), '');
}

assert.match(source, /function heroHtml\(groups\)/);
assert.match(source, /This week’s deadline/);
assert.match(source, /function bigBooksHtml\(groups\)/);
assert.match(source, /'\/articles\/'\+row\.article\.slug/);
assert.match(source, /\/preorders\/pull-list\?series='\+encodeURIComponent\(series\)/, 'subscribe-to-series on #1s');
assert.match(source, /Subscribe to this series/);
assert.match(source, /data-step="-1"/);
assert.match(source, /data-step="1"/);
assert.match(source, /function updateCartBar\(\)/);
assert.match(source, /data-foc-cartbar/);
assert.match(source, /\/public\/new-arrivals\/signup/, 'email sign-up posts to the Worker');
assert.match(source, /name="consent"/, 'sign-up asks for consent');
assert.match(source, /name="company" tabindex="-1"/, 'hidden bot field');
assert.match(source, /data-foc-signup>'\+signupHtml\(\)/, 'sign-up form is built once so a re-render never wipes what someone typed');
assert.match(css, /\.mp-foc-variants>\.mp-foc-cover\{flex:0 0 78%/, 'phone: covers swipe sideways, big');
assert.match(css, /@media\(min-width:700px\)/, 'phone styles first, wider screens after');

console.log('One-page preorders (both distributors, by deadline) checks passed');
