'use strict';
// spirit/run/spirit/app/agent/element/chatPane/script.js
// THE CHAT WITH A PERSONA, IN THE AGENT APP'S CENTRE (goal/G41.26). The Agent app opens it when a persona is picked in its
// 💬 Select Persona panel (./browserAgent.js). Its contract and its test: ./test/chatPane.md and ./test/chatPane.js.
// Andy, box: "the chat pane shows up in the center pane of workBench, titled: \"💬 Chat with <selected-persona-label>\".
// The title is pinned to the top of the center pane.", "pinned to the bottom or that pane is a input block, which
// contains, for now a chat input line, which sends when Enter is pressed, and adds \"\n\" when SHIFT.Enter is pressed, and
// a send button on the right edge of that row.", "the space between the Title row and the Chat input row is filled by an
// upward scrolling chat log."
//
// A SEND IS ANSWERED BY THE PERSONA'S MODEL (goal/G49.48, box v7: "A chat calls complete with offer, the model row's, and body
// {model: its label, messages: the persona's text as system, then the conversation}"). The persona and its model are read at
// each send, so a model changed in its editor is the next line's. WHILE IT WAITS IT SAYS SO AND NAMES THE MODEL (box point 7);
// the answer appears when it is complete. What is not answered is said with why under the line, and the line is back in the input. THE
// BEFORE A CHAT'S FIRST LINE, AND AFTER ONE NOT ANSWERED, THE PROVIDER IS ASKED WHAT IT HAS LOADED (goal/G49.48, box v13,
// point 13; since goal/G49.49, box v14, point 15, not before every line, see checked below): where its list says and the persona's
// model is not loaded, the pane names the loaded one and holds the line; sent again, it goes. A list that does not say lets
// the line go; one not in within a few seconds does too, and the pane says it could not check. THE
// WHILE IT WAITS it names the model, counts the time waited and offers Stop (box v16, point 7): Stop ends the waiting, the
// line is back in the input and a later answer to it is ignored.
//
// WHAT A SEND CARRIES IS CUT TO THE MODEL'S CONTEXT (box v16, point 15; Andy: "a listLimiter that holds the ankers of a
// chat at high priority (persona-text, summaries), and chat lines themselves a low priority (like maybe 0.1, ...)", "with
// every line added, all previous lines drop by 0.000001"): a probability bucket filled anew for each send, capped to the
// context the provider names for the model, a quarter of it kept for the answer, counted in bytes at about 3 a token. The
// persona and the line being sent always go; when they alone do not fit, the pane says so and sends nothing. Each line
// with its answer is one piece, the newest at 0.1 and each older one a hair lower, so the oldest fall out first. The log
// keeps showing every line. A size a model once showed is kept while the pane is open; none shown, nothing is cut. THE
// CONVERSATION LIVES IN THE PANE ALONE (box: "NOT IN THIS ITEM: answers word by word; saved conversations").
//
// ITS TITLE IS THE AGENT PANES' OWN TITLE ROW (Andy, on G41.26: "the title row in the chat panel (center or workBench) must
// have the same font size as all other pane-titles in the agent UI"): agentDetail.titleRow, from the agent tables' element
// (spirit/app/agent/element/table/list/script.js), loaded here with the icon element it paints with (rule/26).
//
//   spirit.app.agent.element.chatPane.create(container, { persona }) -> { destroy() }   persona: the row picked, { id, label }
// ITS OWN APP'S script.js AND client/script.js, LOADED AS IT RUNS (goal/G47.1, the box: an element under spirit/app/ "is red unless it
// loaded its own app's api.js and data.js").
// The branches it calls, each required once, as this file runs (goal/G49.48; Andy: "i only forbid requiring more than once.").
(function () {
  function asked(p) {
    var a = window.spirit && typeof window.spirit.requireScript === 'function' ? Promise.resolve(window.spirit.requireScript(p)) : Promise.reject(new Error('not on this page: ' + p));
    a.catch(function () { /* said at the send that needs it */ });
    return a;
  }
  var AGENT = asked('spirit/app/agent/script.js');
  var CHAT = asked('spirit/api/openaiChat/script.js');
  var LIMITER = asked('spirit/listLimiter/script.js');
  var ANSWERS = asked('spirit/app/agent/answer/script.js');
  // About how many bytes of text make one token, a careful figure (box v16, point 15).
  var BYTES_PER_TOKEN = 3;
  var NEWEST = 0.1;
  var STEP = 0.000001;
  function bytesOf(value) { return new TextEncoder().encode(JSON.stringify(value)).length; }
  // The messages of one send: the persona, what of the conversation fits, oldest first, and the line. size is the model's
  // context in tokens, 0 when it is not known; refused when the persona and the line alone do not fit it.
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
    // The bucket answers best first; the conversation goes in the order it was said.
    var kept = bucket.serialize().items.slice().sort(function (a, b) { return a.at - b.at; });
    return kept.reduce(function (all, piece) { return all.concat(piece.messages); }, []);
  }
  function clock(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var made = 0;
  function whyOf(e) {
    var why = e && e.body && e.body.extra && e.body.extra.why;
    return String(why || (e && e.message) || 'refused');
  }
  // Why a call to the chat api was refused; a pairing that is gone is said in plain words (box test step 5).
  function refusedWhy(e, model) {
    var code = e && e.body && e.body.code;
    if (code === 'no-such-offer' || code === 'api-inactive') return 'the pairing ' + model + ' came from is gone from Providers';
    return whyOf(e);
  }
  // The wait for a provider's model list before a line goes.
  var CHECK_MS = 5000;
  // What a provider's list says of a model: { wait: 'names loaded' } when it says the model is not loaded, { size } when the
  // line may go, { unchecked: true } when no list came in time (../../answer/script.js reads the list).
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
    // One column filling the centre: the title at its top, the input row at its bottom, the log between them taking
    // what is left and scrolling in itself.
    var root = document.createElement('div');
    // ITS BOX KEEPS WHAT IT HOLDS INSIDE IT (goal/G47.1, -browser: the box declares overflow not visible); the log scrolls.
    root.style.cssText = 'flex:1 1 auto;min-height:0;height:100%;display:flex;flex-direction:column;overflow:hidden';
    root.innerHTML =
      '<div id="' + pre + 'title" style="flex:none"></div>' +
      '<div id="' + pre + 'log" style="flex:1 1 0;min-height:0;overflow-y:auto"></div>' +
      // Its line, 6em high (Andy, goal/G49.54), and below it a row of its controls, the effort slider and Send, 1em apart by shell.css's .agent-chat-row and .agent-chat-controls, no spacing in a style attribute (goal/G47.1, -browser).
      '<div id="' + pre + 'row" class="agent-chat-row">' +
        '<textarea id="' + pre + 'line" style="height:6em;min-width:0;resize:none"></textarea>' +
        '<div class="agent-chat-controls">' +
          '<span id="' + pre + 'think" hidden></span>' +
          '<button type="button" id="' + pre + 'send">Send</button>' +
        '</div>' +
      '</div>';
    container.appendChild(root);
    var gone = false;
    Promise.all([keepAnswer('spirit/app/agent/element/table/list/script.js'), keepAnswer('spirit/element/icon/script.js')]).then(function () {
      if (gone) return;
      root.querySelector('#' + pre + 'title').innerHTML = ANSWER['spirit/app/agent/element/table/list/script.js'].titleRow({ icon: '💬' }, ['Chat with ' + (persona.label || '')]);
    });
    var line = root.querySelector('#' + pre + 'line');
    var sendButton = root.querySelector('#' + pre + 'send');
    var log = root.querySelector('#' + pre + 'log');
    // THE LINE STOPS AT ITS LIMIT (goal/G41.27: "any input field must be checked for size-limits"): fieldInput's line rule,
    // a chat line's, loaded here (rule/26).
    keepAnswer('spirit/element/fieldInput/script.js').then(function () {
      var F = ANSWER['spirit/element/fieldInput/script.js'];
      // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13; Andy: "The UI elements need to know which spirit/type
      // their fields are and require that type"): the types fieldInput holds its fields to.
      if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); }
      if (!gone && F) F.attach(line, 'spirit/type/string/paragraph/script.js');
    }, function () { /* the line is unheld until it loads */ });
    // HOW MUCH THE MODEL THINKS (goal/G49.54, box v9, point 3; Andy: "effort: a quantized slider"): one step to each name of the list
    // of the persona's provider, off first, a data file beside its plugin, or the default one's (off, on); the next send's body
    // carries the name as thinking.effort. A provider with no list to choose from shows no slider.
    var effort = '';
    // The pairing the slider's list was read for, so a persona moved to a model of another provider reads its list again.
    var listedFor = null;
    var slider = null;
    // The slider for a model row: its pairing's provider's list, drawn anew when the pairing is not the one it was drawn for.
    function thinkingFor(m) {
      if (!m || !m.offer || m.offer === listedFor) return Promise.resolve();
      listedFor = m.offer;
      var holder = root.querySelector('#' + pre + 'think');
      return Promise.all([asked('spirit/app/agent/element/slider/script.js'), asked('spirit/fs/script.js'), asked('spirit/provider/offer/script.js'), asked('spirit/provider/script.js')]).then(function (p) {
        return p[2]['get']({ id: m.offer }).then(function (offer) {
          return p[3]['get']({ id: offer.provider });
        }).then(function (provider) {
          var file = provider.plugin ? 'spirit/provider/plugin/' + provider.plugin + '/effort.json' : 'spirit/api/openaiChat/proxy/effort.json';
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
      }).catch(function () { listedFor = null; /* no slider: the provider's list could not be read, and the chat goes as before */ });
    }
    // At its drawing the persona's model is read, and at each send again.
    AGENT.then(function (agent) {
      return agent['persona.get']({ id: String(persona.id || '') }).then(function (row) { return agent['model.get']({ id: row.model }); }).then(thinkingFor);
    }).catch(function () { /* no model yet: the slider waits for the first send */ });
    // The conversation as it goes to the model: each line answered, and its answer.
    var talk = [];
    var waiting = false;
    // One entry of the log, who and what, as text alone; the log follows to its end.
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
    // One row of an agent table, refused with why in the words given.
    function rowOf(agent, table, id, gone) {
      return agent[table + '.get']({ id: id }).catch(function (e) { throw new Error(e && e.body && e.body.code === 'no-such-row' ? gone : whyOf(e)); });
    }
    // The model a held line waits to be sent again for.
    var switchTo = '';
    // THE MODEL THE LAST LINE WAS ANSWERED BY, ASKED AFTER AND FOUND WELL (goal/G49.49, box v14, point 15; Andy: "ask on the first
    // line and when an error occurs, then ask again"): a line to it goes without asking the provider what is loaded. Any other
    // model, the first line, and the line after one that failed or could not be checked, ask. It replaces the asking before
    // every line (goal/G49.48).
    var checked = '';
    // The context size each model last showed, in tokens.
    var sizes = {};
    // The wait now standing, so a pane closed ends its count.
    var standing = null;
    // Waiting for the answer: the model named, the time counting, and Stop. answer() is the call; what it resolves to, or a
    // refusal marked stopped when Stop was pressed first.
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
    // The note under the last line that was not answered, or cut short; gone at the next send.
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
        // A held line never went: it stands in the input alone.
        if (e && e.held) { if (mine.parentNode) mine.parentNode.removeChild(mine); failure = note(e.message); return; }
        if (e && e.stopped) { failure = note('Stopped.'); return; }
        failure = note('Not answered: ' + String((e && e.message) || e));
      });
    }
    // Enter is the send, its newline held back from the line; Shift+Enter is left to the line, which adds the newline.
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

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
