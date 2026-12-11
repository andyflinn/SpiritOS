'use strict';
require('../../../../../script.js');


const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RAM_MB = 512;
const DISK_MB = 512;
const PLATFORMS = ['windows', 'wsl', 'ubuntu'];

function n(x) { return String(Number(x || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function mbOf(bytes) { return n(Math.round(Number(bytes || 0) / 1048576)) + ' MB'; }
function ms(x) { return String(Math.round(Number(x || 0) * 10) / 10); }
function secs(x) { return String(Math.round(Number(x || 0) / 100) / 10); }
const ROUND_NOTES = [
  'Round: who sends at the same time.',
  'Per-sender: requests each sender sends.',
  'Total: requests in the round, all senders together.',
  'Runtime: the round whole, first request out to last answer in, in seconds.',
  "Slowest: the longest one request took, from entering its node's queue to its answer, from the senders' own log, in milliseconds.",
  'Fastest: the shortest one request took, measured the same way, in milliseconds.',
  'Average: the mean of all the round\'s requests, measured the same way, in milliseconds.',
  "Wait: on average, how long a request sat in its own node's queue before it left, in milliseconds.",
  'Flight: on average, from leaving to its answer, so Average less Wait, in milliseconds.',
  "Relay: the relay's own processor time per request, read from the operating system before and after the round, in milliseconds.",
  'Refused: requests the relay turned away, or that needed a second try.',
];
function ceilingOf(r) {
  const x = r && r.mesh && r.mesh['6'];
  if (!x || !(Number(x.relay) > 0)) return [];
  return ['- One relay, given one full core of this machine, could carry about ' + n(Math.round(1000 / Number(x.relay))) + ' requests a second (' + ms(x.relay) + ' ms of its processor time per request, in the six-node round).'];
}
function fine(notes) { return notes.map(function (t) { return '<sub>' + t + '</sub><br>'; }); }
function roundLines(r) {
  if (!r || !r.pairs || !r.mesh) return [];
  const row = function (x, what) { const bad = Number(x.refused) > 0; return '| ' + (bad ? '❌ ' : '✅ ') + what + ' | ' + n(x.perSender) + ' | ' + n(x.posts) + ' | ' + secs(x.runtime) + ' s | ' + ms(x.slowest) + ' ms | ' + ms(x.fastest) + ' ms | ' + ms(x.average) + ' ms | ' + ms(x.wait) + ' ms | ' + ms(x.flight) + ' ms | ' + ms(x.relay) + ' ms | ' + (bad ? '❌ ' : '') + n(x.refused) + ' |'; };
  const rows = ['1', '2', '3'].filter(function (k) { return r.pairs[k]; }).map(function (k) { return row(r.pairs[k], k + (k === '1' ? ' pair' : ' pairs') + ' at once'); })
    .concat(['3', '4', '5', '6'].filter(function (k) { return r.mesh[k]; }).map(function (k) { return row(r.mesh[k], k + ' nodes each to all the others'); }));
  return rows.length ? ['', 'Through one relay, a request:', '', '| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |', '|---|---|---|---|---|---|---|---|---|---|---|'].concat(rows).concat(['']).concat(fine(ROUND_NOTES)).concat(['']) : [];
}

function summaryOf(cap) {
  if (!cap || !(Number(cap.relayAtRestRss) > 0)) return null;
  const relay = spirit.requireScript('spirit/limits/script.js');
  const idleBytes = Number(cap.memberIdleBytes) > 0 ? Number(cap.memberIdleBytes) : relay.ownIdleBytes();
  const busyBytes = idleBytes + relay.SEAT_STREAMS * relay.STREAM_BACKLOG_MAX;
  const rest = Number(cap.relayAtRestRss) / 1048576;
  const members = relay.membersFor(RAM_MB, rest, idleBytes) || 0;
  const perPeer = Number(cap.perReachablePeerBytes) || 0;
  return {
    members: members, idleMembers: relay.idleMembersFor(RAM_MB, rest, idleBytes) || 0,
    memberIdleBytes: idleBytes, memberBusyBytes: busyBytes,
    ramMB: RAM_MB, perMember: relay.SEAT_STREAMS, streams: members * relay.SEAT_STREAMS,
    peers: perPeer > 0 ? Math.floor(DISK_MB * 1048576 / perPeer) : 0, diskMB: DISK_MB,
    measuredAt: Number(cap.measuredAt) || 0, commit: String(cap.commit || ''),
  };
}

function spiritNodes() {
  const lines = process.platform === 'win32'
    ? spawnSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { $_.CommandLine }"], { encoding: 'utf8', windowsHide: true }).stdout
    : spawnSync('ps', ['-eo', 'args'], { encoding: 'utf8' }).stdout;
  return String(lines || '').split(/\r?\n/).filter(function (l) { return /\bnode(\.exe)?["']?\s/i.test(l) && /spirit[\/\\]server\.js/.test(l); }).length;
}
function machineOf() {
  const cpus = os.cpus();
  return {
    platform: process.platform, os: os.type() + ' ' + os.release(), type: os.type(), release: os.release(), arch: process.arch,
    totalRamBytes: os.totalmem(), usedRamBytes: os.totalmem() - os.freemem(),
    cpu: { model: String((cpus[0] && cpus[0].model) || '').trim().replace(/\s+/g, ' '), cores: cpus.length },
    node: { release: String((process.release && process.release.name) || 'node'), version: process.version,
      lts: String((process.release && process.release.lts) || ''), path: process.execPath },
    spiritNodes: spiritNodes(), at: Date.now(),
  };
}

function nodeLabel() { return String((spirit.nodeFacts || {}).name || ''); }
function dayOf(ms) { return spirit.requireScript('spirit/time/script.js').day(Number(ms)); }

function issuesOf(issues) {
  if (!issues) return [];
  const out = ['- The product tree, right now, has ' + n(issues.count) + ' outstanding issues in the test database.'];
  if (issues.module) out.push('- The leading module responsible for that count is ' + issues.module.name + ', with ' + n(issues.module.count) + ' of them.');
  if (issues.suite) out.push('- The leading test suite contributing to the error count is ' + issues.suite.name + ', with ' + n(issues.suite.count) + ' of them.');
  return out;
}
function cognitiveOf(cognitive) {
  if (!cognitive) return [];
  const open = cognitive.scripts ? n(cognitive.scripts) + ' of them have gaps open right now, listed in [the test state](testState.md#cognitive)' : 'none has a gap open right now';
  return ['', '## Cognitive', '', 'SpiritOS also runs cognitive checks, a language model reading its scripts against their documentation: ' + open + '. They are not failing tests.'];
}
function write(out, platform, facts) {
  const f = facts || {};
  const m = f.machine || machineOf();
  const s = f.summary || {};
  const lines = [
    '# Info and Measurements on ' + platform, '',
    'Measurements were taken on **' + dayOf(f.at || Date.now()) + '**' + (nodeLabel() ? ', by **' + nodeLabel() + '**,' : '') + ' for repository commit **' + String(f.commit || 'unknown') + '**', '',
    '## The Machine the Measurements come from', '',
    '- **OS/Platform**: ' + m.type + ' (' + m.platform + ')',
    '- **OS Version**: ' + m.release,
    '- **Node.js Version**: ' + m.node.version,
    '- **Total RAM**: ' + mbOf(m.totalRamBytes),
    '- **CPU**: ' + m.cpu.model + ', ' + m.cpu.cores + ' cores',
    '- **Architecture**: ' + m.arch, '',
    '## Summary', '',
    '- A SpiritOS relay given 512 MB of RAM serves at least ' + n(s.members) + ' members with every stream full, and up to ' + n(s.idleMembers) + ' idle ones.',
    '- A SpiritOS node at rest uses ' + n(s.nodeAtRestMB) + ' MB of RAM.',
    '- A call to a node on its own machine answers in ' + ms(s.loop && s.loop.median) + ' ms, the slowest in ' + ms(s.loop && s.loop.max) + ' ms.',
    '- A card request through a relay takes ' + ms(s.relayed && s.relayed.median) + ' ms, the slowest ' + ms(s.relayed && s.relayed.max) +
      ' ms; sealing and signing take ' + ms(s.relayed && s.relayed.crypto) + ' ms of it.',
  ].concat(ceilingOf(s.rounds)).concat(roundLines(s.rounds)).concat(issuesOf(s.issues)).concat(cognitiveOf(s.cognitive)).concat(['', '## Details', ''])
    .concat((f.details || []).map(function (d) { return '- [' + d.label + '](' + d.file + ')'; })).concat(['']);
  fs.writeFileSync(path.join(out, 'README.md'), lines.join('\n'));
}

function writeList(platformDir) {
  const have = PLATFORMS.filter(function (p) { return fs.existsSync(path.join(platformDir, p, 'README.md')); });
  fs.writeFileSync(path.join(platformDir, 'README.md'), listOf(have));
  return have;
}
function listOf(platforms) {
  const have = PLATFORMS.filter(function (p) { return (platforms || []).indexOf(p) !== -1; });
  return ['# Measurements exists for the following platforms', ''].concat(have.map(function (p) { return '- [' + p + '](' + p + '/README.md)'; })).concat(['']).join('\n');
}

module.exports = { nodeLabel: nodeLabel, dayOf: dayOf, fine: fine, write: write, writeList: writeList, listOf: listOf, summaryOf: summaryOf, machineOf: machineOf };
