'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var CONTACTS = 'contacts';
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.contact', function (HOME) {
    var spoke = Object.create(null);
    D.addTranslator({
      onJob: function (job) {
        if (!job || !job.data) return;
        var V = HOME;
        if (job.id !== 'spirit.contact') return;
        if (job.data.presence) {
          var table = job.data.presence || {};
          Object.keys(table).forEach(function (key) {
            var proof = table[key];
            if (!proof || typeof proof !== 'object') return;
            spoke[key] = true;
            if ((V.branch(CONTACTS)[key] || {}).present !== (proof.present === true)) V.merge(CONTACTS + '/' + key, { present: proof.present === true });
          });
          Object.keys(spoke).forEach(function (key) {
            if (key in table) return;
            delete spoke[key];
            if (V.branch(CONTACTS)[key]) V.merge(CONTACTS + '/' + key, { present: undefined });
          });
          return;
        }
        if (job.data.item) V.seat(CONTACTS, [job.data.item]);
        if (job.data.row && job.data.row.publicKey) {
          var r = job.data.row;
          if (r.gone === true) V.del(CONTACTS + '/' + r.publicKey);
          else V.merge(CONTACTS + '/' + r.publicKey, r);
        }
      },
      onRename: function (d) { HOME.merge(CONTACTS + '/' + d.key, { name: String(d.caption || '') }); },
    });
    var hearers = [];
    D.addTranslator({ onRelay: function (event) { if (!event) return; hearers.slice().forEach(function (h) { try { h(event); } catch (e) {  } }); } });
    function hear(fn) {
      if (typeof fn !== 'function') return function () {};
      hearers.push(fn);
      return function () { var i = hearers.indexOf(fn); if (i !== -1) hearers.splice(i, 1); };
    }
    var contactReads = {
      hear: hear,
      contact: function (key) { return key ? HOME.get(CONTACTS + '/' + key) || null : null; },
      contacts: function () { return HOME.branch(CONTACTS); },
      watch: function (fn) { return HOME.watch(CONTACTS, function (whole, v) { if (typeof fn === 'function') fn(HOME.row(whole, CONTACTS), v); }); },
      get branch() { return HOME.path(CONTACTS); },
    };
    return contactReads;
  });
}());
