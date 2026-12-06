'use strict';
// spirit/run/spirit/app/agent/element/providerMark/script.js
// THE MARK OF A PROVIDER THE AGENT RATES (goal/G49.54; Andy: "the search.provider:pane should also show the mark"): a provider carries the
// mark when one of its models has a rating above 0, so the providers the opaque job calls will try are seen at a glance. The Providers
// app (spirit/app/provider/element) hands it to the provider search as its mark(row) when the agent is on the page, and mounts the pane
// with none when it is not: the shared tree depends on nothing of agent. The same mark as the model list's.
//
//   spirit.app.agent.element.providerMark.load() -> Promise of mark(row), the mark's words for a provider row, '' for none
//
// It reads, once, each pairing of the chat api and its models by the model search's own offer argument (a row the model search
// answers holds no offer); what is rated later shows when the pane is drawn again.
(function () {
  var RATED_MARK = '🟢';
  function load() {
    var S = window.spirit;
    return Promise.all([S.requireScript('spirit/provider/offer/script.js'), S.requireScript('spirit/app/agent/script.js')]).then(function (parts) {
      return Promise.resolve(parts[0].search({})).then(function (found) {
        var rated = {};
        var offers = ((found && found.items) || []).map(function (it) {
          var row = null;
          try { row = JSON.parse(it.label); } catch (e) { row = null; }
          return { id: String(it.key), provider: row ? String(row.provider || '') : '' };
        }).filter(function (o) { return o.provider; });
        return Promise.all(offers.map(function (o) {
          return Promise.resolve(parts[1]['model.search']({ offer: o.id })).then(function (r) {
            ((r && r.items) || []).forEach(function (it) {
              try { if (Number(JSON.parse(it.label).useProbability) > 0) rated[o.provider] = true; } catch (e) { /* a row with no rating */ }
            });
          }, function () { /* this pairing's models were not read: it marks nothing */ });
        })).then(function () {
          return function mark(row) { return row && rated[String(row.id || row.key || '')] ? RATED_MARK : ''; };
        });
      });
    });
  }
  module.exports = { load: load };
}());
