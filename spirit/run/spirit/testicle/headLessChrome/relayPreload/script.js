'use strict';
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
    const store = SPIRIT.requireScript('spirit/nodeStore/script.js').open(box.rootDir ? box.rootDir() : process.cwd());
    const out = { relayKey: box.relayPublicKey(), members: {} };
    const seatOne = function (name) {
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
      return { publicKey: id.publicKey, privateKey: id.privateKey, sid: box.faceLogin(name, token).session, host: name + '.' + domain };
    };
    names.forEach(function (name) { out.members[name] = seatOne(name); });
    process.on('message', function (m) {
      if (m && m.setFace) { store.members.setFace(m.setFace[0], m.setFace[1], m.setFace[2]); send({ faceSet: m.setFace[1] }); }
      if (m && typeof m.seat === 'string') { let member = null; try { member = seatOne(m.seat); } catch (e) { member = null; } send({ seated: { name: m.seat, member: member } }); }
    });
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
