'use strict';

// spirit/run/spirit/app/publishData/agentReadme/test/script.js
// The tests of spirit/app/publishData/agentReadme/script.js, and of no other module (spec: ./agentReadme.md; goal/G41.11). The
// module is required as publishData requires it; write() runs on a scratch agents/<agent>/ folder of the test's own,
// with a machine handed in, so what it writes is known. The relay's own rule (spirit/limits/script.js membersFor, since goal/G49.40 box v6 every
// member counted at full blast) is the real one, as the module's members figure is.

const S = require('../../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/publishData/test/agentReadme/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/publishData/test/agentReadme'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const FILE = path.join(__dirname, '..', 'script.js');
const TMP = ownTemp('agentReadme');
const limits = S.requireScript('spirit/limits/script.js');

const MB = 1048576;

const CAP = { relayAtRestRss: 100 * MB, perReachablePeerBytes: 2048, measuredAt: '2026-10-26T08:00:00Z', commit: 'abcdef1234567' };

// What the tests below make, each in order, read by the tests after it.
test.after(function () { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* scratch */ } });
let R, s, less, noWhen, m;
// ITS SCRATCH FOLDER IS OUTSIDE THE TREE (goal/G47.1: an unknown script kept re-creating the old test folder at the run root,
// "this conflicts with the rule that the product only has one name in run:// and that is \"spirit\""): its scratch folder was
// made inside that folder, and its cleanup left the folder behind. The folder is named nowhere (goal/G49.41).
test.run('its scratch folder lies outside the run folder, so it makes no folder at the run root', 0.2, function () {
  // Outside: above the run folder, or on another drive, where Windows answers an absolute path (the temp folder is C:, a tree
  // may be D:).
  const rel = path.relative(RUN, TMP);
  return (/^\.\.([\\/]|$)/.test(rel) || path.isAbsolute(rel)) || false;
}, test.limit.quick);
test.run('it exports write, summaryOf and machineOf', 0.2, function () {
  R = null;
  try { R = require(FILE); } catch (e) { return false; }
  return (R && typeof R.write === 'function' && typeof R.summaryOf === 'function' && typeof R.machineOf === 'function') ? true : false;
}, test.limit.quick);

// summaryOf: the relay's own rule at 512 MB (goal/G49.40, box v6: "members at 512 MB: (512 MB less at rest) / ceiling for the busy figure")
test.run('the members are the members the relay admits in 512 MB of RAM, every one at full blast', 0.2, function () {
  if (!R) return false;
  s = R.summaryOf(CAP);
  return (typeof limits.membersFor === 'function' && s && s.members === limits.membersFor(512, 100) && s.members > 0) ? true : false;
}, test.limit.quick);
test.run('the streams are the members times the streams of a seat, in 512 MB of RAM', 0.2, function () {
  if (!R) return false;
  return (s && s.streams === s.members * limits.SEAT_STREAMS && s.perMember === limits.SEAT_STREAMS && s.ramMB === 512) ? true : false;
}, test.limit.quick);
test.run('the peers are 512 MB of disk over the measured bytes of a peer', 0.2, function () {
  if (!R) return false;
  return (s && s.peers === Math.floor(512 * MB / 2048) && s.diskMB === 512) ? true : false;
}, test.limit.quick);
test.run('it carries when and at which commit capacity was measured', 0.2, function () {
  if (!R) return false;
  return (s && s.measuredAt === CAP.measuredAt && s.commit === CAP.commit) ? true : false;
}, test.limit.quick);
test.run('more memory at rest is fewer members', 0.2, function () {
  if (!R) return false;
  less = R.summaryOf(Object.assign({}, CAP, { relayAtRestRss: 400 * MB }));
  return (less && less.members < s.members) ? true : false;
}, test.limit.quick);
test.run('no measured peer bytes is 0 peers, not infinity', 0.2, function () {
  if (!R) return false;
  return (R.summaryOf(Object.assign({}, CAP, { perReachablePeerBytes: 0 })).peers === 0) ? true : false;
}, test.limit.quick);
test.run('no capacity, or no memory at rest measured, is null', 0.2, function () {
  if (!R) return false;
  return (R.summaryOf(null) === null && R.summaryOf({}) === null && R.summaryOf({ relayAtRestRss: 0 }) === null && R.summaryOf({ relayAtRestRss: 'x' }) === null) ? true : false;
}, test.limit.quick);
test.run('when and commit, left out, are empty strings', 0.2, function () {
  if (!R) return false;
  noWhen = R.summaryOf({ relayAtRestRss: 10 * MB });
  return (noWhen && noWhen.measuredAt === '' && noWhen.commit === '') ? true : false;
}, test.limit.quick);

// THE SUMMARY'S MEMBERS LINE (goal/G49.40, box v6): "A SpiritOS relay given 512 MB of RAM serves at least <busy> members
// with every stream full, and up to <idle> idle ones." and "Two pairs posting at once through a relay, 100 card requests each, take <s> s;
// three members each posting 50 to both others take <s> s; <n> posts refused." write() runs on a summary built from planted measured
// numbers: summaryOf's own answer for CAP (the relay at rest 100 MB), and the two runs' times and refusals; the figures are the limits'
// own rule at 512 MB, so no measured value is judged here.
const SUM = { text: '' };
test.run('write puts the members a 512 MB relay serves with every stream full, and idle, in the Summary', 0.2, function () {
  if (!R || typeof limits.membersFor !== 'function' || typeof limits.idleMembersFor !== 'function') return false;
  const out = path.join(ownTemp('summary'), 'wsl');
  fs.mkdirSync(out, { recursive: true });
  const summary = Object.assign({}, R.summaryOf(CAP), { nodeAtRestMB: 60, loop: { median: 1, max: 2 }, relayed: { median: 3, max: 4, crypto: 1 } });
  try { R.write(out, 'wsl', { at: new Date('2026-12-01T10:00:00Z'), commit: 'abcdef1234567', summary: summary, details: [] }); } catch (e) { return false; }
  try { SUM.text = fs.readFileSync(path.join(out, 'README.md'), 'utf8'); } catch (e) { return false; }
  const n = function (x) { return Number(x).toLocaleString('en-US'); };
  const line = '- A SpiritOS relay given 512 MB of RAM serves at least ' + n(limits.membersFor(512, 100)) + ' members with every stream full, and up to ' +
    n(limits.idleMembersFor(512, 100)) + ' idle ones.';
  return SUM.text.split('\n').indexOf(line) !== -1 || false;
}, test.limit.quick);
// The two throughput runs' line went with box v16 (Andy's 120/720 measurement replaces them; cw, goal/G49.40): its check goes with it.

// THE 120/720 MEASUREMENT IN THE README (goal/G49.40, box v16; Andy: "i'm extremely interested in these numbers and degradation curves with
// increasing numbers of nodes"): write() on planted rounds, measure's answer as its test states it (rounds: { divisor, pairs: { '1', '2',
// '3' }, mesh: { '3', '4', '5', '6' } }, each { nodes, senders, perSender, perPeer, posts, slowest, fastest, average, refused }). Each round
// has a line of its own naming its pairs or its nodes and carrying its slowest, fastest and average request, and the seven lines run in
// round order, group 1 then group 2, so the curve reads down the page. The words around the figures are not judged; the figures are whole
// milliseconds below 1000, each planted once, so a line is known by them.
const ROUND = function (nodes, senders, perPeer, slowest, fastest, average) { return { nodes: nodes, senders: senders, perSender: 60, perPeer: perPeer, posts: 60 * senders, slowest: slowest, fastest: fastest, average: average, refused: 0 }; };
const ROUNDS = { divisor: 12,
  pairs: { 1: ROUND(2, 1, 60, 411, 101, 201), 2: Object.assign(ROUND(4, 2, 60, 422, 102, 212), { refused: 7 }), 3: ROUND(6, 3, 60, 433, 103, 223) },
  mesh: { 3: ROUND(3, 3, 30, 544, 104, 234), 4: ROUND(4, 4, 20, 655, 105, 245), 5: ROUND(5, 5, 15, 766, 106, 256), 6: ROUND(6, 6, 12, 877, 107, 267) } };
// Each round's whole run time, planted before the README is written (the checks run as they are met).
const TOTAL_MS = { pairs: { 1: 12340, 2: 23450, 3: 34560 }, mesh: { 3: 45670, 4: 56780, 5: 67890, 6: 78910 } };
Object.keys(TOTAL_MS).forEach(function (g) { Object.keys(TOTAL_MS[g]).forEach(function (k) { ROUNDS[g][k].runtime = TOTAL_MS[g][k]; }); });
// Each round's queue wait and flight (Andy: "yes, lets extract high-quality info."), averages planted once each, whole ms no other
// figure of the table holds: waits 71 to 77, flights 81 to 87, in round order.
const PARTS = [['pairs', '1'], ['pairs', '2'], ['pairs', '3'], ['mesh', '3'], ['mesh', '4'], ['mesh', '5'], ['mesh', '6']];
PARTS.forEach(function (p, i) { ROUNDS[p[0]][p[1]].wait = 71 + i; ROUNDS[p[0]][p[1]].flight = 81 + i; });
// The relay's processor time per request (Andy: "do it. i wonder."): 1.1 to 1.6 ms, the 6-node round 2.5 ms, so one full core carries
// 1000 / 2.5 = 400 requests a second; figures no other cell holds.
const RELAY_CPU = [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.5];
PARTS.forEach(function (p, i) { ROUNDS[p[0]][p[1]].relay = RELAY_CPU[i]; });
const ORDER = [['pairs', '1', /\b1 pair\b/], ['pairs', '2', /\b2 pairs\b/], ['pairs', '3', /\b3 pairs\b/], ['mesh', '3', /\b3 nodes\b/], ['mesh', '4', /\b4 nodes\b/], ['mesh', '5', /\b5 nodes\b/], ['mesh', '6', /\b6 nodes\b/]];
const RD = { lines: null };
const hasFig = function (line, n) { return new RegExp('(^|[^0-9.,])' + n + '([^0-9.,]|$)').test(line); };
const lineOf = function (lines, r) { return lines.findIndex(function (l) { return hasFig(l, r.slowest) && hasFig(l, r.fastest) && hasFig(l, r.average); }); };
test.run('write gives each round of group 1 a line naming its pairs with its slowest, fastest and average request', 0.2, function () {
  if (!R) return false;
  const out = path.join(ownTemp('rounds'), 'wsl');
  fs.mkdirSync(out, { recursive: true });
  const summary = Object.assign({}, R.summaryOf(CAP), { nodeAtRestMB: 60, loop: { median: 1, max: 2 }, relayed: { median: 3, max: 4, crypto: 1 }, rounds: ROUNDS });
  try { R.write(out, 'wsl', { at: new Date('2026-12-01T10:00:00Z'), commit: 'abcdef1234567', summary: summary, details: [] }); } catch (e) { return false; }
  try { RD.lines = fs.readFileSync(path.join(out, 'README.md'), 'utf8').split('\n'); } catch (e) { return false; }
  return ORDER.slice(0, 3).every(function (o) { const i = lineOf(RD.lines, ROUNDS[o[0]][o[1]]); return i !== -1 && o[2].test(RD.lines[i]); }) || false;
}, test.limit.quick);
test.run('write gives each round of group 2 a line naming its nodes with its slowest, fastest and average request', 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.slice(3).every(function (o) { const i = lineOf(RD.lines, ROUNDS[o[0]][o[1]]); return i !== -1 && o[2].test(RD.lines[i]); }) || false;
}, test.limit.quick);
test.run('the seven round lines run in round order, group 1 by its pairs then group 2 by its nodes, so the curve reads down the page', 0.2, function () {
  if (!RD.lines) return false;
  const at = ORDER.map(function (o) { return lineOf(RD.lines, ROUNDS[o[0]][o[1]]); });
  return (at.every(function (i) { return i !== -1; }) && at.every(function (i, k) { return k === 0 || i > at[k - 1]; })) || false;
}, test.limit.quick);
// REDS AND GREENS MARKED WITH GLYPHS (goal/G49.40; Andy: "i like red and green marked with glyphs, because those draw the eye to the
// faults", then "go"): a round with refused posts starts with ❌ and shows its refused count as ❌ <n>; a round with none starts with ✅.
// The planted 2-pairs round has 7 refused, the others none.
const cellsOf = function (l) { return String(l).replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); }); };
const roundRow = function (g, k) { const i = RD.lines ? lineOf(RD.lines, ROUNDS[g][k]) : -1; return i === -1 ? null : cellsOf(RD.lines[i]); };
test.run('a round with refused posts starts its row with ❌', 0.2, function () {
  const c = roundRow('pairs', '2');
  return (!!c && /^❌ /.test(c[0])) || false;
}, test.limit.quick);
test.run('a round with refused posts shows its refused count as ❌ <n>', 0.2, function () {
  const c = roundRow('pairs', '2');
  return (!!c && c[c.length - 1] === '❌ 7') || false;
}, test.limit.quick);
test.run('a round with no refused post starts its row with ✅', 0.2, function () {
  const c = roundRow('mesh', '4');
  return (!!c && /^✅ /.test(c[0])) || false;
}, test.limit.quick);
test.run('a round with no refused post shows its refused count as a plain 0', 0.2, function () {
  const c = roundRow('mesh', '4');
  return (!!c && c[c.length - 1] === '0') || false;
}, test.limit.quick);
// THE TWO MISSING COLUMNS, AND ONE-WORD HEADINGS (goal/G49.40; Andy: "the two missing columns in the table, total requests and total
// runtime, and shorten the columns headings to one word."): each round's row carries its requests in all (posts) and its whole run time
// (ms, given here in whole milliseconds and planted once each, read as written or in seconds to one decimal); every heading is one word.
const shownTime = function (cells, ms) { return cells.some(function (c) { return c.indexOf(String(ms)) !== -1 || c.indexOf(String(Math.round(ms / 100) / 10)) !== -1 || c.indexOf(Number(ms).toLocaleString('en-US')) !== -1; }); };
test.run("each round's row carries its requests in all", 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.every(function (o) { const c = roundRow(o[0], o[1]); const posts = ROUNDS[o[0]][o[1]].posts; return !!c && c.some(function (x) { return x.replace(/[^0-9]/g, '') === String(posts); }); }) || false;
}, test.limit.quick);
test.run("each round's row carries its whole run time", 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.every(function (o) { const c = roundRow(o[0], o[1]); return !!c && shownTime(c, TOTAL_MS[o[0]][o[1]]); }) || false;
}, test.limit.quick);
test.run("every heading of the rounds' table is one word", 0.2, function () {
  if (!RD.lines) return false;
  const first = lineOf(RD.lines, ROUNDS.pairs['1']);
  let h = first - 1;
  while (h >= 0 && /^\s*\|[\s:|-]+\|\s*$/.test(RD.lines[h])) h -= 1;
  if (h < 0 || !/^\s*\|/.test(RD.lines[h])) return false;
  const heads = cellsOf(RD.lines[h]);
  return (heads.length > 1 && heads.every(function (x) { return /^\S+$/.test(x); })) || false;
}, test.limit.quick);
// WHAT EACH COLUMN MEANS, IN FINE PRINT BELOW THE TABLE (goal/G49.40; Andy: "annotate the meanings of columns in fine-print below
// table?"): after the table's last row, before the next heading, every heading is named before the colon of a fine-print line
// that says more after it (several headings may share one line, cw's "Slowest, Fastest, Average: ..."). How it is made small is not judged.
const legendOf = function (lines) {
  const first = lineOf(lines, ROUNDS.pairs['1']);
  let h = first - 1;
  while (h >= 0 && /^\s*\|[\s:|-]+\|\s*$/.test(lines[h])) h -= 1;
  if (first < 0 || h < 0) return null;
  let end = first;
  while (end < lines.length && /^\s*\|/.test(lines[end])) end += 1;
  const below = [];
  for (let i = end; i < lines.length && !/^#/.test(lines[i]); i++) below.push(lines[i]);
  return { heads: cellsOf(lines[h]), below: below };
};
test.run("below the rounds' table, each heading has a line of fine print saying what it means", 0.2, function () {
  if (!RD.lines) return false;
  const L = legendOf(RD.lines);
  if (!L || !L.heads.length) return false;
  const plain = function (s) { return String(s).replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').trim(); };
  return L.heads.every(function (word) {
    return L.below.some(function (l) { const p = plain(l).replace(/^[-•·\s]+/, ''); const head = p.split(':')[0]; return p.indexOf(':') !== -1 && head.split(/\s*,\s*/).indexOf(word) !== -1 && p.length > head.length + 3; });
  }) || false;
}, test.limit.quick);
// WHERE A REQUEST WAITS, IN THE TABLE (Andy: "yes, lets extract high-quality info."): each round's row shows its average queue wait and its
// average flight, under one-word headings as every other column.
const cellHas = function (cells, n) { return cells.some(function (c) { return hasFig(c, n); }); };
test.run("each round's row shows its average queue wait", 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.every(function (o) { const c = roundRow(o[0], o[1]); return !!c && cellHas(c, ROUNDS[o[0]][o[1]].wait); }) || false;
}, test.limit.quick);
test.run("each round's row shows its average flight", 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.every(function (o) { const c = roundRow(o[0], o[1]); return !!c && cellHas(c, ROUNDS[o[0]][o[1]].flight); }) || false;
}, test.limit.quick);
// THE RELAY'S PROCESSOR TIME, AND WHAT A CORE CARRIES (goal/G49.40; Andy: "do it. i wonder.", on cw's proposal: "The table gets one
// column, the relay's processor time per request in milliseconds, and the Summary one line, the requests a second one relay could
// carry with a full core on that machine."): each row shows its relay (600e0b310); the column's heading is one word and has its fine print (the
// two checks above judge every heading); the Summary names 1000 / relay of the round with the most senders, the 6-node one.
test.run("each round's row shows the relay's processor time per request", 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.every(function (o) { const c = roundRow(o[0], o[1]); return !!c && cellHas(c, ROUNDS[o[0]][o[1]].relay); }) || false;
}, test.limit.quick);
test.run('the rounds table has one column more than the ten before, for the relay processor time', 0.2, function () {
  if (!RD.lines) return false;
  const L = legendOf(RD.lines);
  return (!!L && L.heads.length === 11) || false;
}, test.limit.quick);
test.run('the Summary names the requests a second one relay carries on a full core, 1000 / its processor ms per request of the 6-node round', 0.2, function () {
  if (!RD.lines) return false;
  const at = RD.lines.indexOf('## Summary');
  if (at < 0) return false;
  let end = at + 1;
  while (end < RD.lines.length && !/^## /.test(RD.lines[end])) end += 1;
  const want = Math.round(1000 / ROUNDS.mesh['6'].relay);
  return RD.lines.slice(at + 1, end).some(function (l) { return /^\s*-\s/.test(l) && hasFig(l.replace(/,/g, ''), want); }) || false;
}, test.limit.quick);

// write's README is judged where publishData writes it, in ./publishData.js (goal/G47.1, box v170: the platform's README,
// its title, the machine, Summary and Details in that order); its old layout (the agent's name, Machine Description,
// Measurements, Studies) went with that box.
test.run('the machine\'s platform, arch and OS are this process\'s', 0.2, function () {
  if (!R) return false;
  fs.rmSync(TMP, { recursive: true, force: true });
  // machineOf: this machine now
  m = R.machineOf();
  return (m.platform === process.platform && m.arch === process.arch && m.os === os.type() + ' ' + os.release()) ? true : false;
}, test.limit.quick);
test.run('the machine carries its total RAM, and the RAM used within it', 0.2, function () {
  if (!R) return false;
  return (m.totalRamBytes === os.totalmem() && m.usedRamBytes > 0 && m.usedRamBytes <= m.totalRamBytes) ? true : false;
}, test.limit.quick);
test.run('the machine names node.js by its version and its path', 0.2, function () {
  if (!R) return false;
  return (m.node.version === process.version && m.node.path === process.execPath) ? true : false;
}, test.limit.quick);
test.run('the machine carries a count of SpiritOS node processes', 0.2, function () {
  if (!R) return false;
  return (Number.isInteger(m.spiritNodes) && m.spiritNodes >= 0) ? true : false;
}, test.limit.quick);
test.run('the machine carries when it was asked', 0.2, function () {
  if (!R) return false;
  return (!isNaN(Date.parse(m.at)) && Math.abs(Date.now() - Date.parse(m.at)) < 60000) ? true : false;
}, test.limit.quick);
