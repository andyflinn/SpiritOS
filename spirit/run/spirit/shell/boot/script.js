'use strict';

(function () {
  var desktop = document.getElementById('desktop');
  var offline = document.getElementById('app-offline');
  var banner = document.getElementById('face-banner');
  if (!desktop || !banner) return;
  var state = window.spirit.faceState || { home: true, loggedIn: true };
  var link = { up: null, loaded: false };

  function say(text, action) {
    banner.innerHTML = '';
    banner.hidden = !text;
    if (!text) return;
    var words = document.createElement('span');
    words.textContent = text;
    banner.appendChild(words);
    if (action) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = action.label;
      b.addEventListener('click', action.run);
      banner.appendChild(b);
    }
  }

  function ask(verb, args) {
    if (state.home) {
      var name = String(verb);
      var dot = name.indexOf('.');
      var fam = dot > 0 ? spirit[name.slice(0, dot)] : null;
      var fn = fam && typeof fam[name.slice(dot + 1)] === 'function' ? fam[name.slice(dot + 1)] : null;
      if (!fn) return Promise.resolve({ status: 400, text: '', body: { ok: false, code: 'no-such-verb', error: 'no verb ' + name } });
      return spirit.callOutcome(fn(args || {})).then(function (o) { return { status: o.status, text: o.body == null ? '' : JSON.stringify(o.body), body: o.body }; });
    }
    return spirit.faceLink.ask(verb, args || {});
  }
  function fileText(path) {
    var clean = String(path).replace(/^\/+/, '');
    var got = state.home
      ? fetch('/' + clean).then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); })
      : spirit.faceLink.call({ get: clean }).then(function (r) { return { status: r.status, text: new TextDecoder().decode(r.bytes) }; });
    return got.then(function (r) {
      if (r.status !== 200) throw new Error(clean + ' answered ' + r.status);
      return r.text;
    });
  }

  var subscribers = [];
  var linkJobs = {};
  var presence = {};
  var streamStopped = false;
  var stream = null;
  var here = false;

  var stoodBefore = false;
  function setConnected(up, why) {
    if (offline && !up) offline.textContent = why ? 'not connected: ' + why : 'not connected';
    if (link.up === up) return;
    link.up = up;
    if (offline) offline.hidden = !!up;
    subscribers.slice().forEach(function (h) { if (h.onConnection) { try { h.onConnection(up); } catch (e) {  } } });
    if (up && stoodBefore) subscribers.slice().forEach(function (h) { if (h.onReconnect) { try { h.onReconnect(); } catch (e) {  } } });
    if (up) stoodBefore = true;
  }
  function jobsList() { return Object.keys(linkJobs).map(function (k) { return linkJobs[k]; }); }
  function update(job) {
    if (!(job.alive === true && Object.keys(job).length === 2)) linkJobs[job.id] = job;
    subscribers.slice().forEach(function (h) { if (h.onUpdate) { try { h.onUpdate(job); } catch (e) {  } } });
  }
  function events(handlers) {
    var h = handlers || {};
    if (state.home) return spirit.eventStream.subscribe(h);
    subscribers.push(h);
    if (h.onSnapshot) { try { h.onSnapshot(jobsList()); } catch (e) {  } }
    if (h.onConnection) { try { h.onConnection(link.up); } catch (e) {  } }
    return function unsubscribe() { subscribers = subscribers.filter(function (x) { return x !== h; }); };
  }
  function deliver(ev) {
    if (!ev || typeof ev !== 'object') return;
    if (ev.event === 'job-updated' && ev.data && ev.data.id) update(ev.data);
    else if (ev.event === 'presence' && ev.data && ev.data.key) {
      presence[ev.data.key] = { present: ev.data.present === true, at: ev.data.at };
      var table = {};
      Object.keys(presence).forEach(function (k) { table[k] = presence[k]; });
      update({ id: 'spirit.contact', data: { presence: table } });
    } else if (ev.event === 'job-deleted' && ev.data) {
      delete linkJobs[ev.data];
      subscribers.slice().forEach(function (h) { if (h.onDelete) { try { h.onDelete(ev.data); } catch (e) {  } } });
    } else if (ev.event === 'relay-event' && ev.data) {
      subscribers.slice().forEach(function (h) { if (h.onRelayEvent) { try { h.onRelayEvent(ev.data); } catch (e) {  } } });
    } else if (ev.event === 'spirit.peer' && ev.data && ev.data.hash) {
      subscribers.slice().forEach(function (h) { if (h.onPeerStatus) { try { h.onPeerStatus(ev.data); } catch (e) {  } } });
    } else if (ev.event === 'contact.rename' && ev.data && ev.data.key) {
      subscribers.slice().forEach(function (h) { if (h.onContactRename) { try { h.onContactRename(ev.data); } catch (e) {  } } });
    } else if (ev.event === 'taken') {
      stopStream();
      setConnected(false);
      say('This face was taken by another device.', { label: 'Connect here', run: connectHere });
    }
  }
  function stopStream() {
    streamStopped = true;
    if (stream) { var s = stream; stream = null; s.stop(); }
  }
  function connectHere() { say(''); here = true; openStream(); }
  function line(l) {
    var L = spirit.faceLink;
    var got = null;
    try { got = JSON.parse(l); } catch (e) { return Promise.resolve(); }
    if (got && got.type === 'refused') {
      if (got.code === 'face-elsewhere') {
        stopStream();
        setConnected(false);
        say('Your face is open on another device; connecting here ends it there.', { label: 'Connect here', run: connectHere });
      } else if (got.status === 401) { window.location.reload(); } else setConnected(false, 'the relay refused the stream: ' + (got.error || got.status));
      return Promise.resolve();
    }
    setConnected(true);
    if (!L.sealed) { deliver(got); return Promise.resolve(); }
    return Promise.resolve(spirit.requireScript('spirit/shell/seal/script.js')).then(function (seal) {
      return seal.open(L.key.privateKey, L.key.publicKey, L.node.publicKey, L.key.publicKey, got);
    }).then(function (o) { if (o) String(o.text).split('\n').forEach(function (t) { if (t) deliver(JSON.parse(t)); }); });
  }
  function openStream() {
    if (state.home || stream) return;
    streamStopped = false;
    stream = spirit.readStream({
      lines: true,
      any: true,
      open: function (signal) {
        var L = spirit.faceLink;
        var args = {};
        if (L.sealed) args.key = L.key.publicKey;
        if (here) args.here = true;
        here = false;
        return fetch('/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', signal: signal,
          body: JSON.stringify({ call: 'spirit.relay.face.events', args: args }) });
      },
      unit: line,
      onDown: function (why) { if (!streamStopped) setConnected(false, why); },
    });
  }

  function inject(path, text) {
    if (/\.css$/.test(path)) {
      var style = document.createElement('style');
      style.textContent = text;
      document.head.appendChild(style);
      return;
    }
    var s = document.createElement('script');
    s.textContent = text + '\n//# sourceURL=' + path;
    document.body.appendChild(s);
  }
  var FACE_PARTS = [
    'spirit/shell/shell.css',
    'spirit/shell/face.css',
  ];
  function loadParts() {
    var asked = FACE_PARTS.map(function (p) { return fileText(p).then(function (t) { return t; }, function () { return null; }); });
    return asked.reduce(function (chain, got, i) {
      return chain.then(function () { return got; }).then(function (text) { if (text != null) inject(FACE_PARTS[i], text); });
    }, Promise.resolve());
  }

  function loadShell() {
    return Promise.resolve(spirit.requireScript('spirit/element/script.js')).then(function (E) {
      desktop.innerHTML = '';
      desktop.classList.add('shell-area');
      desktop.hidden = false;
      if (E && typeof E.create === 'function') E.create(desktop);
    }).then(null, function (e) { say('The shell could not be loaded: ' + ((e && e.message) || e)); });
  }

  function start() {
    var home = !!state.home;
    if (!home) spirit.faceLink.onDown(function (why) { setConnected(false, why); });
    var held = [];
    if (home) {
      setConnected(true);
      window.spirit.transport = { events: function (h) { held.push(h); return function () { held = held.filter(function (x) { return x !== h; }); }; } };
    } else {
      window.spirit.transport.events = events;
    }
    var parts = function () {
      return loadParts().then(function () { return Promise.all([window.spirit.requireScript('spirit/element/search/file/row/script.js'), window.spirit.requireScript('spirit/job/script.js')]); })
        .then(null, function () {  });
    };
    return Promise.resolve(window.spirit.startPage()).then(parts, parts).then(function () {
      if (home) {
        var waiting = held;
        held = [];
        delete window.spirit.transport;
        waiting.forEach(function (h) { spirit.eventStream.subscribe(h); });
      }
      link.loaded = true;
      openStream();
      joinFromLink();
      return loadShell();
    }, function (e) {
      setConnected(false);
      say(String((e && e.message) || e));
    });
  }


  var joinCode = '';
  var joinRelayKey = '';
  try { var q = new URLSearchParams(window.location.search); joinCode = q.get('join') || ''; joinRelayKey = q.get('relay') || ''; } catch (e) { joinCode = ''; }
  function joinFromLink() {
    if (!joinCode) return;
    var code = joinCode;
    joinCode = '';
    Promise.all([window.spirit.requireScript('spirit/element/joinSteps/script.js'), Promise.resolve(spirit.readyPromise).then(function () { return spirit.requireScript('spirit/contact/script.js'); }).then(function (sp) { return sp.search({ q: '*', relay: true }); })]).then(function (got) {
      var S = got[0];
      var s = got[1];
      var url = S ? S.linkRelay(joinRelayKey, (s && s.items) || []) : '';
      if (!url) throw new Error('this node lists no relay that sent this link');
      return ask('spirit.contact.join', { key: joinRelayKey, email: '', code: code });
    }).then(function (r) {
      var b = (r && r.body) || {};
      say(r && r.status === 200 && !!b.url ? 'Email address verified on ' + (b.url || 'the relay') + '.'
        : r && r.status === 201 && !!b.url ? 'Joined ' + (b.url || 'the relay') + (b.label ? ' as ' + b.label : '') + '.'
        : 'The join did not finish: ' + (b.error || 'no answer') + '. Ask again with your email.');
    }, function (e) { say('The join did not finish: ' + ((e && e.message) || 'this node did not answer') + '.'); });
  }
  if ((window.location.search || '').length > 1) { try { window.history.replaceState(null, '', window.location.pathname); } catch (e) {  } }
  if (!state.home && spirit.faceLink && !spirit.faceLink.sealed) say('This browser cannot seal: your traffic is readable on the relay.');
  start();
}());
