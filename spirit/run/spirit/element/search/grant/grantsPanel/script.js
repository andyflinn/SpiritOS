'use strict';
// spirit/run/spirit/element/search/grant/grantsPanel/script.js
// In the grant search since goal/G43.32 (Andy: "it means that grant and relay \"panels\" move to their spot in the search-element-tree.").
// THE GRANTS PANEL, A SHELL ELEMENT (goal/G41.16): grants of whichever ID table its caller hands it. Andy: "the shell app
// shell/grans/grants/ must be a wrapper for a new shell element: shell/js/grantsPanel.js, and shell/js/grantsPanel.js is
// configurable with an ID table", and "the callers (Grants and agent shell apps should boody well know how to configure
// the damn grantsPanel element". So it names no table: the Grants app hands it contacts and the node's grants, the agent
// app its jobs and its grants by job. Its contract and its test: ./test/script.md and ./test/grantsPanel.js.
//
//   grantsPanel.create(host, { ids, grants }) -> { destroy() }
//   grantsPanel.nodeGrants   the node's own grants table, the one the Grants app picks (below)
//     ids     the ID table, as the contact selector takes it (G41.13, Q2): { table, key, label }
//     grants  the grants table those IDs are granted in, as the grant list and row take it: { branch, key, label,
//             search(text), grant(id, path) -> { ok } or { ok: false, code, error }, revoke(id, path),
//             watch(fn(id + newline + path, row)) -> its release }
//   The panel asks its verbs through the spirit object itself (goal/G43.24; Andy: "every fucking element gets the interfaces
//   it needs"), and is handed no api: its rows' arming buttons hear a click elsewhere themselves.
//   Made without its ID table or its grants table, it throws nothing and draws only a note saying what is missing: it
//   never falls back to one caller's setting.
//
// One panel: the one-row grant form, a rowForm, ➕ [ID selector] [bundle selector] [Grant] (goal/G41.13, G41.27); then the grant list
// (its search's 🪣 row the ID filter and the branch picker), and below it the delete row, ❌ [ID] [branch] [verb] [Delete] (../script.js), the one box that
// fills (rule/16). Every grant shows as it is, whether a server serves its path today or not: no deprecated filter, no
// mark, no reading of the api tree for it (goal/G47.4; Andy: "get rid of that deprecated filter ... what the hell is it
// even for?").
// A BUNDLE IS NOT GRANTED BY REFERENCE (G41.13, box v7): the node's bundles are the one dictionary both kinds of grant are
// made from, so the bundle's entries (spirit.bundle.entry) are read here, and each becomes one grant through the grants table,
// the entry's path as it is, a path already granted counted done (goal/G49.39: no number, a path).
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/contact/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/bundle/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/branch/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/armingButton/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/grant/script.js');
  // WHAT IT USES, IT LOADS ITSELF (rule/26): through spirit.requireScript, each element bringing its own.
  // And the grant branch's client, which nodeGrants (below) reads, and the entry branch, which a bundle's paths come from.
  var parts = Promise.all(['spirit/element/search/contact/script.js', 'spirit/element/search/bundle/script.js', 'spirit/element/search/branch/script.js',
    'spirit/element/search/grant/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js'].map(function (p) { return window.spirit.requireScript ? window.spirit.requireScript(p) : null; })
    .concat([window.spirit.requireScript('spirit/grant/script.js'), window.spirit.requireScript('spirit/bundle/entry/script.js'),
      window.spirit.requireScript ? Promise.resolve(window.spirit.readyPromise) : null]));
  // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): the grants are the reads of the grant branch
  // spirit.requireScript handed back, at its client.
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/grant/script.js');
  function GRANTS() { return ANSWER['spirit/grant/script.js'].client; }

  // A VERB OF THE NODE, THROUGH THE SPIRIT OBJECT (goal/G43.24): verb called on the branch at its script.js path (goal/G49.6: never
  // by a name), once the page is ready, answering { status, body } as a list reads it.
  function ask(api, verb, args) {
    var S = window.spirit;
    return S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return S.requireScript(api); }).then(function (f) {
      // A dotted verb is a path into the branch, as spirit.js builds it: a.b is f.a.b.
      var at = String(verb || '').split('.');
      var owner = f;
      for (var i = 0; i < at.length - 1; i++) owner = owner ? owner[at[i]] : null;
      return owner[at[at.length - 1]](args || {});
    }));
  }

  // THE NODE'S GRANTS, AS A GRANTS TABLE (goal/G43.24, moved here from the Grants app): kept by the grant branch's cache
  // manager (spirit.grant.client, goal/G41.28), keyed by the peer's key, labelled by whose grant it is; each grant
  // row arrives on the job spirit.grant (gone when taken back, goal/G41.14, G49.21). WHO ASKS FOR A CHANGE LISTENS FOR IT
  // (goal/G41.27): what grant and revoke send comes back through watch. The panel still knows no table of its own (Andy,
  // G41.16: "the callers ... should boody well know how to configure the damn grantsPanel element"): a caller picks this
  // one by name, grants: grantsPanel.nodeGrants, as the agent app hands its own.
  function answered(a) {
    if (a && a.status === 200) return { ok: true };
    var b = (a && a.body) || {};
    return { ok: false, code: String(b.code || ''), error: String(b.error || b.code || 'refused') };
  }
  var nodeGrants = {
    // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): branch, a handle on the grants, as the grant client hands it out.
    get branch() { return GRANTS().handle('rows'); },
    // watch(fn): fn(id + newline + path, row) on every grant kept or let go; answers its release.
    watch: function (fn) { return GRANTS().watch(fn); },
    key: 'key',
    label: 'label',
    // spirit.grant.search answers whose grant it is as name, the stream as label: a found row carries it as label too, so the
    // panel reads one field.
    search: function (text) {
      return ask('spirit/grant/script.js', 'search', { text: String(text || '') }).then(function (a) {
        var b = (a && a.body) || {};
        var items = (b.items || []).map(function (i) {
          var r = null;
          try { r = JSON.parse(i.label); } catch (e) { r = null; }
          return r && typeof r === 'object' && r.label === undefined && r.name !== undefined ? { key: i.key, label: JSON.stringify(Object.assign({}, r, { label: r.name })) } : i;
        });
        return { items: items, more: !!b.more };
      });
    },
    grant: function (id, path) { return ask('spirit/grant/script.js', 'add', { key: id, path: path }).then(answered); },
    revoke: function (id, path) { return ask('spirit/grant/script.js', 'delete', { key: id, path: path }).then(answered); },
  };

  function create(host, config) {
    var c = config || {};
    var ids = c.ids;
    var g = c.grants;
    // UNCONFIGURED, IT SAYS SO and throws nothing (goal/G41.19, box v23: "no throw even unconfigured"; Andy: "you can
    // mount an element like \"grantsPanel\", with only the container, and an ID-table missing").
    var missing = !ids || !ids.table ? 'an ID table is required ({ table, key, label })'
      : !g || !g.branch || !g.key || !g.label || typeof g.grant !== 'function' || typeof g.search !== 'function' || typeof g.watch !== 'function'
        ? 'a grants table is required ({ branch, key, label, search, grant, revoke, watch })' : '';
    if (missing) {
      var note = document.createElement('div');
      note.className = 'job-manifest-note';
      note.textContent = 'not configured: ' + missing;
      note.style.overflow = 'hidden';
      host.appendChild(note);
      return { destroy: function () { host.innerHTML = ''; } };
    }
    var list = null;          // the grant list
    var idSel = null;         // the grant form's ID selector
    var bundleSel = null;     // and its bundle selector
    var form = null;          // the grant form, a rowForm holding both
    var filterId = null;      // the list's filters: an ID, and a branch with its verb (the branch picker)
    var filterBranch = null;
    var del = null;           // the delete row below the list: ❌ [ID] [branch] [verb] [Delete]
    var delId = null;         // its ID selector
    var delBranch = null;     // and its branch picker, the branch and verb dropdowns
    var said = '';            // what the panel says a press did
    var saidError = false;
    var gone = false;
    function esc(text) { return window.spirit.escapeHtml(String(text == null ? '' : text)); }
    function refusal(body) { return (body && (body.error || body.code)) || 'refused'; }

    function redraw() { if (list) list.list.redraw(); }

    // THE LIST'S SELECTORS NARROW IT (goal/G41.13): the ID chosen, read from the grants table's own key field, the branch
    // chosen and its verb; one left unchosen means all. They stand in the search's own 🪣 row (Andy, on G41.26: "any
    // searchSelector in our system must go into the probabilitySearch's selectorRow, so that the user-can see, which
    // elements belong to the search.").
    function selectors() {
      return [{ name: 'id', element: filterId,
        test: function (row) { var id = filterId ? filterId.value : ''; return !id || (row && row[g.key] === id) ? 1 : 0; } },
      { name: 'branch', element: filterBranch,
        test: function (row) {
          var branch = filterBranch ? filterBranch.branch : '';
          var verb = filterBranch ? filterBranch.verb : '';
          if (!branch) return 1;
          // The branch is the chosen one when the path is it or starts with it and a dot (goal/G49.19: an app's id holds dots,
          // spirit.app.desk), never the path cut at its first dot.
          var p = String((row && row.path) || '');
          if (p !== branch && p.indexOf(branch + '.') !== 0) return 0;
          return !verb || p === branch + '.' + verb ? 1 : 0;
        } }];
    }

    // A FILTER CHOSEN ASKS THE NODE AGAIN (goal/G47.4, the box: "the search therefore must find any user that has grants for
    // any branch/verb combination"; Andy: "the more i modify the search, the more records will be cached"): the grants table
    // answers one packet, so the ID, branch and verb chosen go to its search as its text, and what comes is seated in the
    // list's branch of the store (spirit/client/script.js), where the list draws it and the exact filters pick from it.
    function chosenText() {
      return [filterId ? filterId.value : '', filterBranch ? filterBranch.branch : '', filterBranch ? filterBranch.verb : '']
        .filter(function (w) { return !!w; }).join(' ');
    }
    function askAgain() {
      return Promise.resolve(g.search(chosenText())).then(function (got) {
        // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): seated through the table's handle on its branch.
        var B = g.branch;
        if (!gone && B && typeof B.seat === 'function' && got && Array.isArray(got.items)) B.seat(got.items);
        redraw();
      }, function () { /* the cache stands; the next choice asks again */ });
    }
    // THE DELETE ROW (goal/G47.4, the box: "a rowForm for delete: ❌ [ID-dropdown] [branch-dropdown] [verb-dropdown]
    // [Delete-armingButton]. It acts on what is chosen in it, not on what the list shows"): a contact alone, every grant of
    // that contact; a contact and a branch, every grant of that branch for that contact; all three, the one grant row.
    // "No new verb: the node revokes one exact grant, so the panel searches the chosen contact, branch and verb, revokes
    // each match, and asks again until none is left."
    function chosenForDelete() {
      return { id: delId ? String(delId.value || '') : '', branch: delBranch ? String(delBranch.branch || '') : '', verb: delBranch ? String(delBranch.verb || '') : '' };
    }
    function isChosen(c, row) {
      if (!row || String(row[g.key]) !== c.id) return false;
      var p = String(row.path || '');
      // The chosen branch whole or as the path's start and a dot (goal/G49.19), never the path cut at its first dot.
      if (c.branch && p !== c.branch && p.indexOf(c.branch + '.') !== 0) return false;
      return !c.verb || p === c.branch + '.' + c.verb;
    }
    function rowsOf(got) {
      return ((got && got.items) || []).map(function (it) { try { return JSON.parse(it.label); } catch (e) { return null; } }).filter(Boolean);
    }
    function deleteChosen() {
      var c = chosenForDelete();
      if (!c.id) { say('choose a contact to delete grants of', true); return Promise.resolve(); }
      var done = 0;
      var failed = 0;
      var text = [c.id, c.branch, c.verb].filter(function (w) { return !!w; }).join(' ');
      // One round: search, revoke each match; again while a round revoked any, since one answer holds one packet.
      function round() {
        return Promise.resolve(g.search(text)).then(function (got) {
          var hits = rowsOf(got).filter(function (row) { return isChosen(c, row); });
          var before = done;
          return hits.reduce(function (p, row) {
            return p.then(function () {
              return Promise.resolve(g.revoke(String(row[g.key]), String(row.path))).then(function (a) { if (a && a.ok === true) done += 1; else failed += 1; }, function () { failed += 1; });
            });
          }, Promise.resolve()).then(function () { return done > before ? round() : null; });
        });
      }
      return round().then(function () {
        say(failed ? 'revoked ' + done + ' grants; ' + failed + ' refused' : 'revoked ' + done + ' grants', failed > 0);
        if (done) askAgain();
      }, function () { say('the search for the grants to delete was refused', true); });
    }

    // NO WARNING BEFORE A GRANT (goal/G43.27; Andy: "compare that to giving a linux user root authority, he then can fuck
    // up the whole system, not our problem."): the <verb>.warning.txt files and their reading went.

    // A BUNDLE'S PATHS, from its entries (goal/G41.14; goal/G49.39): spirit.bundle.entry.search on that bundle, by its owner and
    // label, each entry's path as it is.
    function bundlePaths(bundle) {
      return ask('spirit/bundle/entry/script.js', 'search', { text: '', owner: String(bundle.owner || 'node'), label: String(bundle.label || '') }).then(function (a) {
        if (a.status !== 200) throw new Error(refusal(a.body));
        if (a.body && a.body.more) say('more entries than fit one answer: only the first are granted');
        return ((a.body && a.body.items) || []).map(function (i) {
          var b = null;
          try { b = JSON.parse(i.label); } catch (e) { b = null; }
          return b && b.path ? String(b.path) : '';
        }).filter(Boolean);
      });
    }

    // WHAT IT GRANTS, IT FOLLOWS IN spirit.required.spirit.data (goal/G41.28; Andy: "EVERY FUCKING ELEMENT is verified to make sure when it
    // changes shit it listens to fucking update via the spirit object"): the grants table's own watch (g.watch, its
    // cache manager's). A grant asked for counts as made once its row is there; the panel says how many of the bundle's
    // paths arrived.
    var waiting = null;   // { want: { '<id>\n<path>': true }, came: n, of: n, label, who }
    var unwatch = null;
    function watchGrants() {
      if (unwatch) return;
      unwatch = g.watch(function (k, v) {
        if (!waiting || !v) return;
        if (!waiting.want[k]) return;
        delete waiting.want[k];
        waiting.came += 1;
        say('granted ' + waiting.label + ': ' + waiting.came + ' of ' + waiting.of + ' paths arrived for ' + waiting.who);
        if (!Object.keys(waiting.want).length) waiting = null;
      });
    }
    // GRANT: the chosen bundle's entries to the chosen ID, one grant through the grants table per entry; a path the ID
    // holds already is counted done; any other refusal is said. Nothing is read again: each new grant arrives on the
    // stream, one row (rule/19), and is followed above.
    function grantBundle() {
      var id = idSel ? idSel.value : '';
      var bundle = bundleSel ? bundleSel.row : null;
      if (!id || !bundle || !bundleSel.value) return Promise.resolve();
      var paths = [];
      return bundlePaths(bundle).then(function (got) {
        paths = got;
        return true;
      }, function (e) { say('the bundle could not be read: ' + ((e && e.message) || e), true); return null; }).then(function (read) {
        if (!read) return null;
        var done = 0;
        var refused = [];
        var who = (idSel.row && (idSel.row.name || idSel.row[ids.label])) || 'that ID';
        waiting = { want: {}, came: 0, of: paths.length, label: bundle.label || 'the bundle', who: who };
        paths.forEach(function (p) { waiting.want[String(id) + '\n' + String(p)] = true; });
        // ONE FAILED PATH STOPS NO OTHER (goal/G47.5; Andy: "the grant-loop seemed to have exited the loop when it
        // encountered a non-existing verb.... it should have registered the rest...."): a grant that throws or rejects is
        // said as refused, like any refusal, and the chain goes on to the next path.
        return paths.reduce(function (chain, p) {
          return chain.then(function () {
            return Promise.resolve().then(function () { return g.grant(id, p); }).then(function (a) {
              if (a && (a.ok !== false || a.code === 'already-granted')) { done += 1; if (a.code === 'already-granted' && waiting) delete waiting.want[String(id) + '\n' + String(p)]; return; }
              if (waiting) delete waiting.want[String(id) + '\n' + String(p)];
              refused.push(p + ': ' + refusal(a));
            }, function (e) {
              if (waiting) delete waiting.want[String(id) + '\n' + String(p)];
              refused.push(p + ': ' + ((e && e.message) || 'refused'));
            });
          });
        }, Promise.resolve()).then(function () {
          if (refused.length) say('not granted: ' + refused.join('; '), true);
          else say('granted ' + (bundle.label || 'the bundle') + ' (' + done + ' of ' + paths.length + ' paths) to ' + ((idSel.row && (idSel.row.name || idSel.row[ids.label])) || 'that ID'));
        });
      });
    }

    var listHost = document.createElement('div');
    listHost.className = 'fill';
    listHost.style.overflow = 'hidden';
    function say(text, isError) {
      said = String(text || '');
      saidError = !!isError;
      paint();
    }
    // Drawn again when it has something to say; the selectors and the list are made once and put back in their places.
    // Only the list fills (Andy: "and what about the HUGE vertical space in the grants tab, between the search filters and
    // the search input???"): the heading, the form and the filters take their own height.
    function paint() {
      if (gone || !form) return;
      // Each box it puts into its container keeps what it holds inside (the general rules: overflow not visible).
      host.innerHTML =
        '<div style="overflow:clip">' +
          '<div data-grants="line"></div>' +
          '<div data-grants="said" class="' + (saidError ? 'job-refusal' : 'job-manifest-note') + '">' + esc(said) + '</div>' +
        '</div>';
      host.querySelector('[data-grants="line"]').appendChild(form.root);
      host.appendChild(listHost);
      // Last, below the list, so it stays at the bottom however long the list grows (the box: "sticky, at the bottom").
      if (del) host.appendChild(del.root);
    }

    parts.then(function () {
      if (gone) return;
      // THE GRANT FORM, ONE ROW (goal/G41.13, Andy: "the grants tab should have one-row grant form: \"grant\"
      // [idSelector] [bundleSelector] [grantButton]"). Both ID selectors search the ID table it was handed.
      var idTable = { table: ids.table, key: ids.key, label: ids.label };
      // Each made in a slot of its own; paint moves it into the line it stands in, each time it draws the form.
      var slot = function () { return document.createElement('span'); };
      idSel = ANSWER['spirit/element/search/contact/script.js'].create(slot(), Object.assign({ placeholder: 'choose an ID…' }, idTable));
      bundleSel = ANSWER['spirit/element/search/bundle/script.js'].create(slot(), { placeholder: 'choose a bundle…' });
      filterId = ANSWER['spirit/element/search/contact/script.js'].create(slot(), Object.assign({ placeholder: 'every ID', all: 'every ID' }, idTable));
      filterBranch = ANSWER['spirit/element/search/branch/script.js'].create(slot(), { placeholder: 'every branch', all: 'every branch' });
      [filterId, filterBranch].forEach(function (s) { if (s && typeof s.addEventListener === 'function') s.addEventListener('change', askAgain); });
      // THE GRANT FORM IS A ROWFORM (goal/G41.27; Andy: "grantsPanel:\n\n➕ [choose an ID… ▾][choose a bundle… ▾][Grant]"):
      // ➕, the ID and the bundle selector in its span, Grant its button; made once, paint putting it back. What a press
      // did is said below it, not in it.
      // GRANT WAITS AS A BUSY BUTTON (goal/G41.23; Andy, goal/G41.18: "for all buttons that wait for potentially long
      // requests"): greyed and turning until every grant of the bundle is answered. ITS PRESS IS THE ROWFORM'S TO HEAR (goal/G47.1,
      // Q20; Andy: "mark the button busy from press until the mounter's answer comes"): handed as press, the rowForm's own
      // busyButton waits on it; a second busyButton on the same button was cleared by the first at once.
      form = ANSWER['spirit/element/rowForm/script.js'].create(slot(), { icon: '➕', button: 'Grant', press: function () { return grantBundle(); } });
      form.span.appendChild(idSel);
      form.span.appendChild(bundleSel);
      // ❌ [ID] [branch] [verb] [Delete-armingButton] (goal/G47.4, the box): a rowForm with no press of its own, its span an
      // ID selector of the ID table it was handed and a branch picker (the branch dropdown, its verb half once a branch is
      // chosen); its button arms on the first press, and the second revokes what is chosen in it (deleteChosen).
      del = ANSWER['spirit/element/rowForm/script.js'].create(slot(), { icon: '❌', button: 'Delete' });
      delId = ANSWER['spirit/element/search/contact/script.js'].create(slot(), Object.assign({ placeholder: 'choose an ID…' }, idTable));
      delBranch = ANSWER['spirit/element/search/branch/script.js'].create(slot(), { placeholder: 'every branch', all: 'every branch' });
      del.span.appendChild(delId);
      del.span.appendChild(delBranch);
      ANSWER['spirit/element/armingButton/script.js'].attach(del.button, { label: 'Delete', run: deleteChosen });
      paint();
      watchGrants();
      list = ANSWER['spirit/element/search/grant/script.js'].create(listHost, { grants: g, selectors: selectors() });
    });

    return {
      destroy: function () {
        gone = true;
        if (typeof unwatch === 'function') unwatch();
        unwatch = null;
        if (list) list.destroy();
        list = null;
        [filterId, filterBranch].forEach(function (s) { if (s && typeof s.removeEventListener === 'function') s.removeEventListener('change', askAgain); });
        // Its six selectors each watch their branch (rule/8: what it made, its destroy lets go).
        [idSel, bundleSel, filterId, filterBranch, delId, delBranch].forEach(function (s) { if (s && typeof s.destroy === 'function') s.destroy(); });
        idSel = bundleSel = filterId = filterBranch = delId = delBranch = null;
        host.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create, nodeGrants: nodeGrants };
}());
