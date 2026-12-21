'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const S = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/nodeStore/' + name + tempAsked); }
const nodeStore = S.requireScript('spirit/nodeStore/script.js');
const { DatabaseSync } = require('node:sqlite');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

const TMP = ownTemp('spirit-nodestore-');
let homes = 0;
function home() { homes += 1; return path.join(TMP, 'h' + homes); }
const DAY = 24 * 60 * 60 * 1000;
const W = {};

test.run('the store is available where node:sqlite loads', 0.2, function () {
  return nodeStore.available() === true || false;
}, test.limit.quick);
test.run('the file is spirit/state/node.db under the home, and the cap is 16 MB', 0.4, function () {
  return (nodeStore.dbPath('/x') === path.join('/x', 'spirit', 'state', 'node.db') &&
    nodeStore.MAX_DB_BYTES === 16 * 1024 * 1024) || false;
}, test.limit.quick);
test.run('opening a new home makes its state folder and its node.db', 0.2, function () {
  W.h = home();
  W.s = nodeStore.open(W.h);
  return (W.s.path === nodeStore.dbPath(W.h) && fs.existsSync(W.s.path)) || false;
}, test.limit.quick);
test.run('a second open of the same home, spelled another way, is the same store', 0.4, function () {
  return nodeStore.open(path.join(W.h, '.', 'spirit', '..')) === W.s || false;
}, test.limit.quick);
test.run('the file is in write-ahead mode, with incremental vacuum', 0.4, function () {
  W.s.contact.set('JOURNAL', { keep: true });
  const peek = new DatabaseSync(W.s.path);
  const jm = String(peek.prepare('PRAGMA journal_mode').get().journal_mode).toLowerCase();
  const av = peek.prepare('PRAGMA auto_vacuum').get().auto_vacuum;
  peek.close();
  return (jm === 'wal' && av === 2) || false;
}, test.limit.quick);
test.run('a single write does not wait for the disk: 200 writes average under 1 ms', 0.4, function () {
  const s = nodeStore.open(home());
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < 200; i += 1) s.contact.set('SYNC' + i, { keep: true });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 200;
  s.close();
  return ms < 1 || false;
}, test.limit.slow, { why: 'it times 200 single writes, each its own commit' });
test.run('a queue row written by a process killed at once is there when the store is opened again', 0.8, function () {
  const h = home();
  const child = path.join(TMP, 'crash' + homes + '.js');
  fs.writeFileSync(child, "'use strict';\nconst S = require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");\n" +
    "const s = S.requireScript('spirit/nodeStore/script.js').open(" + JSON.stringify(h) + ");\n" +
    "s.queue.put({ hash: 'crashrow', body: 'b' });\nprocess.kill(process.pid, 'SIGKILL');\n");
  const r = childNode.run({ args: [child], cwd: RUN, limitMs: 30000 });
  const s = nodeStore.open(h);
  const there = s.queue.all().some(function (q) { return q.hash === 'crashrow'; });
  s.close();
  return (((r.exitCode === -1 && r.ended === 'exit') || (process.platform === 'win32' && r.exitCode === 1)) && there) || false;
}, test.limit.slow, { why: 'it starts a process that writes a row and kills itself' });
const onDisc = function (dbFile, text) {
  return ['', '-wal', '-shm'].some(function (x) { try { return fs.readFileSync(dbFile + x).includes(text); } catch (e) { return false; } });
};
test.run('a forgotten row\'s text leaves the disc, not only the index: node.db and its write-ahead files', 0.8, function () {
  const h = home();
  const s = nodeStore.open(h);
  s.contact.set('SECRETKEY', { myLabel: 'ZQXJVW-a-name-that-must-go' });
  const before = onDisc(s.path, 'ZQXJVW-a-name-that-must-go');
  s.contact.forget('SECRETKEY');
  s.close();
  const after = onDisc(nodeStore.dbPath(h), 'ZQXJVW-a-name-that-must-go');
  return (before === true && after === false) || false;
}, test.limit.quick);
test.run('after close the home opens as a new store with every row still there, and closing twice does no harm', 0.8, function () {
  W.s.contact.put('PERSIST', { label: 'Persisted', seen: 5 });
  W.s.close();
  W.s.close();
  const again = nodeStore.open(W.h);
  const ok = again !== W.s && (again.contact.get('PERSIST') || {}).label === 'Persisted' && !!(again.contact.get('JOURNAL') || {}).keep;
  W.s = again;
  return ok || false;
}, test.limit.quick);

test.run('a put makes the row and answers it as it reads', 0.4, function () {
  const r = W.s.contact.put('A', { label: 'Alice?', labelRank: 3, seen: 1000 }) || {};
  return (r.publicKey === 'A' && r.label === 'Alice?' && r.labelRank === 3 && r.labelAt === 1000 &&
    r.firstSeen === 1000 && r.lastSeen === 1000 && r.present === null && r.relay === false && r.keep === false &&
    r.myLabel === '' && r.card === '' && r.url === '') || false;
}, test.limit.quick);
test.run('a surer label replaces the one held, with its rank and time', 0.4, function () {
  const r = W.s.contact.put('A', { label: 'Alice', labelRank: 1, seen: 2000 }) || {};
  return (r.label === 'Alice' && r.labelRank === 1 && r.labelAt === 2000) || false;
}, test.limit.quick);
test.run('a less sure label does not replace it, though lastSeen moves', 0.4, function () {
  const r = W.s.contact.put('A', { label: 'Mallory', labelRank: 2, seen: 3000 }) || {};
  return (r.label === 'Alice' && r.labelRank === 1 && r.labelAt === 2000 && r.lastSeen === 3000) || false;
}, test.limit.quick);
test.run('an equally sure label that came later replaces it', 0.4, function () {
  const r = W.s.contact.put('A', { label: 'Alice B', labelRank: 1, seen: 3500 }) || {};
  return (r.label === 'Alice B' && r.labelAt === 3500) || false;
}, test.limit.quick);
test.run('a put with no label keeps the label held', 0.4, function () {
  const r = W.s.contact.put('A', { seen: 3600 }) || {};
  return (r.label === 'Alice B' && r.labelRank === 1) || false;
}, test.limit.quick);
test.run('firstSeen is written once and lastSeen every time', 0.4, function () {
  const r = W.s.contact.put('A', { seen: 4000 }) || {};
  return (r.firstSeen === 1000 && r.lastSeen === 4000) || false;
}, test.limit.quick);
test.run('presence said true, then false, is stored as said', 0.4, function () {
  const t = (W.s.contact.put('A', { present: true, seen: 4100 }) || {}).present;
  const f = (W.s.contact.put('A', { present: false, seen: 4200 }) || {}).present;
  return (t === true && f === false) || false;
}, test.limit.quick);
test.run('a caller saying nothing of presence leaves it as it was', 0.8, function () {
  W.s.contact.put('A', { present: true, seen: 4300 });
  const r = W.s.contact.put('A', { seen: 4400 }) || {};
  return r.present === true || false;
}, test.limit.quick);
test.run('a put marks a row a relay, and a later put that does not say so leaves it a relay', 0.4, function () {
  const a = (W.s.contact.put('R', { relay: true, seen: 10 }) || {}).relay;
  const b = (W.s.contact.put('R', { relay: false, seen: 11 }) || {}).relay;
  return (a === true && b === true) || false;
}, test.limit.quick);
test.run('get answers null for an unknown key and for none', 0.4, function () {
  return (W.s.contact.get('NOBODY') === null && W.s.contact.get(null) === null) || false;
}, test.limit.quick);

test.run('set makes a row nobody has seen, dates 0 and presence unknown, with the fields given', 0.4, function () {
  const r = W.s.contact.set('C', { keep: true, myLabel: 'Carol', card: 'card-text', face: 'carol' }) || {};
  return (r.keep === true && r.myLabel === 'Carol' && r.card === 'card-text' && r.face === 'carol' &&
    r.firstSeen === 0 && r.lastSeen === 0 && r.present === null && r.label === '') || false;
}, test.limit.quick);
test.run('set leaves the fields it is not given alone', 0.4, function () {
  const r = W.s.contact.set('C', { blocked: true }) || {};
  return (r.keep === true && r.blocked === true && r.myLabel === 'Carol' && r.card === 'card-text') || false;
}, test.limit.quick);
test.run('set writes a flag only from a boolean and a text only from a string', 0.4, function () {
  const r = W.s.contact.set('C', { keep: 'no', blocked: 0, myLabel: 7, card: null }) || {};
  return (r.keep === true && r.blocked === true && r.myLabel === 'Carol' && r.card === 'card-text') || false;
}, test.limit.quick);
test.run('set takes a flag away when given false', 0.4, function () {
  return (W.s.contact.set('C', { blocked: false }) || {}).blocked === false || false;
}, test.limit.quick);
test.run('set writes firstSeen only on a row that has none', 0.4, function () {
  const a = (W.s.contact.set('C', { firstSeen: 777 }) || {}).firstSeen;
  const b = (W.s.contact.set('C', { firstSeen: 888 }) || {}).firstSeen;
  const c = (W.s.contact.set('A', { firstSeen: 5 }) || {}).firstSeen;
  return (a === 777 && b === 777 && c === 1000) || false;
}, test.limit.quick);
test.run('set refuses an empty or blank key and makes no row', 0.4, function () {
  const n = W.s.contact.size();
  return (W.s.contact.set('', { keep: true }) === null && W.s.contact.set('   ', { keep: true }) === null &&
    W.s.contact.size() === n) || false;
}, test.limit.quick);

test.run('flagged answers every row with that flag, newest first, and nothing for an unknown flag', 0.4, function () {
  W.s.contact.put('M1', { seen: 100 }); W.s.contact.set('M1', { mine: true });
  W.s.contact.put('M2', { seen: 200 }); W.s.contact.set('M2', { mine: true });
  const keys = W.s.contact.flagged('mine').map(function (r) { return r.publicKey; });
  return (keys.join(',') === 'M2,M1' && W.s.contact.flagged('nope').length === 0) || false;
}, test.limit.quick);
test.run('listed is the kept and the owned, each once, and nobody else', 0.4, function () {
  W.s.contact.set('M1', { keep: true });
  const keys = W.s.contact.listed().map(function (r) { return r.publicKey; }).sort();
  return keys.join(',') === 'C,JOURNAL,M1,M2' || false;
}, test.limit.quick);
test.run('byUrl finds the relay row holding that address, and nobody for an unknown or empty one', 0.4, function () {
  W.s.contact.set('R', { url: 'wss://relay.example' });
  return ((W.s.contact.byUrl('wss://relay.example') || {}).publicKey === 'R' && W.s.contact.byUrl('wss://other.example') === null &&
    W.s.contact.byUrl('') === null) || false;
}, test.limit.quick);
test.run('forget deletes the row and says whether there was one', 0.4, function () {
  const n = W.s.contact.size();
  const a = W.s.contact.forget('M2');
  const b = W.s.contact.forget('M2');
  return (a === true && b === false && W.s.contact.size() === n - 1 && W.s.contact.get('M2') === null) || false;
}, test.limit.quick);

test.run('a listener hears a changed row as it now reads', 0.4, function () {
  W.heard = [];
  W.stop = W.s.contact.onChange(function (r) { W.heard.push(r); });
  W.s.contact.set('C', { myLabel: 'Carol C' });
  return (W.heard.length === 1 && W.heard[0].publicKey === 'C' && W.heard[0].myLabel === 'Carol C' && W.heard[0].keep === true) || false;
}, test.limit.quick);
test.run('a write that changes nothing is not heard', 0.4, function () {
  W.s.contact.set('C', { myLabel: 'Carol C' });
  return W.heard.length === 1 || false;
}, test.limit.quick);
test.run('a forgotten row is heard as gone', 0.4, function () {
  W.s.contact.forget('M1');
  const last = W.heard[W.heard.length - 1] || {};
  return (W.heard.length === 2 && last.publicKey === 'M1' && last.gone === true) || false;
}, test.limit.quick);
test.run('a listener that throws stops neither the write nor the next listener', 0.4, function () {
  const stopBad = W.s.contact.onChange(function () { throw new Error('x'); });
  let second = 0;
  const stopGood = W.s.contact.onChange(function () { second += 1; });
  W.s.contact.put('L', { label: 'L', seen: 9 });
  stopBad(); stopGood();
  return ((W.s.contact.get('L') || {}).label === 'L' && second === 1) || false;
}, test.limit.quick);
test.run('the function onChange answers stops it, and a non-function is refused', 0.4, function () {
  W.stop();
  const n = W.heard.length;
  W.s.contact.set('C', { myLabel: 'Carol D' });
  const noop = W.s.contact.onChange('not a function');
  return (W.heard.length === n && typeof noop === 'function') || false;
}, test.limit.quick);

test.run('a store of unflagged, ignored, kept and owned rows is set up for shedding', 0.2, function () {
  W.sh = nodeStore.open(home());
  const pad = new Array(400).join('x');
  for (let i = 0; i < 20; i += 1) { W.sh.contact.put('IGN' + i, { label: 'i' + pad, seen: 1 + i }); W.sh.contact.set('IGN' + i, { ignored: true }); }
  for (let i = 0; i < 200; i += 1) W.sh.contact.put('U' + i, { label: 'u' + pad, seen: 1000 + i });
  for (let i = 0; i < 5; i += 1) { W.sh.contact.put('K' + i, { label: 'k' + pad, seen: 1 + i }); W.sh.contact.set('K' + i, { keep: true }); }
  for (let i = 0; i < 5; i += 1) { W.sh.contact.put('O' + i, { label: 'o' + pad, seen: 1 + i }); W.sh.contact.set('O' + i, { mine: true }); }
  W.full = W.sh.contact.bytes();
  return (W.sh.contact.size() === 230 && W.sh.contact.sheddable() === 220 && W.full > 0 && W.sh.contact.fileBytes() >= W.full) || false;
}, test.limit.slow, { why: 'it writes 230 rows and flags 30 of them' });
test.run('a cap of 0 or one already met sheds nothing', 0.4, function () {
  return (W.sh.contact.sweepToBytes(0) === 0 && W.sh.contact.sweepToBytes(-5) === 0 && W.sh.contact.sweepToBytes(W.full) === 0 &&
    W.sh.contact.size() === 230) || false;
}, test.limit.quick);
test.run('a sweep to half sheds the oldest unflagged rows first and leaves every ignored one while unflagged are left', 0.4, function () {
  const gone = W.sh.contact.sweepToBytes(Math.floor(W.full / 2));
  let left = 0;
  let oldestLeft = Infinity;
  let newestGone = -1;
  for (let i = 0; i < 200; i += 1) {
    if (W.sh.contact.get('U' + i)) { left += 1; oldestLeft = Math.min(oldestLeft, i); } else newestGone = Math.max(newestGone, i);
  }
  let ign = 0;
  for (let i = 0; i < 20; i += 1) if (W.sh.contact.get('IGN' + i)) ign += 1;
  return (gone > 0 && left > 0 && ign === 20 && newestGone < oldestLeft && W.sh.contact.bytes() <= Math.floor(W.full / 2)) || false;
}, test.limit.quick);
test.run('a sweep to nothing sheds every unflagged and ignored row and never a kept or owned one', 0.8, function () {
  W.sh.contact.sweepToBytes(1);
  let kept = 0;
  for (let i = 0; i < 5; i += 1) { if (W.sh.contact.get('K' + i)) kept += 1; if (W.sh.contact.get('O' + i)) kept += 1; }
  return (W.sh.contact.sheddable() === 0 && kept === 10 && W.sh.contact.size() === 10) || false;
}, test.limit.quick);
test.run('clear empties the table and answers how many went', 0.4, function () {
  return (W.sh.contact.clear() === 10 && W.sh.contact.size() === 0 && W.sh.contact.clear() === 0) || false;
}, test.limit.quick);

test.run('a log row reads back exactly as written, types and unnamed fields kept', 0.8, function () {
  W.t = nodeStore.open(home());
  const a = W.t.traffic.add({ at: 1577836800000, dir: 'out', kind: 'peer', hash: 'h1', status: 200, owner: true,
    ms: 0, why: 'w', custom: { deep: [1, 2] }, other: 'x' });
  const b = W.t.traffic.add({ at: 1577836801000, status: 'not a number', owner: false, bytes: 12 });
  const all = W.t.traffic.all();
  const r0 = all[0] || {};
  const r1 = all[1] || {};
  return (b > a && all.length === 2 && r0.status === 200 && r0.owner === true && r0.ms === 0 && r0.why === 'w' &&
    JSON.stringify(r0.custom) === '{"deep":[1,2]}' && r0.other === 'x' && r0.payload === undefined &&
    r1.status === 'not a number' && r1.owner === false && r1.bytes === 12) || false;
}, test.limit.quick);
test.run('a null log row is an empty row', 0.4, function () {
  const n = W.t.traffic.count();
  W.t.traffic.add(null);
  const last = W.t.traffic.all()[n] || null;
  return (W.t.traffic.count() === n + 1 && last && Object.keys(last).length === 0) || false;
}, test.limit.quick);
test.run('byHash answers the rows of that hash, and none for an empty hash', 0.4, function () {
  W.t.traffic.add({ at: 1577836802000, hash: 'h1', dir: 'in' });
  W.t.traffic.add({ at: 1577836803000, hash: '' });
  return (W.t.traffic.byHash('h1').length === 2 && W.t.traffic.byHash('').length === 0 && W.t.traffic.byHash(null).length === 0) || false;
}, test.limit.quick);
test.run('arrivals answers only delivered rows that came in, after a time, at most the limit', 0.4, function () {
  W.t.traffic.add({ at: 1583020801000, dir: 'in', outcome: 'delivered', hash: 'd1' });
  W.t.traffic.add({ at: 1583020802000, dir: 'out', outcome: 'delivered', hash: 'd2' });
  W.t.traffic.add({ at: 1583020803000, dir: 'in', outcome: 'refused', hash: 'd3' });
  W.t.traffic.add({ at: 1583020804000, dir: 'in', outcome: 'delivered', hash: 'd4' });
  const all = W.t.traffic.arrivals(0, 10).map(function (r) { return r.hash; }).join(',');
  const one = W.t.traffic.arrivals(1583020801000, 1).map(function (r) { return r.hash; }).join(',');
  return (all === 'd1,d4' && one === 'd4') || false;
}, test.limit.quick);
test.run('untaken answers the last day\'s delivered arrivals with no taken mark, oldest first', 0.4, function () {
  const now = Date.now();
  const iso = function (ms) { return ms; };
  W.t.traffic.add({ at: iso(now - 2 * DAY), dir: 'in', outcome: 'delivered', hash: 'old' });
  W.t.traffic.add({ at: iso(now - 2000), dir: 'in', outcome: 'delivered', hash: 'u2' });
  W.t.traffic.add({ at: iso(now - 3000), dir: 'in', outcome: 'delivered', hash: 'u1' });
  W.t.traffic.add({ at: iso(now - 1000), dir: 'in', outcome: 'delivered', hash: 'tk' });
  W.t.traffic.add({ at: iso(now - 500), hash: 'tk', mark: 'taken' });
  return W.t.traffic.untaken().map(function (r) { return r.hash; }).join(',') === 'u1,u2' || false;
}, test.limit.quick);
test.run('lastAt answers the newest stamp, and an empty log none', 0.4, function () {
  const e = nodeStore.open(home());
  const empty = e.traffic.lastAt();
  e.traffic.add({ at: 1609459200000 });
  e.traffic.add({ at: 1577836800000 });
  const ok = empty === 0 && e.traffic.lastAt() === 1609459200000 && e.traffic.count() === 2 && e.traffic.bytes() > 0;
  e.close();
  return ok || false;
}, test.limit.quick);
test.run('the file never grows past its cap: the oldest log rows go, never the one just written', 0.8, function () {
  const s = nodeStore.open(home());
  const big = new Array(200 * 1024).join('p');
  let over = false;
  let first = 0;
  let last = 0;
  for (let i = 0; i < 110; i += 1) {
    last = s.traffic.add({ at: 1577836800000, hash: 'big' + i, payload: big });
    if (!first) first = last;
    if (s.fileBytes() > nodeStore.MAX_DB_BYTES) over = true;
  }
  const hashes = s.traffic.all().map(function (r) { return r.hash; });
  const count = s.traffic.count();
  const newest = s.traffic.byHash('big109').length;
  s.close();
  W.capHome = path.dirname(s.path);
  return (!over && hashes.indexOf('big0') === -1 && hashes.indexOf('big109') !== -1 && count < 110 &&
    newest === 1 && first === 1) || false;
}, test.limit.slow, { why: 'it writes 22 MB of log rows to a scratch store' });
test.run('after the flood, node.db and its write-ahead files together lie on the disc at or under the cap', 0.8, function () {
  if (!W.capHome) return false;
  const total = ['node.db', 'node.db-wal', 'node.db-shm'].reduce(function (a, f) {
    try { return a + fs.statSync(path.join(W.capHome, f)).size; } catch (e) { return a; }
  }, 0);
  return (total > 0 && total <= nodeStore.MAX_DB_BYTES) || false;
}, test.limit.quick);

test.run('ms takes a number as is, and anything else, a text time too, as 0', 0.4, function () {
  const r = W.s.replay;
  return (r.ms(1234) === 1234 && r.ms('2020-01-01T00:00:00.000Z') === 0 && r.ms('garbage') === 0 &&
    r.ms(null) === 0) || false;
}, test.limit.quick);
test.run('the replay window is one day and the clock skew one hour', 0.4, function () {
  return (W.s.replay.WINDOW_MS === DAY && W.s.replay.SKEW_MS === 60 * 60 * 1000) || false;
}, test.limit.quick);
test.run('a hash is new until remembered, then again', 0.8, function () {
  const now = Date.UTC(2030, 0, 10);
  const a = W.s.replay.seen('rp1', now - 1000, now);
  W.s.replay.remember('rp1', now - 1000);
  const b = W.s.replay.seen('rp1', now - 1000, now);
  return (a === 'new' && b === 'again') || false;
}, test.limit.quick);
test.run('a time past the window is old, past the skew ahead, and no hash old', 0.4, function () {
  const now = Date.UTC(2030, 0, 10);
  const r = W.s.replay;
  return (r.seen('rp2', now - DAY - 1, now) === 'old' && r.seen('rp2', now + r.SKEW_MS + 1, now) === 'ahead' &&
    r.seen('rp2', now + r.SKEW_MS, now) === 'new' && r.seen('', now, now) === 'old') || false;
}, test.limit.quick);
test.run('remembering a hash twice keeps it once, and a sweep drops only what is past the window', 0.4, function () {
  const now = Date.UTC(2030, 0, 10);
  W.s.replay.remember('rp1', now - 5);
  W.s.replay.remember('rpOld', now - DAY - 10);
  const n = W.s.replay.count();
  const gone = W.s.replay.sweep(now);
  return (n === 2 && gone === 1 && W.s.replay.count() === 1 && W.s.replay.seen('rp1', now - 1000, now) === 'again') || false;
}, test.limit.quick);
test.run('a rebuild takes the rows with a hash, skips the rest, and is safe to run twice', 0.4, function () {
  const now = Date.UTC(2030, 0, 10);
  const rows = [{ hash: 'rb1', at: now }, { hash: '', at: now }, null, { at: now }, { hash: 'rb2', at: now }];
  const a = W.s.replay.rebuild(rows);
  const b = W.s.replay.rebuild(rows);
  const c = W.s.replay.rebuild('not rows');
  return (a === 2 && b === 2 && c === 0 && W.s.replay.count() === 3 && W.s.replay.seen('rb2', now, now) === 'again') || false;
}, test.limit.quick);

test.run('a queued row with no seq is given the next after the highest, and all answers them in seq order', 0.4, function () {
  W.q = nodeStore.open(home());
  const a = W.q.queue.put({ hash: 'q1', body: 'b1', relayUrl: 'wss://r', toKey: 'K', kind: 'text', bytes: 2, atWall: 5, untilWall: 9 });
  const b = W.q.queue.put({ hash: 'q2', body: 'b2', seq: 10 });
  const c = W.q.queue.put({ hash: 'q3', body: 'b3' });
  const all = W.q.queue.all();
  return (a === 1 && b === 10 && c === 11 && all.map(function (r) { return r.hash; }).join(',') === 'q1,q2,q3' &&
    all[0].relayUrl === 'wss://r' && all[0].toKey === 'K' && all[0].bytes === 2 && all[0].atWall === 5 && all[0].untilWall === 9) || false;
}, test.limit.quick);
test.run('a second put of the same hash changes only its attempts and untilWall', 0.8, function () {
  W.q.queue.put({ hash: 'q1', body: 'CHANGED', relayUrl: 'wss://other', attempts: 3, untilWall: 99 });
  const r = W.q.queue.all()[0] || {};
  return (W.q.queue.all().length === 3 && r.body === 'b1' && r.relayUrl === 'wss://r' && r.seq === 1 && r.attempts === 3 && r.untilWall === 99) || false;
}, test.limit.quick);
test.run('attempts writes the count, and del says whether the row was there', 0.4, function () {
  W.q.queue.attempts('q2', 7);
  const r = W.q.queue.all().filter(function (x) { return x.hash === 'q2'; })[0] || {};
  return (r.attempts === 7 && W.q.queue.del('q2') === true && W.q.queue.del('q2') === false && W.q.queue.all().length === 2) || false;
}, test.limit.quick);
test.run('a backoff is one row per relay and recipient, a second put replacing it, del taking it', 0.4, function () {
  W.q.backoff.put('wss://r', 'K', 100, 10);
  W.q.backoff.put('wss://r', 'K', 200, 20);
  W.q.backoff.put('wss://r', 'L', 300, 30);
  const all = W.q.backoff.all();
  const k = all.filter(function (x) { return x.toKey === 'K'; })[0] || {};
  W.q.backoff.del('wss://r', 'L');
  return (all.length === 2 && k.untilWall === 200 && k.lastWait === 20 && W.q.backoff.all().length === 1) || false;
}, test.limit.quick);
test.run('reading the backoffs at a time first drops the ones that ran out by then', 0.4, function () {
  W.q.backoff.put('wss://r', 'M', 500, 1);
  const at200 = W.q.backoff.all(200).map(function (x) { return x.toKey; }).join(',');
  return (at200 === 'M' && W.q.backoff.all().length === 1) || false;
}, test.limit.quick);

test.run('a grant under a name writes the name as the row\'s myLabel, and has, paths and knownPath see it', 0.4, function () {
  W.a = nodeStore.open(home());
  W.a.auth.grant('P1', 'fs/read', 'Pat');
  W.a.auth.grant('P1', 'desk/post');
  return (W.a.auth.has('P1', 'fs/read') && !W.a.auth.has('P1', 'fs/write') && W.a.auth.paths('P1').join(',') === 'desk/post,fs/read' &&
    W.a.auth.knownPath('desk/post') && !W.a.auth.knownPath('nope') && (W.a.contact.get('P1') || {}).myLabel === 'Pat') || false;
}, test.limit.quick);
test.run('a grant under a name never overwrites the name the owner gave', 0.8, function () {
  W.a.contact.set('P2', { myLabel: 'Owner name' });
  W.a.auth.grant('P2', 'fs/read', 'Other name');
  return (W.a.contact.get('P2') || {}).myLabel === 'Owner name' || false;
}, test.limit.quick);
test.run('a second grant of the same pair throws and leaves one', 0.4, function () {
  let threw = false;
  try { W.a.auth.grant('P1', 'fs/read', 'Again'); } catch (e) { threw = true; }
  return (threw && W.a.auth.paths('P1').length === 2 && (W.a.contact.get('P1') || {}).myLabel === 'Pat') || false;
}, test.limit.quick);
test.run('label is null with no grant, else myLabel, else the label the ID gave, else nothing', 0.4, function () {
  W.a.contact.put('P3', { label: 'Self named', seen: 1 });
  W.a.auth.grant('P3', 'x');
  W.a.auth.grant('P4', 'x');
  return (W.a.auth.label('NOGRANT') === null && W.a.auth.label('P1') === 'Pat' && W.a.auth.label('P3') === 'Self named' &&
    W.a.auth.label('P4') === '') || false;
}, test.limit.quick);
test.run('all answers the grants with their names', 0.4, function () {
  const all = Array.from(W.a.auth.all());
  return (all.length === 5 &&
    all.every(function (r) { return typeof r.key === 'string' && typeof r.label === 'string' && typeof r.path === 'string'; })) || false;
}, test.limit.quick);
test.run('revoke says whether the grant went', 0.4, function () {
  const a = W.a.auth.revoke('P4', 'x');
  const b = W.a.auth.revoke('P4', 'x');
  return (a === true && b === false) || false;
}, test.limit.quick);

test.run('a bundle is added by owner and label, answered as both and nothing else, and read back in label order', 0.4, function () {
  W.b1 = W.a.bundles.add('node', 'zeta');
  W.b2 = W.a.bundles.add('spirit.app.desk', 'alpha');
  const all = W.a.bundles.all();
  return (JSON.stringify(W.b1) === JSON.stringify({ owner: 'node', label: 'zeta' }) &&
    JSON.stringify(W.a.bundles.get('node', 'zeta')) === JSON.stringify({ owner: 'node', label: 'zeta' }) &&
    all.map(function (r) { return r.label; }).join(',') === 'alpha,zeta' && all[0].owner === 'spirit.app.desk' &&
    W.a.bundles.get('node', 'nope') === null && W.a.bundles.get('spirit.app.desk', 'zeta') === null) || false;
}, test.limit.quick);
test.run('a second bundle of the same owner and label throws: owner and label are its key', 0.4, function () {
  let threw = false;
  try { W.a.bundles.add('node', 'zeta'); } catch (e) { threw = true; }
  return (threw && W.a.bundles.all().length === 2) || false;
}, test.limit.quick);
test.run('entries are added, read and deleted by bundle and path, each answered as owner, label and path', 0.4, function () {
  W.a.entries.add('node', 'zeta', 'spirit.fs');
  W.a.entries.add('node', 'zeta', 'spirit.app.desk.post');
  W.a.entries.add('spirit.app.desk', 'alpha', 'spirit.fs.read');
  const g = W.a.entries.get('node', 'zeta', 'spirit.app.desk.post');
  const del = W.a.entries.del('spirit.app.desk', 'alpha', 'spirit.fs.read');
  return (JSON.stringify(g) === JSON.stringify({ owner: 'node', label: 'zeta', path: 'spirit.app.desk.post' }) &&
    del === true && W.a.entries.get('spirit.app.desk', 'alpha', 'spirit.fs.read') === null &&
    W.a.entries.del('spirit.app.desk', 'alpha', 'spirit.fs.read') === false && W.a.entries.all().length === 2) || false;
}, test.limit.quick);
test.run('a second entry of the same bundle and path throws: bundle and path are its key', 0.4, function () {
  let threw = false;
  try { W.a.entries.add('node', 'zeta', 'spirit.fs'); } catch (e) { threw = true; }
  return (threw && W.a.entries.all().length === 2) || false;
}, test.limit.quick);
test.run('deleting a bundle takes every entry that names it, and no other bundle\'s', 0.8, function () {
  W.a.entries.add('spirit.app.desk', 'alpha', 'spirit.fs.list');
  const gone = W.a.bundles.del('node', 'zeta');
  const left = W.a.entries.all();
  return (gone === true && W.a.bundles.get('node', 'zeta') === null && left.length === 1 && left[0].label === 'alpha' &&
    W.a.bundles.del('node', 'zeta') === false) || false;
}, test.limit.quick);

test.run('a transaction answers what its function answers and keeps its writes', 0.4, function () {
  const out = W.a.transaction(function () { W.a.contact.set('TX1', { keep: true }); return 42; });
  return (out === 42 && !!(W.a.contact.get('TX1') || {}).keep) || false;
}, test.limit.quick);
test.run('a transaction whose function throws keeps none of its writes', 0.8, function () {
  let threw = false;
  try {
    W.a.transaction(function () { W.a.contact.set('TX2', { keep: true }); W.a.auth.grant('TX2', 'p'); throw new Error('x'); });
  } catch (e) { threw = true; }
  return (threw && W.a.contact.get('TX2') === null && !W.a.auth.has('TX2', 'p')) || false;
}, test.limit.quick);

const OLD_KEY = 'MCowBQYDK2VwAyEAoldTableOldTableOldTableOldTableOldTableOld=';
test.run('an old node.db whose contact table lacks a flag column opens', 0.2, function () {
  try {
    W.oldHome = ownTemp('old-');
    fs.mkdirSync(path.join(W.oldHome, 'spirit', 'state'), { recursive: true });
    const first = nodeStore.open(W.oldHome);
    first.contact.set(OLD_KEY, { keep: true, label: 'old' });
    first.close();
    const raw = new DatabaseSync(path.join(W.oldHome, 'spirit', 'state', 'node.db'));
    raw.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'contact' AND sql IS NOT NULL").all()
      .forEach(function (i) { raw.exec('DROP INDEX IF EXISTS "' + i.name + '"'); });
    raw.exec('ALTER TABLE contact DROP COLUMN faceable');
    W.oldLacked = !raw.prepare('PRAGMA table_info(contact)').all().some(function (c) { return c.name === 'faceable'; });
    raw.close();
  } catch (e) { return false; }
  if (!W.oldLacked) return false;
  try { W.old = nodeStore.open(W.oldHome); } catch (e) { W.old = null; }
  return !!W.old || false;
}, test.limit.quick);
test.run('once it opens, the missing column is in contact with 0 on the old row', 0.2, function () {
  if (!W.old) return false;
  const raw = new DatabaseSync(path.join(W.oldHome, 'spirit', 'state', 'node.db'), { readOnly: true });
  let has = false; let value = null;
  try {
    has = raw.prepare('PRAGMA table_info(contact)').all().some(function (c) { return c.name === 'faceable'; });
    const r = has ? raw.prepare('SELECT faceable FROM contact WHERE publicKey = ?').get(OLD_KEY) : null;
    value = r ? r.faceable : null;
  } catch (e) { has = false; } finally { raw.close(); }
  return (has && value === 0) || false;
}, test.limit.quick);
test.run('the old row is kept as it was', 0.2, function () {
  if (!W.old) return false;
  const row = W.old.contact.get(OLD_KEY);
  return (!!row && row.keep === true) || false;
}, test.limit.quick);

test.run('an old node.db\'s provider table gets refuseMultipleRequests at start, no on the old row, the row kept', 0.2, function () {
  let s = null; let raw = null;
  try {
    const at = ownTemp('oldprovider-');
    fs.mkdirSync(path.join(at, 'spirit', 'state'), { recursive: true });
    const file = path.join(at, 'spirit', 'state', 'node.db');
    s = nodeStore.open(at);
    s.providers.add({ id: 'OLDP', icon: 'a', label: 'oldp', url: 'http://127.0.0.1:1/v1', plugin: '', secrets: '{}', unusable: 0, refuseMultipleRequests: 0 });
    s.close();
    s = null;
    raw = new DatabaseSync(file);
    const has = function () { return raw.prepare('PRAGMA table_info(provider)').all().some(function (c) { return c.name === 'refuseMultipleRequests'; }); };
    if (has()) raw.exec('ALTER TABLE provider DROP COLUMN refuseMultipleRequests');
    raw.close();
    raw = null;
    s = nodeStore.open(at);
    const r = s.providers.get('OLDP');
    return (!!r && r.refuseMultipleRequests === 0 && r.label === 'oldp' && r.url === 'http://127.0.0.1:1/v1') || false;
  } catch (e) { return false; } finally { try { if (raw) raw.close(); if (s) s.close(); } catch (e) {  } }
}, test.limit.quick);

test.run('a node.db made when provider and offer rows kept spent and spentSince, NOT NULL, takes a new provider and a new offer at start, the old rows kept', 0.9, function () {
  let s = null; let raw = null;
  try {
    const at = ownTemp('oldspent-');
    fs.mkdirSync(path.join(at, 'spirit', 'state'), { recursive: true });
    const file = path.join(at, 'spirit', 'state', 'node.db');
    raw = new DatabaseSync(file);
    raw.exec("CREATE TABLE provider (id TEXT PRIMARY KEY, icon TEXT NOT NULL, label TEXT NOT NULL, url TEXT NOT NULL, plugin TEXT NOT NULL DEFAULT '', secrets TEXT NOT NULL DEFAULT '{}', unusable INTEGER NOT NULL DEFAULT 0, spent REAL NOT NULL DEFAULT 0, spentSince TEXT NOT NULL)");
    raw.exec("CREATE TABLE offer (id TEXT PRIMARY KEY, api TEXT NOT NULL, provider TEXT NOT NULL, icon TEXT NOT NULL, label TEXT NOT NULL, \"default\" INTEGER NOT NULL DEFAULT 0, settings TEXT NOT NULL DEFAULT '{}', spent REAL NOT NULL DEFAULT 0, spentSince TEXT NOT NULL)");
    raw.exec("INSERT INTO provider (id, icon, label, url, spentSince) VALUES ('OLDP', 'a', 'oldp', 'http://127.0.0.1:1/v1', '2026-01-01')");
    raw.exec("INSERT INTO offer (id, api, provider, icon, label, spentSince) VALUES ('OLDO', 'spirit/api/openaichat', 'OLDP', 'b', 'oldo', '2026-01-01')");
    raw.close();
    raw = null;
    s = nodeStore.open(at);
    s.providers.add({ id: 'NEWP', icon: 'c', label: 'newp', url: 'https://api.anthropic.com/v1', plugin: '', secrets: '{}', unusable: 0, refuseMultipleRequests: 0 });
    s.offers.add({ id: 'NEWO', api: 'spirit/api/openaichat', provider: 'NEWP', icon: 'd', label: 'newo', default: 0, settings: '{}' });
    const p = s.providers.get('OLDP');
    const o = s.offers.get('OLDO');
    return (!!p && p.label === 'oldp' && !!o && o.label === 'oldo' && !!s.providers.get('NEWP') && !!s.offers.get('NEWO')) || false;
  } catch (e) { return false; } finally { try { if (raw) raw.close(); if (s) s.close(); } catch (e) {  } }
}, test.limit.quick);

const C = {};
const peekTables = function (file) {
  const peek = new DatabaseSync(file);
  try {
    const tables = peek.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(function (r) { return r.name; });
    const cols = function (t) { return peek.prepare('PRAGMA table_info(' + t + ')').all(); };
    return { tables: tables, contact: tables.indexOf('contact') !== -1 ? cols('contact') : [], invites: tables.indexOf('invites') !== -1 ? cols('invites') : [] };
  } finally { peek.close(); }
};
const colType = function (cols, name) { const c = cols.filter(function (x) { return x.name === name; })[0]; return c ? String(c.type).toUpperCase() : ''; };
const MEMBER_COLUMNS = ['member', 'claimedAt', 'faceEmail', 'email', 'emailVerified', 'faceLogins'];

test.run('node.db holds the table contact keyed by publicKey, and the old table is gone from a new node.db', 0.8, function () {
  C.h = home();
  try { C.s = nodeStore.open(C.h); } catch (e) { return false; }
  const t = peekTables(C.s.path);
  const pk = t.contact.filter(function (c) { return c.name === 'publicKey'; })[0];
  return (t.tables.indexOf('contact') !== -1 && t.tables.indexOf('seen') === -1 && !!pk && pk.pk === 1) || false;
}, test.limit.quick);
test.run('the store hands contact: a row set by key reads back once, one row per public key', 0.8, function () {
  if (!C.s || !C.s.contact) return false;
  C.s.contact.set('C1KEY', { keep: true, myLabel: 'one' });
  C.s.contact.set('C1KEY', { myLabel: 'one again' });
  const r = C.s.contact.get('C1KEY');
  return (!!r && r.keep === true && r.myLabel === 'one again' && C.s.contact.size() === 1) || false;
}, test.limit.quick);
test.run('contact has the flag member and the columns claimedAt, faceEmail, email, emailVerified and faceLogins, one face column and no faceName', 0.8, function () {
  if (!C.s) return false;
  const names = peekTables(C.s.path).contact.map(function (c) { return c.name; });
  return (MEMBER_COLUMNS.every(function (n) { return names.indexOf(n) !== -1; }) && names.indexOf('face') !== -1 &&
    names.indexOf('faceName') === -1 && names.indexOf('publicLabel') === -1) || false;
}, test.limit.quick);
test.run('on a plain node a contact row\'s member columns are empty', 0.4, function () {
  if (!C.s || !C.s.contact) return false;
  const peek = new DatabaseSync(C.s.path);
  let r = null;
  try { r = peek.prepare('SELECT member, claimedAt, faceEmail, email, emailVerified, faceLogins FROM contact WHERE publicKey = ?').get('C1KEY'); }
  catch (e) { r = null; } finally { peek.close(); }
  const emptyList = function (v) { return v === '' || v === '[]'; };
  return (!!r && r.member === 0 && r.claimedAt === 0 && r.faceEmail === '' && r.email === '' && r.emailVerified === 0 && emptyList(r.faceLogins)) || false;
}, test.limit.quick);
test.run('node.db holds a table invites of its own, keyed by token, and the store hands invites', 0.8, function () {
  if (!C.s) return false;
  const t = peekTables(C.s.path);
  const tok = t.invites.filter(function (c) { return c.name === 'token'; })[0];
  return (!!tok && tok.pk === 1 && !t.invites.some(function (c) { return c.name === 'publicKey'; }) && !!C.s.invites && !!C.s.members) || false;
}, test.limit.quick);
test.run('times in contact and invites are milliseconds: claimedAt and expiresAt are INTEGER columns', 0.8, function () {
  if (!C.s) return false;
  const t = peekTables(C.s.path);
  return (colType(t.contact, 'claimedAt') === 'INTEGER' && colType(t.contact, 'lastSeen') === 'INTEGER' && colType(t.invites, 'expiresAt') === 'INTEGER') || false;
}, test.limit.quick);
test.run('an invite added with a time in ms reads back the same number', 0.4, function () {
  if (!C.s || !C.s.invites) return false;
  const at = Date.now() + DAY;
  try { C.s.invites.add({ token: 'TOKMS', label: 'Inv', expiresAt: at, invitedBy: '' }); } catch (e) { return false; }
  const r = C.s.invites.get('TOKMS');
  return (!!r && r.expiresAt === at) || false;
}, test.limit.quick);
test.run('a forgotten contact row\'s text leaves the disc: node.db and its write-ahead files', 0.8, function () {
  const h = home();
  const s = nodeStore.open(h);
  if (!s.contact) { s.close(); return false; }
  s.contact.set('GONEKEY', { myLabel: 'QJXZVK-contact-that-must-go' });
  const before = onDisc(s.path, 'QJXZVK-contact-that-must-go');
  s.contact.forget('GONEKEY');
  s.close();
  return (before === true && onDisc(nodeStore.dbPath(h), 'QJXZVK-contact-that-must-go') === false) || false;
}, test.limit.quick);
test.run('a removed invite\'s label leaves the disc', 0.8, function () {
  const h = home();
  const s = nodeStore.open(h);
  if (!s.invites) { s.close(); return false; }
  try { s.invites.add({ token: 'TOKGONE', label: 'WVKQZX-invite-that-must-go', expiresAt: Date.now() + DAY, invitedBy: '' }); } catch (e) { s.close(); return false; }
  const before = onDisc(s.path, 'WVKQZX-invite-that-must-go');
  s.invites.remove('TOKGONE');
  s.close();
  return (before === true && onDisc(nodeStore.dbPath(h), 'WVKQZX-invite-that-must-go') === false) || false;
}, test.limit.quick);

test.run('a sweep to nothing sheds every plain contact row and never a kept, owned or member one', 0.8, function () {
  const s = nodeStore.open(home());
  if (!s.contact) { s.close(); return false; }
  const pad = new Array(300).join('x');
  for (let i = 0; i < 40; i += 1) s.contact.put('P' + i, { label: 'p' + pad, seen: 1000 + i });
  ['keep', 'mine', 'member'].forEach(function (f) { const k = 'N' + f; s.contact.put(k, { label: f + pad, seen: 1 }); const o = {}; o[f] = true; s.contact.set(k, o); });
  s.contact.sweepToBytes(1);
  const left = ['keep', 'mine', 'member'].filter(function (f) { const r = s.contact.get('N' + f); return !!r && r[f] === true; }).length;
  let plain = 0;
  for (let i = 0; i < 40; i += 1) if (s.contact.get('P' + i)) plain += 1;
  s.close();
  return (left === 3 && plain === 0) || false;
}, test.limit.slow, { why: 'it writes 43 rows and sweeps them' });
test.run('the never-shed rows have a cap of their own, a number above 0', 0.4, function () {
  return (Number.isInteger(nodeStore.MAX_NEVER_SHED) && nodeStore.MAX_NEVER_SHED > 0) || false;
}, test.limit.quick);
test.run('past the never-shed cap a keep, an own and a join are refused, and the count stays at the cap', 0.8, function () {
  const s = nodeStore.open(home(), { maxNeverShed: 3 });
  if (!s.contact || !s.members) { s.close(); return false; }
  ['A', 'B', 'C'].forEach(function (k) { s.contact.set('CAP' + k, { keep: true }); });
  const refused = function (fn, k, flag) { try { fn(); } catch (e) {  } const r = s.contact.get(k); return !r || r[flag] !== true; };
  const keep = refused(function () { s.contact.set('CAPK', { keep: true }); }, 'CAPK', 'keep');
  const own = refused(function () { s.contact.set('CAPO', { mine: true }); }, 'CAPO', 'mine');
  const join = refused(function () { s.members.put({ publicKey: 'CAPJ', claimedAt: Date.now(), card: '' }); }, 'CAPJ', 'member');
  const held = ['A', 'B', 'C'].every(function (k) { const r = s.contact.get('CAP' + k); return !!r && r.keep === true; });
  s.close();
  return (keep && own && join && held) || false;
}, test.limit.quick);

test.run('a face name is unique when set: a second row cannot take a name one row holds, while many rows hold none', 0.8, function () {
  const s = nodeStore.open(home());
  if (!s.contact) { s.close(); return false; }
  s.contact.set('F1', { face: 'andy' });
  try { s.contact.set('F2', { face: 'andy' }); } catch (e) {  }
  s.contact.set('F3', { face: '' });
  s.contact.set('F4', { face: '' });
  const ok = (s.contact.get('F1') || {}).face === 'andy' && (s.contact.get('F2') || {}).face !== 'andy' && !!s.contact.get('F3') && !!s.contact.get('F4');
  s.close();
  return ok || false;
}, test.limit.quick);

const REPO = path.resolve(RUN, '..', '..');
const trackedFiles = function () {
  return jobRun.output({ command: 'git', args: ['ls-files'], cwd: REPO }).split('\n').filter(Boolean)
    .filter(function (f) { return fs.existsSync(path.join(REPO, f)); });
};
const NOT_JUDGED = /(^|\/)node_modules\/|^andy\/|^[^/]+\(draft\)\.md$|^platform\/README\.md$|^platform\/(windows|wsl|ubuntu)\/[^/]+$|^spirit\/run\/spirit\/nodeStore\/test\/|\/test\/script\.json$/;
const OLD_TABLE = /\b(FROM|INTO|UPDATE|TABLE|JOIN)\s+seen\b|\bseen_[a-z]+\b|\.seen\.|`seen`|\bthe seen table\b|\btable,? seen\b/;
test.run('spirit/relay/store/ is gone: no relay keeps a store of its own', 0.8, function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'relay', 'store')) || false;
}, test.limit.quick);
test.run('no tracked file names relay.db, code, tests or docs', 0.8, function () {
  const hits = trackedFiles().filter(function (f) { return !NOT_JUDGED.test(f) && /\.(js|md|json|html|txt)$/.test(f); })
    .filter(function (f) { return fs.readFileSync(path.join(REPO, f), 'utf8').indexOf('relay.db') !== -1; });
  return hits.length === 0 || false;
}, test.limit.slow, { why: 'it reads every tracked file' });
test.run('no tracked file names the old contact table as a table: no SQL on it, no index of it, no store.seen', 0.8, function () {
  const hits = trackedFiles().filter(function (f) { return !NOT_JUDGED.test(f) && /\.(js|md|json|html|txt)$/.test(f); })
    .filter(function (f) { return OLD_TABLE.test(fs.readFileSync(path.join(REPO, f), 'utf8')); });
  return hits.length === 0 || false;
}, test.limit.slow, { why: 'it reads every tracked file' });
test.run('no tracked script opens a database that waits for the disc: no synchronous FULL', 0.8, function () {
  const hits = trackedFiles().filter(function (f) { return !NOT_JUDGED.test(f) && /\.js$/.test(f) && !/\/test\//.test(f); })
    .filter(function (f) { return /synchronous\s*=\s*FULL/i.test(fs.readFileSync(path.join(REPO, f), 'utf8')); });
  return hits.length === 0 || false;
}, test.limit.slow, { why: 'it reads every tracked script' });


const RL = {};
const KEY_A = 'relaystore-key-a-' + process.pid;
const KEY_B = 'relaystore-key-b-' + process.pid;
const KEY_C = 'relaystore-key-c-' + process.pid;
const NOBODY = 'relaystore-nobody-' + process.pid;
test.run('a home for the relay\'s roll opens, its store handing members and invites', 0.2, function () {
  RL.h = home();
  try { RL.s = nodeStore.open(RL.h); } catch (e) { RL.s = null; return false; }
  if (!RL.s.members || !RL.s.invites) { RL.s = null; return false; }
  return true;
}, test.limit.quick);
test.run('a new store has no members and no invites', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.count() === 0 && RL.s.invites.all().length === 0;
}, test.limit.quick);

test.run('members.put stores a member and answers its row with the label as given and empty face fields', 0.4, function () {
  if (!RL.s) return false;
  const m = RL.s.members.put({ publicKey: KEY_A, publicLabel: ' Andy ', claimedAt: Date.parse('2026-01-02T00:00:00.000Z'), card: 'card-a-1' });
  return !!m && m.publicKey === KEY_A && m.publicLabel === ' Andy ' && m.claimedAt === Date.parse('2026-01-02T00:00:00.000Z') &&
    m.card === 'card-a-1' && m.faceName === '' && m.faceEmail === '' && m.email === '' && m.emailVerified === false;
}, test.limit.quick);
test.run('a member row carries no owner field, since no row knows who owns the relay', 0.8, function () {
  if (!RL.s) return false;
  const m = RL.s.members.get(KEY_A) || {};
  return !!m.publicKey && !('owner' in m);
}, test.limit.quick);
test.run('members.get reads a member back by its key', 0.4, function () {
  if (!RL.s) return false;
  const m = RL.s.members.get(KEY_A);
  return !!m && m.publicKey === KEY_A && m.card === 'card-a-1';
}, test.limit.quick);
test.run('members.get answers null for an unknown key, an empty key and null', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.get(NOBODY) === null && RL.s.members.get('') === null && RL.s.members.get(null) === null;
}, test.limit.quick);
test.run('a member put again with no card keeps the card it had', 0.8, function () {
  if (!RL.s) return false;
  const m = RL.s.members.put({ publicKey: KEY_A, publicLabel: 'Andy', claimedAt: Date.parse('2026-01-02T00:00:00.000Z') });
  return !!m && m.publicLabel === 'Andy' && m.card === 'card-a-1' && RL.s.members.count() === 1;
}, test.limit.quick);
test.run('a member put again with a new card takes the new card', 0.4, function () {
  if (!RL.s) return false;
  const m = RL.s.members.put({ publicKey: KEY_A, publicLabel: 'Andy', claimedAt: Date.parse('2026-01-02T00:00:00.000Z'), card: 'card-a-2' });
  return !!m && m.card === 'card-a-2';
}, test.limit.quick);
test.run('members.put with no label stores the empty label', 0.4, function () {
  if (!RL.s) return false;
  const m = RL.s.members.put({ publicKey: KEY_C, claimedAt: Date.parse('2026-01-01T00:00:00.000Z') });
  return !!m && m.publicLabel === '' && m.card === '' && RL.s.members.count() === 2;
}, test.limit.quick);
test.run('members.count counts the roll', 0.4, function () {
  if (!RL.s) return false;
  RL.s.members.put({ publicKey: KEY_B, publicLabel: 'Andy', claimedAt: Date.parse('2026-01-03T00:00:00.000Z') });
  return RL.s.members.count() === 3;
}, test.limit.quick);
test.run('members.byLabel finds a label trimmed, and answers at most two holders by default', 0.4, function () {
  if (!RL.s) return false;
  RL.s.members.put({ publicKey: 'relaystore-key-d-' + process.pid, publicLabel: 'Andy ', claimedAt: Date.parse('2026-01-04T00:00:00.000Z') });
  const two = RL.s.members.byLabel('  Andy  ');
  return two.length === 2 && two.every(function (m) { return m.publicLabel.trim() === 'Andy'; });
}, test.limit.quick);
test.run('members.byLabel answers every holder up to the limit asked', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.byLabel('Andy', 10).length === 3 && RL.s.members.byLabel('Andy', 1).length === 1;
}, test.limit.quick);
test.run('members.byLabel compares exactly: another case or an unknown label finds nobody', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.byLabel('andy', 10).length === 0 && RL.s.members.byLabel('Nobody here', 10).length === 0;
}, test.limit.quick);
test.run('members.remove takes a member off the roll and answers true', 0.4, function () {
  if (!RL.s) return false;
  const k = 'relaystore-key-d-' + process.pid;
  return RL.s.members.remove(k) === true && RL.s.members.get(k) === null && RL.s.members.count() === 3;
}, test.limit.quick);
test.run('members.remove of an unknown key or null answers false and removes nobody', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.remove(NOBODY) === false && RL.s.members.remove(null) === false && RL.s.members.count() === 3;
}, test.limit.quick);

test.run('members.setFace writes a member\'s face name and email, and byFace finds the member', 0.4, function () {
  if (!RL.s) return false;
  if (RL.s.members.setFace(KEY_A, 'andy', 'andy@example.org') !== true) return false;
  const m = RL.s.members.byFace('andy');
  return !!m && m.publicKey === KEY_A && m.faceName === 'andy' && m.faceEmail === 'andy@example.org';
}, test.limit.quick);
test.run('members.setFace refuses a face name another member holds and leaves both as they were', 0.8, function () {
  if (!RL.s) return false;
  const out = RL.s.members.setFace(KEY_B, 'andy', 'thief@example.org');
  const b = RL.s.members.get(KEY_B) || {};
  const holder = RL.s.members.byFace('andy') || {};
  return out === false && b.faceName === '' && holder.publicKey === KEY_A && holder.faceEmail === 'andy@example.org';
}, test.limit.quick);
test.run('members.setFace answers false for a member not on the roll', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.setFace(NOBODY, 'ghost', '') === false && RL.s.members.byFace('ghost') === null;
}, test.limit.quick);
test.run('two members with no face name do not collide', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.setFace(KEY_B, '', '') === true && RL.s.members.setFace(KEY_C, '', '') === true;
}, test.limit.quick);
test.run('members.byFace of an unknown name answers null', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.byFace('nobody-by-that-name') === null;
}, test.limit.quick);
test.run('a face name set to empty frees it for another member', 0.4, function () {
  if (!RL.s) return false;
  if (RL.s.members.setFace(KEY_A, '', '') !== true) return false;
  if (RL.s.members.setFace(KEY_B, 'andy', 'b@example.org') !== true) return false;
  const m = RL.s.members.byFace('andy') || {};
  return m.publicKey === KEY_B;
}, test.limit.quick);
test.run('members.setEmail writes the email as verified', 0.4, function () {
  if (!RL.s) return false;
  if (RL.s.members.setEmail(KEY_A, 'proved@example.org') !== true) return false;
  const m = RL.s.members.get(KEY_A) || {};
  return m.email === 'proved@example.org' && m.emailVerified === true;
}, test.limit.quick);
test.run('members.setEmail answers false for a member not on the roll', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.members.setEmail(NOBODY, 'x@example.org') === false;
}, test.limit.quick);

test.run('a member with no face logins has an empty list', 0.4, function () {
  if (!RL.s) return false;
  const l = RL.s.members.faceLogins(KEY_A);
  return Array.isArray(l) && l.length === 0;
}, test.limit.quick);
test.run('members.setFaceLogins stores the list and faceLogins reads it back', 0.4, function () {
  if (!RL.s) return false;
  const list = [{ hash: 'hash-one-' + process.pid, until: 1000 }, { hash: 'hash-two-' + process.pid, until: 2000 }];
  if (RL.s.members.setFaceLogins(KEY_A, list) !== true) return false;
  return JSON.stringify(RL.s.members.faceLogins(KEY_A)) === JSON.stringify(list);
}, test.limit.quick);
test.run('members.byFaceLogin finds the member holding a login hash', 0.8, function () {
  if (!RL.s) return false;
  const m = RL.s.members.byFaceLogin('hash-two-' + process.pid);
  return !!m && m.publicKey === KEY_A;
}, test.limit.quick);
test.run('members.byFaceLogin of part of a hash, an unknown hash or an empty one answers null', 0.8, function () {
  if (!RL.s) return false;
  return RL.s.members.byFaceLogin('hash-two-') === null && RL.s.members.byFaceLogin('hash-none') === null &&
    RL.s.members.byFaceLogin('') === null && RL.s.members.byFaceLogin(null) === null;
}, test.limit.quick);
test.run('members.setFaceLogins of something not a list stores an empty list', 0.4, function () {
  if (!RL.s) return false;
  if (RL.s.members.setFaceLogins(KEY_C, [{ hash: 'h', until: 1 }]) !== true) return false;
  if (RL.s.members.setFaceLogins(KEY_C, { hash: 'h' }) !== true) return false;
  const l = RL.s.members.faceLogins(KEY_C);
  return Array.isArray(l) && l.length === 0;
}, test.limit.quick);
test.run('face logins of a member not on the roll: setting answers false and reading an empty list', 0.4, function () {
  if (!RL.s) return false;
  const l = RL.s.members.faceLogins(NOBODY);
  return RL.s.members.setFaceLogins(NOBODY, [{ hash: 'x', until: 1 }]) === false && Array.isArray(l) && l.length === 0;
}, test.limit.quick);
test.run('a member\'s face logins go with the row when it is removed', 0.8, function () {
  if (!RL.s) return false;
  const k = 'relaystore-key-e-' + process.pid;
  RL.s.members.put({ publicKey: k, publicLabel: 'leaver', claimedAt: Date.parse('2026-01-05T00:00:00.000Z') });
  RL.s.members.setFaceLogins(k, [{ hash: 'hash-leaver-' + process.pid, until: 1 }]);
  if (!RL.s.members.byFaceLogin('hash-leaver-' + process.pid)) return false;
  RL.s.members.remove(k);
  return RL.s.members.byFaceLogin('hash-leaver-' + process.pid) === null && RL.s.members.faceLogins(k).length === 0;
}, test.limit.quick);

test.run('invites.add stores an invite and answers its row, invitedBy empty when not given', 0.4, function () {
  if (!RL.s) return false;
  const r = RL.s.invites.add({ token: 'tok-late', label: 'Bob', expiresAt: Date.parse('2099-01-01T00:00:00.000Z') });
  return !!r && r.token === 'tok-late' && r.label === 'Bob' && r.expiresAt === Date.parse('2099-01-01T00:00:00.000Z') && r.invitedBy === '';
}, test.limit.quick);
test.run('invites.get reads an invite by its token and answers null for an unknown one', 0.4, function () {
  if (!RL.s) return false;
  RL.s.invites.add({ token: 'tok-early', label: 'Bob', expiresAt: Date.parse('2000-01-01T00:00:00.000Z'), invitedBy: KEY_A });
  const r = RL.s.invites.get('tok-early') || {};
  return r.invitedBy === KEY_A && RL.s.invites.get('tok-none') === null && RL.s.invites.get(null) === null;
}, test.limit.quick);
test.run('a token added twice is refused with a constraint error and the first stays', 0.8, function () {
  if (!RL.s) return false;
  try { RL.s.invites.add({ token: 'tok-late', label: 'Mallory', expiresAt: Date.parse('2099-01-01T00:00:00.000Z') }); return false; } catch (e) { RL.uniqueError = e; }
  return (RL.s.invites.get('tok-late') || {}).label === 'Bob';
}, test.limit.quick);
test.run('invites.all answers the waiting room in the order of expiry', 0.4, function () {
  if (!RL.s) return false;
  RL.s.invites.add({ token: 'tok-mid', label: 'Carol', expiresAt: Date.parse('2050-01-01T00:00:00.000Z') });
  return RL.s.invites.all().map(function (r) { return r.token; }).join(',') === 'tok-early,tok-mid,tok-late';
}, test.limit.quick);
test.run('invites.byLabel answers every invite with that exact label', 0.4, function () {
  if (!RL.s) return false;
  const bob = RL.s.invites.byLabel('Bob').map(function (r) { return r.token; }).sort().join(',');
  return bob === 'tok-early,tok-late' && RL.s.invites.byLabel('bob').length === 0 && RL.s.invites.byLabel(null).length === 0;
}, test.limit.quick);
test.run('invites.sweepExpired removes the invites expired before now and answers how many', 0.4, function () {
  if (!RL.s) return false;
  const n = RL.s.invites.sweepExpired(Date.parse('2026-11-16T00:00:00.000Z'));
  return n === 1 && RL.s.invites.get('tok-early') === null && !!RL.s.invites.get('tok-late');
}, test.limit.quick);
test.run('invites.remove spends one invite and answers true, and false for one not there', 0.4, function () {
  if (!RL.s) return false;
  return RL.s.invites.remove('tok-mid') === true && RL.s.invites.get('tok-mid') === null &&
    RL.s.invites.remove('tok-mid') === false && RL.s.invites.remove(null) === false;
}, test.limit.quick);
test.run('invites.removeLabel removes every invite for a label and answers how many', 0.4, function () {
  if (!RL.s) return false;
  RL.s.invites.add({ token: 'tok-bob-2', label: 'Bob', expiresAt: Date.parse('2098-01-01T00:00:00.000Z') });
  return RL.s.invites.removeLabel('Bob') === 2 && RL.s.invites.all().length === 0 && RL.s.invites.removeLabel('Bob') === 0;
}, test.limit.quick);

test.after(function () {
  [W.s, W.sh, W.t, W.q, W.a, W.old, C.s, C.r2 && C.r2.store, RL.s].forEach(function (s) { if (s) s.close(); });
  try { fs.rmSync(tempFolder.path('spirit/test/nodeStore'), { recursive: true, force: true }); } catch (e) {  }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {  }
});

test.run('a node.db made before, whose traffic log keeps its time as text, is opened with an empty traffic log whose time is a number, the old rows dropped, not converted', 0.4, function () {
  const h = home();
  fs.mkdirSync(path.join(h, 'spirit', 'state'), { recursive: true });
  const file = nodeStore.dbPath(h);
  const old = new DatabaseSync(file);
  old.exec('CREATE TABLE traffic (seq INTEGER PRIMARY KEY AUTOINCREMENT, "at" TEXT, "dir" TEXT, "hash" TEXT, extra TEXT)');
  old.prepare('INSERT INTO traffic ("at", "hash") VALUES (?, ?)').run('2026-11-01T10:00:00.000Z', 'm1');
  old.close();
  const s = nodeStore.open(h);
  const none = s.traffic.count();
  s.traffic.add({ at: 1234, hash: 'n1' });
  const rows = s.traffic.all();
  s.close();
  return none === 0 && rows.length === 1 && rows[0].at === 1234 || false;
}, test.limit.quick);
test.run('isDiscFailure says a full, read-only or unreachable disc by the driver\'s code: SQLITE_FULL 13, READONLY 8, IOERR 10, CANTOPEN 14, extended codes included', 0.6, function () {
  return ([13, 8, 10, 14, 13 + 256].every(function (c) { return nodeStore.isDiscFailure({ errcode: c, message: 'x' }) === true; }) && nodeStore.isDiscFailure({ errcode: 19, message: 'UNIQUE constraint failed' }) === false) || false;
}, test.limit.quick);
test.run('isDiscFailure says one by its words when no code came: disk full, ENOSPC, EROFS; any other error is no disc failure', 0.6, function () {
  return (['database or disk is full', 'ENOSPC: no space left on device', 'EROFS: read-only file system'].every(function (m) { return nodeStore.isDiscFailure(new Error(m)) === true; }) && nodeStore.isDiscFailure(new Error('SQLITE_ERROR: no such table')) === false && nodeStore.isDiscFailure(null) === false) || false;
}, test.limit.quick);
test.run('read of a home with no node.db answers null and makes nothing there', 0.6, function () {
  const h = home();
  return (nodeStore.read(h) === null && !fs.existsSync(path.join(h, 'spirit'))) || false;
}, test.limit.quick);
test.run('read answers what open wrote, in the same shapes as open\'s store: a contact, a grant, a member, an invite, the traffic since a time', 0.8, function () {
  const h = home();
  const s = nodeStore.open(h);
  const K = 'MCowBQYDK2VwAyEAzzReadKeyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
  s.contact.set(K, { myLabel: 'zz' });
  s.auth.grant(K, 'spirit.zz');
  s.members.put({ publicKey: K, publicLabel: 'zzMember', claimedAt: 5 });
  s.invites.add({ token: 'zzT', label: 'zzInvite', expiresAt: 9 });
  s.traffic.add({ at: 100, dir: 'in', kind: 'reply', ms: 7, waitMs: 3 });
  s.traffic.add({ at: 200, dir: 'out', kind: 'request', outcome: 'refused', attempts: 2 });
  const r = nodeStore.read(h);
  try {
    const since = r.traffic.since(150);
    return (JSON.stringify(r.contact.get(K)) === JSON.stringify(s.contact.get(K)) && r.auth.granted(K) === true && r.auth.granted('zzNobody') === false
      && JSON.stringify(r.members.get(K)) === JSON.stringify(s.members.get(K)) && r.members.byLabel('zzMember', 5).length === 1 && r.members.count() === 1
      && JSON.stringify(r.invites.all()) === JSON.stringify(s.invites.all())
      && r.traffic.since(0).length === 2 && r.traffic.since(0)[0].waitMs === 3 && since.length === 1 && since[0].outcome === 'refused' && since[0].attempts === 2) || false;
  } finally { r.close(); s.close(); }
}, test.limit.quick);
test.run('read writes nothing: the file is the same bytes after a read and its close, while open\'s store of a running node still holds it', 0.8, function () {
  const h = home();
  const s = nodeStore.open(h);
  s.traffic.add({ at: 1, dir: 'in', kind: 'reply', ms: 1 });
  const bytes = function () { return ['', '-wal'].map(function (x) { try { return fs.readFileSync(s.path + x).toString('base64'); } catch (e) { return ''; } }).join('|'); };
  const before = bytes();
  const r = nodeStore.read(h);
  const seen = r.traffic.since(0).length;
  r.close();
  const after = bytes();
  s.close();
  return (seen === 1 && before === after) || false;
}, test.limit.quick);
