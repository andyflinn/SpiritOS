'use strict';
const fs = require('fs');
const path = require('path');

const ASK_MS = 3000;

function capped(promise, ms, value) {
  return Promise.race([promise, new Promise(function (r) { const t = setTimeout(function () { r(value); }, ms); if (t.unref) t.unref(); })]);
}
function ask(base, call, args) {
  const sent = spirit.requireScript('spirit/testicle/headLessChrome/script.js').labCall(new URL(base).port, call, args).then(function (r) { return r.status; });
  return capped(sent, ASK_MS, 0);
}
function answering(base, key, by) {
  return ask(base, key + '.debug', {}).then(function (status) {
    if (status === 200 || Date.now() >= by) return status === 200;
    return new Promise(function (r) { setTimeout(r, 20); }).then(function () { return answering(base, key, by); });
  });
}
function serverApps(run) {
  const apps = path.join(run, 'spirit', 'app');
  let found = [];
  try { found = fs.readdirSync(apps, { withFileTypes: true }).filter(function (d) { return d.isDirectory() && d.name !== 'testicle'; }); } catch (e) { return []; }
  return found.map(function (d) { return path.relative(run, path.join(apps, d.name)).split(path.sep).join('/'); })
    .filter(function (dir) { return fs.existsSync(path.join(run, spirit.appParts(dir).server)); })
    .map(function (dir) { return spirit.dottedPath(dir); });
}
function closeTabs(port) {
  if (!port) return Promise.resolve(0);
  return fetch('http://127.0.0.1:' + port + '/json/version').then(function (r) { return r.json(); }).then(function (v) {
    if (!v || !v.webSocketDebuggerUrl) return 0;
    return capped(new Promise(function (resolve) {
      const sock = new WebSocket(v.webSocketDebuggerUrl);
      let n = 0;
      const waiting = {};
      const send = function (method, params) { const id = ++n; sock.send(JSON.stringify({ id: id, method: method, params: params || {} })); return new Promise(function (r) { waiting[id] = r; }); };
      const done = function (count) { try { sock.close(); } catch (e) {  } resolve(count); };
      sock.onmessage = function (m) { let x = null; try { x = JSON.parse(String(m.data)); } catch (e) { x = null; } if (x && x.id && waiting[x.id]) { waiting[x.id](x); delete waiting[x.id]; } };
      sock.onerror = function () { done(0); };
      sock.onopen = function () {
        send('Target.getBrowserContexts').then(function (x) {
          const ids = (x && x.result && x.result.browserContextIds) || [];
          return Promise.all(ids.map(function (id) { return send('Target.disposeBrowserContext', { browserContextId: id }); })).then(function () { done(ids.length); });
        }, function () { done(0); });
      };
    }), ASK_MS, 0);
  }, function () { return 0; });
}
function repair(env) {
  const e = env || {};
  const base = e.SPIRIT_MOUNT_BASE;
  if (!base) return Promise.resolve({ alive: false, apps: 0, tabs: 0 });
  return ask(base, 'spirit.branch', {}).then(function (status) {
    if (status !== 200) return { alive: false, apps: 0, tabs: 0 };
    const apps = serverApps(e.SPIRIT_MOUNT_RUN || '');
    return Promise.all(apps.map(function (key) { return ask(base, 'spirit.app.active', { key: key, active: true }).then(function () { return answering(base, key, Date.now() + ASK_MS); }); }))
      .then(function () { return closeTabs(e.SPIRIT_CHROME_PORT); })
      .then(function (tabs) { return { alive: true, apps: apps.length, tabs: tabs }; });
  });
}

module.exports = { repair: repair };
