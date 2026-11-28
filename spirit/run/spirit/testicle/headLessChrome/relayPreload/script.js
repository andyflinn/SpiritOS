'use strict';
// spirit/run/spirit/testicle/headLessChrome/relayPreload/script.js
// WHAT A SCRATCH RELAY'S OWN PROCESS DOES BEFORE THE ONE SERVER STARTS (goal/G49.27; Andy: "SPECIFY PRECISELY WHY
// spirit/testicle/<tools> cannot follow product rules"): headLessChrome's scratchRelay and scratchFaceRelay start
// `node -r <this file> spirit/server/script.js --relay` in a lab relay's tree, this file being that tree's own copy, so all it
// loads is that tree's, through that tree's spirit object; headLessChrome never loads another tree's module. Once code written
// into a string and planted in the lab tree's state folder (spirit/state/zzScratchRelay.js, zzScratchFaceRelay.js).
// Its own test: ./test/script.js.
//
// What is asked comes in SPIRIT_SCRATCH_RELAY, JSON, read once and taken out of the environment (the relay's own children
// never see it):
//   { debug }                  a plain scratch relay: the spirit object's DEBUG set to debug, as the old preload did
//   { faces: [name], domain }  a relay with faces: relay processor's createRelay hooked, its mailer a stand-in keeping the mail;
//                              once the server has made its relay, each name seated a tick later, by the relay's own join, with a
//                              face, its stream open and logged in by its mailed token; told to the parent over IPC
//                              ({ mail }, { stream, line }, { ready: { relayKey, members } }), and { setFace: [key, name, mail] }
//                              from it honoured (a dishonest relay).
// Loaded with nothing asked (the classifier loads every script), it does nothing.
//
//   asked()        -> what SPIRIT_SCRATCH_RELAY asked, or null; it is gone from the environment after
//   preload(ask)   -> true when it did what was asked, false when nothing was
const SPIRIT = require('../../../script.js');

const ASK = 'SPIRIT_SCRATCH_RELAY';

function asked() {
  const text = process.env[ASK];
  delete process.env[ASK];
  let o = null;
  try { o = JSON.parse(String(text || 'null')); } catch (e) { o = null; }
  return o && typeof o === 'object' ? o : null;
}

function withFaces(o) {
  const R = SPIRIT.requireScript('spirit/relay/processor/script.js');
  const names = Array.isArray(o.faces) ? o.faces : [];
  const domain = String(o.domain || '');
  const made = R.createRelay;
  const mails = [];
  let box = null;
  const send = function (m) { if (process.send) process.send(m); };
  function seat() {
    const auth = SPIRIT.requireScript('spirit/relayAuth/script.js');
    const store = SPIRIT.requireScript('spirit/relay/store/script.js').open(box.rootDir ? box.rootDir() : process.cwd());
    const out = { relayKey: box.relayPublicKey(), members: {} };
    names.forEach(function (name) {
      const id = auth.generateIdentity(name);
      const mail = name + '@example.org';
      box.join(id.publicKey, mail, 'http://127.0.0.1:1/face.html', '');
      const code = /[?&]join=([A-Za-z0-9_-]+)/.exec(mails[mails.length - 1].text)[1];
      box.joinConfirm(id.publicKey, code, '');
      store.members.setFace(id.publicKey, name, mail);
      const sink = { write: function (x) { send({ stream: name, line: String(x) }); return true; }, end: function () {}, on: function () {}, once: function () {}, writeHead: function () {}, setHeader: function () {}, flushHeaders: function () {}, socket: {} };
      box.streamOpen(id.publicKey, auth.sign(id.privateKey, auth.streamMessage(id.publicKey, box.relayPublicKey())), sink);
      box.faceLogin(name, mail);
      const token = mails[mails.length - 1].text.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
      out.members[name] = { publicKey: id.publicKey, privateKey: id.privateKey, sid: box.faceLogin(name, token).session, host: name + '.' + domain };
    });
    // A dishonest relay: it gives a member a face the member never asked for.
    process.on('message', function (m) { if (m && m.setFace) { store.members.setFace(m.setFace[0], m.setFace[1], m.setFace[2]); send({ faceSet: m.setFace[1] }); } });
    send({ ready: out });
  }
  R.createRelay = function (root, deps) {
    box = made(root, Object.assign({}, deps, { sendMail: function (m) { mails.push(m); send({ mail: m }); return Promise.resolve({ ok: true }); } }));
    setImmediate(seat);
    return box;
  };
}

function preload(ask) {
  const o = ask === undefined ? asked() : ask;
  if (!o) return false;
  if (o.faces) withFaces(o);
  else SPIRIT.debugLog(o.debug === true);
  return true;
}

preload();

module.exports = { asked: asked, preload: preload };
