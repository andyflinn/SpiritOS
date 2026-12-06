'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
// spirit/run/spirit/app/agent/element/table/list/script.js
// WHAT THE TABLES' ELEMENTS SHARE (goal/G41.4), in the page: each table's list.js and row.js name their
// columns and fields and build on these two. Andy, box v22:
// "list.js (an face-shell compatible interface to the table for browsers, with search-list using the probablility-group of elements in shell/js/)" and "row.js (a
// panel element, to maintain and edit one row of the table)".
//
//   spirit.app.agent.element.table.list.create(container, { table, detail, row, add }) -> { refresh, destroy }
//     a title row, an Add button and a probabilitySearch pane over the table's branch of the spirit object, shown at once,
//     each row by its icon and its label alone (LIST_COLUMNS); Add gives the new row its table's icon;
//     picking a row, or adding one, opens row(box, key, added, row) in the detail pane; add(open), when given, is what
//     Add does instead of opening the editor in Add mode. detail is the page's: detail.open(make, { table, id, row }) makes that row's closable
//     tab in the pane with make(box) in it, or makes its tab active (goal/G41.31), and detail.look(table) is the table's
//     { icon, name, title }. Andy, on G41.4:
//     "make the detail-panel take over the middle pane of the workBench UI please", so the agent page hands its
//     workBench's centre.
//   spirit.app.agent.element.table.row.create(container, { table, id, added, look, fields, required }) -> { destroy }, an element
//   of its own (./row.js), which builds on agentDetail, below:
//     one row's fields as inputs, each saved as it changes (no Save), and Delete, under a title row; added says the row was
//     just made by Add; fields
//     [{ field, label, kind }], the row's icon always the first before them (ICON_FIELD), kind one of
//       icon                            a glyph from the shell's icon selector, the table's icon until one is chosen
//       text, name, description        one line (name and description stop at their field rules' limits)
//       bool                            a checkbox
//       list                            a list typed as words split by commas
//       code                            a CodeMirror editor (spirit/element/codeMirror.js)
//       pick                            a row of another table, from a dropdown search of it (pick: that table; only(row): the
//                                       rows it offers)
//       output                          shown, never sent: as it stands, or the words its shown(value) resolves to
//
// EVERY ELEMENT LISTENS BY ITSELF, THROUGH THE ONE FRAMEWORK (Andy, on G41.4: "make sure that all element LISTEN to what
// needs listening to, by themselves, automatically. This should also be a general implementation. if those table
// searches and list were make properly from a probability framework, this should not have happened"): a table is its
// branch of the spirit object, the agent branch's cache manager's (spirit.app.agent.client.branch(table), goal/G41.28), which the
// stream keeps current. A list is probabilitySearch
// with that branch as its data, so a search's answer is seated there and any write redraws it; an editor watches its
// row's path there. Nothing here hears the stream by hand.
//
// THE PAGE ONLY PROPOSES (rule/19: "the ui must propose all state changes to the server and only draw changes contained
// in the servers update/change stream"): a changed field and Delete go to the server, and what an editor shows is the server's get
// and the rows its stream then brings, never what was typed.
// ITS OWN APP'S script.js AND client/script.js, LOADED AS IT RUNS (goal/G47.1, the box: an element under spirit/app/ "is red unless it
// loaded its own app's api.js and data.js").
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/provider/script.js');
  var AGENT = 'spirit/app/agent/script.js';
  var made = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function agent() { return Promise.resolve(spirit.requireScript(AGENT)); }
  // One call of a table's verb, <table>.<action> (goal/G49.50); a refusal comes back as { refused: why }, the server's own reason when it gave one (its
  // answer's extra.why: which argument, which row), else the refusal's words.
  function whyOf(e) {
    var why = e && e.body && e.body.extra && e.body.extra.why;
    return String(why || (e && e.message) || 'refused');
  }
  function call(table, action, args) {
    return agent().then(function (a) { return a[table + '.' + action](args || {}); }).then(function (body) { return body || {}; }, function (e) { return { refused: whyOf(e) }; });
  }
  function needs(paths) { return Promise.all(paths.map(function (p) { return spirit.requireScript(p); })); }
  // A TABLE'S BRANCH IS THE agent BRANCH'S CACHE (goal/G41.28): its whole path in the spirit object, as the branch's own
  // client/script.js keeps it (spirit.app.agent.client), loaded with this element, as part of its tree. A page where it could
  // not be loaded (the agent server not running on its node, so the branch is not there) is refused, never drawn
  // without its branch.
  Promise.resolve(spirit.requireScript('spirit/app/agent/script.js')).catch(function () { /* not on this page: whenBranch says so */ });
  // ITS BRANCH WAITED FOR, NEVER THROWN OVER (goal/G49.41; the browser general test: "nothing it runs throws"): an element made
  // before the agent branch has loaded waits for it; one on a page where it never comes says so in its box.
  function whenBranch() {
    return Promise.resolve(spirit.requireScript('spirit/app/agent/script.js')).then(function (b) { if (b) KEPT_BRANCHES['spirit/app/agent/script.js'] = b; return !!keptRows('spirit/app/agent/script.js'); }, function () { return !!keptRows('spirit/app/agent/script.js'); });
  }
  function branchOf(table) {
    if (!keptRows('spirit/app/agent/script.js')) throw new Error('the agent branch\'s cache manager is not on this page: the agent server does not run on this node');
    return keptRows('spirit/app/agent/script.js').branch(table);
  }
  // THE LIST'S BRANCH AS A HANDLE, NOT A PATH (goal/G49.23: "a generic element, the search ... is handed this instead of a path";
  // goal/G49.34, a provider saved through Add never reached the left list): the search follows a view it can watch, and a path
  // it cannot, so a row the stream brought was in the branch and never drawn.
  function handleOf(table) {
    if (!keptRows('spirit/app/agent/script.js')) throw new Error('the agent branch\'s cache manager is not on this page: the agent server does not run on this node');
    return keptRows('spirit/app/agent/script.js').handle(table);
  }

  // EVERY PANE'S LOOK, IN THIS ONE PLACE (Andy, on G41.4: "is it possible to organize the code so that my changes so far
  // are only done in one place?"; "both the list pane and detail pane should have similarly styled title areas ... these
  // title bits should be structured so that a style change affects them all equally"): the title row and the field
  // line, which every table's list and editor draw with (E.agentDetail).
  //   THE TITLE ROW: [icon] then the words, each part in its own span; a detail pane's words are "Add | Change" and the
  //   table's name, a list pane's the table's name alone.
  // ITS ICON IS THE ICON ELEMENT (goal/G41.23; Andy: "this element will replace icons painting all shell elements and
  // apps."): made by icon.create and written as the markup it made, since the row is text; the glyph as text only while
  // spirit/element/icon/script.js has not loaded (every pane that draws a title row loads it first, below).
  function iconHtml(glyph, size) {
    var I = ANSWER['spirit/element/icon/script.js'];
    if (!I || typeof I.create !== 'function') return '<span style="font-size:' + size + 'em">' + esc(glyph) + '</span>';
    var hold = document.createElement('span');
    I.create(hold, { glyph: String(glyph || ''), size: size });
    return hold.innerHTML;
  }
  function titleRow(look, words) {
    var l = look || {};
    // Set as a title, bigger than the lines below it (Andy: "the type face of the list and detail title rows should be a
    // bit more title-like a bit bigger").
    return '<div class="agent-title" style="display:flex;align-items:center;font-size:1.3em;font-weight:600">' + iconHtml(l.icon || '', 1.2) +
      words.map(function (w, i) { return i === 0 && words.length > 1 ? '<b>' + esc(w) + '</b>' : '<span>' + esc(w) + '</span>'; }).join('') + '</div>';
  }
  //   ONE FIELD A LINE ("the simple input lines, take up all the with availabe, with only the 1em between the inputs
  //   label and the input itself"): the label at its own width, 1em, and the input taking the rest of the line to the
  //   pane's right edge.
  var STRETCH = 'width:100%;box-sizing:border-box';
  function fieldLine(labelHtml, inputHtml) {
    return '<div class="agent-line" style="display:flex;align-items:center"><span style="flex:none">' + labelHtml + '</span>' +
      '<div style="flex:1 1 0;min-width:0">' + inputHtml + '</div></div>';
  }
  // EVERY LIST SHOWS A ROW BY ITS ICON AND ITS LABEL, AND NOTHING ELSE (Andy: "the list in the left side pane then will
  // only show: icon and label").
  var LIST_COLUMNS = [{ field: 'icon', label: '' }, { field: 'label', label: 'Label', sort: 'text' }];
  // A TABLE LISTED BY OTHER FIELDS, in its list and in every pick of it alike: the model's "[icon] \"model-name\"", its
  // pairing's icon the server sends with the row (goal/G41.18, goal/G49.48), which is all its search answers.
  // A MODEL THAT IS RATED CARRIES A MARK (goal/G49.54; Andy: "all 🟢", of the mark for a model with his rating): a green circle in a column of its own,
  // for a model whose useProbability is above 0, the models the opaque job calls try, best rated first.
  var RATED_MARK = '🟢';
  var COLUMNS_OF = { model: [{ field: 'rated', label: '', show: function (row) { return row && Number(row.useProbability) > 0 ? RATED_MARK : ''; } }, { field: 'icon', from: 'offerIcon', label: '' }, { field: 'label', label: 'Model', sort: 'text' }] };
  function columnsOf(table) { return COLUMNS_OF[table] || LIST_COLUMNS; }
  //   A SEARCH OF A TABLE, a list or a picker: probabilitySearch over its branch, its first search sent as it is made
  //   ("the table-list in the left pane must be immediately shown when the table icon is selected"), each row drawn by
  //   its icon and its label, a picker's chosen row too ("pickers for all these tables, should display: [icon][label],
  //   exactly the same as the list").
  // A row's [icon][label] by the columns it is listed with (a column's from names the row's value: the model's
  // offerIcon).
  function nameOf(r, columns) {
    if (!r) return '';
    var cols = columns;
    var valueOf = function (field) { var c = cols.filter(function (k) { return k.field === field; })[0]; return r[(c && c.from) || field]; };
    return (valueOf('icon') ? valueOf('icon') + ' ' : '') + String(valueOf('label') || r.key || '');
  }
  // THE MODEL SEARCH'S PROVIDER FILTER, EVERYWHERE IT IS DRAWN (goal/G49.54; Andy: "I'm still missing a provider filter in the model search
  // everywhere, i have 3 different providers offering gemma-4-26B-A4B-it"): a provider dropdown in the search's own 🪣 row, and the models
  // whose pairing is of the provider picked. The client's own filter: a row the search answers holds no offer, so each pairing of the
  // provider is asked of the model search, which takes an offer, and the ids that come back are kept. byOffer: each pairing's provider.
  function providerNarrowing() {
    var P = ANSWER['spirit/element/search/provider/script.js'];
    if (!P || typeof P.create !== 'function') return null;
    var element = P.create(document.createElement('span'), { ofApi: 'spirit/api/openaiChat', placeholder: 'all providers', all: 'all providers' });
    var byOffer = {};
    var ofProvider = null;
    var searched = null;
    function redraw() { if (searched && typeof searched.redraw === 'function') searched.redraw(); }
    function picked() {
      var id = String(element.value || '');
      if (!id) { ofProvider = null; redraw(); return; }
      ofProvider = {};
      Promise.all(Object.keys(byOffer).filter(function (k) { return byOffer[k] === id; }).map(function (k) {
        return call('model', 'search', { offer: k }).then(function (r) { return (r && r.items) || []; });
      })).then(function (lists) {
        if (String(element.value || '') !== id) return;
        var ids = {};
        lists.forEach(function (l) { l.forEach(function (it) { ids[String(it.key)] = true; }); });
        ofProvider = ids;
        redraw();
      });
    }
    if (typeof element.addEventListener === 'function') element.addEventListener('change', picked);
    Promise.resolve(spirit.requireScript('spirit/provider/offer/script.js')).then(function (offers) { return offers.search({}); }).then(function (r) {
      ((r && r.items) || []).forEach(function (it) { try { byOffer[String(it.key)] = String(JSON.parse(it.label).provider || ''); } catch (e) { /* a row with no provider */ } });
    }, function () { /* no pairings read: the dropdown narrows nothing */ });
    return {
      selector: { name: 'provider', element: element, test: function (row) { return !ofProvider || (row && ofProvider[String(row.id || row.key || '')]) ? 1 : 0; } },
      attach: function (s) { searched = s; },
      destroy: function () { if (typeof element.destroy === 'function') element.destroy(); },
    };
  }
  function search(host, o, more) {
    var columns = o.columns || columnsOf(o.table);
    var narrowing = o.table === 'model' ? providerNarrowing() : null;
    var s = ANSWER['spirit/element/search/script.js'].create(host, Object.assign({
      // WHAT IT NEEDS, THE SEARCH REQUIRES ITSELF (goal/G43.24): it asks agent.<table> through the spirit object; no api.
      branch: 'spirit/app/agent/script.js', verb: o.table + '.search', data: handleOf(o.table),
      args: function (text) { return { text: text }; },
      columns: columns,
      name: function (r) { return nameOf(r, columns); },
      // THE MODELS BY THEIR RATING (goal/G49.54; Andy: "it be super-usefull if the default sort order for models would be my rating, which would pin them
      // to the top of a list by default"): the higher useProbability first, while no words are typed and no column is sorted; the rows that came in
      // an equal rating keep the order they came.
      order: o.table === 'model' ? function (a, b) { return Number((b && b.useProbability) || 0) - Number((a && a.useProbability) || 0); } : undefined,
    }, more, narrowing ? { selectors: [narrowing.selector].concat((more && more.selectors) || []) } : {}));
    if (narrowing) {
      narrowing.attach(s);
      var ended = s.destroy;
      s.destroy = function () { narrowing.destroy(); if (typeof ended === 'function') return ended.apply(s, arguments); };
    }
    s.refresh();
    return s;
  }
  // What the tables' lists and editors share, the row's editor (./row.js) among them.
  // The tables' shared parts, placed with the table at this file's path (goal/G43.32: one file, one place; below).
  var parts = { titleRow: titleRow, fieldLine: fieldLine, stretch: STRETCH, search: search, branchOf: branchOf, whyOf: whyOf,
    esc: esc, call: call, needs: needs, nameOf: nameOf, columnsOf: columnsOf, whenBranch: whenBranch };

  // o.add(open): what Add does instead of opening the editor in Add mode (no table hands one since the grant table went,
  // goal/G41.21); o.add false: no Add at all (the model table's, whose rows come from the providers: Andy, on
  // G41.18, "get RID of [Add a Model] button in the left panes model mode. NOT required."). o.row(box, key, added, row): the editor of the row picked or added. o.buttons [{ label, press }]:
  // the table's own buttons on the Add line, Add kept; o.columns: what its list shows in place of icon and label (the
  // model table's: its pairing's icon with the model name, goal/G41.18).
  function createTable(container, options) {
    var o = options || {};
    // UNCONFIGURED, IT SAYS SO and throws nothing (goal/G41.19, box v23: "no throw even unconfigured").
    if (!o.table) {
      // ITS BOX KEEPS WHAT IT HOLDS INSIDE IT (goal/G47.1, -browser: the box declares overflow not visible), the note's too.
      container.innerHTML = '<div class="job-manifest-note" style="overflow:hidden">not configured: a table of the agent server is required</div>';
      return { refresh: function () {}, destroy: function () { container.innerHTML = ''; } };
    }
    var pre = 'at' + (++made) + '-';
    var gone = false;
    var list = null;
    var look = o.detail && o.detail.look ? o.detail.look(o.table) : { name: o.table };
    var buttons = Array.isArray(o.buttons) ? o.buttons : [];
    container.innerHTML = '<div class="fill" style="overflow:hidden">' + titleRow(look, [look.title || look.name || o.table]) +
      '<div class="agent-block">' + (o.add === false ? '' : '<button type="button" id="' + pre + 'add">Add a ' + esc(o.table) + '</button> ') +
      buttons.map(function (b, i) { return '<button type="button" id="' + pre + 'button' + i + '">' + esc(b.label) + '</button> '; }).join('') +
      '<span id="' + pre + 'note"></span></div>' +
      '<div id="' + pre + 'list" class="fill" style="min-height:12em"></div></div>';
    buttons.forEach(function (b, i) {
      container.querySelector('#' + pre + 'button' + i).addEventListener('click', function () { if (typeof b.press === 'function') b.press(); });
    });
    // added: the row was just made by Add, so its editor says Add until it is saved.
    function open(key, added, row) {
      if (typeof o.row === 'function' && o.detail) o.detail.open(function (box) { return o.row(box, key, added === true, row || null); }, { table: o.table, id: key, row: row || null });
    }
    if (o.add !== false) container.querySelector('#' + pre + 'add').addEventListener('click', function () {
      if (typeof o.add === 'function') { o.add(open); return; }
      // ADD MAKES NO ROW (Andy: "NO ROW WILL BE CREATED WITH AN \"Add\" BUTTON for provider, persona, OR JOB!!!!!!!!!!!!"):
      // it opens the detail in Add mode, an editor with no row of its own; the row is made there, whole.
      open('', true);
    });
    needs(['spirit/element/search/script.js', 'spirit/element/search/provider/script.js', 'spirit/element/icon/script.js']).then(whenBranch).then(function (here) {
      if (gone) return;
      if (!here) { var box = container.querySelector('#' + pre + 'list'); if (box) box.innerHTML = '<div class="job-manifest-note" style="overflow:hidden">the agent server does not run on this node</div>'; return; }
      // The title's icon, drawn before icon.js was there, through the icon element now (goal/G41.23).
      var title = container.querySelector('.agent-title');
      if (title && title.firstElementChild && !title.querySelector('.shell-icon')) title.firstElementChild.outerHTML = iconHtml(look.icon || '', 1.2);
      list = search(container.querySelector('#' + pre + 'list'), o, {
        pick: function (row, key) { open(key, false, row); },
        empty: 'No ' + o.table + ' yet.',
      });
    });
    return {
      refresh: function () { if (list) list.refresh(); },
      destroy: function () { gone = true; if (list) list.destroy(); container.innerHTML = ''; },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = Object.assign({ create: createTable }, parts);
}());
}());
