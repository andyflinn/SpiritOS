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
// BEFORE A LINE GOES, THE PROVIDER IS ASKED WHAT IT HAS LOADED (box v13, point 13): where its list says and the persona's
// model is not loaded, the pane names the loaded one and holds the line; sent again, it goes. A list that does not say lets
// the line go; one not in within a few seconds does too, and the pane says it could not check. THE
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
  // What a provider's list says of a model: { wait: 'names loaded' } when it says the model is not loaded, {} when the line may
  // go, { unchecked: true } when no list came in time.
  function loadedFor(chat, offer, name) {
    var timer = null;
    var late = new Promise(function (done) { timer = setTimeout(function () { done(null); }, CHECK_MS); });
    return Promise.race([chat.models({ offer: offer }).then(function (r) { return r; }, function () { return null; }), late]).then(function (r) {
      clearTimeout(timer);
      var list = null;
      try { list = r && r.status >= 200 && r.status < 300 ? JSON.parse(r.body).data : null; } catch (e) { list = null; }
      if (!Array.isArray(list)) return { unchecked: true };
      var mine = list.filter(function (m) { return m && m.id === name; })[0];
      if (!mine || mine.loaded !== false) return {};
      var held = list.filter(function (m) { return m && m.loaded === true; }).map(function (m) { return m.id; });
      return { wait: held.length ? held.join(', ') + (held.length > 1 ? ' are' : ' is') + ' loaded' : 'nothing is loaded' };
    });
  }
  // The provider's own words from a failed answer in the OpenAI shape, or its text as it stands, cut short.
  function saidBy(text) {
    var body = null;
    try { body = JSON.parse(text); } catch (e) { body = null; }
    var said = body && body.error ? body.error.message || body.error : body && (body.detail || body.message);
    return String(typeof said === 'string' ? said : text || '').slice(0, 300);
  }
  // The answer's words from what complete resolves to, {status, body, finished}; refused with why when there are none.
  function wordsOf(r) {
    if (!(r.status >= 200 && r.status < 300)) throw new Error('the provider answered ' + r.status + (saidBy(r.body) ? ': ' + saidBy(r.body) : ''));
    var body = null;
    try { body = JSON.parse(r.body); } catch (e) { throw new Error(r.finished ? 'the provider\'s answer is not JSON' : 'the answer was cut short'); }
    var message = body && body.choices && body.choices[0] && body.choices[0].message;
    if (!message || typeof message.content !== 'string') throw new Error('the provider\'s answer holds no words');
    return message.content;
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
      // Its line and Send 1em apart by shell.css's .agent-chat-row, no spacing in a style attribute (goal/G47.1, -browser).
      '<div id="' + pre + 'row" class="agent-chat-row">' +
        '<textarea id="' + pre + 'line" rows="1" style="flex:1 1 0;min-width:0;resize:none"></textarea>' +
        '<button type="button" id="' + pre + 'send">Send</button>' +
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
      return agent[table]({ op: 'get', id: id }).catch(function (e) { throw new Error(e && e.body && e.body.code === 'no-such-row' ? gone : whyOf(e)); });
    }
    // The model a held line waits to be sent again for.
    var switchTo = '';
    function ask(text) {
      return AGENT.then(function (agent) {
        return rowOf(agent, 'persona', String(persona.id || ''), 'this persona is gone').then(function (p) {
          if (!p.model) throw new Error('this persona has no model: give it one in Personas');
          return rowOf(agent, 'model', p.model, 'this persona\'s model is gone from the model list').then(function (m) {
            var messages = (p.persona ? [{ role: 'system', content: p.persona }] : []).concat(talk, [{ role: 'user', content: text }]);
            return CHAT.then(function (chat) {
              var again = switchTo === m.id;
              switchTo = '';
              return (again ? Promise.resolve({}) : loadedFor(chat, m.offer, m.label)).then(function (found) {
                if (found.wait) {
                  switchTo = m.id;
                  var held = new Error(m.label + ' is not loaded; ' + found.wait + '. Send again to switch.');
                  held.held = true;
                  throw held;
                }
                var wait = note((found.unchecked ? 'Could not check which model is loaded. ' : '') + 'Waiting for ' + m.label + '…');
                return chat.complete({ offer: m.offer, body: { model: m.label, messages: messages } }).then(function (r) {
                  if (wait.parentNode) wait.parentNode.removeChild(wait);
                  return { words: wordsOf(r), finished: r.finished === true };
                }, function (e) {
                  if (wait.parentNode) wait.parentNode.removeChild(wait);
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
      destroy: function () { gone = true; if (root.parentNode) root.parentNode.removeChild(root); },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
