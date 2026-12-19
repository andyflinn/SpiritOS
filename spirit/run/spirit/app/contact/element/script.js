'use strict';

(function () {
function loaded(p) { return Promise.resolve(spirit.requireScript(p)).then(null, function (e) { throw new Error(p + ' could not be loaded: ' + ((e && e.message) || String(e))); }); }
var contactsEscapeHtml = spirit.escapeHtml;


var contactsList = null;



function contactsStatus(text) {
  var el = document.getElementById('contacts-status');
  if (el) el.textContent = text || '';
}


function contactsRefresh() {
  if (contactsList) contactsList.refresh();
}


var contactsParts = Promise.all(['spirit/element/search/contact/list/script.js', 'spirit/element/panel/script.js', 'spirit/element/fieldInput/script.js', 'spirit/type/string/label/script.js', 'spirit/type/string/URL/script.js'].map(loaded));

function create(container, options) {
    var gone = false;
    var o = options || {};
    var stack = null;
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack ? stack.open(k, spec) : Promise.resolve(null); };

    container.innerHTML =
      '<div class="fill" style="overflow:hidden">' +
      '<div id="contacts-book" class="fill"></div>' +
      '<details class="stat-tile wide" name="contacts-panels" id="contacts-relay-add-section">' +
        '<summary id="contacts-relay-add-summary">Add a relay</summary>' +
        '<div class="start-job-form">' +
          '<label class="field-label">Private label<input type="text" id="contacts-relay-label" placeholder="only you see this"></label>' +
          '<label class="field-label">URL<input type="text" id="contacts-relay-url" placeholder="https://example.com"></label>' +
          '<button type="button" id="contacts-relay-add">Add</button>' +
        '</div>' +
        '<div class="job-manifest-note" id="contacts-relay-add-out"></div>' +
      '</details>' +
      '<div class="job-manifest-note" id="contacts-status"></div>' +
      '</div>';

    document.getElementById('contacts-relay-add').addEventListener('click', function () {
      var out = document.getElementById('contacts-relay-add-out');
      var label = String(document.getElementById('contacts-relay-label').value || '').trim();
      var url = String(document.getElementById('contacts-relay-url').value || '').trim().replace(/\/+$/, '');
      if (!label || !url) { out.textContent = 'both a label and a URL are required'; return; }
      var ok = false;
      try {
        var target = new URL(url);
        var host = String(target.hostname || '').toLowerCase();
        ok = target.protocol === 'https:' || (target.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]'));
      } catch (e) { ok = false; }
      if (!ok) { out.textContent = 'a relay must be https — http is allowed only to 127.0.0.1'; return; }
      out.textContent = 'adding ' + url + '…';
      spirit.readyPromise.then(function () { return spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.add({ url: url, label: label }); }).then(function (said) {
        out.textContent = said && said.url ? 'added ' + url : 'not added: ' + ((said && said.error) || 'no answer');
      }, function (e) { out.textContent = 'not added: ' + ((e && e.message) || 'no answer'); });
    });

    var book = document.getElementById('contacts-book');
    contactsParts.then(function (got) {
      if (gone) return;
      got[2].attach(document.getElementById('contacts-relay-label'), 'spirit/type/string/label/script.js');
      got[2].attach(document.getElementById('contacts-relay-url'), 'spirit/type/string/URL/script.js');
      if (typeof o.open !== 'function') stack = got[1].create(container, container.firstElementChild);
      contactsList = got[0].create(book, {
        open: openOver,
        say: contactsStatus,
        empty: 'Nobody matches: the network is searched as you type.',
      });
    }, function (e) { book.textContent = e.message; });
    return {
      destroy: function () {
        gone = true;
        if (contactsList) contactsList.destroy();
        contactsList = null;
        if (stack) stack.destroy();
        stack = null;
        container.innerHTML = '';
      },
    };
}

  module.exports = { create: create };
}());
