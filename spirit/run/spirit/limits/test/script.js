'use strict';


const S = require('../../script.js');
const crypto = require('crypto');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const L = S.requireScript('spirit/limits/script.js');
const seal = S.requireScript('spirit/seal/script.js');

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
const K = crypto.generateKeyPairSync('x25519');
const PUB = K.publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
const KEY = 'MCowBQYDK2VwAyEA+4mt2XtbJHPmiyCri6HRaA/PyH4EPGYE/ez+YpE72Ls=';
function wire(text) { return JSON.stringify(seal.seal(PUB, KEY, KEY, text)).length; }

test.run('the chosen bounds are a plaintext maximum of 16384, a payload maximum of 22528, a measured overhead of 246 and a headroom of 512', 0.2, function () {
  const got = [L.PLAINTEXT_MAX, L.PAYLOAD_MAX, L.WIRE_OVERHEAD, L.WIRE_HEADROOM, L.SEAL_ENVELOPE];
  return short(got) === short([16384, 22528, 246, 512, 169]) || false;
}, test.limit.quick);

test.run('the body maximum is the payload maximum plus the headroom, with no room for route hints', 0.2, function () {
  return L.BODY_MAX === L.PAYLOAD_MAX + L.WIRE_HEADROOM || false;
}, test.limit.quick);
test.run('the stream event maximum is the payload maximum plus the headroom, and the stream backlog maximum is two of them', 0.2, function () {
  return (L.STREAM_EVENT_MAX === L.PAYLOAD_MAX + L.WIRE_HEADROOM && L.STREAM_BACKLOG_MAX === 2 * L.STREAM_EVENT_MAX) || false;
}, test.limit.quick);
test.run('the sealed maximum comes from the payload maximum, the floor taken outside the multiply; the answer maximum is half of it', 0.2, function () {
  return (L.SEALED_MAX === 3 * Math.floor((L.PAYLOAD_MAX - L.SEAL_ENVELOPE) / 4) && L.ANSWER_MAX === Math.floor(L.SEALED_MAX / 2)) || false;
}, test.limit.quick);

test.run('on real seal output the wire size never passes four times the rounded-up third of the JSON text\'s UTF-8 bytes plus the seal envelope, and meets it when the byte count is a multiple of three', 0.2, function () {
  const texts = ['', 'a', 'ab', 'abc', 'abcd', 'quote " back \\ line \n tab \t', 'accentué', '日本語', '😀😀', 'x'.repeat(5000)];
  const bound = function (t) { return 4 * Math.ceil(Buffer.byteLength(JSON.stringify(t), 'utf8') / 3) + L.SEAL_ENVELOPE; };
  const over = texts.filter(function (t) { return wire(t) > bound(t); });
  const loose = texts.filter(function (t) { return Buffer.byteLength(JSON.stringify(t), 'utf8') % 3 === 0 && wire(t) !== bound(t); });
  return (over.length === 0 && loose.length === 0) || false;
}, test.limit.quick);
test.run('the sealed maximum is a safe ceiling: the largest text it allows seals within the payload maximum, a text three bytes past it does not', 0.2, function () {
  const fits = 'x'.repeat(L.SEALED_MAX - 2);
  const over = 'x'.repeat(L.SEALED_MAX + 1);
  return (wire(fits) <= L.PAYLOAD_MAX && wire(over) > L.PAYLOAD_MAX) || false;
}, test.limit.quick);
test.run('fitsSealed measures escaped UTF-8 bytes, not characters, saying yes at the ceiling and no one byte past it', 0.2, function () {
  const got = [L.fitsSealed('x'.repeat(L.SEALED_MAX - 2)), L.fitsSealed('x'.repeat(L.SEALED_MAX - 1)), L.fitsSealed('日'.repeat(6000)), L.fitsSealed(undefined)];
  return short(got) === short([true, false, false, true]) || false;
}, test.limit.quick);
test.run('a full plaintext maximum of ASCII seals within the payload maximum, so the promise apps were written against still travels', 0.2, function () {
  const w = wire('x'.repeat(L.PLAINTEXT_MAX));
  return w <= L.PAYLOAD_MAX || false;
}, test.limit.quick);

test.run('fitsWrapped builds the forward wrapper and measures it against the payload maximum, counting escaping', 0.2, function () {
  const wrap = JSON.stringify({ v: 1, body: { forward: { from: 'f', to: 't', text: '', sig: 's' } } }).length;
  const room = L.PAYLOAD_MAX - wrap;
  const got = [L.fitsWrapped('x'.repeat(room), 'f', 't', 's'), L.fitsWrapped('x'.repeat(room + 1), 'f', 't', 's'), L.fitsWrapped('"'.repeat(Math.ceil(room / 2) + 1), 'f', 't', 's')];
  return short(got) === short([true, false, false]) || false;
}, test.limit.quick);
test.run('fitsWrappedReply builds the reply wrapper and measures it against the payload maximum the same way', 0.2, function () {
  const wrap = JSON.stringify({ v: 1, body: { ok: true, status: 200, forwarded: { from: 'f', text: '', sig: 's' } } }).length;
  const room = L.PAYLOAD_MAX - wrap;
  const got = [L.fitsWrappedReply('x'.repeat(room), 'f', 's'), L.fitsWrappedReply('x'.repeat(room + 1), 'f', 's')];
  return short(got) === short([true, false]) || false;
}, test.limit.quick);

test.run('boundedGet answers an entry that fits unchanged', 0.2, function () {
  const a = { ok: true, value: 'small' };
  return L.boundedGet(a, 100) === a || false;
}, test.limit.quick);
test.run('boundedGet refuses an entry too big by name, with its size in bytes, and never cuts it', 0.2, function () {
  const a = { value: 'é'.repeat(60) };
  const bytes = Buffer.byteLength(JSON.stringify(a), 'utf8');
  const r = L.boundedGet(a, 100);
  return (!('ok' in r) && r.status === 413 && r.code === 'answer-too-large' && r.bytes === bytes && !('value' in r)) || false;
}, test.limit.quick);
test.run('boundedGet with no cap given bounds at the plaintext maximum', 0.2, function () {
  const under = { v: 'x'.repeat(L.PLAINTEXT_MAX - 20) };
  const over = { v: 'x'.repeat(L.PLAINTEXT_MAX) };
  return (L.boundedGet(under) === under && L.boundedGet(over).code === 'answer-too-large') || false;
}, test.limit.quick);
test.run('the limits name the browser cache cap, CACHE_MAX_PAGE, 1 MB per branch', 0.2, function () {
  return L.CACHE_MAX_PAGE === 1024 * 1024 || false;
}, test.limit.quick);
test.run('the limits name the node cache cap, CACHE_MAX_NODE, 16 MB', 0.2, function () {
  return L.CACHE_MAX_NODE === 16 * 1024 * 1024 || false;
}, test.limit.quick);
test.run('the node cache cap is never below 4 MB and the browser cache cap is smaller than it', 0.2, function () {
  return (L.CACHE_MAX_NODE >= 4 * 1024 * 1024 && L.CACHE_MAX_PAGE > 0 && L.CACHE_MAX_PAGE < L.CACHE_MAX_NODE) || false;
}, test.limit.quick);
test.run('the one shared cache cap CACHE_MAX is gone', 0.2, function () {
  return !Object.prototype.hasOwnProperty.call(L, 'CACHE_MAX') || false;
}, test.limit.quick);

function ownPlatform() {
  if (process.platform === 'win32') return 'windows';
  if (process.platform === 'linux') {
    let v = '';
    try { v = require('fs').readFileSync('/proc/version', 'utf8'); } catch (e) { v = ''; }
    return /microsoft/i.test(v + ' ' + require('os').release()) ? 'wsl' : 'ubuntu';
  }
  return process.platform;
}
const IDLE = function () { return (L.MEMBER_IDLE_BYTES || {})[ownPlatform()]; };
test.run('the limits hold the measured idle cost of a member in bytes for each platform, MEMBER_IDLE_BYTES windows, wsl and ubuntu, each above zero', 0.2, function () {
  const m = L.MEMBER_IDLE_BYTES;
  return (!!m && typeof m === 'object' && ['windows', 'wsl', 'ubuntu'].every(function (p) { return Number.isInteger(m[p]) && m[p] > 0; })) || false;
}, test.limit.quick);
test.run('no guessed streams per megabyte is left: STREAMS_PER_MB and allowanceFor are gone', 0.2, function () {
  return (!('STREAMS_PER_MB' in L) && !('allowanceFor' in L)) || false;
}, test.limit.quick);
const BUSY = function () { return IDLE() + 3 * L.STREAM_BACKLOG_MAX; };
test.run('membersFor(ram MB, at rest MB) counts every member at its own platform\'s idle cost plus three full stream backlogs', 0.2, function () {
  if (typeof L.membersFor !== 'function' || !(IDLE() > 0)) return false;
  const MB = 1024 * 1024;
  return [[512, 100], [64, 30], [1024, 0]].every(function (c) {
    return L.membersFor(c[0], c[1]) === Math.floor((c[0] - c[1]) * MB / BUSY());
  }) || false;
}, test.limit.quick);
test.run('idleMembersFor(ram MB, at rest MB) counts every member at its own platform\'s idle cost alone, more than membersFor', 0.2, function () {
  if (typeof L.idleMembersFor !== 'function' || typeof L.membersFor !== 'function' || !(IDLE() > 0)) return false;
  const MB = 1024 * 1024;
  return (L.idleMembersFor(512, 100) === Math.floor(412 * MB / IDLE()) && L.idleMembersFor(512, 100) > L.membersFor(512, 100)) || false;
}, test.limit.quick);
test.run('membersFor answers null with no RAM figure, and never a negative count when the relay at rest takes it all', 0.2, function () {
  if (typeof L.membersFor !== 'function') return false;
  return (L.membersFor(0, 10) === null && L.membersFor(undefined, 10) === null && L.membersFor(10, 20) === 0) || false;
}, test.limit.quick);
test.run('MAX_LAB_NODES is a whole number above zero, the most lab nodes testicle holds at once', 0.4, function () {
  return (Number.isInteger(L.MAX_LAB_NODES) && L.MAX_LAB_NODES >= 1) || false;
}, test.limit.quick);

function machine(platform, arch, version, osRelease) { return { platform: platform, arch: arch, version: version, release: '6.0.0', osRelease: osRelease }; }
test.run('platformFrom names Windows windows, and WSL wsl though its os-release says ubuntu', 0.2, function () {
  if (typeof L.platformFrom !== 'function') return false;
  return (L.platformFrom(machine('win32', 'x64', '', null)) === 'windows' &&
    L.platformFrom(machine('linux', 'x64', 'Linux version 6.6.87.2-microsoft-standard-WSL2', 'NAME="Ubuntu"\nID=ubuntu\n')) === 'wsl') || false;
}, test.limit.quick);
test.run('platformFrom names every other Linux by the ID line of its os-release, quoted or not', 0.2, function () {
  if (typeof L.platformFrom !== 'function') return false;
  const v = 'Linux version 6.8.0-generic';
  return (L.platformFrom(machine('linux', 'x64', v, 'NAME="Ubuntu"\nID=ubuntu\nID_LIKE=debian\n')) === 'ubuntu' &&
    L.platformFrom(machine('linux', 'x64', v, 'NAME="Fedora Linux"\nID=fedora\nVERSION_ID=45\n')) === 'fedora' &&
    L.platformFrom(machine('linux', 'x64', v, 'NAME="Linux Mint"\nID=linuxmint\nID_LIKE="ubuntu debian"\n')) === 'linuxmint' &&
    L.platformFrom(machine('linux', 'x64', v, 'NAME="openSUSE Tumbleweed"\nID="opensuse-tumbleweed"\nID_LIKE="opensuse suse"\n')) === 'opensuse-tumbleweed') || false;
}, test.limit.quick);
test.run('platformFrom keeps ubuntu for a Linux with no os-release file, or one with no ID line', 0.2, function () {
  if (typeof L.platformFrom !== 'function') return false;
  return (L.platformFrom(machine('linux', 'x64', 'Linux version 6.8.0', null)) === 'ubuntu' &&
    L.platformFrom(machine('linux', 'x64', 'Linux version 6.8.0', 'NAME="Something"\n')) === 'ubuntu') || false;
}, test.limit.quick);
test.run('platformFrom names FreeBSD freebsd', 0.2, function () {
  if (typeof L.platformFrom !== 'function') return false;
  return L.platformFrom(machine('freebsd', 'x64', '', null)) === 'freebsd' || false;
}, test.limit.quick);
test.run('platformFrom adds the processor on ARM: a Pi\'s Debian is debian-arm64, never the PC Debian\'s debian', 0.2, function () {
  if (typeof L.platformFrom !== 'function') return false;
  const deb = 'PRETTY_NAME="Debian GNU/Linux 13 (trixie)"\nID=debian\n';
  return (L.platformFrom(machine('linux', 'arm64', 'Linux version 6.12.0-rpi', deb)) === 'debian-arm64' &&
    L.platformFrom(machine('linux', 'arm', 'Linux version 6.12.0-rpi', deb)) === 'debian-arm' &&
    L.platformFrom(machine('linux', 'x64', 'Linux version 6.12.0', deb)) === 'debian' &&
    L.platformFrom(machine('freebsd', 'arm64', '', null)) === 'freebsd-arm64') || false;
}, test.limit.quick);
test.run('platformName is platformFrom of this machine: its platform, processor, /proc/version, kernel release and /etc/os-release', 0.2, function () {
  if (typeof L.platformFrom !== 'function') return false;
  const fs = require('fs');
  const read = function (p) { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; } };
  const m = { platform: process.platform, arch: process.arch, version: read('/proc/version') || '', release: require('os').release(), osRelease: read('/etc/os-release') };
  return L.platformName() === L.platformFrom(m) || false;
}, test.limit.quick);
test.run('memberCostText writes a platform\'s idle figure into the MEMBER_IDLE_BYTES line, the keys sorted, a name with a hyphen quoted, and reads such a line back', 0.2, function () {
  if (typeof L.memberCostText !== 'function') return false;
  const src = 'a\nvar MEMBER_IDLE_BYTES = { ubuntu: 29319, windows: 63555, wsl: 54990 };\nb';
  const once = L.memberCostText(src, 'opensuse-tumbleweed', 100.4);
  const twice = L.memberCostText(once, 'debian-arm64', 7);
  const again = L.memberCostText(twice, 'wsl', 5);
  const line = /^var MEMBER_IDLE_BYTES = (\{[^}\n]*\});$/m.exec(again || '');
  let back = null;
  try { back = line && new Function('return ' + line[1])(); } catch (e) { back = null; }
  return (once === 'a\nvar MEMBER_IDLE_BYTES = { \'opensuse-tumbleweed\': 100, ubuntu: 29319, windows: 63555, wsl: 54990 };\nb' &&
    !!back && JSON.stringify(back) === JSON.stringify({ 'debian-arm64': 7, 'opensuse-tumbleweed': 100, ubuntu: 29319, windows: 63555, wsl: 5 }) &&
    L.memberCostText('no line here', 'wsl', 1) === null) || false;
}, test.limit.quick);
