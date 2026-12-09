'use strict';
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
              try { if (Number(JSON.parse(it.label).useProbability) > 0) rated[o.provider] = true; } catch (e) {  }
            });
          }, function () {  });
        })).then(function () {
          return function mark(row) { return row && rated[String(row.id || row.key || '')] ? RATED_MARK : ''; };
        });
      });
    });
  }
  module.exports = { load: load };
}());
