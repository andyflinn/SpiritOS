'use strict';
// spirit/run/spirit/app/agent/element/chatPane/script.js
// THE CHAT WITH A PERSONA, IN THE AGENT APP'S CENTRE (goal/G41.26). The Agent app opens it when a persona is picked in its
// 💬 Select Persona panel (./browserAgent.js). Its contract and its test: ./test/chatPane.md and ./test/chatPane.js.
// Andy, box: "the chat pane shows up in the center pane of workBench, titled: \"💬 Chat with <selected-persona-label>\".
// The title is pinned to the top of the center pane.", "pinned to the bottom or that pane is a input block, which
// contains, for now a chat input line, which sends when Enter is pressed, and adds \"\n\" when SHIFT.Enter is pressed, and
// a send button on the right edge of that row.", "the space between the Title row and the Chat input row is filled by an
// upward scrolling chat log.", and "how the chat will work, is oos for this item.": a send does nothing yet.
//
// ITS TITLE IS THE AGENT PANES' OWN TITLE ROW (Andy, on G41.26: "the title row in the chat panel (center or workBench) must
// have the same font size as all other pane-titles in the agent UI"): agentDetail.titleRow, from the agent tables' element
// (spirit/app/agent/element/table/tableElement/script.js), loaded here with the icon element it paints with (rule/26).
//
//   spirit.required.spirit.app.agent.element.chatPane.create(container, { persona }) -> { destroy() }   persona: the row picked, { id, label }
// ITS OWN APP'S script.js AND client/script.js, LOADED AS IT RUNS (goal/G47.1, the box: an element under spirit/app/ "is red unless it
// loaded its own app's api.js and data.js").
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var made = 0;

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
    Promise.all([keepAnswer('spirit/app/agent/element/table/tableElement/script.js'), keepAnswer('spirit/element/icon/script.js')]).then(function () {
      if (gone) return;
      root.querySelector('#' + pre + 'title').innerHTML = ANSWER['spirit/app/agent/element/table/tableElement/script.js'].titleRow({ icon: '💬' }, ['Chat with ' + (persona.label || '')]);
    });
    var line = root.querySelector('#' + pre + 'line');
    var sendButton = root.querySelector('#' + pre + 'send');
    // THE LINE STOPS AT ITS LIMIT (goal/G41.27: "any input field must be checked for size-limits"): fieldInput's line rule,
    // a chat line's, loaded here (rule/26).
    keepAnswer('spirit/element/fieldInput/script.js').then(function () {
      var F = ANSWER['spirit/element/fieldInput/script.js'];
      // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13; Andy: "The UI elements need to know which spirit/type
      // their fields are and require that type"): the types fieldInput holds its fields to.
      if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); }
      if (!gone && F) F.attach(line, 'spirit/type/string/paragraph/script.js');
    }, function () { /* the line is unheld until it loads */ });
    // WHAT A SEND DOES IS OUT OF SCOPE (Andy, box: "how the chat will work, is oos for this item."): nothing yet.
    function send() {}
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
