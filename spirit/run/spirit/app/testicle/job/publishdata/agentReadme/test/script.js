'use strict';


const S = require('../../../../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/testicle/job/publishdata/test/agentReadme/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/testicle/job/publishdata/test/agentReadme'), { recursive: true, force: true }); } catch (e) {  } });
const FILE = path.join(__dirname, '..', 'script.js');
const TMP = ownTemp('agentReadme');
const limits = S.requireScript('spirit/limits/script.js');

const MB = 1048576;

const CAP = { relayAtRestRss: 100 * MB, perReachablePeerBytes: 2048, measuredAt: Date.UTC(2026, 9, 26, 8, 0, 0), commit: 'abcdef1234567' };

test.after(function () { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {  } });
let R, s, less, noWhen, m;
test.run('its scratch folder lies outside the run folder, so it makes no folder at the run root', 0.2, function () {
  const rel = path.relative(RUN, TMP);
  return (/^\.\.([\\/]|$)/.test(rel) || path.isAbsolute(rel)) || false;
}, test.limit.quick);
test.run('it exports write, summaryOf and machineOf', 0.2, function () {
  R = null;
  try { R = require(FILE); } catch (e) { return false; }
  return (R && typeof R.write === 'function' && typeof R.summaryOf === 'function' && typeof R.machineOf === 'function') ? true : false;
}, test.limit.quick);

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
test.run('when, left out, is 0, and commit an empty string', 0.2, function () {
  if (!R) return false;
  noWhen = R.summaryOf({ relayAtRestRss: 10 * MB });
  return (noWhen && noWhen.measuredAt === 0 && noWhen.commit === '') ? true : false;
}, test.limit.quick);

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

const ROUND = function (nodes, senders, perPeer, slowest, fastest, average) { return { nodes: nodes, senders: senders, perSender: 60, perPeer: perPeer, posts: 60 * senders, slowest: slowest, fastest: fastest, average: average, refused: 0 }; };
const ROUNDS = { divisor: 12,
  pairs: { 1: ROUND(2, 1, 60, 411, 101, 201), 2: Object.assign(ROUND(4, 2, 60, 422, 102, 212), { refused: 7 }), 3: ROUND(6, 3, 60, 433, 103, 223) },
  mesh: { 3: ROUND(3, 3, 30, 544, 104, 234), 4: ROUND(4, 4, 20, 655, 105, 245), 5: ROUND(5, 5, 15, 766, 106, 256), 6: ROUND(6, 6, 12, 877, 107, 267) } };
const TOTAL_MS = { pairs: { 1: 12340, 2: 23450, 3: 34560 }, mesh: { 3: 45670, 4: 56780, 5: 67890, 6: 78910 } };
Object.keys(TOTAL_MS).forEach(function (g) { Object.keys(TOTAL_MS[g]).forEach(function (k) { ROUNDS[g][k].runtime = TOTAL_MS[g][k]; }); });
const PARTS = [['pairs', '1'], ['pairs', '2'], ['pairs', '3'], ['mesh', '3'], ['mesh', '4'], ['mesh', '5'], ['mesh', '6']];
PARTS.forEach(function (p, i) { ROUNDS[p[0]][p[1]].wait = 71 + i; ROUNDS[p[0]][p[1]].flight = 81 + i; });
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
const cellHas = function (cells, n) { return cells.some(function (c) { return hasFig(c, n); }); };
test.run("each round's row shows its average queue wait", 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.every(function (o) { const c = roundRow(o[0], o[1]); return !!c && cellHas(c, ROUNDS[o[0]][o[1]].wait); }) || false;
}, test.limit.quick);
test.run("each round's row shows its average flight", 0.2, function () {
  if (!RD.lines) return false;
  return ORDER.every(function (o) { const c = roundRow(o[0], o[1]); return !!c && cellHas(c, ROUNDS[o[0]][o[1]].flight); }) || false;
}, test.limit.quick);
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

test.run('the machine\'s platform, arch and OS are this process\'s', 0.2, function () {
  if (!R) return false;
  fs.rmSync(TMP, { recursive: true, force: true });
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
  return (Number.isInteger(m.at) && Math.abs(Date.now() - m.at) < 60000) ? true : false;
}, test.limit.quick);
test.run('listOf links every platform it is given, each once, sorted by name, whatever the system calls itself', 0.2, function () {
  if (!R) return false;
  const want = ['# Measurements exists for the following platforms', '', '- [debian-arm64](debian-arm64/README.md)', '- [fedora](fedora/README.md)', '- [freebsd](freebsd/README.md)', '- [opensuse-tumbleweed](opensuse-tumbleweed/README.md)', '- [ubuntu](ubuntu/README.md)', '- [windows](windows/README.md)', '- [wsl](wsl/README.md)', ''].join('\n');
  return R.listOf(['wsl', 'fedora', 'windows', 'opensuse-tumbleweed', 'ubuntu', 'freebsd', 'debian-arm64', 'fedora', '', 'README.md'.toUpperCase()]) === want || false;
}, test.limit.quick);
