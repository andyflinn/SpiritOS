'use strict';
// spirit/run/spirit/script.js
// THE SPIRIT OBJECT (goal/G32.1): the node api in JavaScript, one file. The face page (spirit/shell/face.html) loads it first, by a
// script tag at /spirit/script.js, from the home node or, on a face, from the relay (goal/G41.19); every server process, the node
// and the relay alike (spirit/server/script.js), requires it first: they are its embodiments.
// THE ONE DOOR (goal/G40.1). Every script installs it first, as the global spirit, "and then use[s] that object properly" (Andy).
// Andy: "a spirit face-app needs a damn spirit object, that packages all neccessary loopback calls on the home node into
// something easy to use", and "the whole node api (not appServer API's) must be provided in JavaScript form, as an
// asyncFunction set."
//
// WHAT IT IS
//   - The core: the transport, the checks, the helpers (error, formatBytes, escapeHtml), the path functions (slashedPath,
//     dottedPath, statePath, appParts) and the loader, spirit.requireScript.
//   - The rest comes from the script.js every branch folder holds (spirit/fs/script.js, spirit/contact/script.js ...; an app's in
//     its app folder, spirit/app/<name>/script.js), written to this file's standard: module.exports = { verbs: [ '<verb>', ... ],
//     functions: { <verb>: '<its function>' }, names(call, tools) }, each verb's request and reply in its <verb>.json beside it (THE RULES). spirit.requireScript loads it by its
//     path and places it at that path on this object (goal/G49.9, G49.23; there is no spirit.required): spirit/contact/script.js at
//     spirit.contact, its verbs bound on it, spirit.contact.label({...}), every verb an async function answering the reply's body;
//     a dotted verb is also there in camel case (spirit.app.chat.lineWrite for line.write).
//   - WHERE AN INTERFACE COMES FROM (goal/G32.3; Andy, 2026-10-22: "the api.js files should not assume the namespace they will
//     occupy in the spirit object, that mapping belongs to the node"): always this side's own copy of the branch's script.js, at the
//     branch's path, for the home node and for any peer alike (goal/G49.41; Andy: "the verbs ALWAYS come from the local node's
//     <branch>/script.js"). A node's api verb answers only which branches and verbs this caller may reach (Q9), never a script's
//     text; no branch's script.js names its own place.
//
// THE CHECK IS COMPLETE (Andy: "the pages check must be complete"): before a call goes out, every argument is checked
// against its verb's declaration: no argument the verb does not name (no-such-argument), every required one present,
// each by its rule (bad-request). A malformed call never leaves. The node stays the gate and checks everything again.
// A reply that is not 2xx refuses, with its status and the node's own code.
//
// THE RULES (the standard a verb's <verb>.json writes to; goal/G49.42, the one place of a verb's request and reply): its request
// names each argument's rule, the full path of its type file, 'spirit/type/<...>/script.js' (an app's own types under its folder,
// spirit/app/<name>/type/), and a '?' after it makes the argument optional: setName.json { request: { name:
// 'spirit/type/string/label/script.js' } }, publish.json { request: { status: 'spirit/type/string/word/script.js?', ... } }.
//
// WHERE IT RUNS: on the face its calls go through window.spirit.transport (the sealed link to the home node); at home
// through the node's own door (POST /spirit); in node through the node's loopback door at the url it is given.
(function (root) {
  'use strict';

  // ── WHERE IT RUNS, TOLD HERE AND NOWHERE ELSE (goal/G40.6) ─────────────────────────────────────────────────────────
  // Andy: spirit.js is "the one and only place that can tell face from node isBrowser() isNode()". Every branch below
  // asks these two, and no other file asks at all.
  function isNode() { return typeof module === 'object' && !!module && !!module.exports && typeof process === 'object' && !!(process && process.versions && process.versions.node); }
  function isBrowser() { return !isNode() && typeof window === 'object' && root === window; }
  // THEN, IN A BROWSER, LOOPBACK OR NOT (Andy, 2026-10-25: "spirit.js is loaded, it then check node/browser, then if
  // browser it check loopback/not-loopback, then decides what more to fetch"): a loopback page is on its home node; any
  // other is a face reached through a relay.
  function isLoopback() { var h = isBrowser() && root.location ? String(root.location.hostname || '') : ''; return h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '[::1]'; }

  // ── THE GLOBAL, FIRST (goal/G40.6) ───────────────────────────────────────────────────────────────────────────────
  // Rule one: every module and page loads spirit.js first, and spirit is a plain global before anything else is loaded;
  // everything below fills this one object.
  var self = root.spirit = root.spirit && typeof root.spirit === 'object' ? root.spirit : {};

  // ── THE HELPERS, the object's own (the kernel's, answering the same) ──────────────────────────────────────────────
  function error(str) {
    if (typeof console !== 'undefined') console.error('ERROR: ' + str);
    return { error: { string: str } };
  }
  function formatBytes(bytes, decimals) {
    if (bytes === 0) return '0 Bytes';
    var dm = decimals === undefined ? 2 : (decimals < 0 ? 0 : decimals);
    var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    var i = Math.floor(Math.log(bytes) / Math.log(1024));
    return parseFloat((bytes / Math.pow(1024, i)).toFixed(dm)) + ' ' + sizes[i];
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  // A TEXT TIDIED BEFORE IT IS STORED (goal/G49.13; Andy: "place additional string utilities ... inside of spirit/script.js
  // beside spirit.escapeHtml() normalizeString(str)"; moved from the old rules file, which goes): one way of writing each letter (NFC),
  // runs of white space one space, the ends trimmed. "  Andy   Flinn " is "Andy Flinn". Not a string: ''.
  function normalizeString(str) {
    if (typeof str !== 'string') return '';
    return (str.normalize ? str.normalize('NFC') : str).replace(/\s+/g, ' ').trim();
  }
  // A paragraph keeps its line breaks: NFC, and every \r\n a \n. Not a string: ''.
  function normalizeParagraph(str) {
    if (typeof str !== 'string') return '';
    return (str.normalize ? str.normalize('NFC') : str).replace(/\r\n/g, '\n');
  }
  // A WHOLE PATH IN ITS TWO WRITINGS (goal/G49.19; Andy: "put functions spirit.dottedPath(slashedPath), spirit.slashedPath(
  // dottedPath) next to excapeHtml()", "That's ok, it just a formatting of a whole path, to fit fs,js,or http-server. it's not
  // an alteration of the path itself."): spirit/app/desk is spirit.app.desk on the wire, and back. The one way either is
  // written from the other; nothing else in the product turns one into the other by hand.
  function dottedPath(slashedPath) { return String(slashedPath == null ? '' : slashedPath).split('/').join('.'); }
  function slashedPath(dotted) { return String(dotted == null ? '' : dotted).split('.').join('/'); }
  // A BRANCH'S STATE FOLDER, BY ONE FORMULA (goal/G49.17, box v5; Andy: "agreed spirit.statePath(productPath) beside
  // normalizeString() and escapeHtml()", "the state of spirit/<path>/ is always spirit/state/<path-without-leading-spirit>"):
  // the product path loses its leading spirit and goes under spirit/state/. spirit/app/desk is spirit/state/app/desk,
  // spirit/console spirit/state/console, spirit itself spirit/state. Run-root relative, '/' between parts. A path that is no
  // product path (not under spirit/, a '..' in it, or inside spirit/state/ itself) throws: a state folder is never guessed.
  function statePath(productPath) {
    var p = String(productPath || '').replace(/\\/g, '/').replace(/\/+$/, '');
    var parts = p.split('/');
    if (parts[0] !== 'spirit' || parts.some(function (s) { return s === '' || s === '.' || s === '..'; }) || parts[1] === 'state') {
      throw new TypeError('statePath: not a product path: ' + JSON.stringify(String(productPath)));
    }
    return ['spirit', 'state'].concat(parts.slice(1)).join('/');
  }
  // WHETHER A FOLDER IS A BRANCH OR AN APP, IN THIS ONE SCRIPT (goal/G49.27; Andy: "why not tow fucking functions in spirit that
  // anybody can reach ... spirit.isFuckingBranchPath(path) and spirit.isFuckingAppPath(path) and all exeptions are kept to one
  // sincle script?????"): the parts a branch's or an app's folder holds are named here and nowhere else; the fs cache's writer asks
  // these two, and keeps the answer on the folder's row as branch and app. has(path): the tree as the asker holds it holds that path; read(path): that file's
  // text, or null.
  // A NEW BRANCH (goal/G49.15, box v16: "branch (new, script.js and client/script.js)"): its folder holds script.js and
  // client/script.js. A script.js alone is no branch: contact's, fs's and job's own script.js are not branch interfaces.
  function branchParts(dir) { return [dir + '/script.js', dir + '/client/script.js']; }
  function isBranchPath(dir, has) {
    return !!dir && branchParts(dir).every(function (q) { return has(q); });
  }
  // AN APP (goal/G49.29, box v15): it holds <appFolder>/manifest.json, valid by spirit/type/object/manifest/script.js (icon, label,
  // intrinsic, remote, nothing else); what kind of app it is, its folders say (the box): <appFolder>/element/script.js is its face ("the new
  // shell:mount:true"); a <appFolder>/server/script.js needs <appFolder>/client/script.js AND <appFolder>/script.js ("this is a
  // spirit.server.app"); a <appFolder>/cgi/script.js needs <appFolder>/script.js AND <appFolder>/client/script.js, and NO
  // <appFolder>/server/script.js (a cgi app, started once per call of its verbs; goal/G49.31, box v9: "we abandon the one-shot
  // app type. it becomes a normal cgi type app", which supersedes G49.29's run/script.js). A folder that breaks one of those is no app. THE OLD
  // FORMAT, <name>/<name>.json, IS NO APP (goal/G49.38; Andy: "eliminate ALL support and documentation for legacy app support").
  // The manifest's type is read where the fs cache is written, in node.
  // A NEW-FORMAT APP'S PARTS, NAMED IN THIS ONE SCRIPT (goal/G49.29, box v15; Andy: "all exeptions are kept to one sincle script"):
  // { manifest, face, server, cgi, script, client }, each its run path under the app's folder; what isAppPath judges, and what a
  // page asks to open an app's face.
  function appParts(dir) {
    var d = String(dir || '');
    return { manifest: d + '/manifest.json', face: d + '/element/script.js', server: d + '/server/script.js', cgi: d + '/cgi/script.js', script: d + '/script.js', client: d + '/client/script.js' };
  }
  function isAppPath(dir, has, read) {
    var d = String(dir || '');
    if (!d.slice(d.lastIndexOf('/') + 1)) return false;
    var parts = appParts(d);
    if (!read || !has(parts.manifest)) return false;
    try { requireOne('spirit/type/object/manifest/script.js').isValid(JSON.parse(String(read(parts.manifest)))); } catch (e) { return false; }
    var server = has(parts.server);
    var cgi = has(parts.cgi);
    var branch = has(parts.script) && has(parts.client);
    if (server && !branch) return false;
    if (cgi && (server || !branch)) return false;
    // A NEW APP IS ONE KIND AT LEAST (goal/G49.31, box v9: the one-shot kind's run/script.js is gone, so a folder holding only that,
    // its script.js and its client/script.js is no app): a face, an app server or a cgi app.
    return has(parts.face) || server || cgi;
  }

  // ── THE CHECKS ──────────────────────────────────────────────────────────────────────────────────────────────────
  // name, description and paragraph are their types' isValid (goal/G49.13: the old rules
  // file goes), each type named by its full path.
  function byType(file, v) {
    if (typeof v !== 'string') return 'a text';
    var rule = typeRule(file);
    return rule ? rule(v) : '';
  }
  function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  // A peer's public key: an Ed25519 key in its SPKI form, base64, as every key on this network is written.
  var KEY = /^MCowBQYDK2VwAyEA[A-Za-z0-9+/]{43}=$/;
  var RULES = {
    text: function (v) { return typeof v === 'string' ? '' : 'a text'; },
    id: function (v) { return typeof v === 'string' && v.length > 0 ? '' : 'a non-empty text'; },
    flag: function (v) { return v === '' || v === 'yes' ? '' : '\'\' or \'yes\''; },
    number: function (v) { return typeof v === 'number' && isFinite(v) ? '' : 'a number'; },
    bool: function (v) { return typeof v === 'boolean' ? '' : 'true or false'; },
    object: function (v) { return isPlain(v) ? '' : 'an object'; },
    list: function (v) { return Array.isArray(v) ? '' : 'a list'; },
    key: function (v) { return typeof v === 'string' && KEY.test(v) ? '' : 'a peer\'s public key'; },
    url: function (v) { return typeof v === 'string' && /^https?:\/\/[^\s]+$/.test(v) ? '' : 'an http or https address'; },
    path: function (v) {
      if (typeof v !== 'string' || !v) return 'a path';
      var p = v.replace(/\\/g, '/');
      if (p.charAt(0) === '/' || /^[A-Za-z]:/.test(p) || p.indexOf('\0') !== -1) return 'a path inside the run folder';
      return p.split('/').indexOf('..') !== -1 ? 'a path without ..' : '';
    },
    name: function (v) { return normalizeString(v) ? byType('spirit/type/string/label/script.js', v) : (typeof v === 'string' ? '' : 'a text'); },
    description: function (v) { return byType('spirit/type/string/description/script.js', v); },
    paragraph: function (v) { return byType('spirit/type/string/paragraph/script.js', v); },
  };
  function refusal(code, why, extra) {
    var e = new Error(why);
    e.code = code;
    if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
    return e;
  }
  // A RULE THAT NAMES A TYPE (goal/G48.4, the box: "a type identifier is ALWAYS spirit.type.*"; wsl's red: "an argument's
  // rule is spirit.type.<...>, a trailing ? making it optional, and its type file spirit/type/<...>.js is there"): the type
  // file's isValid asked, '' when it answers true, its error's words when it throws. On the node the file is required; on a
  // page it is what the spirit object holds, and a type not loaded there yet is left to the node, which checks every call again.
  // null for a rule that is not a type's.
  // A TYPE IS NAMED BY ITS FILE'S FULL PATH, spirit/type/string/label/script.js (goal/G49.13; Andy: "FIX THE FUCKING
  // DYNAMICALLY CREATED spirit/type/* SHIT!!!!!!!!!!!!!"): the rule is that path, handed to the loader as it is, never made from a
  // dotted name. On the node it is required; on a page it is what the loader placed for that path, if it has loaded.
  // A TYPE'S RULE IS WORKED OUT ONCE AND KEPT (goal/G49.46, point 3; Andy: "re-requiring is STRICTLY forbidden."): every field of
  // every verb passes here, so the first time a type's path is met its rule is made and held by that path; no later field goes back
  // to the loader. A type not there, or not yet loaded on a page, is kept nothing for, so it is asked again.
  var typeRules = Object.create(null);
  // THE TYPE SCRIPT ITSELF (goal/G49.52): what typeRule judges by, and what holds the members of an object type.
  var typeMods = Object.create(null);
  function typeModule(raw) {
    if (typeMods[raw]) return typeMods[raw];
    var found = typeModuleFresh(raw);
    if (found) typeMods[raw] = found;
    return found;
  }
  function typeModuleFresh(raw) {
    if (!/^spirit\/(?:[A-Za-z0-9]+\/)*type\/[A-Za-z0-9\/]+\/script\.js$/.test(raw)) return null;
    var T = null;
    if (isNode()) {
      try { T = requireOne(raw); } catch (e) { return null; }
      if (T && typeof T.then === 'function') return null;
      return T || null;
    }
    var keys = placeKeys(raw);
    T = required;
    for (var i = 0; i < keys.length && T; i += 1) T = own(T, keys[i]);
    return T || null;
  }
  function typeRule(raw) {
    if (typeRules[raw]) return typeRules[raw];
    // OR IN AN APP'S OWN TYPE TREE (goal/G49.30; Andy: "the new rules implicitly widen where types may (must) live"): a
    // non-intrinsic app keeps its own types in <app>/type/, spirit/app/desk/type/string/deskId/script.js.
    if (!/^spirit\/(?:[A-Za-z0-9]+\/)*type\/[A-Za-z0-9\/]+\/script\.js$/.test(raw)) return null;
    var T = null;
    if (isNode()) {
      try { T = requireOne(raw); } catch (e) { return null; }
      if (T && typeof T.then === 'function') { T.then(null, function () { /* not there: no rule */ }); return null; }
    } else {
      var keys = placeKeys(raw);
      T = required;
      for (var i = 0; i < keys.length && T; i += 1) T = own(T, keys[i]);
      if (!T || typeof T.isValid !== 'function') return function () { return ''; };
    }
    if (!T) return null;
    // An object type that holds its members and no isValid is judged by its members alone (goal/G49.52).
    if (isPlain(T.members) && typeof T.isValid !== 'function') { typeRules[raw] = function () { return ''; }; return typeRules[raw]; }
    typeRules[raw] = function (v) { try { return T.isValid(v) === true ? '' : 'a valid ' + raw; } catch (e) { return (e && e.message) || ('a valid ' + raw); } };
    return typeRules[raw];
  }
  // Every argument checked against the verb's declaration; the first fault refuses the whole call.
  function check(name, spec, args) {
    var a = args === undefined ? {} : args;
    if (!isPlain(a)) return refusal('bad-request', name + ': its arguments are an object');
    return fieldsFault(name, spec, a, '', 0);
  }
  // THE DEPTH OF OBJECT TYPES inside one another, one number in one place (goal/G49.52; Andy: "depth limit 4, for now, try and place
  // that value in one place only"): the first object type of a value is level 1.
  check.MAX_DEPTH = 4;
  // ROWS AND FIELDS INLINE, CHECKED BY THIS SAME FUNCTION (goal/G49.42; Andy: "i need asserted type checking for everything that goes on
  // the wire. always."): a field described by a type path is judged by its type ('?' after it: it may be left out); one described by an
  // object holds fields of its own, judged the same way, no field more or less; one described by a list of one description is a list
  // whose every row is so described. at: the field's place above this object ('' at the top), so a refusal names the field whole,
  // items[2].key.
  function fieldsFault(name, spec, a, at, depth) {
    var keys = Object.keys(a);
    for (var i = 0; i < keys.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(spec, keys[i])) return refusal('no-such-argument', name + ' takes no argument ' + at + keys[i], { argument: at + keys[i] });
    }
    var names = Object.keys(spec);
    for (var j = 0; j < names.length; j++) {
      var arg = names[j];
      var d = spec[arg];
      // A LIST IS OPTIONAL BY THE QUESTION MARK ON ITS ONE DESCRIPTION (goal/G49.52): ['spirit/type/string/path/script.js?'] may be left out.
      var optional = (typeof d === 'string' && d.charAt(d.length - 1) === '?') || (Array.isArray(d) && d.length === 1 && typeof d[0] === 'string' && d[0].charAt(d[0].length - 1) === '?');
      if (typeof d === 'string' && !ruleOf(d)) return refusal('bad-request', name + ': no rule ' + d + ' for ' + at + arg);
      if (a[arg] === undefined) {
        if (optional) continue;
        return refusal('bad-request', name + ' needs ' + at + arg, { argument: at + arg });
      }
      var bad = valueFault(name, d, a[arg], at + arg, depth);
      if (bad) return bad;
    }
    return null;
  }
  function ruleOf(d) {
    var raw = String(d);
    var bare = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
    return typeRule(bare) || RULES[bare] || null;
  }
  function valueFault(name, d, v, place, depth) {
    if (typeof d === 'string') {
      // AN OBJECT TYPE HAS MEMBERS, each a name and a type path, which may name another object type (goal/G49.52; Andy: "object has
      // fucking members, and members have a fucking type which can be another object"): its value is judged by them, down to MAX_DEPTH.
      var bare = d.charAt(d.length - 1) === '?' ? d.slice(0, -1) : d;
      var mod = typeModule(bare);
      if (mod && isPlain(mod.members)) {
        var level = (depth || 0) + 1;
        if (level > check.MAX_DEPTH) return refusal('bad-request', name + ': ' + place + ' is too deep, object types nest at most ' + check.MAX_DEPTH + ' levels', { argument: place });
        if (!isPlain(v)) return refusal('bad-request', name + ': ' + place + ' must be an object', { argument: place });
        return fieldsFault(name, mod.members, v, place + '.', level);
      }
      var rule = ruleOf(d);
      if (!rule) return refusal('bad-request', name + ': no rule ' + d + ' for ' + place);
      var why = rule(v);
      return why ? refusal('bad-request', name + ': ' + place + ' must be ' + why, { argument: place }) : null;
    }
    if (Array.isArray(d)) {
      if (d.length !== 1) return refusal('bad-request', name + ': no rule for ' + place);
      if (!Array.isArray(v)) return refusal('bad-request', name + ': ' + place + ' must be a list', { argument: place });
      for (var k = 0; k < v.length; k++) {
        var row = valueFault(name, d[0], v[k], place + '[' + k + ']', depth);
        if (row) return row;
      }
      return null;
    }
    if (isPlain(d)) {
      if (!isPlain(v)) return refusal('bad-request', name + ': ' + place + ' must be an object', { argument: place });
      return fieldsFault(name, d, v, place + '.', depth);
    }
    return refusal('bad-request', name + ': no rule for ' + place);
  }
  // A VERB'S REPLY CHECKED BY THE SAME FUNCTION, ON BOTH SIDES OF THE WIRE (goal/G49.42; Andy: "write the red to assert that reply
  // types are checked by the same scheme and code, on both sides of the wire"): the reply its <verb>.json describes, judged as a
  // request is; what it refuses is refused bad-reply, in the check's own words, by the server before it sends and by the caller as it
  // arrives. null when it fits.
  function checkReply(name, spec, value) {
    // A REPLY SAID BY A TYPE PATH IS A RAW BODY, passed through as it came (goal/G49.52: net.fetch's outside text, faceCall's home answer): it
    // is no object to hold members, so nothing is judged here.
    if (typeof spec === 'string') return null;
    var bad = check(name + ' reply', spec, value);
    if (!bad) return null;
    return refusal('bad-reply', bad.message, bad.argument !== undefined ? { argument: bad.argument } : null);
  }

  // ── ONE POST AND ONE GET (goal/G40.6) ────────────────────────────────────────────────────────────────────────────
  // Andy: "there's one post function and one get. that's it". Nothing else in spirit.js reaches the node: every member
  // packages its arguments and calls one of the two.
  //
  // THIS VM'S NODE (Andy's ruling, goal/G40.6): in the browser the node is the first page's; a node.js process reaches
  // 127.0.0.1, at the port spirit reads from spirit/state/environment.json as it is required.
  // On a page the page's own origin, or the
  // face's link to its home node when one is set; in node 127.0.0.1 and the PORT read below as this file is required.
  // No port, no node: never a default.
  var PROCESS_JOB = null;
  // THE RUN ROOT, the folder every run path starts at: one up from this file, since it moved into spirit/ (goal/G43.18; Andy:
  // "we need to move run://spirit.js to run://spirit/script.js"). In node only.
  // NOTHING IS REQUIRED TWICE (goal/G49.46; Andy: "re-requiring is STRICTLY forbidden."): node's own fs and path, held once here, as
  // everything this file needs is held where the wrapper runs once.
  var NODE_FS = isNode() ? require('fs') : null;
  var NODE_PATH = isNode() ? require('path') : null;
  var RUN_ROOT = isNode() ? NODE_PATH.join(__dirname, '..') : '';
  // THE PORT, READ WHEN IT IS NEEDED (goal/G49.19; Andy: "anytime a node.js process requires(spirit) spirit itself fetches the
  // port from environment.json", and "agreed to the spirit object reading spirit/state/environment.json"): read from the
  // file at each use, never once at load. The node itself loads this file a moment before it writes that file, so a port
  // read at load was none on a fresh tree, and a stale one where an earlier run had left the file. 0 when there is none.
  function port() {
    if (!isNode()) return 0;
    try { return Number(JSON.parse(NODE_FS.readFileSync(NODE_PATH.join(RUN_ROOT, 'spirit', 'state', 'environment.json'), 'utf8')).PORT) || 0; } catch (e) { return 0; }
  }
  function parse(text) { try { return JSON.parse(text); } catch (e) { return null; } }
  function noNode() { return refusal('no-node', 'this VM has no node: spirit/state/environment.json names no port'); }
  function door() { return isNode() ? 'http://127.0.0.1:' + port() : ''; }
  // The face's link to its home node (window.spirit.transport), on a page only.
  function link() { return isBrowser() && self.transport && typeof self.transport === 'object' ? self.transport : null; }
  // post(verb, args) -> {status, text, body}: { call: verb, args } to the node's /spirit, the name and the arguments
  // apart (goal/G41.15; the box: "ONE ENVELOPE for every call to a node's door"), so an argument named verb is the
  // verb's own. post(verb, args, {stream: true, headers}) answers the response itself, read as it comes: the events
  // branch's subscribe (below).
  function post(verb, args, how) {
    var l = link();
    if (l && typeof l.ask === 'function') return Promise.resolve(l.ask(verb, args || {}));
    if (isNode() && !port()) return Promise.reject(noNode());
    var payload = { call: String(verb), args: args || {} };
    var headers = { 'Content-Type': 'application/json' };
    Object.keys((how && how.headers) || {}).forEach(function (k) { headers[k] = how.headers[k]; });
    var asked = fetch(door() + '/spirit', { method: 'POST', headers: headers, body: JSON.stringify(payload), signal: (how && how.signal) || undefined });
    if (how && how.stream) return asked;
    return asked.then(function (r) { return r.text().then(function (x) { return { status: r.status, text: x, body: parse(x) }; }); });
  }
  // get(path) -> {status, type, bytes}: a file of the node's run root, by its path.
  function get(path) {
    var p = String(path || '').replace(/^\/+/, '');
    var l = link();
    if (l && typeof l.file === 'function') return Promise.resolve(l.file(p, function () {})).then(function (r) { return { status: r.status, type: r.type || '', bytes: r.bytes }; });
    if (isNode() && !port()) return Promise.reject(noNode());
    return fetch(door() + '/' + p).then(function (r) {
      return r.arrayBuffer().then(function (b) { return { status: r.status, type: (r.headers && r.headers.get('Content-Type')) || '', bytes: new Uint8Array(b) }; });
    });
  }
  function text(bytes) {
    return new TextDecoder().decode(bytes);
  }

  // WHY A CALL WAS REFUSED, IN THE ANSWER'S OWN WORDS (goal/G33.1). Andy: on the face every icon add said "not saved:
  // refused". The relay refuses with {ok: false, error} and no code, and a timeout answers plain text; the words are kept
  // here (the error, else the text, cut to a line), and only an answer with none says its status.
  function saidWhy(r, status) {
    var b = (r && r.body) || {};
    if (b.error) return String(b.error);
    var t = r && typeof r.text === 'string' ? r.text.trim() : '';
    if (t && !/^[{[]/.test(t)) return t.split('\n')[0].slice(0, 200);
    return String(b.code || ('the node answered ' + status));
  }

  // ── THE ASSEMBLING ───────────────────────────────────────────────────────────────────────────────────────────────
  // One member per branch, each verb a checked async call; then the branch's own names (the kernel's, for fs).
  // The name is the one the node gives the branch (its api answer), never one the branch's script.js claims.
  function member(ask, getFile, fam, def) {
    var out = {};
    // ONE SEARCH ON THE WIRE AT A TIME (goal/G43.27; Andy: "a search over the wire should always be \"serialized\" having two
    // of those in flight at the some time is ridiculous.", "put that throttle on spirit.js"): per branch and the node or peer
    // it asks (this member), a search verb (search, or a name ending in .search) waits until the one before it has its
    // answer; the same search asked again while it is on the wire gets that one answer. Every caller is served the same way,
    // the search element's lists, the finder, a branch's own names, with no code of its own.
    var searchTail = Promise.resolve();
    var searchOut = Object.create(null);
    function isSearch(verb) { return verb === 'search' || /\.search$/.test(verb); }
    function serialized(verb, args, send) {
      var key = verb + '\n' + JSON.stringify(args || {});
      if (searchOut[key]) return searchOut[key];
      var turn = searchTail.then(send, send);
      var mine = searchOut[key] = turn.then(function (v) { delete searchOut[key]; return v; }, function (e) { delete searchOut[key]; throw e; });
      searchTail = turn.then(function () {}, function () {});
      return mine;
    }
    function call(verb, args) {
      var spec = def.verbs[verb];
      var name = fam + '.' + verb;
      if (!spec) return Promise.reject(refusal('no-such-verb', 'the ' + fam + ' branch has no verb ' + verb));
      var bad = check(name, spec, args);
      if (bad) return Promise.reject(bad);
      var send = function () { return ask(name, args || {}); };
      return Promise.resolve(isSearch(verb) ? serialized(verb, args, send) : send()).then(function (r) {
        var status = r && r.status;
        if (status >= 200 && status < 300) {
          var got = r.body !== undefined && r.body !== null ? r.body : {};
          // THE REPLY CHECKED AS IT ARRIVES (goal/G49.42), by its <verb>.json and the one function the server checked it with.
          var replies = def.replies || {};
          if (Object.prototype.hasOwnProperty.call(replies, verb)) {
            var badReply = checkReply(name, replies[verb], got);
            if (badReply) throw badReply;
          }
          return got;
        }
        var b = (r && r.body) || {};
        throw refusal(String(b.code || 'refused'), saidWhy(r, status), { status: status, body: b });
      });
    }
    Object.keys(def.verbs || {}).forEach(function (verb) {
      // A branch may name the function that implements a verb (def.functions; goal/G43.7): the verb stays as it is on the wire.
      var named = def.functions && def.functions[verb];
      if (named) { out[named] = function (args) { return call(verb, args); }; return; }
      out[verb] = function (args) { return call(verb, args); };
      // line.write is spirit.app.chat.lineWrite as well.
      var camel = verb.replace(/\.([a-zA-Z0-9])/g, function (m, c) { return c.toUpperCase(); });
      if (camel !== verb && !(camel in out)) out[camel] = out[verb];
    });
    // EVERY BRANCH ANSWERS verb (goal/G49.45, box v11, point 2: "The spirit object offers it on every branch it binds,
    // spirit.bundle.verb(), sent to the door; no branch's code changes."): verb(which) asks the door this branch was bound from, its
    // own node's or a peer's, spirit.verb { branch, which }, which '' for all or one verb's name; answered { verbs }, the ones this
    // caller may call. A branch naming a verb of its own called verb keeps it (the spirit branch's is that same ask).
    if (!('verb' in out)) {
      out.verb = function (which) {
        var w = typeof which === 'string' ? which : (which && typeof which.which === 'string' ? which.which : '');
        var args = { branch: fam, which: w };
        // On a page the spirit branch's verb files may not be read yet; the door checks the call again.
        var bad = SPIRIT_VERBS.verb ? check('spirit.verb', SPIRIT_VERBS.verb, args) : null;
        if (bad) return Promise.reject(bad);
        return Promise.resolve(ask('spirit.verb', args)).then(function (r) {
          var status = r && r.status;
          if (status >= 200 && status < 300) {
            var got = r.body !== undefined && r.body !== null ? r.body : {};
            var badReply = SPIRIT_REPLIES.verb ? checkReply('spirit.verb', SPIRIT_REPLIES.verb, got) : null;
            if (badReply) throw badReply;
            return got;
          }
          var b = (r && r.body) || {};
          throw refusal(String(b.code || 'refused'), saidWhy(r, status), { status: status, body: b });
        });
      };
    }
    // NO FS SET (goal/G43.20): a branch's files are spirit.fs's, by the path its id names.
    // EVERY SERVER'S DEBUG (desk/G2.5, appServer's own verb), bound by hand (goal/G43.15): {} reads it, {on} sets it, and it
    // answers {debug}. A branch's script.js does not list it, so serverDEBUG would find no such function without this.
    if (!out.DEBUG) out.DEBUG = function (args) {
      var a = args || {};
      var keys = Object.keys(a);
      if (keys.some(function (k) { return k !== 'on'; }) || ('on' in a && typeof a.on !== 'boolean')) return Promise.reject(refusal('no-such-argument', 'DEBUG takes {} or {on}'));
      return Promise.resolve(ask(fam + '.DEBUG', a)).then(function (r) {
        if (r && r.status >= 200 && r.status < 300) return r.body !== undefined && r.body !== null ? r.body : {};
        var b = (r && r.body) || {};
        throw refusal(String(b.code || 'refused'), saidWhy(r, r && r.status), { status: r && r.status, body: b });
      });
    };
    // EVERY SERVER'S remote (goal/G47.5, box v12: "it created an auto-verb called \"remote\""), bound by hand as DEBUG is:
    // {} answers { current, items, more }, { id } switches and answers { current }. No branch's script.js lists it, so the title bar's
    // Remote dropdown and appServer's background check would find no such function without this.
    if (!out.remote) out.remote = function (args) {
      var a = args || {};
      var keys = Object.keys(a);
      if (keys.some(function (k) { return k !== 'id'; }) || ('id' in a && (typeof a.id !== 'string' || !a.id))) return Promise.reject(refusal('no-such-argument', 'remote takes {} or {id}'));
      return Promise.resolve(ask(fam + '.remote', a)).then(function (r) {
        if (r && r.status >= 200 && r.status < 300) return r.body !== undefined && r.body !== null ? r.body : {};
        var b = (r && r.body) || {};
        throw refusal(String(b.code || 'refused'), saidWhy(r, r && r.status), { status: r && r.status, body: b });
      });
    };
    // EVERY SERVER'S listener (goal/G47.5; Andy: "they're both auto-verbs. MUST BE.", "PLEASE call the damn thing jus
    // \"listener\""), bound by hand as remote is: { json } is one bundle of a stream's deliveries. A server delivers to a
    // subscriber's branch through this binding (appServer's deliver); with no branch's script.js listing it, a desk subscribed to its
    // sibling's desk was never sent a row.
    // subscribe { branch, run?, since? } and unsubscribe {}, the publisher's two, are bound beside it the same way.
    var autoVerb = function (verb, fits, says) {
      return function (args) {
        var a = args || {};
        if (!fits(a)) return Promise.reject(refusal('no-such-argument', says));
        return Promise.resolve(ask(fam + '.' + verb, a)).then(function (r) {
          if (r && r.status >= 200 && r.status < 300) return r.body !== undefined && r.body !== null ? r.body : {};
          var b = (r && r.body) || {};
          throw refusal(String(b.code || 'refused'), saidWhy(r, r && r.status), { status: r && r.status, body: b });
        });
      };
    };
    if (!out.listener) out.listener = autoVerb('listener', function (a) { return Object.keys(a).length === 1 && typeof a.json === 'string'; }, 'listener takes {json}');
    if (!out.subscribe) out.subscribe = autoVerb('subscribe', function (a) {
      return typeof a.branch === 'string' && (a.run === undefined || typeof a.run === 'string') && (a.since === undefined || typeof a.since === 'number') &&
        Object.keys(a).every(function (k) { return k === 'branch' || k === 'run' || k === 'since'; });
    }, 'subscribe takes {branch, run?, since?}');
    if (!out.unsubscribe) out.unsubscribe = autoVerb('unsubscribe', function (a) { return Object.keys(a).length === 0; }, 'unsubscribe takes {}');
    if (typeof def.names === 'function') {
      var extra = def.names(call, { file: function (p) { return getFile(p); }, text: text, refusal: refusal, check: check });
      Object.keys(extra || {}).forEach(function (k) { if (!(k in out)) out[k] = extra[k]; });
    }
    return out;
  }
  // ── THE ONE INSTANCE BINDS ITS BRANCHES ON ITSELF (goal/G40.6) ──────────────────────────────────────────────────────
  // Andy: "every javascript VM has ONE, one and only spirit object"; "What is createSpirit, it is completely
  // unnecessary"; "every loaded/required module then simply inserts its api functions into the one spirit object".
  // Nothing here makes a second object. A node branch's script.js, run here, inserts its verbs on the instance as
  // spirit.<branch>; a peer's branch is held under that peer's key and answered by spirit.requireScript.
  //
  // A branch's interface asked by ask, and made a member over ask and getFile, or refused no-interface.
  var interfaceDefs = Object.create(null);
  // A BRANCH IS BOUND FROM THE CALLER'S OWN COPY OF ITS script.js, A PEER'S TOO (goal/G43.32; Andy: "ALL, DO IT! WITH CODE FROM
  // THE OWN NODE!"): in node the file on its own disc, required as it is; on a page what its own node answers for it. Only
  // the calls go where ask sends them, to this node or to a peer; nothing a peer hands over is run here.
  // The interfaces a page's own run of a branch's script.js put out, by the branch's name (ONE RUN, below).
  var scriptDefs = Object.create(null);
  // THE SPIRIT BRANCH (goal/G49.23, box v22 Part 2: "the node and event branches verbs move into the spirit branch"; "on the wire
  // they are spirit.card, spirit.debug, spirit.setName, spirit.setDescription, spirit.rotateCipher, spirit.publish, spirit.subscribe"):
  // its seven verbs, each argument a type script by its path, put out as spirit.verbs. spirit.requireScript('spirit/script.js')
  // hands back the branch bound, an object of its own (cw to Andy: "requiring the spirit branch hands its verbs back as an object
  // of their own, and nothing lands on the spirit object"), its client on it; the plain require of this file stays the spirit object.
  var SPIRIT_BRANCH = 'spirit';
  var SPIRIT_PATH = 'spirit/script.js';
  // ITS REQUESTS ARE IN ITS VERB FILES, spirit/<verb>.json (goal/G49.42, the one place; verbTable): in node read as this file loads,
  // on a page once the branch is first bound. spirit.verbs is the one table; on a page it is filled in place.
  // branch and verb since goal/G49.45 (box v11, point 2b): the asks that say what a caller may reach.
  var SPIRIT_VERB_NAMES = ['card', 'debug', 'setName', 'setDescription', 'rotateCipher', 'publish', 'subscribe', 'branch', 'verb'];
  var SPIRIT_VERBS = {};
  self.verbs = SPIRIT_VERBS;
  // Its replies beside them, spirit.verbReplies, filled in place the same way (goal/G49.42): the node checks what its spirit verbs send by them.
  var SPIRIT_REPLIES = {};
  self.verbReplies = SPIRIT_REPLIES;
  var SPIRIT_DEF = { verbs: SPIRIT_VERBS, replies: SPIRIT_REPLIES };
  var spiritVerbsRead = null;
  if (isNode()) {
    var spiritRead = withVerbFiles({ verbs: SPIRIT_VERB_NAMES.slice() }, SPIRIT_PATH);
    Object.keys(spiritRead.verbs).forEach(function (v) { SPIRIT_VERBS[v] = spiritRead.verbs[v]; });
    Object.keys(spiritRead.replies).forEach(function (v) { SPIRIT_REPLIES[v] = spiritRead.replies[v]; });
    spiritVerbsRead = Promise.resolve(SPIRIT_DEF);
  }
  function spiritVerbs() {
    if (!spiritVerbsRead) {
      var filled = isNode() ? Promise.resolve(withVerbFiles({ verbs: SPIRIT_VERB_NAMES.slice() }, SPIRIT_PATH)) : pageVerbFiles({ verbs: SPIRIT_VERB_NAMES.slice() }, SPIRIT_PATH);
      spiritVerbsRead = filled.then(function (d) { Object.keys(d.verbs).forEach(function (v) { SPIRIT_VERBS[v] = d.verbs[v]; }); Object.keys(d.replies).forEach(function (v) { SPIRIT_REPLIES[v] = d.replies[v]; }); return SPIRIT_DEF; },
        function (e) { spiritVerbsRead = null; throw e; });
    }
    return spiritVerbsRead;
  }
  function ownInterface(fam) {
    if (fam === SPIRIT_BRANCH) return spiritVerbs();
    if (isNode()) {
      // The path it was asked by (goal/G49.6; Andy: "ASKING FOR THE API BY FUCKING NAME MUST BE FUCKING FORBIDDEN"): never
      // one made from its name.
      var p = pathOf[fam];
      if (!p || !nodeFiles().statFile(p)) return Promise.reject(refusal('no-interface', 'no interface for the branch ' + fam));
      if (!Object.prototype.hasOwnProperty.call(nodeOnce, p)) { nodeOnce[p] = nodeLoad(p); placeAt(required, p, nodeOnce[p]); }
      return Promise.resolve(nodeOnce[p]);
    }
    // ONE RUN (goal/G49.23; Andy: "don't you think the double run needs fixing now?", "agreed, then this gets done now"): a branch
    // of the new shape whose script.js this page has run connects from what that run put out; the node is not asked for its
    // interface a second time, so the interface is not run again, and its connect needs nothing below it.
    // ONE THIS PAGE HAS NOT RUN, IT LOADS AS ANY FILE (goal/G49.41, Q9; Andy: "the caller can then get the interfaces for those verbs from
    // the local node", the branch's script as text answered by api no more): its script.js, by the branch's path, required here, and
    // what its run put out is the interface.
    if (scriptDefs[fam]) return Promise.resolve(scriptDefs[fam]);
    // Its file as appParts names a folder's parts, here in this one script (Andy: "all exeptions are kept to one sincle script").
    return Promise.resolve(requireOne(pathOf[fam] || appParts(slashedPath(fam)).script)).then(function () {
      if (!scriptDefs[fam]) throw refusal('no-interface', 'no interface for the branch ' + fam);
      return scriptDefs[fam];
    }, function () { throw refusal('no-interface', 'no interface for the branch ' + fam); });
  }
  // A BRANCH'S NODE HALF (goal/G49.2; Andy: "the architechture in the old kernel.js was exactly that it would insert different
  // versions of spirit.fs functions depending on isNode() and isBrowser()"): a branch's script.js that names one (node: '<its path>')
  // has its verbs answered in a node process by that file's answer(verb, args), as { status, body }, the node's own answer;
  // a verb it leaves undefined goes to the node as before. On a page, and for a peer, the calls go where they always went.
  function nodeHalf(def) {
    if (!isNode() || !def || typeof def.node !== 'string') return null;
    var half = null;
    try { half = nodeLoad(def.node); } catch (e) { half = null; }
    return half && typeof half.answer === 'function' ? half : null;
  }
  function bindOn(ask, getFile, fam, own) {
    return ownInterface(fam).then(function (def) {
      // The branch's script.js, kept for its place at its path on the spirit object (goal/G43.32; requireOne).
      if (def) interfaceDefs[fam] = def;
      if (!def || !def.verbs) throw refusal('no-interface', 'the interface of ' + fam + ' names no verbs');
      // Only this process's own branch: a peer's calls always go to the peer.
      var half = own ? nodeHalf(def) : null;
      // Bound calls go to a node: in node with no port there is none to send them to, so a branch with no node half is not
      // bound (no default port).
      if (isNode() && !port() && !half) throw noNode();
      var through = !half ? ask : function (name, args) {
        var a = half.answer(name.slice(fam.length + 1), args || {});
        if (a !== undefined) return Promise.resolve(a);
        if (!port()) return Promise.reject(noNode());
        return ask(name, args);
      };
      return member(through, getFile, fam, def);
    });
  }
  // This VM's node's branch. Two callers at once ask once; a refusal is asked again next time.
  // ONE PLACE FOR A BRANCH (goal/G49.6; Andy: "I WANT THAT FUCKING TRUNK OF THE spirit NAMESPACE FUCKING CLEARED OUT!!!", and of
  // G40.6 beside G43.32/G49.5, "AND WHICH FUCKING RULING DO YOU THINK APPLIES??????": the later, "spirit.requireScript() places the
  // loaded script at the exact same path"): the branch's functions are kept here, never on spirit.<branch>, and its script.js
  // carries them at its path on the spirit object (requireOne, below), the one place a caller reaches them.
  var asking = {};
  var bound = {};
  var members = Object.create(null);
  // Where a branch's script.js stands, as a require of it named it; else in node its file on disc, and on a page an app of the
  // page's app list at spirit/app/<name>/script.js, any other at spirit/<name>/script.js.
  var pathOf = Object.create(null);
  // The script.js path a branch was asked by, the one place it stands (goal/G49.6: a branch is asked by its path alone).
  function apiPathOf(fam) { return pathOf[fam]; }
  // The branch's functions onto its script.js object (the module in node, the interface the node handed over on a page), the
  // names it holds already kept as they are; it stands at its path on the spirit object, and is what a caller is answered.
  function carried(fam, m) {
    if (fam === SPIRIT_BRANCH) {
      var own = {};
      Object.keys(SPIRIT_DEF).forEach(function (k) { own[k] = SPIRIT_DEF[k]; });
      Object.keys(m).forEach(function (k) { if (!(k in own)) own[k] = m[k]; });
      markPath(own, SPIRIT_PATH);
      // Its client is the store's file, spirit/client/script.js, standing at spirit.client by its path; read at each use.
      try { Object.defineProperty(own, 'client', { enumerable: false, configurable: true, get: function () { return placedAt('spirit/client/script.js'); } }); } catch (e) { /* frozen */ }
      return own;
    }
    var p = apiPathOf(fam);
    var def = (isNode() && nodeOnce[p]) || interfaceDefs[fam] || null;
    if (!p || !def || typeof def !== 'object') return m;
    // A new object, the script.js's own names and the functions beside them: the module itself stays as its file wrote it, so a
    // plain require of the script.js answers its table alone.
    var api = {};
    Object.keys(def).forEach(function (k) { api[k] = def[k]; });
    Object.keys(m).forEach(function (k) { if (!(k in api)) api[k] = m[k]; });
    // The copy carries its path too, as every object the loader hands out (goal/G49.20, box v31).
    markPath(api, p);
    // THE OLD SHAPE'S data.js READS AT <branch>.data WENT WITH goal/G49.38: a branch's client stands at <branch>.client by its path.
    standAt(required, p, api);
    return api;
  }
  // The branch's place set to its object, whatever stood there (its module, placed as the require ran), the folder levels kept.
  // WHAT STOOD UNDER THE PLACE STAYS (goal/G49.23; Andy's Go on cw's find): a script of the branch's folder placed while the
  // branch was still being bound (spirit/app/text/element/script.js under spirit.app) is carried onto the bound object, never dropped.
  function standAt(rootObj, p, value) {
    var keys = placeKeys(p);
    var o = rootObj;
    for (var i = 0; i < keys.length - 1; i += 1) {
      var at = own(o, keys[i]);
      if (at == null || (typeof at !== 'object' && typeof at !== 'function')) o[keys[i]] = holder();
      o = o[keys[i]];
    }
    var last = keys[keys.length - 1];
    var was = own(o, last);
    if (was && was !== value && (typeof was === 'object' || typeof was === 'function') && value && (typeof value === 'object' || typeof value === 'function')) {
      Object.keys(was).forEach(function (k) { if (!(k in value)) value[k] = was[k]; });
    }
    o[last] = value;
  }
  function bindOwn(fam) {
    if (bound[fam]) return Promise.resolve(members[fam]);
    if (asking[fam]) return asking[fam];
    asking[fam] = bindOn(post, get, fam, true).then(function (m) {
      delete asking[fam];
      members[fam] = carried(fam, m);
      bound[fam] = true;
      return members[fam];
    }, function (e) { delete asking[fam]; throw e; });
    return asking[fam];
  }
  // A PEER'S BRANCH (goal/G33.4, box v38), held under its key. Its calls go as a post of kind 'call' holding { call, args }, the
  // envelope a node's own door takes (goal/G49.45, box v11, point 5), sent by spirit.peerPost; the far door answers the body alone:
  // ok false is a refusal, 409, or 0 when the post never reached the peer or nothing answered.
  function peerAsk(key, how) {
    return function (verb, args) {
      return Promise.resolve(self.peerPost(key, 'call', { call: String(verb || ''), args: args || {} }, how)).then(function (got) {
        var refused = !!got && typeof got === 'object' && got.ok === false;
        var unreached = refused && (got.code === 'not-posted' || got.code === 'no-answer');
        return { status: unreached ? 0 : refused ? 409 : 200, body: got, text: '' };
      });
    };
  }
  function noFile() { return Promise.resolve({ status: 404, type: '', bytes: new Uint8Array(0) }); }
  var peers = {};
  function bindPeer(key, fam, how) {
    var k = String(key);
    var held = (peers[k] = peers[k] || {});
    if (held[fam]) return held[fam];
    held[fam] = bindOn(peerAsk(k, how), noFile, fam).then(null, function (e) { delete held[fam]; throw e; });
    return held[fam];
  }

  // spirit.branch() -> { branches }: the spirit branch's verb spirit.branch, asked of this VM's node (goal/G49.45, box v11, point 2b:
  // the old tree reader becomes spirit.branch()): the branches this caller may reach, sorted.
  function branches() {
    return post('spirit.branch', {}).then(function (r) {
      if (r && r.status >= 200 && r.status < 300) return r.body || { branches: [] };
      throw refusal('refused', 'the node answered ' + (r && r.status), { status: r && r.status });
    });
  }
  // outcome(call) -> Promise<{status, body}>: a call's answer as the status it came with, for code that tells the
  // node's refusals apart by status; 0 when the node did not answer at all.
  function outcome(c) {
    return Promise.resolve(c).then(function (body) { return { status: 200, body: body }; },
      function (e) {
        // A call the check refused never left: the caller's fault, as the node would answer it.
        var local = e && !e.status && ['no-such-argument', 'bad-request', 'no-such-verb'].indexOf(e.code) !== -1;
        return { status: (e && e.status) || (local ? 400 : 0), body: (e && e.body) || (local ? { ok: false, code: e.code, error: e.message } : null) };
      });
  }

  // ── spirit.requireScript(path, key, how) (goal/G40.1, goal/G40.6) ─────────────────────────────────────────────────────────
  // Andy: "the dynamic loading must be in spirit.js, because it belongs there, and so that any component touched later,
  // can load its needed components there."; "the loaders name should be spirit.requireScript()"; the key "a second argument
  // in spirit.requireScript(), by default it's null (owner node) otherwise it's a peer ID". The one async loader, the same on a
  // page and in node. path is from the run root. A branch's script.js, spirit/<name>/script.js (a node branch's) or
  // spirit/app/<name>/script.js (an app's), binds that branch and places it at its path on the spirit object, from this VM's node,
  // or with a key as that peer's branch (how, in node, is peerPost's waiting). Any other path is a component: in node
  // required, answering its module.exports; on a page got and run as a plain script (a stylesheet put on as a style),
  // answering an empty object.
  // A BRANCH IS ASKED BY ITS PATH ALONE (goal/G49.6; Andy: "ASKING FOR THE API BY FUCKING NAME MUST BE FUCKING FORBIDDEN",
  // "spirit.branchPath() must die."): no function makes a branch's path from its name; asked by its name, a page placed it at
  // a guessed place, and the app's own elements, asking by its path, found nothing there.
  // The fs branch's node processor, the one place in node that reads the disc for spirit.fs (goal/G49.2).
  // NODE'S OWN require, IN ONE PLACE (goal/G49.27; Andy: "all exeptions are kept to one sincle script"): the spirit object loads a
  // file of the tree in node by its run path here and nowhere else; spirit.requireScript is the way for everybody else.
  function nodeLoad(p) { return withVerbFiles(require(NODE_PATH.join(RUN_ROOT, p)), p); }
  // THE VERB FILE IS THE ONE PLACE OF A VERB'S REQUEST AND REPLY (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS
  // REQUEST AND REPLY VALIDATION. ASSERTED. NOW!", and of the <verb>.json, "the json format for both sides of verbs"): a branch's
  // script.js lists its verbs' names, and the loader reads <its folder>/<verb>.json for each, so every caller, node, relay, app
  // server and page alike, holds the one table, verb to its request, as read from there. A name with no verb file, or a verb file
  // with no request object, refuses the branch. read(path) answers the file's text, or null.
  function verbTable(names, dir, read) {
    var table = {};
    var replies = {};
    for (var i = 0; i < names.length; i += 1) {
      var v = String(names[i]);
      var at = dir + '/' + v + '.json';
      var o = parse(read(at));
      if (!isPlain(o) || !isPlain(o.request)) throw refusal('no-verb-file', at + ' holds no request object');
      table[v] = o.request;
      if (Object.prototype.hasOwnProperty.call(o, 'reply')) replies[v] = o.reply;
    }
    return { verbs: table, replies: replies };
  }
  // ITS REPLIES BESIDE IT (goal/G49.42): mod.replies, verb to the reply its <verb>.json describes, for each verb whose file has one; the
  // server checks what it sends by it, the caller what arrives, both with checkReply.
  function verbDir(p) { return String(p).slice(0, String(p).lastIndexOf('/')); }
  // In node at once, the module's list turned into its table in place, so every later load of the file holds the table. A branch
  // still written with its table (a test's planted one) keeps it, and gets the replies its verb files describe.
  function withVerbFiles(mod, p) {
    if (!mod || !mod.verbs || typeof mod.verbs !== 'object' || mod.replies) return mod;
    var read = function (at) { try { return NODE_FS.readFileSync(NODE_PATH.join(RUN_ROOT, at), 'utf8'); } catch (e) { return null; } };
    if (Array.isArray(mod.verbs)) {
      var t = verbTable(mod.verbs, verbDir(p), read);
      mod.verbs = t.verbs;
      mod.replies = t.replies;
      return mod;
    }
    if (String(p).slice(-9) !== 'script.js') return mod;
    var replies = {};
    Object.keys(mod.verbs).forEach(function (v) {
      var o = parse(read(verbDir(p) + '/' + v + '.json'));
      if (isPlain(o) && Object.prototype.hasOwnProperty.call(o, 'reply')) replies[v] = o.reply;
    });
    mod.replies = replies;
    return mod;
  }
  // On a page each verb file got, then the table put in place of the list.
  function pageVerbFiles(mod, p) {
    if (!mod || !Array.isArray(mod.verbs)) return Promise.resolve(mod);
    var names = mod.verbs;
    var texts = {};
    return Promise.all(names.map(function (v) {
      var at = verbDir(p) + '/' + v + '.json';
      return get(at).then(function (r) { texts[at] = r && r.status === 200 ? text(r.bytes) : null; }, function () { texts[at] = null; });
    })).then(function () {
      var t = verbTable(names, verbDir(p), function (at) { return texts[at]; });
      mod.verbs = t.verbs;
      mod.replies = t.replies;
      return mod;
    });
  }
  function nodeFiles() { return nodeLoad('spirit/fs/fileSystem/script.js'); }
  // A COMPONENT IS REQUIRED ONCE, AND ITS TREE WITH IT (goal/G41.3). Andy: "spirit.js require() require implementation
  // MUST, like a node.js require, de-dupe the require, it a script was already loaded", and "lazy-load, is a tree....".
  // A path required twice is fetched and run once, every caller getting the same answer; a script the boot loaded counts
  // as required. What a component requires while it runs is its tree: its own require answers once those have.
  var requiredOnce = Object.create(null);
  var collecting = null;
  function loadedByTag(p) {
    try { return !!(typeof document !== 'undefined' && document.querySelector && document.querySelector('script[src="/' + p + '"]')); } catch (e) { return false; }
  }
  // The page's own tags have all run once it is parsed.
  function parsed() {
    if (typeof document === 'undefined' || document.readyState !== 'loading') return Promise.resolve();
    return new Promise(function (resolve) { document.addEventListener('DOMContentLoaded', function () { resolve(); }, { once: true }); });
  }
  // EVERY SCRIPT REQUIRED STANDS AT spirit.required.<its path> (goal/G43.32). Andy: "spirit.requireScript() both on the node, AND
  // on the browser should simply install every script required, at the following point: spirit.<path.of.fucking.
  // script>. - no name collisions - easily checkable if script is already loaded." One key per folder of its run-root path,
  // its name without .js the last: spirit/relayUrl/script.js at spirit.relayUrl. On the node it is the module's
  // exports; on a page, where a script installs itself as it runs, an empty object marks it loaded.
  // ON THE SPIRIT OBJECT ITSELF (goal/G49.23, box v21, Part 1: "spirit.requireScript() places it's return objects in the spirit
  // object, and no longer on spirit.required.spirit"): the tree's root step spirit is the spirit object, so spirit/fs/script.js
  // stands at spirit.fs and its client/script.js at spirit.fs.client. Its own helpers all hold an uppercase letter
  // (goal/G49.6), a folder's name none, so no path takes a helper's name. There is no spirit.required.
  var required = Object.create(null);
  required.spirit = self;
  // A folder's place made before its file is required holds only what was placed under it; the file's answer takes the
  // place and keeps those (no name collision: x.js and x/y.js both stand, whichever comes first).
  var holders = typeof WeakSet === 'function' ? new WeakSet() : null;
  function isHolder(o) { return !!(holders && o && typeof o === 'object' && holders.has(o)); }
  function holder() { var h = {}; if (holders) holders.add(h); return h; }
  // A PLACE'S OWN MEMBER, or undefined (goal/G49.23): the walks ask the object itself, never what it inherits, so the spirit object
  // read while it is still loading in node (a module's exports in a circular require) makes node warn of nothing on stderr.
  function own(o, k) { return o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }
  // Its first levels made here, so a reader asking spirit.element.<x> before any helper ran reads undefined
  // instead of throwing (goal/G43.32). Holders, as any folder's place: spirit/app/manager/script.js takes spirit.app
  // and keeps the spirit/app/ scripts placed under it.
  // THE ELEMENTS STAND HERE TOO (goal/G49.5; Andy, of his G43.32 Q5: "that ruling is reversed, since the element factory is
  // fine where it is loaded"): an element's factory is at spirit.required.<its path>, put there by the loader from the
  // script's module.exports (goal/G49.9; installSpiritElement deleted, goal/G49.23); there is no spirit.element.
  // A PATH'S PLACE, ITS KEYS (goal/G49.9, box v5; Andy: "every single script into it's own named folder, is exactly so that
  // anything exposed by the script has a private (own) contained inside of the spirit object"): one key per folder, the
  // file's name without .js the last, and a folder's script.js at its folder's own name: spirit/element/busyButton/script.js
  // at spirit.element.busyButton, the folder's other scripts under it.
  function placeKeys(p) {
    var keys = String(p).replace(/^\/+/, '').replace(/\.js$/, '').split('/').filter(Boolean);
    if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
    return keys;
  }
  function placeAt(rootObj, p, value) {
    var keys = placeKeys(p);
    var o = rootObj;
    for (var i = 0; i < keys.length - 1; i += 1) {
      var k = keys[i];
      var at = own(o, k);
      if (at == null || (typeof at !== 'object' && typeof at !== 'function')) o[k] = holder();
      o = o[k];
    }
    var last = keys[keys.length - 1];
    var was = own(o, last);
    if (was === value) return value;
    if (was === undefined || isHolder(was)) {
      if (isHolder(was) && value && (typeof value === 'object' || typeof value === 'function')) {
        Object.keys(was).forEach(function (k) { if (!(k in value)) value[k] = was[k]; });
      }
      o[last] = value;
    }
    return o[last];
  }
  // ON A PAGE, WHAT A SCRIPT PLACED FOR ITSELF IS ITS ANSWER (goal/G43.32; Andy, goal/G49.4: "have i NOT fucking specified, that
  // on both, browser and node, spirit.requireScript() places the loaded script at the exact same motherfucking location/path in the
  // spirit object??????", "FUCKING FIX THAT!!"): a page script has no module box, so it stands at spirit.required.<its path>
  // by placing itself there as it runs (spirit/client/script.js does); the loader answers that object, as in node it answers the
  // module's exports. A script that placed nothing gets an empty object there, which says it is loaded.
  // What stands at a path's place, or null; a read that makes nothing (an old-shape branch's data, carried()).
  function placedAt(p) {
    var keys = placeKeys(p);
    var o = required;
    for (var i = 0; i < keys.length && o; i += 1) o = own(o, keys[i]);
    return o && (typeof o === 'object' || typeof o === 'function') && !isHolder(o) ? o : null;
  }
  function keptAt(p) {
    var keys = placeKeys(p);
    var o = required;
    for (var i = 0; i < keys.length && o; i += 1) o = own(o, keys[i]);
    if (o && (typeof o === 'object' || typeof o === 'function') && !isHolder(o)) return o;
    return placeAt(required, p, {});
  }
  // THE NODE'S MODULES, KEPT AT ONCE (Andy: "box that spirit.require() on the node is just a path-translating wrapper."):
  // a script's module.exports, the same one every time, no promise. An interface is still bound by asking a node.
  var nodeOnce = Object.create(null);
  // A BRANCH OF THE NEW SHAPE IS NAMED BY ITS PATH (goal/G49.15; Andy: "THE NAME ON THE MOTHERCUKING WIRE IS \"spirit.fs\"",
  // "BRANCHES ARE NAMED BY THEIR FUCKING PATH AND BY NOTHING ELSE"): spirit/fs/script.js is the branch spirit.fs, its folder's
  // path in dots, and a call to it is spirit.fs.<verb>. Which script.js is a branch's is said by what it hands out: an object
  // holding verbs. On the node that is known before it is bound; on a page, once the file has run.
  function branchNameOf(p) {
    var m = /^(spirit\/.+)\/script\.js$/.exec(p);
    return m ? dottedPath(m[1]) : '';
  }
  function isInterface(v) { return !!v && typeof v === 'object' && !!v.verbs && typeof v.verbs === 'object'; }
  // MEMORY BEFORE THE DISC (goal/G49.45; Andy: "how is it even possible that code would be loaded more than once into VM, when
  // spirit.requireScript() should prevent that???", "ALL, FIX THAT SHIT."): a script this process holds is answered from nodeOnce,
  // the disc not asked; the file gate's statFile (it follows links, goal/G49.42) is asked only for one not yet loaded. Every type
  // rule of every field passes here, so a stat for each cost a relay 1.5 ms of processor time to check one post.
  function nodeBranchName(p) {
    var name = branchNameOf(p);
    if (!name || !isNode()) return '';
    if (!Object.prototype.hasOwnProperty.call(nodeOnce, p)) {
      if (!nodeFiles().statFile(p)) return '';
      var mod = nodeLoad(p);
      if (!placeable(mod)) return '';
      nodeOnce[p] = markPath(mod, p);
      placeAt(required, p, mod);
    }
    return isInterface(nodeOnce[p]) ? name : '';
  }
  // PARENT BRANCHES FIRST, ON A PAGE (goal/G49.23; Andy: "parent first: spirit, then app, then text....", "i only meant parent
  // branches....", "if the connect is spirit-business, then no branch farther away from the root should need requiring at that
  // time....", and his go): before a script is loaded, each branch above it is loaded and connected, top down (spirit.app before
  // spirit/app/text/element/script.js), so it stands in its place before anything under it lands there. A branch connects as soon as its
  // own script has run, needing nothing farther from the root; what lies under it waits for that connect only, so nothing waits
  // in a circle, its own client neither. A folder above is a branch by its mark in the fs cache (Andy: "the page knows from it's
  // fs-cache which parent nodes in the file tree are branches."; isBranchPath: script.js and
  // client/script.js); until that cache is ready, by the node's spirit.fs.stat of its client/script.js, once and remembered, never by
  // waiting for the cache (the fs branch's own load needs scripts that would then wait for it). A stat through the door, not a fetch
  // of the file: a folder that is no branch answers the stat no, where a fetch of its absent client asked for a missing file (the
  // browser rules "every file it asks for is there" and "it says no error on the console"). An element's folder above (the search
  // element's, above the file search) is none. The spirit object itself is loaded already.
  var branchFolder = Object.create(null);
  // THE STORE AND THE LIMITS AS THE REQUIRE HANDS THEM BACK (goal/G49.23; goal/G49.9: never read at their place), kept for the
  // loader's own reads: the fs cache's branch marks, the page's home node, a face call's size.
  var STORE = null;
  var LIMITS = null;
  // THE FS BRANCH'S CLIENT, as the loader placed it under the branch, at spirit.fs.client (goal/G49.23, box v22 Part 1); the loader
  // reads what it placed itself, and names only the branch: spirit.js knows nothing of fs streaming (goal/G49.1, the fs dataset's rule),
  // neither the client's file nor the dataset's. Null until something loaded the client.
  function fsClient() {
    var b = placedAt('spirit/fs/script.js');
    return (b && b.client) || null;
  }
  function isBranchFolder(dir) {
    var fsData = fsClient();
    if (fsData && typeof fsData.ready === 'function' && fsData.ready() && typeof fsData.file === 'function') {
      var row = fsData.file(dir);
      return Promise.resolve(!!(row && row.branch === true));
    }
    if (!branchFolder[dir]) {
      // A folder that is none answers the stat's own no, { ok: false }, never an HTTP failure (goal/G49.25, Q18): only a size is a yes.
      branchFolder[dir] = post('spirit.fs.stat', { path: dir + '/client/script.js' }).then(function (r) {
        var b = r && r.status !== undefined ? r.body : r;
        return !!b && typeof b.size === 'number';
      }, function () { return false; });
    }
    return branchFolder[dir];
  }
  // A script's connect, settled once it is connected, or once it turned out to be no branch, or failed to load.
  var connects = Object.create(null);
  function connectOf(pp) {
    if (!connects[pp]) { var done = null; connects[pp] = new Promise(function (r) { done = r; }); connects[pp].done = done; }
    return connects[pp];
  }
  function connected(pp) { connectOf(pp).done(); }
  function parentsFirst(p) {
    var parts = String(p).split('/');
    var chain = Promise.resolve();
    for (var i = 2; i < parts.length; i += 1) {
      (function (dir) {
        var pp = dir + '/script.js';
        if (pp === p || /\/client$/.test(dir)) return;
        chain = chain.then(function () { return isBranchFolder(dir); }).then(function (yes) {
          if (!yes) return null;
          // Asked outside any tree: a parent's load is no part of whoever asked for the child.
          var outer = collecting;
          collecting = null;
          try { Promise.resolve(requireOne(pp)).then(null, function () { connected(pp); }); } catch (e) { connected(pp); } finally { collecting = outer; }
          return connectOf(pp);
        });
      }(parts.slice(0, i).join('/')));
    }
    return chain;
  }
  function requireOne(path, key, how) {
    var p = String(path || '').replace(/^\/+/, '');
    if (p === SPIRIT_PATH) {
      pathOf[SPIRIT_BRANCH] = SPIRIT_PATH;
      if (key) return bindPeer(key, SPIRIT_BRANCH, how);
      var bindsSpirit = bindOwn(SPIRIT_BRANCH);
      if (collecting) collecting.push(bindsSpirit.then(null, function () {}));
      return bindsSpirit;
    }
    // A BRANCH ASKED BY ITS FOLDER (goal/G49.27; Andy: "i agree that spirit.requireScript() when requiring a branch, should load
    // also what makes it a branch <branch-path>/script.js and <branch-path>/client/script.js"): a path with no file name, its last
    // part holding no dot, is a folder; a branch's folder (isBranchPath) loads both and answers its script.js's answer, any other
    // folder refuses not-found. So no caller joins a branch's parts to its folder by hand.
    if (p && p.slice(p.lastIndexOf('/') + 1).indexOf('.') === -1) {
      var asked = isNode() ? Promise.resolve(isBranchPath(p, function (q) { return !!nodeFiles().statFile(q); })) : isBranchFolder(p);
      var both = asked.then(function (yes) {
        if (!yes) throw refusal('not-found', p + ' is no branch');
        var parts = branchParts(p);
        return Promise.all([requireOne(parts[0], key, how), requireOne(parts[1])]).then(function (r) { return r[0]; });
      });
      if (collecting) collecting.push(both.then(null, function () {}));
      return both;
    }
    var fam = nodeBranchName(p);
    // A BRANCH'S script.js STANDS AT spirit.required.spirit.<branch-path>.api (goal/G43.32; Andy: "i agree: thing
    // spirit.required.spirit.<branch-path>.api is where it should land"): on the node it is the file as it is, loaded and
    // placed at once, before the branch is bound, so an app server checks its calls by it without asking a node.
    if (fam && isNode() && !Object.prototype.hasOwnProperty.call(nodeOnce, p)) {
      if (nodeFiles().statFile(p)) { nodeOnce[p] = markPath(nodeLoad(p), p); placeAt(required, p, nodeOnce[p]); }
    }
    if (fam && key) { pathOf[fam] = pathOf[fam] || p; return bindPeer(key, fam, how); }
    // On a page the script.js the node handed over stands at its place once its branch is bound.
    // Asked while a file runs, it is part of that file's tree, its companion client/script.js with it (goal/G47.1, Andy's rule: "every
    // api.js requires it's companion data.js"): the file's require answers once the branch is bound; a branch that cannot be
    // bound fails no tree.
    if (fam) {
      pathOf[fam] = pathOf[fam] || p;
      // ASKED BY ITS PATH, IT STANDS AT ITS PATH (goal/G49.6; Andy: "the fucking api should ALWAYS be at the same place"),
      // whatever bound it first.
      var bindsTo = bindOwn(fam).then(function (m) { if (m && required !== m) standAt(required, p, m); return m; });
      if (collecting) collecting.push(bindsTo.then(null, function () {}));
      return bindsTo;
    }
    if (isNode()) {
      if (Object.prototype.hasOwnProperty.call(nodeOnce, p)) return nodeOnce[p];
      var file = NODE_PATH.join(RUN_ROOT, p);
      // A script that is not there refuses not-found, as it always has (spirit.js's own test); one that is answers at once.
      if (!NODE_FS.existsSync(file)) return Promise.reject(refusal('not-found', p + ' is not there'));
      var mod = nodeLoad(p);
      // A SCRIPT ANSWERS AN OBJECT OR A FUNCTION, OR FAILS (goal/G49.9; Andy: "of course spirit.requireScript must allways
      // return either an object or a function... or fail/throw."), so its folder's other scripts can stand under it.
      if (!placeable(mod)) return Promise.reject(refusal('not-placeable', p + ' exposes ' + typeof mod + ': a script exposes an object'));
      markPath(mod, p);
      nodeOnce[p] = mod;
      placeAt(required, p, mod);
      return mod;
    }
    if (requiredOnce[p]) {
      // THE KEY STILL COUNTS ONCE THE SCRIPT HAS RUN (goal/G49.38, wsl's red): a branch's script.js required before, with or
      // without a key, has run; this ask binds the branch it asks for, a peer's by its key or this node's own, never the one the
      // first ask bound. Any other file answers as it did.
      var once = requiredOnce[p];
      var again = once.then(function (m) {
        var n = branchNameOf(p);
        if (!n || pathOf[n] !== p) return m;
        if (key) return bindPeer(key, n, how);
        return bindOwn(n).then(function (own) { if (own && required !== own) standAt(required, p, own); return own; });
      });
      if (collecting) collecting.push(again);
      return again;
    }
    // A script the page loaded by its own tag (the home shell's index.html) has run: it counts as required.
    if (loadedByTag(p)) { connected(p); requiredOnce[p] = Promise.resolve(keptAt(p)); if (collecting) collecting.push(requiredOnce[p]); return requiredOnce[p]; }
    var answer = parentsFirst(p).then(function () { return get(p); }).then(function (r) {
      if (!r || r.status !== 200) throw refusal('not-found', p + ' answered ' + (r && r.status));
      var outer = collecting;
      var tree = collecting = [];
      // ON A PAGE A FILE RUNS AS A PLAIN SCRIPT (goal/G41.7; Andy: "script IS what codeMirror Is, use the require
      // interfaces that exists in spirit.js or boot.js, NOTHING HAND-ROLLED"): every shell element puts itself into
      // window.spirit as it runs, so none is handed a module box, and a file written for both node and a page
      // (CodeMirror's) takes its page branch. A stylesheet goes on the page as a style.
      // SPIRIT'S OWN SCRIPTS GET A MODULE BOX ON A PAGE TOO (goal/G49.9, box v5; Andy: "can spirit.js opaquely hide
      // installSpiritElement behind spirit.requireScript when isBrowser?"): a script sets module.exports as it runs, the same
      // line as in node, and the loader places it at the script's place and answers with it. A vendored script gets no box,
      // so a file written for both (CodeMirror's) still takes its page branch (G41.7).
      var box = null;
      try { box = injectBoxed(p, text(r.bytes)); } finally { collecting = outer; }
      return box && box.set ? pageVerbFiles(box.exports, p).then(function () { return { box: box, tree: tree }; }) : { box: box, tree: tree };
    }).then(function (ran) {
      var box = ran.box;
      var tree = ran.tree;
      if (box && box.set) {
        if (!placeable(box.exports)) throw refusal('not-placeable', p + ' exposes ' + typeof box.exports + ': a script exposes an object');
        markPath(box.exports, p);
        placeAt(required, p, box.exports);
      }
      // A BRANCH'S script.js (goal/G49.15), once it has run: bound by its path's name.
      var named = box && box.set && isInterface(box.exports) ? branchNameOf(p) : '';
      if (named) {
        pathOf[named] = pathOf[named] || p;
        if (key) { connected(p); return Promise.all(tree).then(function () { return bindPeer(key, named, how); }); }
        // IT CONNECTS AS SOON AS ITS SCRIPT HAS RUN (goal/G49.23, Andy: "if the connect is spirit-business ..."): the connect needs
        // nothing of its tree; its require still answers once its tree has loaded too.
        scriptDefs[named] = box.exports;
        var binds = bindOwn(named).then(function (m) { if (m && required !== m) standAt(required, p, m); return m; });
        binds.then(function () { connected(p); }, function () { connected(p); });
        return Promise.all(tree).then(function () { return binds; });
      }
      connected(p);
      // WHAT THE SCRIPT PUT OUT IS ITS ANSWER (goal/G49.23; Andy's Go on cw's find): never what stands at its place once its
      // tree has loaded, which a branch bound meanwhile may have replaced. A script that put nothing out answers its place.
      return Promise.all(tree).then(function () { return markPath(box && box.set ? box.exports : keptAt(p), p); });
    });
    requiredOnce[p] = answer;
    // A refused require is not kept: it may be asked again.
    answer.then(null, function () { connected(p); if (requiredOnce[p] === answer) delete requiredOnce[p]; });
    if (collecting) collecting.push(answer);
    return answer;
  }

  // EACH LOADED SCRIPT TOLD ITS PATH (goal/G49.20, box v31: "the loader puts the script's path on its module box before it runs,
  // and on its handed-out object after; for isNode(), the module's own file name gives it, and the loader will reduce it the the
  // spirit path"): _spiritPath, its run path, on the object the loader hands out. Not enumerable, so a script's own members are
  // listed as they were; an object that takes no property is handed out as it is.
  function markPath(obj, p) {
    if (obj && (typeof obj === 'object' || typeof obj === 'function') && obj._spiritPath !== p) {
      try { Object.defineProperty(obj, '_spiritPath', { value: p, enumerable: false, configurable: true, writable: true }); } catch (e) { /* frozen: as it is */ }
    }
    return obj;
  }
  // A path as the spirit tree knows it: run-root relative, '/' between parts. In node a module's own file name (module.filename,
  // the whole disc path) is reduced to it.
  function runPathOf(p) {
    var s = String(p == null ? '' : p);
    if (isNode()) {
      if (NODE_PATH.isAbsolute(s)) s = NODE_PATH.relative(RUN_ROOT, s);
    }
    return s.split('\\').join('/').replace(/^\/+/, '');
  }
  // AN APP ELEMENT'S APP (goal/G49.20, box v31, "how an app's elements know it's app's ID"; Andy: "apps may be "installed" via git
  // repo cloning. so they can be "mounted" at a user-defined spot in the spirit tree, and its scripts won't know their own spirit
  // path nor the apps spirit path"): spirit.appPath(elementPath) "first calls spirit.requireScript('spirit/fs/script.js') and
  // waits for the file-cache to be ready", then "finds the app path by moving in the elementPath toward the trunk, catching the
  // app-mark on the fs-cache row". It answers a promise: the app's id, its folder in dots (spirit.app.desk), or '' when no
  // folder on the way up is an app. In node and on a page alike it requires the fs branch, which brings its client; who feeds that
  // client is no business of spirit.js (goal/G49.1, the fs dataset's rule "spirit.js knows nothing of fs streaming"): in node the
  // watcher of the process, or the dataset a process required for itself. A binding the process is refused (no node to bind to)
  // still leaves the client loaded.
  function appPath(elementPath) {
    var p = runPathOf(elementPath);
    var loaded = Promise.resolve(requireOne('spirit/fs/script.js')).then(null, function () { /* the binding; the client is here */ });
    return loaded.then(function () {
      var fsData = fsClient();
      if (!fsData) return '';
      return new Promise(function (resolve) {
        if (fsData.ready()) { resolve(); return; }
        var release = fsData.watch(function () { if (fsData.ready()) { if (typeof release === 'function') release(); resolve(); } });
        if (fsData.ready()) { if (typeof release === 'function') release(); resolve(); }
      }).then(function () {
        // Trunkward by cutting the path at each '/': each folder above it whole, never put together from parts.
        for (var dir = p.slice(0, p.lastIndexOf('/')); dir; dir = dir.slice(0, Math.max(0, dir.lastIndexOf('/')))) {
          var row = fsData.file(dir);
          if (row && row.app === true) return dottedPath(dir);
        }
        return '';
      });
    });
  }

  // THE MIME TYPES (goal/G40.1), the spirit object's own table. Andy: "MIME types can easily be added to spirit.js", and
  // "kernel can keep its MIME table, that will go when kernel goes."
  var MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.py': 'text/x-python'
  };

  // THE VERSION, THE NODE'S DEFAULT PORT AND THE DEBUG SWITCH (goal/G40.6). Andy: "the version string goes into
  // spirit.js, same for the MIME table, same for the DEBUG switch, same for the nodes default port, all go to spirit.js."
  var VERSION = '0.0.1';
  var DEFAULT_SPIRIT_PORT = 65432;
  // DEBUG (desk/G2.5): one switch per process, off at start. Andy: "DEBUG is Off by default, returned and set by owner-only
  // api". Since goal/G43.15 the node keeps an app's across restarts (Q2: "i think we should persist it, always."), and hands it
  // back as --debug (appServer.js).
  var DEBUG = false;
  function debug(on) { if (typeof on === 'boolean') DEBUG = on; return DEBUG; }

  // ── THE ONE INSTANCE, IN NODE AND ON A PAGE ───────────────────────────────────────────────────────────────────────
  // Andy: "all this module exports is the one and only instance of the spirit object", "on a browser the spirit object
  // gets placed on the window object on nodes js the spirit object is the only export of this file."
  self.isNode = isNode;
  self.isBrowser = isBrowser;
  self.isLoopback = isLoopback;
  self.logError = error;
  self.formatBytes = formatBytes;
  self.escapeHtml = escapeHtml;
  self.normalizeString = normalizeString;
  self.normalizeParagraph = normalizeParagraph;
  self.statePath = statePath;
  self.dottedPath = dottedPath;
  self.slashedPath = slashedPath;
  self.isBranchPath = isBranchPath;
  self.isAppPath = isAppPath;
  self.appParts = appParts;
  // A BRANCH'S VERB NAMES, AT ONCE, IN NODE (goal/G49.55, the peer door): its script.js's verbs, read through the one loader of the tree's
  // files in node (nodeLoad), so no other script requires one; [] where the file is not there or names none. A page has no such read.
  // A CHILD'S WHOLE PATH (goal/G49.55, the console's navigation): the dotted path of a branch and one name below it, written here and
  // nowhere else, so a caller passes a whole path on and joins none.
  self.childPath = function (dotted, name) { return String(dotted == null ? '' : dotted) + '.' + String(name == null ? '' : name); };
  self.verbNamesOf = function (scriptPath) {
    try {
      var v = nodeLoad(String(scriptPath)).verbs;
      return Array.isArray(v) ? v.slice() : Object.keys(v || {});
    } catch (e) { return []; }
  };
  self.checkArgs = check;
  // THE ONE ANSWER TO A REFUSED CALL (goal/G49.42; Andy: "it is supposed to be the same CODE!!!!!", "assert the equal response to
  // garbage/invalid verb arguments on both sides of the wire"): what checkArgs refused, as every receiving side answers it, the node's
  // door, the relay and every app server alike: status 400, the check's own code and words unchanged, and the argument it names.
  // A reply checkReply refused is answered the same way, status 500: the server's fault, not the caller's.
  self.checkRefusal = function (bad) {
    var body = { ok: false, code: String((bad && bad.code) || 'bad-request'), error: String((bad && bad.message) || 'bad-request') };
    if (bad && bad.argument !== undefined) body.argument = bad.argument;
    return { status: body.code === 'bad-reply' ? 500 : 400, body: body };
  };
  self.checkReply = checkReply;
  self.ruleNames = Object.keys(RULES);
  self.callOutcome = outcome;
  self.branch = branches;
  self.requireScript = requireOne;
  self.appPath = appPath;

  self.MIME_TYPES = MIME_TYPES;
  self.VERSION = VERSION;
  self.DEFAULT_SPIRIT_PORT = DEFAULT_SPIRIT_PORT;
  self.debugLog = debug;
  // THIS PROCESS IS A RELAY (goal/G49.25, box v10: "new global, boolean value spirit.IS_RELAY is set to false inside
  // spirit/script.js"; "spirit.server.relay sets spirit.IS_RELAY to true imediately after spirit/script.js is loaded, before
  // spirit.fs is used"): false in every node, app server, console and page; the relay's own server turns it true.
  self.IS_RELAY = false;

  // ── THE ONE STREAM OF THIS VM: spirit.eventStream.subscribe(handlers) (goal/G40.6) ──────────────────────────────────────
  // Andy: "two verbs on events - publish - subscribe". The node's events branch is its one dispatcher; this is its
  // subscribe, moved here from the old kernel's page stream. ONE STREAM PER PAGE (goal/G30.16; Andy: "the home page should
  // need one stream only."): every subscriber shares it, and one that comes later is handed the jobs as they stand and
  // told the stream is up. It comes back by itself (Andy, 2026-09-30: "this should work without a hickup."): an end or an
  // error is said (onConnection false), it opens again, and the first open after being down is said (onReconnect).
  // handlers: onSnapshot(jobs), onUpdate(job), onDelete(id), onPacket(message), onRelayEvent(row), onContactRename(row),
  // onConnection(up), onReconnect(). On a face the events come down the face's own link (window.spirit.transport.events),
  // which reads its stream through readStream below, as this one does.
  // Answers the unsubscribe; the stream closes when nobody is left.
  var streamSubs = [];
  var streamHandle = null;
  var streamUp = false;
  var streamWaiting = false;
  var streamJobs = new Map();
  function tellStream(name, arg) {
    streamSubs.slice().forEach(function (h) {
      if (typeof h[name] === 'function') { try { h[name](arg); } catch (e) { /* one subscriber's fault */ } }
    });
  }

  // ── ONE READER FOR EVERY STREAM A PAGE HAS: readStream(o) (goal/G47.1, the box, "Reload Problems with the face") ──────
  // The box: "5 seconds without a spirit event, the stream resets", "one place only manages the stream, the right one
  // before the preferred one: spirit.js", and spirit/shell/boot/script.js "keeps no stream loop of its own and opens the face's
  // stream through spirit.js, handing only the face's address and its line format". So the node's own stream (below) and a
  // face's (boot.js) are both read here, and nowhere else: open, read, the silence rule, the cancel, the open again.
  //   o.open(signal)  -> a fetch's promise, the stream's response; the signal cancels it
  //   o.url()         or the stream's address, asked at each open, fetched here (a face's: boot.js hands only that)
  //   o.lines         true: the units are lines (a face's); else server-sent events, a unit each block ending in a blank line
  //   o.unit(text)    each unit in order; one answering a promise is waited for before the next (a face's sealed lines)
  //   o.onUp(again)   the response stands; again is true when a stream stood before it
  //   o.onDown()      the stream is gone, said once until it stands again
  //   o.retryMs       the wait before opening again after an end or an error (2 s by default)
  //   o.any           read the body whatever the status (a face's stream says its refusal in it)
  // Answers { stop(), again(ms) }: stop ends it for good, again(ms) drops the stream now and opens one after ms.
  // THE SILENCE RULE (the box): every byte that comes in, a beat as well, stamps the time; a check each second, and after
  // SILENT_MS of nothing the stream is cancelled first, so the dead one holds no connection, said down, and opened again at
  // once. A unit that throws is that unit's fault: the reading goes on (a throw inside the read once ended it silently,
  // the stream open and nothing read, nothing asked again).
  var SILENT_MS = 5000;
  function readStream(o) {
    var stopped = false;
    var now = null;   // the attempt standing: { ctrl, reader }
    var last = 0;
    var up = false;
    var stood = false;
    var told = false;
    var retry = null;
    // The timers of the world it runs in (a page, a process, a suite's bare window, which may have none: then no check).
    var every = typeof root.setInterval === 'function' ? root.setInterval.bind(root) : (typeof setInterval === 'function' ? setInterval : null);
    var check = every ? every(function () { if (!stopped && now && Date.now() - last >= SILENT_MS) end(now, 0); }, 1000) : null;
    if (check && typeof check.unref === 'function') check.unref();
    function say(name, arg) { if (typeof o[name] === 'function') { try { o[name](arg); } catch (e) { /* the caller's fault */ } } }
    function end(t, wait) {
      if (t !== now) return;
      now = null;
      try { if (t.ctrl) t.ctrl.abort(); } catch (e) { /* gone */ }
      if (t.reader) { try { t.reader.cancel().catch(function () { /* gone */ }); } catch (e) { /* gone */ } }
      if (up || !told) { told = true; say('onDown'); }
      up = false;
      if (stopped) return;
      retry = setTimeout(function () { retry = null; open(); }, wait == null ? (o.retryMs || 2000) : wait);
    }
    function units(t) {
      var sep = o.lines ? '\n' : '\n\n';
      var dec = new TextDecoder();
      var buf = '';
      var chain = Promise.resolve();
      function hand(u) {
        if (!o.lines) { try { o.unit(u); } catch (e) { /* that unit's fault */ } return; }
        chain = chain.then(function () { return o.unit(u); }).then(null, function () { /* that unit's fault */ });
      }
      return new Promise(function (resolve, reject) {
        function pump() {
          t.reader.read().then(function (chunk) {
            if (t !== now) { resolve(); return; }
            if (chunk.done) { chain.then(resolve); return; }
            last = Date.now();
            buf += dec.decode(chunk.value, { stream: true });
            var i;
            while ((i = buf.indexOf(sep)) !== -1) {
              var u = buf.slice(0, i);
              buf = buf.slice(i + sep.length);
              if (u) hand(u);
            }
            pump();
          }).then(null, reject);
        }
        pump();
      });
    }
    function open() {
      if (stopped || now) return;
      var t = now = { ctrl: typeof AbortController === 'function' ? new AbortController() : null, reader: null };
      last = Date.now();
      var signal = t.ctrl ? t.ctrl.signal : undefined;
      Promise.resolve().then(function () {
        return typeof o.url === 'function' ? fetch(o.url(), { credentials: 'same-origin', signal: signal }) : o.open(signal);
      }).then(function (r) {
        if (t !== now) { try { if (r && r.body) r.body.cancel(); } catch (e) { /* gone */ } return; }
        // o.any: the body is read whatever the status, for a stream that says its refusal in it (a face's: the relay's
        // refused line).
        if (!r || !r.body || (!r.ok && !o.any)) throw refusal('no-stream', 'the stream was answered ' + (r && r.status));
        t.reader = r.body.getReader();
        last = Date.now();
        up = true;
        told = false;
        say('onUp', stood);
        stood = true;
        return units(t);
      }).then(function () { end(t); }, function () { end(t); });
    }
    open();
    return {
      stop: function () {
        stopped = true;
        if (check) { if (typeof root.clearInterval === 'function') root.clearInterval(check); else clearInterval(check); }
        if (retry) { clearTimeout(retry); retry = null; }
        var t = now;
        now = null;
        if (t) { try { if (t.ctrl) t.ctrl.abort(); } catch (e) { /* gone */ } if (t.reader) { try { t.reader.cancel().catch(function () { /* gone */ }); } catch (e) { /* gone */ } } }
      },
      again: function (ms) { if (stopped) return; if (now) end(now, ms); else if (!retry) retry = setTimeout(function () { retry = null; open(); }, ms || 0); },
    };
  }
  self.readStream = readStream;
  function onStreamEvent(kind, data) {
    if (kind === 'snapshot') {
      var jobs = (data && data.jobs) || [];
      streamJobs.clear();
      jobs.forEach(function (j) { if (j && j.id) streamJobs.set(j.id, j); });
      tellStream('onSnapshot', jobs);
    } else if (kind === 'job-updated') {
      if (data && data.id) streamJobs.set(data.id, data);
      tellStream('onUpdate', data);
    } else if (kind === 'job-deleted') {
      streamJobs.delete(data);
      tellStream('onDelete', data);
    } else if (kind === 'packet') tellStream('onPacket', data);
    else if (kind === 'relay-event') tellStream('onRelayEvent', data);
    // A peer post's life (goal/G49.28): { hash, status, try, queue, count, why, text, card }.
    else if (kind === 'spirit.peer') tellStream('onPeerStatus', data);
    else if (kind === 'contact.rename') tellStream('onContactRename', data);
  }
  // The node's own stream, through the one reader: its events are server-sent, a block each.
  function openStream() {
    // A PROCESS IS NOT A PAGE (goal/G43.3, as peerPost says it below; goal/G16.9): it witnesses the packets and takes none, or
    // it would eat the waiting lines of its node's owner.
    var headers = isNode() ? { 'X-Spirit-Reader': 'server' } : {};
    streamHandle = readStream({
      open: function (signal) { return post('spirit.subscribe', {}, { stream: true, headers: headers, signal: signal }); },
      unit: function (block) {
        var ev = /(?:^|\n)event: (.*)/.exec(block);
        var da = /(?:^|\n)data: (.*)/.exec(block);
        if (!ev || !da) return;
        var data;
        try { data = JSON.parse(da[1]); } catch (e) { return; }
        onStreamEvent(ev[1], data);
      },
      onUp: function (again) { streamUp = true; tellStream('onConnection', true); if (again) tellStream('onReconnect'); },
      onDown: function () { streamUp = false; tellStream('onConnection', false); },
    });
  }
  function subscribeEvents(handlers) {
    var h = handlers || {};
    var l = link();
    if (l && typeof l.events === 'function') return l.events(h);
    streamSubs.push(h);
    // OPENED ONCE THE PAGE HAS PARSED: every subscriber its scripts make (the shell, the page's mirror) is then in
    // place before the first event, so none of them misses the file tree a connecting page is handed.
    var doc = root.document;
    if (!streamHandle && !streamWaiting) {
      if (doc && doc.readyState === 'loading') {
        streamWaiting = true;
        doc.addEventListener('DOMContentLoaded', function () { streamWaiting = false; if (streamSubs.length && !streamHandle) openStream(); });
      } else openStream();
    } else if (streamHandle && streamUp) {
      if (h.onSnapshot) { try { h.onSnapshot(Array.from(streamJobs.values())); } catch (e) { /* one subscriber's fault */ } }
      if (h.onConnection) { try { h.onConnection(true); } catch (e) { /* one subscriber's fault */ } }
    }
    return function unsubscribe() {
      streamSubs = streamSubs.filter(function (x) { return x !== h; });
      if (!streamSubs.length && streamHandle) { var s = streamHandle; streamHandle = null; streamUp = false; s.stop(); }
    };
  }
  self.eventStream = { subscribe: subscribeEvents };

  // IN NODE, spirit.js's OWN, AND NO KERNEL (goal/G40.6). Andy: "WHY THE FUCK WOULD we pass spirit.js if not for the
  // fucking servers to use it?", and "Fix that SHIT. in this item, here. NOW." What a server process took from the old kernel
  // through spirit.core is spirit.js's own now, on its one post: the node's facts, this process's job, peerPost.
  if (isNode()) {
    // THE NODE'S FACTS (goal/G19.10; Andy: "they should have that stuff passed with the spirit object"): its port, and what
    // the node hands every server it starts as --node {name, publicKey, ownerKey}, all public; '' when not given.
    var facts = {};
    try { var at = process.argv.indexOf('--node'); facts = at !== -1 ? (JSON.parse(String(process.argv[at + 1] || '')) || {}) : {}; } catch (e) { facts = {}; }
    var str = function (v) { return typeof v === 'string' ? v : ''; };
    self.nodeFacts = { port: port(), name: str(facts.name), key: str(facts.publicKey), ownerKey: str(facts.ownerKey) };

    // THIS PROCESS'S JOB IS spirit/job/processJob/script.js (goal/G49.19; Andy: "anything that can move out of spirit/script.js
    // should move out. so put processJob into spirit/job/processJob/script.js"): its callers require it by its path. The
    // spirit object keeps no copy; its eventStream.publish, a process's one way to publish, asks that script.
    self.eventStream.publish = function (obj) { return PROCESS_JOB.publish(obj); };

    // ASK A PEER AND AWAIT THE ANSWER (fileTransfer goal/G1.3), as it has always worked (Andy: "peer post will work the way
    // they ALWAY WORKED"), moved here from the old kernel unchanged in what it does: the node's events subscribed as a server
    // (it is handed no backlog and marks nothing taken), then one post of peer.post, then the answer-post whose re
    // matches that post's hash. The stream opens BEFORE the post, so an answer quicker than the post's own reply is kept.
    // how: patienceMs, kind. Resolves the answer's body; {ok: false, code: 'not-posted'} for a post the node refused or that
    // failed, {ok: false, code: 'no-answer'} for one that expired, or whose answer never came in the client's 10 minutes. It
    // never rejects.
    // NO 30 s WAIT (goal/G49.28, the box: "the spirit object's 30 s wait goes: a post delivered is no failure however late its
    // answer comes, so nothing calls it one on a timer"): the post's own end comes on the same stream, as spirit.peer; a
    // delivered post waits for its answer however long it takes, up to the client's own clock (spirit/peer/client/script.js).
    // ONE OPEN POST PER PEER (the box): asked through the peer client, which refuses a second while one is open.
    // By its run-root path, as this file loads every other part (goal/G43.18: it sits in spirit/ now, beside client/).
    // Loaded at its first use, not while this file loads (goal/G43.32): packet.js takes the spirit object first, so a
    // require of it from here, mid-load, would hand it this file half made.
    var packet = null;
    self.peerPost = function (peer, app, body, how) {
      var o = how && typeof how === 'object' ? how : {};
      if (!port()) return Promise.resolve({ ok: false, code: 'not-posted', error: 'no node: spirit/state/environment.json names no port' });
      var peerClient = requireOne('spirit/peer/client/script.js');
      if (!packet) packet = requireOne('spirit/peer/packet/script.js');
      var made = packet.encode(app, body);
      if (!made || !made.ok) return Promise.resolve({ ok: false, code: 'not-posted', error: (made && made.error) || 'the ask could not be encoded' });
      return post('spirit.subscribe', {}, { stream: true, headers: { 'X-Spirit-Reader': 'server' } }).then(function (r) {
        var reader = r.body.getReader();
        var dec = new TextDecoder();
        var buf = '';
        var want = '';
        var early = [];
        var earlyEnds = [];
        return new Promise(function (resolve) {
          // The client's own clock, never the node's (the box: "the client also ends a hash by its own clock after the same 10
          // minutes"): the one timer left, long past any post's life.
          var timer = setTimeout(function () { finish({ ok: false, code: 'no-answer', error: 'no answer within the client\'s ' + (peerClient.LIFE_MAX_MS / 60000) + ' minutes' }); }, peerClient.LIFE_MAX_MS);
          var done = false;
          // THE CALLER'S END IS THE CLIENT'S TOO (goal/G49.28, wsl's find on his node: an answer that came before its delivered
          // event left the post open in the client once this stream was gone, and every later call to that peer was refused).
          function finish(v) {
            if (done) return;
            done = true;
            if (want) peerClient.close(want);
            clearTimeout(timer);
            reader.cancel().catch(function () { /* stream gone */ });
            resolve(v);
          }
          // A post's end: failed is not posted, expired no answer; delivered waits on for the answer-post.
          function ended(ev) {
            if (ev.status === 'failed') finish({ ok: false, code: 'not-posted', error: ev.why || 'the post failed', hash: ev.hash });
            else if (ev.status === 'expired') finish({ ok: false, code: 'no-answer', error: 'the post expired', hash: ev.hash });
          }
          function status(ev) {
            if (!ev || !ev.hash) return;
            peerClient.status(ev);
            if (!want) { earlyEnds.push(ev); return; }
            if (ev.hash === want) ended(ev);
          }
          function take(msg) {
            if (msg.from !== peer) return;
            var got = null;
            try { got = packet.decode(msg.text); } catch (e) { return; }
            if (!got || !got.re) return;
            if (!want) { early.push(got); return; }
            if (got.re === want) finish(got.body);
          }
          function pump() {
            reader.read().then(function (chunk) {
              if (chunk.done) { finish({ ok: false, code: 'no-answer', error: 'the node closed its stream before the answer came' }); return; }
              buf += dec.decode(chunk.value, { stream: true });
              var i;
              while ((i = buf.indexOf('\n\n')) !== -1) {
                var block = buf.slice(0, i); buf = buf.slice(i + 2);
                var ev = /event: (.*)/.exec(block); var da = /data: (.*)/.exec(block);
                if (!ev || !da || (ev[1] !== 'packet' && ev[1] !== 'spirit.peer')) continue;
                var msg; try { msg = JSON.parse(da[1]); } catch (e) { continue; }
                if (ev[1] === 'spirit.peer') status(msg); else take(msg);
              }
              pump();
            }, function (e) { finish({ ok: false, code: 'no-answer', error: 'the node stream: ' + ((e && e.message) || e) }); });
          }
          pump();
          var args = { to: peer, text: made.text };
          if (o.kind) args.kind = o.kind;
          // PATIENCE RIDES TOO (goal/G2.6): the node holds a busy post and retries it with backoff for this long.
          if (Number(o.patienceMs) > 0) args.patienceMs = Number(o.patienceMs);
          peerClient.post(args, function (a) { return post('spirit.peer.post', a); }).then(function (res) {
            var b = res && res.body;
            // ENDED BEFORE ITS 202 WAS READ (goal/G49.28, wsl's stall on his node): the stream closed, or the clock ran, while the post
            // was being made; a process hears no stream of its own, so the 202 would open a post nobody is left to close, and every
            // later post to that peer would be refused post-open for the client's 10 minutes. It is closed here.
            if (done) { if (b && b.hash) peerClient.close(b.hash); return; }
            // The client's own refusal, a post to that peer still open, keeps its code (post-open): nothing was posted.
            if (res && res.status === 409 && b && b.code === 'post-open') { finish({ ok: false, code: 'post-open', error: b.error, hash: b.hash }); return; }
            if (!res || res.status !== 202 || !b || !b.hash) { finish({ ok: false, code: 'not-posted', error: (b && b.error) || ('the node answered ' + (res && res.status)), hash: b && b.hash }); return; }
            want = b.hash;
            var hit = early.filter(function (g) { return g.re === want; })[0];
            if (hit) { finish(hit.body); return; }
            earlyEnds.filter(function (ev) { return ev.hash === want; }).forEach(ended);
          }, function (e) { finish({ ok: false, code: 'not-posted', error: (e && e.message) || String(e) }); });
        });
      }, function (e) {
        return { ok: false, code: 'not-posted', error: 'the node stream could not open: ' + ((e && e.message) || e) };
      });
    };
    // THE CACHE COMES WITH THE CLIENT (goal/G41.3, Q2), in a process as on a page: the spirit object, filled by each type's
    // translator, which its type loads; a process follows a stream only through appServer's listener.
    // Through the one loader, as every component is; in a process its require runs at once, so the spirit object is there now.
    module.exports = self;
    // NO spirit.dataStore (goal/G49.23, box v22 Part 1; Andy: "no spirit.dataStore"): the spirit object loads its own client and
    // keeps the store for itself; an element reads a branch's rows from the branch spirit.requireScript hands back.
    STORE = requireOne('spirit/client/script.js');
    LIMITS = requireOne('spirit/limits/script.js');
    // This process's one way to publish (above), loaded once here, after module.exports is this object, which it requires.
    PROCESS_JOB = requireOne('spirit/job/processJob/script.js');
    return;
  }

  // ON A PAGE: spirit.peerPost is the home node's peer.post, the body in its packet envelope (spirit/peer/packet/script.js),
  // as the node's own peerPost sends it (goal/G43.24: it sent {app, body} unwrapped, so elements wrapped it themselves).
  // It resolves what a process's peerPost resolves, the answer's body decoded, {ok: false, code, error} for a post that did
  // not get through; never rejects. how.answer true resolves the node's whole answer read as a page needs it instead,
  // { ok, status, body, card, from, error }: card is the node's VERIFIED card of the peer (spirit/peer/post/script.js, answer.card), ok
  // only when it reached and the peer did not refuse. A page hears no answer-post: what it reads is the receipt.
  // THE RECEIPT COMES ON THE STREAM (goal/G49.28): spirit.peer.post answers 202 { hash } at once, and the peer client follows that
  // hash's statuses on the page's stream to its end; delivered carries the receipt's text, and a card ask's verified card.
  // A RECEIPT WITH NO TEXT IS NO ANSWER YET (the box: "an app's answer keeps arriving as it does today, its own post"): then the
  // answer is the answer-post from that peer whose re names the hash, on the same stream; it is waited for as long as it takes,
  // up to the client's own clock.
  // spirit.startPage() runs once the page can reach its node (the face shell after its link is up; index.html at load). It asks
  // no api (goal/G43.27, Q1): spirit.readyPromise answers the instance, on which any branch named stands, bound when first called.
  self.peerPost = function (peer, app, body, how) {
    var whole = !!(how && how.answer === true);
    // What it needs, it requires itself: packet.js on a page wants the limits before it (spirit/limits/script.js).
    // The packet coder as the require hands it back (goal/G49.23; goal/G49.9: never read at its place).
    var P = null;
    return Promise.resolve(requireOne('spirit/limits/script.js')).then(function () { return requireOne('spirit/peer/packet/script.js'); }).then(function (got) {
      P = got;
      var made = P.encode(app, body);
      if (!made || !made.ok) return whole ? { ok: false, body: null, card: null, from: '', error: (made && made.error) || 'the ask could not be encoded' }
        : { ok: false, code: 'not-posted', error: (made && made.error) || 'the ask could not be encoded' };
      return Promise.resolve(requireOne('spirit/peer/client/script.js')).then(function (peerClient) {
        // The answer-post, heard from before the post goes, so one quicker than the post's own answer is kept.
        var want = '';
        var early = [];
        var earlyEnds = [];
        var answered = null;
        var answer = new Promise(function (resolve) { answered = resolve; });
        var endedWith = null;
        var ended = new Promise(function (resolve) { endedWith = resolve; });
        var isEnd = function (ev) { return ev.status === 'delivered' || ev.status === 'failed' || ev.status === 'expired'; };
        var off = self.eventStream.subscribe({
          onPacket: function (m) {
            if (!m || String(m.fromKey || m.from || '') !== String(peer)) return;
            var g = null;
            try { g = P.decode(m.text); } catch (e) { g = null; }
            if (!g || !g.re) return;
            if (!want) { early.push(g); return; }
            if (g.re === want) answered(g);
          },
          // The post's own life, followed here; the peer client hears each status too, for its open post per peer.
          onPeerStatus: function (ev) {
            if (!ev || !ev.hash || !isEnd(ev)) return;
            if (!want) { earlyEnds.push(ev); return; }
            if (ev.hash === want) endedWith(ev);
          },
        });
        // A timer the page may not let go of early is let go of here, and never holds a process open.
        function unclock(x) { if (typeof clearTimeout === 'function') clearTimeout(x); }
        function clocked(x) { if (x && typeof x.unref === 'function') x.unref(); return x; }
        function done(v) { try { off(); } catch (e) { /* gone */ } if (want) peerClient.close(want); return v; }
        function refused(status, code, why) {
          return done(whole ? { ok: false, status: status, body: null, card: null, from: '', error: why } : { ok: false, code: code, error: why });
        }
        function reached(got, card) {
          if (whole) {
            var yes = !got || got.ok === undefined || !!got.ok;
            return done({ ok: yes, status: 200, body: got, card: card || null, from: String(peer), error: '' });
          }
          return done(got);
        }
        return peerClient.post({ to: String(peer), text: made.text }, function (a) { return post('spirit.peer.post', a); }).then(function (r) {
          var said = (r && r.body) || {};
          if (!r || r.status !== 202 || !said.hash) return refused(r ? r.status : 0, 'not-posted', said.error || ('spirit.peer.post answered ' + (r && r.status)));
          want = said.hash;
          var hit = early.filter(function (g) { return g.re === want; })[0];
          if (hit) answered(hit);
          earlyEnds.filter(function (ev) { return ev.hash === want; }).forEach(function (ev) { endedWith(ev); });
          // The client's own clock bounds the wait for an end that never comes.
          var noEnd = null;
          var lost = new Promise(function (resolve) { noEnd = clocked(setTimeout(function () { resolve(null); }, peerClient.LIFE_MAX_MS)); });
          return Promise.race([ended, lost]).then(function (ev) {
            unclock(noEnd);
            if (!ev || ev.status !== 'delivered') {
              var lost = (ev && (ev.why || ev.status)) || 'no end came';
              return refused(ev && ev.status === 'expired' ? 504 : 502, ev && ev.status === 'expired' ? 'no-answer' : 'not-posted', lost);
            }
            var text = typeof ev.text === 'string' ? ev.text : '';
            var decoded = text ? P.decode(text) : null;
            if (text) return reached(decoded ? decoded.body : null, ev.card);
            // Delivered, its answer its own post: waited for up to the client's own clock.
            var clock = null;
            var late = new Promise(function (resolve) { clock = clocked(setTimeout(function () { resolve(null); }, peerClient.LIFE_MAX_MS)); });
            return Promise.race([answer, late]).then(function (g) {
              unclock(clock);
              if (!g) return refused(504, 'no-answer', 'no answer within the client\'s ' + (peerClient.LIFE_MAX_MS / 60000) + ' minutes');
              return reached(g.body, ev.card);
            });
          });
        });
      });
    }, function (e) {
      return whole ? { ok: false, body: null, card: null, from: '', error: String((e && e.message) || e) } : { ok: false, code: 'not-posted', error: String((e && e.message) || e) };
    });
  };
  var started = null;
  // WHAT spirit.readyPromise ANSWERS: the one instance, as it is (goal/G49.6; Andy: "ASKING FOR THE API BY FUCKING NAME MUST BE
  // FUCKING FORBIDDEN", "all, finish it!"): it hands out no branch by a name; a branch is required by its script.js path.
  // ON A PAGE, ready IS THERE FROM THE START: an element that runs before start() (one required as face.html loads) waits on
  // it, and it answers once start() has. In node there is no start, and no ready.
  var readyNow = null;
  if (isBrowser()) self.readyPromise = new Promise(function (resolve) { readyNow = resolve; });
  self.startPage = function () {
    if (started) return started;
    // NO API CALL AT LOAD (goal/G43.27, Q1, above; before it, "lazy-load, is a tree....", G41.3, and "AGAIN, when i say
    // lazy-load you found a way to fuck it up"): the node's api is never asked whole. A branch binds the first time
    // its script.js is required by its path, as a file loads the first time it is required: one api call, for that branch only.
    started = Promise.resolve().then(function () {
      // THE CACHE COMES WITH THE CLIENT (goal/G41.3, Q2): every streamed dataset is kept, each branch through its own
      // client/script.js (goal/G41.28). Asked once the page is parsed, so a page that loads it by tag keeps the one
      // cache it made.
      // No element comes with it (goal/G41.19; Andy: no preloading elements): the files row element is loaded by
      // whoever draws with the file tree, the face's boot for its home among them.
      // The store, kept for itself (goal/G49.23, as in node above; Andy: "no spirit.dataStore"): no member of the spirit object.
      return parsed().then(function () { return requireOne('spirit/client/script.js'); }).then(function (st) { STORE = st || null; return requireOne('spirit/limits/script.js'); }).then(function (l) { LIMITS = l || null; }, function () { /* no limits: the default sizes */ });
    }).then(function () {
      // THE PAGE KNOWS ITS NODE (goal/G41.28; Andy, Q10: "yes."): asked once, kept on spirit.nodeFacts as a process has it. The
      // store files nothing by node since goal/G49.39 (Andy: "WE FUCKING ABANDONED IN-MEMORY PER-PEER CACHING.").
      return Promise.resolve(requireOne(SPIRIT_PATH)).then(function (n) { return n.card(); }).then(function (c) {
        var key = c && typeof c.publicKey === 'string' ? c.publicKey : '';
        if (!key) return;
        (self.nodeFacts = self.nodeFacts && typeof self.nodeFacts === 'object' ? self.nodeFacts : {}).key = key;
      }, function () { /* no card: the key stays unknown */ });
    }).then(function () { return self; });
    if (readyNow) readyNow(started);
    self.readyPromise = started;
    return started;
  };

  // ── THE RELAY LOGIN, spirit.faceLogin (goal/G43.18, box v29, "The relay login") ───────────────────────────────────────
  // Andy: "the login app should belong to the relay only, and not really be an "app"", and "spirit.login": no app, no shell.
  // The relay's own three calls at its one door, /spirit (goal/G49.25, box v25), spirit.relay.faceState, faceLogin and faceLogout,
  // { call, args } as every call (goal/G41.15), each answering the relay's body:
  //   state() -> { ok, face, loggedIn }   login(text) -> { ok, loggedIn }   logout() -> { ok, loggedIn: false }
  // text is the member's verified email, or the token the relay mailed to it (goal/G41.29: no link in the mail).
  function relayCall(verb, args) {
    var name = 'spirit.relay.' + String(verb);
    return fetch('/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ call: name, args: args || {} }) })
      .then(function (r) {
        if (!r.ok) throw refusal('relay-refused', name + ' answered ' + r.status, { status: r.status });
        return r.json();
      });
  }
  if (isBrowser()) {
    self.faceLogin = {
      state: function () { return relayCall('faceState'); },
      login: function (text) { return relayCall('faceLogin', { text: String(text == null ? '' : text) }); },
      logout: function () { return relayCall('faceLogout'); },
    };
  }

  // ── THE LINK HOME, spirit.faceLink (goal/G43.18, Q22, Andy: "ok." to "the link home moves into spirit.js, and boot.js keeps
  // only the stream and loading the shell") ─────────────────────────────────────────────────────────────────────────
  // On a face, once logged in: the home node's keys (faceHome answers { keys: 1 }), one key of this page's own, kept in
  // memory and lost with the session (goal/G30.11), and every request to the home node through the relay's spirit.relay.faceCall,
  // sealed when this browser can seal (shell/seal.js, the node's own seal in WebCrypto). It is spirit.transport's ask and
  // file, so every call of the spirit object goes through it; boot.js reads its key for the face stream.
  //   spirit.faceLink: { sealed, key, node, ask(verb, args), file(path, onPiece), call(request), onDown(fn) }
  // Moved from boot.js as it was (goal/G30.11, G30.16, G33.1, G33.10).
  var faceLink = { sealed: false, key: null, node: null, downs: [] };
  function linkText(bytes) { return new TextDecoder().decode(bytes); }
  function linkLines(t) { return String(t || '').split('\n').filter(Boolean); }
  function randomId() {
    var idBytes = new Uint8Array(12);
    root.crypto.getRandomValues(idBytes);
    return Array.prototype.map.call(idBytes, function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
  }
  // A REQUEST TOO LARGE FOR ONE TRIP GOES IN PIECES (goal/G33.1): the relay takes one request up to BODY_MAX; a larger one
  // goes as { piece: { id, n, of, text } }, text a run of base64 of its bytes, each piece its own call; the home node
  // (faceHome.js) answers 202 to each but the last, whose answer is this call's. The relay reads none of them.
  // THE RELAY'S ONE DOOR (goal/G49.25): the request, a JSON text, is the argument request of the call spirit.relay.faceCall, as the text it is (goal/G49.52: the sealed type, a string the relay does not read).
  function faceCall(x) { return fetch('/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: '{"call":"spirit.relay.faceCall","args":{"request":' + JSON.stringify(x) + '}}' }); }
  function postCall(t) {
    var once = faceCall;
    var BODY_MAX = (LIMITS && LIMITS.BODY_MAX) || 23552;
    var bytes = new TextEncoder().encode(t);
    if (bytes.length <= BODY_MAX - 1024) return once(t);
    var b64 = SEAL.toB64(bytes);
    var size = BODY_MAX - 1024;
    var of = Math.ceil(b64.length / size);
    var id = randomId();
    function next(n) {
      return once(JSON.stringify({ piece: { id: id, n: n, of: of, text: b64.slice(n * size, (n + 1) * size) } })).then(function (r) {
        if (n === of - 1 || r.status !== 202) return r;
        return next(n + 1);
      });
    }
    return next(0);
  }
  function linkDown() { faceLink.downs.slice().forEach(function (fn) { try { fn(); } catch (e) { /* one reader's fault */ } }); }
  function openAll(lines) {
    var head = null;
    var parts = [];
    return lines.reduce(function (chain, l) {
      return chain.then(function () {
        return SEAL.open(faceLink.key.privateKey, faceLink.key.publicKey, faceLink.node.publicKey, faceLink.key.publicKey, l);
      }).then(function (got) {
        if (!got) throw new Error('an answer did not open');
        if (!head) head = JSON.parse(got.text);
        else parts.push(SEAL.fromB64(got.text));
      });
    }, Promise.resolve()).then(function () { return { head: head, parts: parts }; });
  }
  function joined(parts) {
    var size = parts.reduce(function (n, p) { return n + p.length; }, 0);
    var all = new Uint8Array(size);
    var at = 0;
    parts.forEach(function (p) { all.set(p, at); at += p.length; });
    return all;
  }
  // One request to the home node through the relay: { status, type, bytes }. Sealed when this page can seal.
  function linkCall(request) {
    var sending = faceLink.sealed
      ? SEAL.seal(faceLink.node.sealKey, faceLink.key.publicKey, faceLink.node.publicKey, JSON.stringify(request)).then(function (s) { s.k = faceLink.key.publicKey; return s; })
      : Promise.resolve(request);
    return sending.then(function (body) { return postCall(JSON.stringify(body)); }).then(function (r) {
      if (r.status === 503 || r.status === 504) linkDown();
      if (!faceLink.sealed || r.status !== 200) {
        return r.arrayBuffer().then(function (b) { return { status: r.status, type: r.headers.get('Content-Type') || '', bytes: new Uint8Array(b) }; });
      }
      return r.text().then(function (t) { return openAll(linkLines(t)); }).then(function (o) {
        return { status: (o.head && o.head.status) || 502, type: (o.head && o.head.type) || '', bytes: joined(o.parts) };
      });
    });
  }
  // A FILE OF THE HOME NODE, PIECE BY PIECE (goal/G30.16): each line opened as it arrives and its bytes handed to onPiece,
  // so a viewer can show it before the last piece is in. -> { status, type, bytes }
  function linkFile(p, onPiece) {
    var each = typeof onPiece === 'function' ? onPiece : function () {};
    var request = { get: String(p || '').replace(/^\/+/, '') };
    if (!faceLink.sealed) return linkCall(request).then(function (r) { if (r.status === 200) each(r.bytes); return r; });
    return SEAL.seal(faceLink.node.sealKey, faceLink.key.publicKey, faceLink.node.publicKey, JSON.stringify(request)).then(function (s) {
      s.k = faceLink.key.publicKey;
      return faceCall(JSON.stringify(s));
    }).then(function (r) {
      if (r.status !== 200 || !r.body || typeof r.body.getReader !== 'function') {
        return linkCall(request).then(function (whole) { if (whole.status === 200) each(whole.bytes); return whole; });
      }
      var reader = r.body.getReader();
      var decoder = new TextDecoder();
      var held = '';
      var head = null;
      var parts = [];
      var chain = Promise.resolve();
      function open(l) {
        chain = chain.then(function () {
          return SEAL.open(faceLink.key.privateKey, faceLink.key.publicKey, faceLink.node.publicKey, faceLink.key.publicKey, l);
        }).then(function (got) {
          if (!got) throw new Error('an answer did not open');
          if (!head) { head = JSON.parse(got.text); return; }
          var piece = SEAL.fromB64(got.text);
          parts.push(piece);
          if ((head.status || 0) === 200) each(piece);
        });
      }
      function pump() {
        return reader.read().then(function (step) {
          if (step.done) { if (held) open(held); return chain; }
          held += decoder.decode(step.value, { stream: true });
          var cut = held.split('\n');
          held = cut.pop();
          cut.filter(Boolean).forEach(open);
          return pump();
        });
      }
      return pump().then(function () { return { status: (head && head.status) || 502, type: (head && head.type) || '', bytes: joined(parts) }; });
    });
  }
  // A SAVE LARGER THAN ONE TRIP GOES IN PARTS (goal/G33.10): { upload: { id, n, of, size, path, bytes } }, each part sealed on
  // its own and sent as its own call; the home node appends each and answers 202 to each but the last.
  var UPLOAD_PART = 8192;
  function uploadSave(args) {
    var bytes = new TextEncoder().encode(String(args.content));
    var of = Math.max(1, Math.ceil(bytes.length / UPLOAD_PART));
    var id = randomId();
    function next(n) {
      var part = { id: id, n: n, of: of, size: bytes.length, path: String(args.path), bytes: SEAL.toB64(bytes.subarray(n * UPLOAD_PART, (n + 1) * UPLOAD_PART)) };
      return linkCall({ upload: part }).then(function (r) {
        if (n === of - 1 || r.status !== 202) return r;
        return next(n + 1);
      });
    }
    return next(0);
  }
  function asAnswer(r) {
    var t = linkText(r.bytes);
    var body = null;
    try { body = JSON.parse(t); } catch (e) { body = null; }
    return { status: r.status, text: t, body: body };
  }
  // A verb of the home node: { status, text, body }. The name and the arguments apart (goal/G41.15).
  function linkAsk(verb, args) {
    if (String(verb) === 'spirit.fs.save' && args && typeof args.content === 'string' && new TextEncoder().encode(args.content).length > UPLOAD_PART) {
      return uploadSave(args).then(asAnswer);
    }
    return linkCall({ call: String(verb), args: args || {} }).then(asAnswer);
  }
  // Made once, logged in: the home node's keys, then this page's own key when the browser can seal.
  var SEAL = null;
  function makeLink() {
    // THE SEAL AS THE REQUIRE HANDS IT BACK (goal/G49.23; goal/G49.9: never read at its place): kept for every sealed call.
    return Promise.resolve(requireOne('spirit/shell/seal/script.js')).then(function (s) { SEAL = s || null; return linkCall({ keys: 1 }); }).then(function (r) {
      var keys = null;
      try { keys = JSON.parse(linkText(r.bytes)); } catch (e) { keys = null; }
      if (r.status !== 200 || !keys || !keys.publicKey) throw refusal('no-home', 'the home node did not answer', { status: r.status });
      faceLink.node = { publicKey: keys.publicKey, sealKey: keys.sealKey || '' };
      // The tab says whose face this is (goal/G30.15).
      if (keys.name && root.document) root.document.title = String(keys.name);
      return SEAL && faceLink.node.sealKey ? SEAL.supported() : false;
    }).then(function (can) {
      if (!can) return null;
      return SEAL.newKey().then(function (key) { faceLink.key = key; faceLink.sealed = true; });
    }).then(function () {
      self.faceLink = {
        get sealed() { return faceLink.sealed; }, get key() { return faceLink.key; }, get node() { return faceLink.node; },
        ask: linkAsk, file: linkFile, call: linkCall,
        onDown: function (fn) { if (typeof fn === 'function') faceLink.downs.push(fn); },
      };
      self.transport = { ask: linkAsk, file: linkFile };
      return self.faceLink;
    });
  }

  // ── THE FACE PAGE (goal/G40.6; goal/G43.18, box v29) ─────────────────────────────────────────────────────────────
  // Andy: "face.html loads spirit.js FIRST, in it's spirit.js that fetches that fetches all other scripts". face.html says
  // what it is (data-spirit="face") and holds spirit.js alone. On loopback it is the home node's own page: boot.js comes
  // from the node. On a relay, logged out, spirit.faceLogin draws the one field and nothing else is loaded; logged in, the link
  // home is made, and boot.js, the sheets and every other part of the shell come from the home node over it (box v29: "The
  // relay serves a logged-out face one plain page ... with spirit.js and seal.js only"). spirit.faceState says where the page
  // stands, { home, loggedIn, name }; spirit.faceBooted answers once boot.js runs.
  var FACE = ['spirit/shell/boot/script.js'];
  // THE ONE FIELD (box v29: "draws the one field when logged out"; Andy: "i don't care if the face-login is totally plain, it
  // only serves one single-field form...."): the email or the mailed token, Log in, and a line for what the relay said.
  function drawLogin(said) {
    var d = root.document;
    d.body.innerHTML = '';
    var form = d.createElement('form');
    var input = d.createElement('input');
    input.type = 'text';
    input.placeholder = 'your email, or the token from the mail';
    input.autocomplete = 'off';
    var button = d.createElement('button');
    button.type = 'submit';
    button.textContent = 'Log in';
    var line = d.createElement('div');
    line.textContent = said || '';
    form.appendChild(input);
    form.appendChild(button);
    d.body.appendChild(form);
    d.body.appendChild(line);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var typed = input.value;
      line.textContent = '…';
      self.faceLogin.login(typed).then(function (s) {
        if (s && s.loggedIn) { root.location.reload(); return; }
        input.value = '';
        line.textContent = /@/.test(typed) ? 'If that address is this face\'s, a mail with a token is on its way: paste the token here.' : 'That token did not log you in.';
      }, function (err) { line.textContent = 'Not logged in: ' + ((err && err.message) || err); });
    });
    input.focus();
  }
  function startFace() {
    if (isLoopback()) {
      self.faceState = { home: true, loggedIn: true, name: '' };
      // THE GHOST AT HOME (Q26, Andy: "the ghost one for loopback, the face one for the face."): the tab's icon, at its own path.
      var icon = root.document && root.document.querySelector('link[rel="icon"]');
      if (icon) icon.setAttribute('href', '/spirit/shell/ghost.svg');
      return boot(FACE);
    }
    return self.faceLogin.state().then(function (s) {
      self.faceState = { home: false, loggedIn: !!(s && s.loggedIn), name: String((s && s.face) || '') };
      if (s && s.face && root.document) root.document.title = String(s.face);
      if (!self.faceState.loggedIn) { drawLogin(''); return null; }
      return makeLink().then(function () { return boot(FACE); });
    }, function (e) { drawLogin('The relay did not answer: ' + ((e && e.message) || e)); return null; });
  }
  // What a script may expose: an object, so its folder's other scripts can stand under it. A function is refused, as a bare
  // string is (goal/G49.16; Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING OBJECT. PERIOD!"): a function at a
  // folder's path would take that folder's scripts as its properties, and its own name, length and prototype cannot be overwritten.
  function placeable(v) { return !!v && typeof v === 'object'; }
  // A page script run in a module box: { set, exports }, set true when it put anything into module.exports. A stylesheet is
  // injected as it is and answers null. No vendored script comes this way: face.html loads codeMirror by its own tags (goal/G49.15).
  var boxes = 0;
  function injectBoxed(p, src) {
    if (/\.css$/.test(p) || !/\.js$/.test(p)) { inject(p, src); return null; }
    var id = 'b' + (boxes += 1);
    var start = {};
    // THE SCRIPT'S OWN PATH, IN ITS BOX BEFORE IT RUNS (goal/G49.20, box v31: "for isBrowser() the loader puts the script's path
    // on its module box before it runs, and on its handed-out object after"): a script that needs it while it loads (a client
    // script registering its data under its app's id) reads module._spiritPath.
    var box = { exports: start, _spiritPath: p };
    var slot = self.moduleBoxes = self.moduleBoxes || {};
    slot[id] = box;
    try {
      inject(p, '(function (module, exports) {' + src + '\n}(window.spirit.moduleBoxes.' + id + ', window.spirit.moduleBoxes.' + id + '.exports));');
    } finally { delete slot[id]; }
    var set = box.exports !== start || Object.keys(start).length > 0;
    return { set: set, exports: box.exports };
  }
  function inject(p, src) {
    if (/\.css$/.test(p)) {
      var style = root.document.createElement('style');
      style.textContent = src;
      root.document.head.appendChild(style);
      return;
    }
    var el = root.document.createElement('script');
    el.textContent = src + '\n//# sourceURL=' + p;
    root.document.body.appendChild(el);
  }
  function boot(list) {
    return list.reduce(function (chain, p) {
      return chain.then(function () { return get(p); }).then(function (r) {
        if (!r || r.status !== 200) throw refusal('not-found', p + ' answered ' + (r && r.status));
        inject(p, text(r.bytes));
        // What the boot loaded counts as required (goal/G41.3): requiring it again runs nothing.
        requiredOnce[p] = Promise.resolve({});
        // Loaded by the boot, it is no branch waiting to connect: nothing under it waits for it.
        connected(p);
      });
    }, Promise.resolve());
  }
  var doc = root.document;
  if (doc && doc.documentElement && doc.documentElement.getAttribute('data-spirit') === 'face') {
    var go = function () { self.faceBooted = startFace(); };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', go); else go();
  }
}(globalThis));
