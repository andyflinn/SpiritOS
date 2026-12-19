'use strict';
(function () {
  function asked(p) {
    var a = window.spirit && typeof window.spirit.requireScript === 'function' ? Promise.resolve(window.spirit.requireScript(p)) : Promise.reject(new Error('not on this page: ' + p));
    a.catch(function () {  });
    return a;
  }
  var AGENT = asked('spirit/app/agent/script.js');
  var CHAT = asked('spirit/api/openaichat/script.js');
  var LIMITER = asked('spirit/listLimiter/script.js');
  var ANSWERS = asked('spirit/app/agent/answer/script.js');
  var BYTES_PER_TOKEN = 3;
  var NEWEST = 0.1;
  var STEP = 0.000001;
  function bytesOf(value) { return new TextEncoder().encode(JSON.stringify(value)).length; }
  function fitted(limiter, persona, talk, line, size) {
    var head = persona ? [{ role: 'system', content: persona }] : [];
    var tail = [{ role: 'user', content: line }];
    if (!(size > 0)) return head.concat(talk, tail);
    var room = Math.floor(size * 3 / 4) * BYTES_PER_TOKEN;
    var anchors = head.concat(tail);
    if (bytesOf(anchors) > room) throw new Error('the persona and this line alone do not fit the model\'s context of ' + size + ' tokens');
    var bucket = limiter.createProbabilityBucket(room);
    if (head.length) bucket.seatFor(1, { at: -1, messages: head });
    bucket.seatFor(0.9, { at: Infinity, messages: tail });
    var pieces = Math.floor(talk.length / 2);
    for (var i = 0; i < pieces; i++) bucket.seatFor(Math.max(0, NEWEST - (pieces - 1 - i) * STEP), { at: i, messages: talk.slice(i * 2, i * 2 + 2) });
    var kept = bucket.serialize().items.slice().sort(function (a, b) { return a.at - b.at; });
    return kept.reduce(function (all, piece) { return all.concat(piece.messages); }, []);
  }
  function clock(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var made = 0;
  function whyOf(e) {
    var why = e && e.body && e.body.extra && e.body.extra.why;
    return String(why || (e && e.message) || 'refused');
  }
  function refusedWhy(e, model) {
    var code = e && e.body && e.body.code;
    if (code === 'no-such-offer' || code === 'api-inactive') return 'the pairing ' + model + ' came from is gone from Providers';
    return whyOf(e);
  }
  var CHECK_MS = 5000;
  function loadedFor(chat, answers, offer, name) {
    var timer = null;
    var late = new Promise(function (done) { timer = setTimeout(function () { done(null); }, CHECK_MS); });
    return Promise.race([chat.models({ offer: offer }).then(function (r) { return r; }, function () { return null; }), late]).then(function (r) {
      clearTimeout(timer);
      return answers.loadedIn(r, name) || { unchecked: true };
    });
  }

  function create(container, options) {
    var o = options || {};
    var persona = o.persona || {};
    var pre = 'cp' + (++made) + '-';
    var root = document.createElement('div');
    root.style.cssText = 'flex:1 1 auto;min-height:0;height:100%;display:flex;flex-direction:column;overflow:hidden';
    root.innerHTML =
      '<div id="' + pre + 'title" style="flex:none"></div>' +
      '<div id="' + pre + 'log" style="flex:1 1 0;min-height:0;overflow-y:auto"></div>' +
      '<div id="' + pre + 'row" class="agent-chat-row">' +
        '<textarea id="' + pre + 'line" style="height:6em;min-width:0;resize:none"></textarea>' +
        '<div class="agent-chat-controls">' +
          '<span id="' + pre + 'think" hidden></span>' +
          '<button type="button" id="' + pre + 'send">Send</button>' +
        '</div>' +
      '</div>';
    container.appendChild(root);
    var gone = false;
    Promise.all([keepAnswer('spirit/element/table/list/script.js'), keepAnswer('spirit/element/icon/script.js')]).then(function () {
      if (gone) return;
      root.querySelector('#' + pre + 'title').innerHTML = ANSWER['spirit/element/table/list/script.js'].titleRow({ icon: '💬' }, ['Chat with ' + (persona.label || '')]);
    });
    var line = root.querySelector('#' + pre + 'line');
    var sendButton = root.querySelector('#' + pre + 'send');
    var log = root.querySelector('#' + pre + 'log');
    Promise.resolve(keepAnswer('spirit/element/fieldInput/script.js')).then(function () {
      var F = ANSWER['spirit/element/fieldInput/script.js'];
      if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); }
      if (!gone && F) F.attach(line, 'spirit/type/string/paragraph/script.js');
    }, function () {  });
    var effort = '';
    var listedFor = null;
    var slider = null;
    function thinkingFor(m) {
      if (!m || !m.offer || m.offer === listedFor) return Promise.resolve();
      listedFor = m.offer;
      var holder = root.querySelector('#' + pre + 'think');
      return Promise.all([asked('spirit/element/slider/script.js'), asked('spirit/fs/script.js'), asked('spirit/provider/offer/script.js'), asked('spirit/provider/script.js')]).then(function (p) {
        return p[2]['get']({ id: m.offer }).then(function (offer) {
          return p[3]['get']({ id: offer.provider });
        }).then(function (provider) {
          var file = provider.plugin ? 'spirit/provider/plugin/' + provider.plugin + '/effort.json' : 'spirit/api/openaichat/proxy/effort.json';
          return Promise.resolve(p[1].loadFile(file)).then(function (text) {
            var names = JSON.parse(String(text));
            effort = '';
            if (slider) { slider.destroy(); slider = null; }
            holder.hidden = true;
            if (gone || !Array.isArray(names) || names.length < 2) return;
            holder.hidden = false;
            slider = p[0].create(holder, { lowest: 0, highest: names.length - 1, step: 1, value: 0, default: 0, names: names, change: function (v) { effort = names[v] || ''; } });
          });
        });
      }).catch(function () { listedFor = null;  });
    }
    AGENT.then(function (agent) {
      return agent['persona.get']({ id: String(persona.id || '') }).then(function (row) { return agent['model.get']({ id: row.model }); }).then(thinkingFor);
    }).catch(function () {  });
    var talk = [];
    var waiting = false;
    function entry(who, text) {
      var d = document.createElement('div');
      d.className = 'agent-block';
      var b = document.createElement('b');
      b.textContent = who;
      var words = document.createElement('div');
      words.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
      words.textContent = text;
      d.appendChild(b);
      d.appendChild(words);
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    }
    function note(text) {
      var d = document.createElement('div');
      d.className = 'job-manifest-note';
      d.textContent = text;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    }
    function rowOf(agent, table, id, gone) {
      return agent[table + '.get']({ id: id }).catch(function (e) { throw new Error(e && e.body && e.body.code === 'no-such-row' ? gone : whyOf(e)); });
    }
    var switchTo = '';
    var checked = '';
    var sizes = {};
    var standing = null;
    function waitFor(words, answer) {
      var box = note('');
      var said = document.createElement('span');
      var stop = document.createElement('button');
      stop.type = 'button';
      stop.textContent = 'Stop';
      box.appendChild(said);
      box.appendChild(document.createTextNode(' '));
      box.appendChild(stop);
      var began = Date.now();
      function count() { said.textContent = words + ' ' + clock(Date.now() - began); }
      count();
      var ticking = setInterval(count, 1000);
      function end() { clearInterval(ticking); standing = null; if (box.parentNode) box.parentNode.removeChild(box); }
      standing = end;
      var stopped = new Promise(function (resolve, reject) {
        stop.addEventListener('click', function () { var e = new Error('stopped'); e.stopped = true; reject(e); });
      });
      return Promise.race([answer(), stopped]).then(function (r) { end(); return r; }, function (e) { end(); throw e; });
    }
    function ask(text) {
      return AGENT.then(function (agent) {
        return rowOf(agent, 'persona', String(persona.id || ''), 'this persona is gone').then(function (p) {
          if (!p.model) throw new Error('this persona has no model: give it one in Personas');
          return rowOf(agent, 'model', p.model, 'this persona\'s model is gone from the model list').then(function (m) {
            return Promise.all([CHAT, LIMITER, ANSWERS]).then(function (parts) {
              var chat = parts[0];
              var again = switchTo === m.id;
              var known = checked === m.id;
              switchTo = '';
              checked = '';
              return thinkingFor(m).then(function () { return again || known ? {} : loadedFor(chat, parts[2], m.offer, m.label); }).then(function (found) {
                if (found.size) sizes[m.id] = found.size;
                if (found.wait) {
                  switchTo = m.id;
                  var held = new Error(m.label + ' is not loaded; ' + found.wait + '. Send again to switch.');
                  held.held = true;
                  throw held;
                }
                var messages = fitted(parts[1], p.persona, talk, text, sizes[m.id] || 0);
                var words = (found.unchecked ? 'Could not check which model is loaded. ' : '') + 'Waiting for ' + m.label + '…';
                var sent = { model: m.label, messages: messages };
                if (p.temperature >= 0) sent.temperature = p.temperature;
                if (effort && effort !== 'off') sent.thinking = { effort: effort };
                return waitFor(words, function () { return chat.complete({ offer: m.offer, body: sent }); }).then(function (r) {
                  var words = parts[2].wordsOf(r);
                  if (!found.unchecked) checked = m.id;
                  return { words: words, finished: r.finished === true };
                }, function (e) {
                  if (e && e.stopped) throw e;
                  throw new Error(refusedWhy(e, m.label));
                });
              });
            }, function (e) { throw new Error(whyOf(e)); });
          });
        });
      });
    }
    var failure = null;
    function send() {
      var text = String(line.value || '');
      if (waiting || !text.trim()) return;
      waiting = true;
      sendButton.disabled = true;
      if (failure && failure.parentNode) failure.parentNode.removeChild(failure);
      var mine = entry('You', text);
      line.value = '';
      function done() { waiting = false; sendButton.disabled = false; }
      ask(text).then(function (a) {
        if (gone) return;
        done();
        talk.push({ role: 'user', content: text }, { role: 'assistant', content: a.words });
        entry(String(persona.label || 'Persona'), a.words);
        if (!a.finished) failure = note('The answer was cut short.');
      }, function (e) {
        if (gone) return;
        done();
        if (!line.value) line.value = text;
        if (e && e.held) { if (mine.parentNode) mine.parentNode.removeChild(mine); failure = note(e.message); return; }
        if (e && e.stopped) { failure = note('Stopped.'); return; }
        failure = note('Not answered: ' + String((e && e.message) || e));
      });
    }
    line.addEventListener('keydown', function (e) {
      if (!e || e.key !== 'Enter' || e.shiftKey) return;
      if (typeof e.preventDefault === 'function') e.preventDefault();
      send();
    });
    sendButton.addEventListener('click', function () { send(); });
    return {
      destroy: function () { gone = true; if (standing) standing(); if (root.parentNode) root.parentNode.removeChild(root); },
    };
  }

  module.exports = { create: create };
}());
