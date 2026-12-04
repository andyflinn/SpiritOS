'use strict';
// spirit/run/spirit/element/introSpector/script.js
// INTROSPECTOR, AN ELEMENT (goal/G43.29; Andy: "a wrapper for separate spirit/element/ files"): what the introSpector app
// (spirit/app/introSpector/element/script.js) draws, moved here from shell/introSpector/introSpector.js (goal/G30.5) and
// working as it did. Its contract and its test: ./test/script.md and ./test/introSpector.js.
//
//   spirit.element.introSpector.create(container) -> { destroy() }
//   spirit.element.introSpector.fieldsOf(request), .argsOf(fields, texts)   the form, without a page
//
//   Andy, 2026-10-20: "I want an intrinsic app: introSpector", and why: "this all happens because i want to SEE", and "it's
//   also another way i can check on your work."
//
// One line at the top: [party, self by default] [branch] [verb]. Pane 1 is the chosen verb's form with a call button; pane 2
// the reply, read-only, in CodeMirror. Picking a party asks it for its branches and their verbs
// (spirit.branch, spirit.verb; goal/G49.45), and what comes back is all it shows: grants alone decide (Andy: "the user sees what he's
// allowed to use/call").
//   - self: the node's own answer (spirit.branch()), and a call through the branch spirit.requireScript binds;
//   - a peer node: asked by spirit.peerPost, which that node answers cut to the grants it gave this node;
//   - a relay: a node, asked as a peer node is; its spirit.relay verbs called as the relay's own, by spirit.peerPost to its key.
// No branches back: the dropdowns hide and the input pane says so. The party is the contacts list as a dropdown.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/fieldInput/script.js');
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13; Andy: "The UI elements need to know which spirit/type
  // their fields are and require that type"): the types fieldInput holds its fields to.
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/branch/selector/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/contact/list/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/codeMirror.js');
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26: "every shell element loads its own elements dynamically through the fucking
  // apirit.require functionality"): the branch selector, the contacts list as its party, and the reply's codeMirror.
  var parts = Promise.all(['spirit/element/search/branch/selector/script.js', 'spirit/element/search/contact/list/script.js', 'spirit/element/codeMirror.js', 'spirit/element/fieldInput/script.js']
    .map(function (p) { return S.requireScript(p); }));

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }

  // ── THE FORM, WITHOUT A PAGE ─────────────────────────────────────────────
  // One field per key of the verb's declared request, typed by the prototype's value: a string is text, a number a number, a
  // boolean a checkbox, anything else (an object, an array, null) JSON.
  function fieldsOf(request) {
    var r = request && typeof request === 'object' && !Array.isArray(request) ? request : {};
    return Object.keys(r).map(function (key) {
      // EACH FIELD BY ITS TYPE'S PATH (goal/G49.21, box v25: a branch's script.js names a spirit.type for every argument; wsl's red): a
      // boolean type a checkbox, a number type a number field, the json type a JSON field, any other a text field. No example value.
      var p = String(r[key] || '');
      var type = /^spirit\/type\/boolean\//.test(p) ? 'checkbox' : /^spirit\/type\/number\//.test(p) ? 'number' : /\/json\/script\.js\??$/.test(p) ? 'json' : 'text';
      return { key: key, type: type, value: type === 'checkbox' ? false : '' };
    });
  }
  // The form back into the verb's arguments, each typed as declared: texts[key] is what the field holds (a checkbox's is true
  // or false). An empty number or JSON field is left out; JSON that does not parse throws, with the field's name.
  function argsOf(fields, texts) {
    var t = texts || {};
    var out = {};
    (fields || []).forEach(function (f) {
      var raw = t[f.key];
      if (f.type === 'checkbox') { out[f.key] = raw === true || raw === 'true'; return; }
      if (f.type === 'text') { out[f.key] = raw == null ? '' : String(raw); return; }
      var s = raw == null ? '' : String(raw).trim();
      if (s === '') return;
      if (f.type === 'number') { out[f.key] = Number(s); return; }
      try { out[f.key] = JSON.parse(s); }
      catch (e) { throw new Error(f.key + ' is not JSON'); }
    });
    return out;
  }

  // ── ASKING THE PARTY ─────────────────────────────────────────────────────
  // What a peer answered, or a refusal ({ok: false, ...}) passed through for the input pane to say.
  function bodyOf(got) { return got !== undefined && got !== null ? got : { ok: false, error: 'no answer' }; }
  function refusalOf(e) { return { ok: false, error: String((e && e.message) || e) }; }
  // EVERY PARTY ASKED, THIS NODE TOO (goal/G49.41; Andy: "introSpector asks ALL nodes separately for their branches, including the local
  // node."): a party is asked spirit.branch, the branches it lets this caller reach, and spirit.verb { branch, which: '' }, a branch's
  // verbs (goal/G49.45, box v11, points 1 and 2); self is this node's own answer (spirit.branch()). Its owner reaches every verb, so a
  // branch of self asks nothing. Answered here as a list of names, or a refusal ({ ok: false }) passed through.
  function namesOf(field) {
    return function (got) {
      var b = bodyOf(got);
      return b && Array.isArray(b[field]) ? b[field] : b;
    };
  }
  function treeOf(party, branch) {
    if (party.kind === 'self') {
      if (branch) return Promise.resolve(null);
      return Promise.resolve(S.readyPromise).then(function (s) { return s.branch(); }).then(namesOf('branches'), function (e) { return refusalOf(e); });
    }
    // A RELAY IS A NODE (goal/G49.37; Andy: "relays still don't show me it's node interfaces on introspector"): asked by its row's
    // public key like any party, it answers its node's branches, spirit.relay among them, cut to the caller's grants.
    if (!branch) return S.peerPost(party.key, 'call', { call: 'spirit.branch', args: {} }).then(namesOf('branches'));
    return S.peerPost(party.key, 'call', { call: 'spirit.verb', args: { branch: branch, which: '' } }).then(namesOf('verbs'));
  }
  // The branches an answer names: its list of dotted names; a refusal names none.
  function branchesIn(answer) { return Array.isArray(answer) ? answer.filter(function (k) { return typeof k === 'string' && k; }) : []; }
  // A VERB'S FIELDS FROM THIS NODE'S OWN SCRIPT OF THE BRANCH (goal/G49.41; Andy: "the verbs ALWAYS come from the local node's
  // <branch>/script.js and are cached in the clients spirit object at their appropriate paths, the same path for local node OR peers",
  // "WHY THE FUCK WOULD A BROWSER USE A DIFFERENT VALIDATION MODULE WHEN CALLING A BRANCH ON A DIFFERENT NODE"): whichever party is asked.
  function verbSpec(fam, verb) {
    var file = S.appParts(S.slashedPath(fam)).script;
    return Promise.resolve(S.requireScript(file)).then(function (b) {
      return b && b.verbs && typeof b.verbs === 'object' && b.verbs[verb] ? b.verbs[verb] : null;
    }, function () { return null; });
  }
  function call(party, fam, verb, args) {
    // Self: the answer's body, a refusal's own body when the node sent one.
    // A branch is named by its path in dots (spirit.fs, spirit.app.desk), its folder by spirit.slashedPath (goal/G49.19), its interface
    // that folder's script.js, as the spirit object names a folder's parts in one place (spirit.appParts; Andy: "all exeptions are kept to one sincle script"), so no path is glued here (fullPathRules). No branch is named by a word any more.
    var face = S.appParts(S.slashedPath(fam)).script;
    if (party.kind === 'self') return S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return S.requireScript(face); }).then(function (f) { return f[verb](args); })).then(function (o) {
      return o.body !== undefined && o.body !== null ? o.body : o;
    });
    var body = {};
    // THE RELAY BRANCH'S VERBS ARE ASKED AS THE RELAY'S OWN (spirit.relay.<verb>, its signed post), every other branch as any node's.
    if (party.kind === 'relay' && fam === 'spirit.relay') {
      body[verb] = args;
      return S.peerPost(party.key, 'relay', body).then(bodyOf);
    }
    // Every other a call in the one shape (goal/G49.45, box v11, point 5), a post of kind 'call'.
    return S.peerPost(party.key, 'call', { call: fam + '.' + verb, args: args }).then(bodyOf);
  }

  function create(container) {
    var gone = false;
    var party = { kind: 'self', key: '', name: 'self' };   // who is asked; self until a pick
    var fields = [];
    var reply = null;
    var picker = null;
    // THE BRANCH AND VERB PICKER, KEPT TO BE DESTROYED WITH IT (goal/G48.4, Andy: "make sure that elements get cleaned up"):
    // its two lists put listeners on the page.
    var branchPick = null;
    // Its spacing is shell.css's (box v109: "style issues like margin, padding and gap do NOT belong in UI scripts"): the line's
    // .introspector-line, its blocks 1em apart by .stack (rule/2). Its box keeps what it holds inside (-browser: overflow).
    container.innerHTML =
      '<div class="stat-tile wide stack" style="overflow:hidden">' +
        '<div data-is="line" class="introspector-line"></div>' +
        '<div data-is="form"></div>' +
        '<div data-is="reply"></div>' +
      '</div>';
    function part(n) { return container.querySelector('[data-is="' + n + '"]'); }

    // ── PAINTING ───────────────────────────────────────────────────────────
    function say(text) { var form = part('form'); if (form) form.innerHTML = '<div class="job-manifest-note">' + esc(text) + '</div>'; }
    function show(answer) {
      var text = JSON.stringify(answer, null, 2);
      if (reply && reply.cm) reply.cm.setValue(text == null ? '' : text);
    }
    function paintForm(pick) {
      var form = part('form');
      if (!pick.branch || !pick.verb) { form.innerHTML = '<div class="job-manifest-note">' + (pick.branch ? 'choose a verb' : 'choose a branch') + '</div>'; return; }
      var asked = pick.branch + '.' + pick.verb;
      verbSpec(pick.branch, pick.verb).then(function (spec) {
        if (gone || asked !== pick.branch + '.' + pick.verb) return;
        if (!spec) { form.innerHTML = '<div class="job-manifest-note">choose a verb</div>'; return; }
        paintFields(form, pick, spec);
      });
    }
    function paintFields(form, pick, spec) {
      fields = fieldsOf(spec);
      form.innerHTML =
        fields.map(function (f) {
          if (f.type === 'checkbox') return '<label style="display:block"><input type="checkbox" data-is-field="' + esc(f.key) + '"' + (f.value ? ' checked' : '') + '> ' + esc(f.key) + '</label>';
          var shown = f.type === 'json' ? 'JSON' : '';
          var tag = f.type === 'json' ? 'textarea rows="2"' : 'input type="' + (f.type === 'number' ? 'number' : 'text') + '"';
          return '<label style="display:block">' + esc(f.key) + ' <' + tag + ' data-is-field="' + esc(f.key) + '" placeholder="' + esc(shown) + '" style="width:100%">' +
            (f.type === 'json' ? '</textarea>' : '') + '</label>';
        }).join('') +
        '<button type="button" data-is="call">call</button>';
      // EVERY FIELD STOPS AT ITS LIMIT (the general rules: every input it draws has a maxlength): a verb's declaration holds
      // an example, not a rule, so a text or a JSON field takes the longest standard rule, paragraph, through fieldInput; a
      // number field a number's length.
      var FI = ANSWER['spirit/element/fieldInput/script.js'];
      Array.prototype.forEach.call(form.querySelectorAll('[data-is-field]'), function (x) {
        if (x.type === 'checkbox') return;
        if (x.type === 'number') { x.maxLength = 32; return; }
        if (FI && typeof FI.attach === 'function') FI.attach(x, 'spirit/type/string/paragraph/script.js'); else x.maxLength = 2048;
      });
      part('call').addEventListener('click', function () {
        var texts = {};
        fields.forEach(function (f) {
          var el = null;
          Array.prototype.forEach.call(form.querySelectorAll('[data-is-field]'), function (x) { if (x.getAttribute('data-is-field') === f.key) el = x; });
          texts[f.key] = f.type === 'checkbox' ? !!(el && el.checked) : (el ? el.value : '');
        });
        var args;
        try { args = argsOf(fields, texts); }
        catch (e) { show({ ok: false, error: e.message }); return; }
        show({ calling: pick.branch + '.' + pick.verb });
        call(party, pick.branch, pick.verb, args).then(show, function (e) { show(refusalOf(e)); });
      });
    }

    parts.then(function () {
      if (gone) return;
      var line = part('line');
      var hold = document.createElement('span');
      line.appendChild(hold);
      var pick = branchPick = ANSWER['spirit/element/search/branch/selector/script.js'].create(line, { branchPlaceholder: 'choose a branch…' });
      // THE PARTY: the contacts list as a dropdown (goal/G30.20, spirit/element/search/contact/list/script.js), the book and
      // this node's relays; no pick is self, this node.
      picker = ANSWER['spirit/element/search/contact/list/script.js'].create(hold, {
        face: 'dropdown',
        placeholder: 'self (this node)',
        all: 'self (this node)',
        pick: function (row, key) {
          var relay = !!row && row.relay === true;
          party = !row ? { kind: 'self', key: '', name: 'self' }
            : { kind: relay ? 'relay' : 'peer', key: key, name: String(row.name || key) };
          show('');
          say('asking ' + party.name + ' for its branches…');
          // EACH PARTY'S TREE IN the spirit object (goal/G48.4; Andy: "fix the introSpector, too"): self is this node's own branch,
          // a peer or a relay is the branch under its own node, named by its key or its address.
          pick.load(function (branch) { return treeOf(party, branch); }, party.key || 'self');
        },
      });
      // THE REPLY ON THE CODEMIRROR ELEMENT, READ MODE (goal/G41.7), loaded with its parts.
      Promise.resolve(ANSWER['spirit/element/codeMirror.js'].create(part('reply'), { mode: 'read', text: '', path: 'reply.json' }))
        .then(function (view) { if (!gone) reply = view; }, function () { /* the reply stays unshown */ });
      // What a party answered decides what shows: no branches, no dropdowns, and the input pane says why.
      pick.addEventListener('tree', function () {
        var tree = pick.tree;
        var branches = branchesIn(tree);
        pick.hidden = !branches.length;
        if (!branches.length) {
          say('no verbs available' + (tree && tree.ok === false ? ': ' + (tree.error || tree.code || 'refused') : ''));
          return;
        }
        paintForm(pick);
      });
      pick.addEventListener('change', function () { paintForm(pick); });
      // Self is asked first, as any party is.
      pick.load(function (branch) { return treeOf(party, branch); }, 'self');
    }, function () { container.textContent = 'introSpector could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (picker && typeof picker.destroy === 'function') picker.destroy();
        if (branchPick && typeof branchPick.destroy === 'function') branchPick.destroy();
        picker = null; branchPick = null;
        reply = null;
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create, fieldsOf: fieldsOf, argsOf: argsOf };
}());
