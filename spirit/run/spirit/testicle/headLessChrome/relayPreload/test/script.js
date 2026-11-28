'use strict';
const SPIRIT = require('../../../../script.js');

// spirit/run/spirit/testicle/headLessChrome/relayPreload/test/script.js
// The test of spirit/testicle/headLessChrome/relayPreload/script.js, and of no other module (spec: ./script.md): what it reads
// from SPIRIT_SCRATCH_RELAY, and what it does in a process of its own, preloaded (-r) as headLessChrome preloads it: nothing
// when nothing is asked, the spirit object's DEBUG for a plain relay, the relay's members seated for a relay with faces. The
// relays it serves, started on lab relays, are headLessChrome's own test (scratchRelay) and the relay suites' (scratchFaceRelay).

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const PRELOAD = SPIRIT.requireScript('spirit/testicle/headLessChrome/relayPreload/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/headLessChrome/relayPreload/test/script';
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });

const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const FILE = path.join(RUN, 'spirit', 'testicle', 'headLessChrome', 'relayPreload', 'script.js');
const ASK = 'SPIRIT_SCRATCH_RELAY';
// A process preloaded with it, asked ask (none when undefined), running code after; its IPC messages and its output kept.
function preloaded(ask, code, cwd, ms) {
  const env = Object.assign({}, process.env);
  delete env[ASK];
  if (ask !== undefined) env[ASK] = JSON.stringify(ask);
  const kid = spawn(process.execPath, ['-r', FILE, '-e', code], { cwd: cwd || RUN, stdio: ['ignore', 'pipe', 'ignore', 'ipc'], env: env });
  const got = { out: '', messages: [] };
  kid.stdout.on('data', function (d) { got.out += d; });
  return new Promise(function (resolve) {
    const t = setTimeout(function () { try { kid.kill(); } catch (e) { /* gone */ } }, ms || 30000);
    kid.on('message', function (m) { got.messages.push(m); if (m && m.ready) { try { kid.kill(); } catch (e) { /* gone */ } } });
    kid.on('close', function () { clearTimeout(t); resolve(got); });
  });
}
const SPIRIT_FILE = JSON.stringify(path.join(RUN, 'spirit', 'script.js'));

test.run('asked takes what SPIRIT_SCRATCH_RELAY asks and leaves it out of the environment', 0.4, function () {
  const was = process.env[ASK];
  process.env[ASK] = JSON.stringify({ debug: true });
  const a = PRELOAD.asked();
  const gone = !(ASK in process.env);
  if (was !== undefined) process.env[ASK] = was;
  return (!!a && a.debug === true && gone) || false;
}, test.limit.quick);
test.run('with nothing asked, preload does nothing and says so', 0.4, function () {
  const was = process.env[ASK];
  delete process.env[ASK];
  const r = PRELOAD.preload();
  if (was !== undefined) process.env[ASK] = was;
  return r === false;
}, test.limit.quick);
test.run('preloaded for a plain relay, the spirit object\'s DEBUG is as asked, on or off', 0.4, async function () {
  const code = 'process.stdout.write(String(require(' + SPIRIT_FILE + ').debugLog()) + "|" + (process.env.' + ASK + ' === undefined));';
  const on = await preloaded({ debug: true }, code);
  const off = await preloaded({ debug: false }, code);
  return (on.out === 'true|true' && off.out === 'false|true') || false;
}, test.limit.slow, { why: 'two processes of their own load the spirit object' });
test.run('preloaded for faces, the relay the process makes seats each member, logged in, and says it is ready', 0.4, async function () {
  const root = tempFolder(ROUTE + '/faces');
  // An identity and an owner of its own, as the one server and scratchFaceRelay give a lab relay before the relay is made.
  const A = SPIRIT.requireScript('spirit/relayAuth/script.js');
  A.saveIdentity(root, A.generateIdentity('relay'));
  A.writeOwner(root, A.generateIdentity('owner').publicKey);
  // Its face domain, as scratchFaceRelay writes it: a face logs in only where the relay has one.
  fs.writeFileSync(path.join(root, 'spirit', 'state', 'face.json'), JSON.stringify({ domain: 'relay.example' }));
  const code = 'const S = require(' + SPIRIT_FILE + '); S.requireScript("spirit/relay/processor/script.js").createRelay(process.cwd(), {});';
  const got = await preloaded({ faces: ['harbour', 'quay'], domain: 'relay.example' }, code, root);
  const ready = got.messages.filter(function (m) { return m && m.ready; })[0];
  const members = ready ? ready.ready.members : {};
  const seated = ['harbour', 'quay'].every(function (n) { return !!members[n] && !!members[n].sid && members[n].host === n + '.relay.example'; });
  return (!!ready && !!ready.ready.relayKey && seated && got.messages.some(function (m) { return m && m.mail; })) || false;
}, test.limit.slow, { why: 'a process of its own makes a relay and seats its members' });
