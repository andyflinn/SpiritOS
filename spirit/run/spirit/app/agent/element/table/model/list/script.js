'use strict';
// spirit/run/spirit/app/agent/element/table/model/list/script.js
// THE MODEL TABLE IN THE PAGE (goal/G41.4): a model of a pairing, its rows in a search list, a row picked opening in its
// editor (../row/script.js) in the page's detail pane. Built on the tables' shared element (../list/script.js).
// FILLED FROM THE PROVIDER PICKED, OR ALL (goal/G49.48, box v10; Andy: "a rowForm: ? [provider:dropdown] [ask]"): a rowForm
// at the top, the provider search's dropdown with its hidden api filter, the chat api's, nothing picked being all; Ask is the
// model verb's fill {provider?}, and the list below follows the table by the stream. What it added and removed, who did not
// answer, or why it was refused, is said under the form. No Add: its rows come from the providers (Andy, on G41.18: "get RID of
// [Add a Model] button").
//   spirit.app.agent.element.table.model.list.create(container, detail) -> { refresh, destroy }   detail: the page's detail pane (../list/script.js)
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
// THE LIST IT MOUNTS, REQUIRED AS IT RUNS TOO (goal/G47.1; wsl, of this table: "the list it mounts (the shared agent table, data: the
// model branch) is what shows the result, so it does listen, through its child"): the shared table, its search on the model branch,
// is part of its tree, so what a fill writes shows there.
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/element/table/list/script.js')).catch(function () {});
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  function counted(n) { return n === 1 ? '1 model' : n + ' models'; }
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = {
    create: function (container, detail) {
      var table = null;
      var gone = false;
      var pick = null;
      // THE LIST NARROWED BY A PROVIDER (goal/G49.54; Andy: "model-search needs a provider:dropdown filter so can easily find gemma from google,
      // openrouter, unsloth etc"): a provider dropdown in the search's own 🪣 row, and the models whose pairing is of the provider picked; the
      // client's own filter, as the node serves no list of it. byOffer: each pairing's provider, read once from the pairings.
      var narrow = null;
      var byOffer = {};
      // The ids of the models of the provider picked, asked of the model search by each of its pairings (a row the search answers holds no
      // offer): null while none is picked.
      var ofProvider = null;
      function picked() {
        var id = narrow ? String(narrow.value || '') : '';
        if (!id) { ofProvider = null; if (table) table.refresh(); return; }
        ofProvider = {};
        var T = ANSWER['spirit/app/agent/element/table/list/script.js'];
        Promise.all(Object.keys(byOffer).filter(function (o) { return byOffer[o] === id; }).map(function (o) {
          return T.call('model', 'search', { offer: o }).then(function (r) { return (r && r.items) || []; }, function () { return []; });
        })).then(function (lists) {
          if (String(narrow.value || '') !== id) return;
          var ids = {};
          lists.forEach(function (l) { l.forEach(function (it) { ids[String(it.key)] = true; }); });
          ofProvider = ids;
          if (table) table.refresh();
        });
      }
      var said = document.createElement('div');
      said.className = 'job-manifest-note';
      said.style.overflow = 'hidden';
      function say(text) { if (!gone) said.textContent = text; }
      // Its promise holds the button busy until the fill answers (rowForm's busyButton).
      function ask() {
        var provider = pick && pick.value ? String(pick.value) : '';
        say(provider ? 'Asking the provider…' : 'Asking all providers…');
        var T = ANSWER['spirit/app/agent/element/table/list/script.js'];
        return T.call('model', 'fill', provider ? { provider: provider } : {}).then(function (r) {
          if (r.refused) { say('Not answered: ' + r.refused); return; }
          say('Added ' + counted(r.added) + ', removed ' + r.removed + '.' + (r.failed && r.failed.length ? ' Not answered: ' + r.failed.join('; ') : ''));
        });
      }
      Promise.all([keepAnswer('spirit/app/agent/element/table/list/script.js'), keepAnswer('spirit/app/agent/element/table/model/row/script.js'),
        keepAnswer('spirit/element/rowForm/script.js'), keepAnswer('spirit/element/search/provider/script.js')]).then(function () {
        if (gone) return;
        var hold = document.createElement('span');
        narrow = ANSWER['spirit/element/search/provider/script.js'].create(hold, { ofApi: 'spirit/api/openaiChat', placeholder: 'all providers', all: 'all providers' });
        table = ANSWER['spirit/app/agent/element/table/list/script.js'].create(container, {
          table: 'model', detail: detail,
          selectors: [{ name: 'provider', element: narrow, test: function (row) { return !ofProvider || (row && ofProvider[String(row.id || row.key || '')]) ? 1 : 0; } }],
          row: function (box, id, added) { return ANSWER['spirit/app/agent/element/table/model/row/script.js'].create(box, id, added, detail); },
          add: false,
        });
        if (typeof narrow.addEventListener === 'function') narrow.addEventListener('change', picked);
        Promise.resolve(window.spirit.requireScript('spirit/provider/offer/script.js')).then(function (offers) {
          return offers.search({});
        }).then(function (r) {
          ((r && r.items) || []).forEach(function (it) { try { byOffer[String(it.key)] = String(JSON.parse(it.label).provider || ''); } catch (e) { /* a row with no provider */ } });
          if (table) table.refresh();
        }, function () { /* no pairings read: the dropdown narrows nothing */ });
        var host = document.createElement('div');
        var form = ANSWER['spirit/element/rowForm/script.js'].create(host, { icon: '❓', button: 'Ask', press: ask });
        pick = ANSWER['spirit/element/search/provider/script.js'].create(form.span, { ofApi: 'spirit/api/openaiChat', placeholder: 'all providers', all: 'all providers' });
        // Under the pane's title, over the list.
        var title = container.querySelector('.agent-title');
        if (title) { title.parentNode.insertBefore(said, title.nextSibling); title.parentNode.insertBefore(host, title.nextSibling); }
      });
      return {
        refresh: function () { if (table) table.refresh(); },
        destroy: function () { gone = true; if (narrow) narrow.destroy(); if (pick) pick.destroy(); if (table) table.destroy(); container.innerHTML = ''; },
      };
    },
  };
}());
