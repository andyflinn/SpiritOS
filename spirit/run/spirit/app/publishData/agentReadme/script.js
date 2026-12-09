'use strict';
require('../../../script.js');

// spirit/run/spirit/app/publishData/agentReadme/script.js
// THE PLATFORM'S README (goal/G47.1, box v170, "#### publishData"), written by publishData.js into platform/<platform>/,
// and the list of platforms, platform/README.md. In this order, as the box has it:
//   the title "# Info and Measurements on <platform-name>"
//   "Measurements were taken on **<Weekday>, <Month> <day-number-in-month>, <four-digit-year>, <hh:mm> UTC** for repository commit **<commit-id>**"
//   "## The Machine the Measurements come from", six bullets, each value node.js's system info
//   "## Summary": the members a 512 MB relay serves, a node at rest, a call on its own machine, a card request through a relay,
//     and a line for each round of the 120/720 measurement (goal/G49.40, box v16)
//   "## Details": links to documents beside it, testState.md first
// No raw numbers: only these lines (the box: "no iteration of a measurement is published, only these lines").
//
// THE MEMBERS FIGURES ARE THE RELAY'S OWN RULE (box v170: "<number-of-users> computed by the relay's own rule"):
// spirit/limits/script.js's membersFor and idleMembersFor, at 512 MB, less the relay's memory at rest as publishData measured it on its lab relay
// (relayAtRestRss), in seats of SEAT_STREAMS streams; since goal/G49.40 (box v6) twice, a member counted at full blast and idle,
// from the idle cost this run measured (its box: "at least <busy> members with every stream full, and up to <idle> idle ones").
//
//   write(out, platform, facts)   writes out/README.md; facts: { at (a Date), commit, machine?, summary }, summary
//                                 { members, nodeAtRestMB, loop: {median, max}, relayed: {median, max, crypto},
//                                 rounds: { pairs: { 1, 2, 3 }, mesh: { 3, 4, 5, 6 } } }, details
//                                 [{ label, file }]; machine defaults to machineOf(), this machine now
//   writeList(platformDir)        writes platformDir/README.md: its title and one link per platform folder holding a README.md
//   summaryOf(capacity)           { members, ramMB, perMember, streams, peers, diskMB, measuredAt, commit } or null
//   machineOf()                   the facts of this machine

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RAM_MB = 512;
const DISK_MB = 512;
// The platforms a folder may be named after (goal/G47.1, box v104: "the platforms will be \"windows\", \"wsl\" and \"ubuntu\"").
const PLATFORMS = ['windows', 'wsl', 'ubuntu'];

// A number with its thousands separated by commas (no locale call: a time is the one painter's, and a number needs none).
function n(x) { return String(Number(x || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function mbOf(bytes) { return n(Math.round(Number(bytes || 0) / 1048576)) + ' MB'; }
function ms(x) { return String(Math.round(Number(x || 0) * 10) / 10); }
// Milliseconds as seconds, one decimal.
function secs(x) { return String(Math.round(Number(x || 0) / 100) / 10); }
// The rounds of one group, each its size and its request's slowest, fastest and average, then the refused of them all.
// THE ROUNDS AS A TABLE (goal/G49.40; Andy: "reports in table format?", then "go!"; and its requests in all, Andy: "nice if the table
// showed total requests as well, like the new (nice) status messages, it will hint at where the relays concurrent work happens"; then
// "the two missing columns in the table, total requests and total runtime, and shorten the columns headings to one word"): a row a round, group 1 then group 2, so the
// curve reads down a column; an empty list when the run measured none.
// WHAT EACH COLUMN MEANS, IN FINE PRINT BELOW THE TABLE (goal/G49.40; Andy: "annotate the meanings of columns in fine-print below
// table?", then "go"): one line a column, what it measures and in what unit.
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
// ONE RELAY'S CEILING ON THIS MACHINE (goal/G49.40; Andy: "do it. i wonder."): a second of one core over the relay's processor time per
// request in the six-node round, the busiest; none when it was not measured.
function ceilingOf(r) {
  const x = r && r.mesh && r.mesh['6'];
  if (!x || !(Number(x.relay) > 0)) return [];
  return ['- One relay, given one full core of this machine, could carry about ' + n(Math.round(1000 / Number(x.relay))) + ' requests a second (' + ms(x.relay) + ' ms of its processor time per request, in the six-node round).'];
}
function fine(notes) { return notes.map(function (t) { return '<sub>' + t + '</sub><br>'; }); }
function roundLines(r) {
  if (!r || !r.pairs || !r.mesh) return [];
  // Marked as the reports mark green and red (goal/G49.40, Andy: "i like red and green marked with glyphs"): a round with refused requests
  // starts with ❌, one with none ✅, and its refused count above 0 reads ❌ <n>.
  const row = function (x, what) { const bad = Number(x.refused) > 0; return '| ' + (bad ? '❌ ' : '✅ ') + what + ' | ' + n(x.perSender) + ' | ' + n(x.posts) + ' | ' + secs(x.runtime) + ' s | ' + ms(x.slowest) + ' ms | ' + ms(x.fastest) + ' ms | ' + ms(x.average) + ' ms | ' + ms(x.wait) + ' ms | ' + ms(x.flight) + ' ms | ' + ms(x.relay) + ' ms | ' + (bad ? '❌ ' : '') + n(x.refused) + ' |'; };
  const rows = ['1', '2', '3'].filter(function (k) { return r.pairs[k]; }).map(function (k) { return row(r.pairs[k], k + (k === '1' ? ' pair' : ' pairs') + ' at once'); })
    .concat(['3', '4', '5', '6'].filter(function (k) { return r.mesh[k]; }).map(function (k) { return row(r.mesh[k], k + ' nodes each to all the others'); }));
  return rows.length ? ['', 'Through one relay, a request:', '', '| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |', '|---|---|---|---|---|---|---|---|---|---|---|'].concat(rows).concat(['']).concat(fine(ROUND_NOTES)).concat(['']) : [];
}

function summaryOf(cap) {
  if (!cap || !(Number(cap.relayAtRestRss) > 0)) return null;
  // THE ONE FORMULA, THE RELAY'S OWN, WITHOUT LOADING A RELAY (goal/G49.37; Andy: "that number IS only a fucking compute").
  const relay = spirit.requireScript('spirit/limits/script.js');
  // A member at full blast and an idle one (goal/G49.40, box v6): this run's measured idle cost when it has one, the committed
  // figure otherwise, and its buffers full on top for the busy count.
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
    measuredAt: String(cap.measuredAt || ''), commit: String(cap.commit || ''),
  };
}

// The SpiritOS node processes on this machine: node processes running spirit/server/script.js.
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
    spiritNodes: spiritNodes(), at: new Date().toISOString(),
  };
}

// "<Weekday>, <Month> <day-number-in-month>, <four-digit-year>, <hh:mm> UTC", the day and the minute of the run, in UTC
// (goal/G49.5; Andy: "README.md does not show the fucking time at all (UTC!!!)").
var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function dayOf(at) {
  var day = WEEKDAYS[at.getUTCDay()] + ', ' + MONTHS[at.getUTCMonth()] + ' ' + at.getUTCDate() + ', ' + at.getUTCFullYear();
  return day + ', ' + at.toISOString().slice(11, 16) + ' UTC';
}

// THE OUTSTANDING ISSUES, THREE BULLETS OF THE SUMMARY (goal/G48.5, Andy: "The product tree, right now, has <number>
// outstanding issues in the test database.", "The leading module responsible for that count is <full-module-name>.", "The
// leading test suite contributing to the error count is <full-suite-name>."): from issues { count, module, suite }, each
// leader { name, count } or null; none when publishData read no test state; the two leaders left out when nothing is red.
// EACH LEADER WITH ITS OWN COUNT (Andy: "fix my bullets to also reflect the errors contributed by the leading script and
// suite."): "..., with <n> of them."
function issuesOf(issues) {
  if (!issues) return [];
  const out = ['- The product tree, right now, has ' + n(issues.count) + ' outstanding issues in the test database.'];
  if (issues.module) out.push('- The leading module responsible for that count is ' + issues.module.name + ', with ' + n(issues.module.count) + ' of them.');
  if (issues.suite) out.push('- The leading test suite contributing to the error count is ' + issues.suite.name + ', with ' + n(issues.suite.count) + ' of them.');
  return out;
}
function write(out, platform, facts) {
  const f = facts || {};
  const m = f.machine || machineOf();
  const s = f.summary || {};
  const lines = [
    '# Info and Measurements on ' + platform, '',
    'Measurements were taken on **' + dayOf(f.at || new Date()) + '** for repository commit **' + String(f.commit || 'unknown') + '**', '',
    '## The Machine the Measurements come from', '',
    '- **OS/Platform**: ' + m.type + ' (' + m.platform + ')',
    '- **OS Version**: ' + m.release,
    '- **Node.js Version**: ' + m.node.version,
    '- **Total RAM**: ' + mbOf(m.totalRamBytes),
    '- **CPU**: ' + m.cpu.model + ', ' + m.cpu.cores + ' cores',
    '- **Architecture**: ' + m.arch, '',
    '## Summary', '',
    // goal/G49.40, box v6, "what is published".
    '- A SpiritOS relay given 512 MB of RAM serves at least ' + n(s.members) + ' members with every stream full, and up to ' + n(s.idleMembers) + ' idle ones.',
    '- A SpiritOS node at rest uses ' + n(s.nodeAtRestMB) + ' MB of RAM.',
    '- A call to a node on its own machine answers in ' + ms(s.loop && s.loop.median) + ' ms, the slowest in ' + ms(s.loop && s.loop.max) + ' ms.',
    '- A card request through a relay takes ' + ms(s.relayed && s.relayed.median) + ' ms, the slowest ' + ms(s.relayed && s.relayed.max) +
      ' ms; sealing and signing take ' + ms(s.relayed && s.relayed.crypto) + ' ms of it.',
    // goal/G49.40, box v16, the 120/720 measurement: a line a round, group 1 by its pairs then group 2 by its nodes, so the curve reads
    // down the page, each its slowest, fastest and average request ("data each measurement outlined here: slowest, fastest, average").
  ].concat(ceilingOf(s.rounds)).concat(roundLines(s.rounds)).concat(issuesOf(s.issues)).concat(['', '## Details', ''])
    .concat((f.details || []).map(function (d) { return '- [' + d.label + '](' + d.file + ')'; })).concat(['']);
  fs.writeFileSync(path.join(out, 'README.md'), lines.join('\n'));
}

// THE LIST OF PLATFORMS (box v170: "platform/README.md holds the title \"Measurements exists for the following platforms\"
// and one bullet per platform folder (windows, wsl, ubuntu), each a link to that folder's README.md, and nothing else"):
// written whole from the folders there, so a run on one machine keeps the others' lines.
function writeList(platformDir) {
  const have = PLATFORMS.filter(function (p) { return fs.existsSync(path.join(platformDir, p, 'README.md')); });
  fs.writeFileSync(path.join(platformDir, 'README.md'), listOf(have));
  return have;
}
// The list's text for the platforms named, in PLATFORMS' order, each named once: publishData builds it from what origin's master
// holds and its own platform (goal/G49.40), without the folders on this disc.
function listOf(platforms) {
  const have = PLATFORMS.filter(function (p) { return (platforms || []).indexOf(p) !== -1; });
  return ['# Measurements exists for the following platforms', ''].concat(have.map(function (p) { return '- [' + p + '](' + p + '/README.md)'; })).concat(['']).join('\n');
}

module.exports = { dayOf: dayOf, fine: fine, write: write, writeList: writeList, listOf: listOf, summaryOf: summaryOf, machineOf: machineOf };
