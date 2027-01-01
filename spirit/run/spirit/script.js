'use strict';
(function (root) {
  'use strict';

  function isNode() { return typeof module === 'object' && !!module && !!module.exports && typeof process === 'object' && !!(process && process.versions && process.versions.node); }
  function isBrowser() { return !isNode() && typeof window === 'object' && root === window; }
  function isLoopback() { var h = isBrowser() && root.location ? String(root.location.hostname || '') : ''; return h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '[::1]'; }

  var self = root.spirit = root.spirit && typeof root.spirit === 'object' ? root.spirit : {};

  function logError(str) {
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
  function formatTime(ms) {
    if (typeof ms !== 'number' || !isFinite(ms) || ms < 0) return '–';
    if (ms < 1000) return Math.floor(ms) + ' ms';
    var total = Math.floor(ms / 1000);
    var d = Math.floor(total / 86400), h = Math.floor((total % 86400) / 3600), m = Math.floor((total % 3600) / 60);
    return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + m + 'm' : m + 'm ' + (total % 60) + 's';
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function normalizeString(str) {
    if (typeof str !== 'string') return '';
    return (str.normalize ? str.normalize('NFC') : str).replace(/\s+/g, ' ').trim();
  }
  function normalizeParagraph(str) {
    if (typeof str !== 'string') return '';
    return (str.normalize ? str.normalize('NFC') : str).replace(/\r\n/g, '\n');
  }
  function dottedPath(slashedPath) { return String(slashedPath == null ? '' : slashedPath).split('/').join('.'); }
  function slashedPath(dotted) { return String(dotted == null ? '' : dotted).split('.').join('/'); }
  function isRelativePath(path) {
    return String(path == null ? '' : path).replace(/\\/g, '/').split('/').some(function (s) { return s === '.' || s === '..'; });
  }
  function statePath(productPath) {
    var p = String(productPath || '').replace(/\\/g, '/').replace(/\/+$/, '');
    var parts = p.split('/');
    if (parts[0] !== 'spirit' || parts.indexOf('') !== -1 || isRelativePath(p) || parts[1] === 'state') {
      throw new TypeError('statePath: not a product path: ' + JSON.stringify(String(productPath)));
    }
    return ['spirit', 'state'].concat(parts.slice(1)).join('/');
  }
  function branchParts(dir) { return [dir + '/script.js', dir + '/client/script.js']; }
  function isBranchPath(dir, has) {
    return !!dir && branchParts(dir).every(function (q) { return has(q); });
  }
  function appParts(dir) {
    var d = String(dir || '');
    return { manifest: d + '/manifest.json', face: d + '/element/script.js', server: d + '/server/script.js', cgi: d + '/cgi/script.js', script: d + '/script.js', client: d + '/client/script.js' };
  }
  function isAppPath(dir, has, read) {
    var d = String(dir || '');
    if (!d.slice(d.lastIndexOf('/') + 1)) return false;
    var parts = appParts(d);
    if (!read || !has(parts.manifest)) return false;
    try { requireScript('spirit/type/object/manifest/script.js').isValid(JSON.parse(String(read(parts.manifest)))); } catch (e) { return false; }
    var server = has(parts.server);
    var cgi = has(parts.cgi);
    var branch = has(parts.script) && has(parts.client);
    if (server && !branch) return false;
    if (cgi && (server || !branch)) return false;
    return has(parts.face) || server || cgi;
  }

  function byType(file, v) {
    if (typeof v !== 'string') return 'a text';
    var rule = typeRule(file);
    return rule ? rule(v) : '';
  }
  function isPlain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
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
  var typeRules = Object.create(null);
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
      try { T = requireScript(raw); } catch (e) { return null; }
      if (T && typeof T.then === 'function') return null;
      return T instanceof Error ? null : T || null;
    }
    var keys = placeKeys(raw);
    T = required;
    for (var i = 0; i < keys.length && T; i += 1) T = own(T, keys[i]);
    return T instanceof Error ? null : T || null;
  }
  function typeRule(raw) {
    if (typeRules[raw]) return typeRules[raw];
    if (!/^spirit\/(?:[A-Za-z0-9]+\/)*type\/[A-Za-z0-9\/]+\/script\.js$/.test(raw)) return null;
    var T = null;
    if (isNode()) {
      try { T = requireScript(raw); } catch (e) { return null; }
      if (T && typeof T.then === 'function') { T.then(null, function () {  }); return null; }
    } else {
      var keys = placeKeys(raw);
      T = required;
      for (var i = 0; i < keys.length && T; i += 1) T = own(T, keys[i]);
      if (!T || typeof T.isValid !== 'function') return function () { return ''; };
    }
    if (!T || T instanceof Error) return null;
    if (isPlain(T.members) && typeof T.isValid !== 'function') { typeRules[raw] = function () { return ''; }; return typeRules[raw]; }
    typeRules[raw] = function (v) { try { return T.isValid(v) === true ? '' : 'a valid ' + raw; } catch (e) { return (e && e.message) || ('a valid ' + raw); } };
    return typeRules[raw];
  }
  function checkArgs(name, spec, args) {
    var a = args === undefined ? {} : args;
    if (!isPlain(a)) return refusal('bad-request', name + ': its arguments are an object');
    if (typeof spec === 'string') {
      var mod = typeModule(spec);
      if (mod && isPlain(mod.members)) return fieldsFault(name, mod.members, a, '', 0);
      return valueFault(name, spec, a, 'arguments', 0);
    }
    return fieldsFault(name, spec, a, '', 0);
  }
  checkArgs.MAX_DEPTH = 4;
  function fieldsFault(name, spec, a, at, depth) {
    var keys = Object.keys(a);
    for (var i = 0; i < keys.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(spec, keys[i])) return refusal('no-such-argument', name + ' takes no argument ' + at + keys[i], { argument: at + keys[i] });
    }
    var names = Object.keys(spec);
    for (var j = 0; j < names.length; j++) {
      var arg = names[j];
      var d = spec[arg];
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
      var bare = d.charAt(d.length - 1) === '?' ? d.slice(0, -1) : d;
      var mod = typeModule(bare);
      if (mod && isPlain(mod.members)) {
        var level = (depth || 0) + 1;
        if (level > checkArgs.MAX_DEPTH) return refusal('bad-request', name + ': ' + place + ' is too deep, object types nest at most ' + checkArgs.MAX_DEPTH + ' levels', { argument: place });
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
  function checkReply(name, spec, value) {
    var bad = typeof spec === 'string' ? valueFault(name + ' reply', spec, value, 'reply', 0) : checkArgs(name + ' reply', spec, value);
    if (!bad) return null;
    return refusal('bad-reply', bad.message, bad.argument !== undefined ? { argument: bad.argument } : null);
  }

  var PROCESS_JOB = null;
  var NODE_FS = isNode() ? require('fs') : null;
  var NODE_PATH = isNode() ? require('path') : null;
  var RUN_ROOT = isNode() ? NODE_PATH.join(__dirname, '..') : '';
  function port() {
    if (!isNode()) return 0;
    try { return Number(JSON.parse(NODE_FS.readFileSync(NODE_PATH.join(RUN_ROOT, 'spirit', 'state', 'environment.json'), 'utf8')).PORT) || 0; } catch (e) { return 0; }
  }
  function parse(text) { try { return JSON.parse(text); } catch (e) { return null; } }
  function noNode() { return refusal('no-node', 'this VM has no node: spirit/state/environment.json names no port'); }
  function door() { return isNode() ? 'http://127.0.0.1:' + port() : ''; }
  function nodeAsk(url, init) {
    var o = init || {};
    var aborted = function () { return o.signal.reason || Object.assign(new Error('the request was aborted'), { name: 'AbortError' }); };
    return new Promise(function (resolve, reject) {
      if (o.signal && o.signal.aborted) { reject(aborted()); return; }
      var req = self.requireScript('spirit/relayRequest/script.js').request(url, { method: o.method || 'GET', headers: o.headers || {} }, function (res) {
        var web = null;
        var whole = function () {
          return new Promise(function (ok, no) {
            var parts = [];
            res.on('data', function (c) { parts.push(c); });
            res.on('end', function () { ok(Buffer.concat(parts)); });
            res.on('error', no);
          });
        };
        resolve({
          status: res.statusCode,
          ok: res.statusCode >= 200 && res.statusCode < 300,
          headers: { get: function (name) { var v = res.headers[String(name).toLowerCase()]; return v === undefined ? null : String(v); } },
          get body() {
            var open = true;
            if (!web) web = new ReadableStream({
              start: function (c) { res.on('data', function (d) { if (open) c.enqueue(new Uint8Array(d)); }); res.on('end', function () { if (open) { open = false; c.close(); } }); res.on('error', function (er) { if (open) { open = false; c.error(er); } }); },
              cancel: function () { open = false; res.destroy(); },
            });
            return web;
          },
          text: function () { return whole().then(function (b) { return b.toString('utf8'); }); },
          arrayBuffer: function () { return whole().then(function (b) { return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); }); },
        });
      });
      req.on('error', function (er) { reject(o.signal && o.signal.aborted ? aborted() : new TypeError('fetch failed', { cause: er })); });
      if (o.signal) o.signal.addEventListener('abort', function () { req.destroy(aborted()); }, { once: true });
      req.end(o.body === undefined ? undefined : o.body);
    });
  }
  function link() { return isBrowser() && self.transport && typeof self.transport === 'object' ? self.transport : null; }
  function post(verb, args, how) {
    var l = link();
    if (l && typeof l.ask === 'function') return Promise.resolve(l.ask(verb, args || {}));
    if (isNode() && !port()) return Promise.reject(noNode());
    var payload = { call: String(verb), args: args || {} };
    var headers = { 'Content-Type': 'application/json' };
    Object.keys((how && how.headers) || {}).forEach(function (k) { headers[k] = how.headers[k]; });
    var init = { method: 'POST', headers: headers, body: JSON.stringify(payload), signal: (how && how.signal) || undefined };
    var asked = isNode() ? nodeAsk(door() + '/spirit', init) : fetch(door() + '/spirit', init);
    if (how && how.stream) return asked;
    return asked.then(function (r) { return r.text().then(function (x) { return { status: r.status, text: x, body: parse(x) }; }); });
  }
  function get(path) {
    var p = String(path || '').replace(/^\/+/, '');
    var l = link();
    if (l && typeof l.file === 'function') return Promise.resolve(l.file(p, function () {})).then(function (r) { return { status: r.status, type: r.type || '', bytes: r.bytes }; });
    if (isNode() && !port()) return Promise.reject(noNode());
    return (isNode() ? nodeAsk(door() + '/' + p) : fetch(door() + '/' + p)).then(function (r) {
      return r.arrayBuffer().then(function (b) { return { status: r.status, type: (r.headers && r.headers.get('Content-Type')) || '', bytes: new Uint8Array(b) }; });
    });
  }
  function text(bytes) {
    return new TextDecoder().decode(bytes);
  }

  function saidWhy(r, status) {
    var b = (r && r.body) || {};
    if (b.error) return String(b.error);
    var t = r && typeof r.text === 'string' ? r.text.trim() : '';
    if (t && !/^[{[]/.test(t)) return t.split('\n')[0].slice(0, 200);
    return String(b.code || ('the node answered ' + status));
  }

  function member(ask, getFile, fam, def) {
    var out = {};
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
      return typesReady([spec, (def.replies || {})[verb]]).then(function () {
        var bad = checkArgs(name, spec, args);
        if (bad) throw bad;
        var send = function () { return ask(name, args || {}); };
        return isSearch(verb) ? serialized(verb, args, send) : send();
      }).then(function (r) {
        var status = r && r.status;
        if (status >= 200 && status < 300) {
          var got = r.body !== undefined && r.body !== null ? r.body : {};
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
      var named = def.functions && def.functions[verb];
      if (named) { out[named] = function (args) { return call(verb, args); }; return; }
      out[verb] = function (args) { return call(verb, args); };
      var camel = verb.replace(/\.([a-zA-Z0-9])/g, function (m, c) { return c.toUpperCase(); });
      if (camel !== verb && !(camel in out)) out[camel] = out[verb];
    });
    if (!('verb' in out)) {
      out.verb = function (which) {
        var w = typeof which === 'string' ? which : (which && typeof which.which === 'string' ? which.which : '');
        var args = { branch: fam, which: w };
        return typesReady([SPIRIT_VERBS.verb, SPIRIT_REPLIES.verb]).then(function () {
          var bad = SPIRIT_VERBS.verb ? checkArgs('spirit.verb', SPIRIT_VERBS.verb, args) : null;
          if (bad) throw bad;
          return ask('spirit.verb', args);
        }).then(function (r) {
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
    ['debug', 'listener', 'remote', 'subscribe', 'unsubscribe'].forEach(function (verb) {
      if (out[verb]) return;
      out[verb] = function (args) {
        var a = args || {};
        return Promise.resolve(requireScript('spirit/server/app/verbs/script.js')).then(function (built) {
          return typesReady(built.verbs[verb]).then(function () { return built; });
        }).then(function (built) {
          var bad = checkArgs(fam + '.' + verb, built.verbs[verb], a);
          if (bad) throw bad;
          return Promise.resolve(ask(fam + '.' + verb, a)).then(function (r) {
            if (r && r.status >= 200 && r.status < 300) return r.body !== undefined && r.body !== null ? r.body : {};
            var b = (r && r.body) || {};
            throw refusal(String(b.code || 'refused'), saidWhy(r, r && r.status), { status: r && r.status, body: b });
          });
        });
      };
    });
    if (typeof def.names === 'function') {
      var extra = def.names(call, { file: function (p) { return getFile(p); }, text: text, refusal: refusal, check: checkArgs });
      Object.keys(extra || {}).forEach(function (k) { if (!(k in out)) out[k] = extra[k]; });
    }
    return out;
  }
  var interfaceDefs = Object.create(null);
  var scriptDefs = Object.create(null);
  var SPIRIT_BRANCH = 'spirit';
  var SPIRIT_PATH = 'spirit/script.js';
  var SPIRIT_VERB_NAMES = ['card', 'debug', 'set.name', 'set.description', 'rotate.cipher', 'publish', 'subscribe', 'branch', 'verb'];
  var SPIRIT_VERBS = {};
  self.verbs = SPIRIT_VERBS;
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
      var p = pathOf[fam];
      if (!p || !nodeFiles().statFile(p)) return Promise.reject(refusal('no-interface', 'no interface for the branch ' + fam));
      try { return Promise.resolve(nodeScript(p)); } catch (e) { return Promise.reject(e); }
    }
    if (scriptDefs[fam]) return Promise.resolve(scriptDefs[fam]);
    var own = pathOf[fam] || appParts(slashedPath(fam)).script;
    return Promise.resolve(requireScript(own)).then(function () {
      if (!scriptDefs[fam]) throw refusal('no-interface', 'no interface for the branch ' + fam);
      return scriptDefs[fam];
    }, function () { throw refusal('no-interface', 'no interface for the branch ' + fam); });
  }
  function nodeHalf(def) {
    if (!isNode() || !def || typeof def.node !== 'string') return null;
    var half = null;
    try { half = nodeScript(def.node); } catch (e) { half = null; }
    return half && typeof half.answer === 'function' ? half : null;
  }
  function bindOn(ask, getFile, fam, own) {
    return ownInterface(fam).then(function (def) {
      if (def) interfaceDefs[fam] = def;
      if (!def || !def.verbs) throw refusal('no-interface', 'the interface of ' + fam + ' names no verbs');
      var half = own ? nodeHalf(def) : null;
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
  var asking = {};
  var bound = {};
  var members = Object.create(null);
  var pathOf = Object.create(null);
  function apiPathOf(fam) { return pathOf[fam]; }
  function carried(fam, m) {
    if (fam === SPIRIT_BRANCH) {
      var own = {};
      Object.keys(SPIRIT_DEF).forEach(function (k) { own[k] = SPIRIT_DEF[k]; });
      Object.keys(m).forEach(function (k) { if (!(k in own)) own[k] = m[k]; });
      markPath(own, SPIRIT_PATH);
      try { Object.defineProperty(own, 'client', { enumerable: false, configurable: true, get: function () { return placedAt('spirit/client/script.js'); } }); } catch (e) {  }
      return own;
    }
    var p = apiPathOf(fam);
    var def = interfaceDefs[fam] || null;
    if (!p || !def || typeof def !== 'object') return m;
    var api = {};
    Object.keys(def).forEach(function (k) { api[k] = def[k]; });
    Object.keys(m).forEach(function (k) { if (!(k in api)) api[k] = m[k]; });
    markPath(api, p);
    standAt(required, p, api);
    return api;
  }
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

  function branch() {
    return post('spirit.branch', {}).then(function (r) {
      if (r && r.status >= 200 && r.status < 300) return r.body || { branches: [] };
      throw refusal('refused', 'the node answered ' + (r && r.status), { status: r && r.status });
    });
  }
  function callOutcome(c) {
    return Promise.resolve(c).then(function (body) { return { status: 200, body: body }; },
      function (e) {
        var local = e && !e.status && ['no-such-argument', 'bad-request', 'no-such-verb'].indexOf(e.code) !== -1;
        return { status: (e && e.status) || (local ? 400 : 0), body: (e && e.body) || (local ? { ok: false, code: e.code, error: e.message } : null) };
      });
  }

  function nodeLoad(p) { return withVerbFiles(require(NODE_PATH.join(RUN_ROOT, p)), p); }
  function verbTable(names, dir, read) {
    var table = {};
    var replies = {};
    for (var i = 0; i < names.length; i += 1) {
      var v = String(names[i]);
      var at = dir + '/' + v + '.json';
      var o = parse(read(at));
      if (!isPlain(o) || !(isPlain(o.request) || typeof o.request === 'string')) throw refusal('no-verb-file', at + ' holds no request');
      table[v] = o.request;
      if (Object.prototype.hasOwnProperty.call(o, 'reply')) replies[v] = o.reply;
    }
    return { verbs: table, replies: replies };
  }
  function verbDir(p) { return String(p).slice(0, String(p).lastIndexOf('/')); }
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
  function typePathsIn(x, out) {
    if (typeof x === 'string') {
      var bare = x.charAt(x.length - 1) === '?' ? x.slice(0, -1) : x;
      if (/^spirit\/(?:[A-Za-z0-9]+\/)*type\/[A-Za-z0-9\/]+\/script\.js$/.test(bare)) out.push(bare);
    } else if (Array.isArray(x)) x.forEach(function (y) { typePathsIn(y, out); });
    else if (isPlain(x)) Object.keys(x).forEach(function (k) { typePathsIn(x[k], out); });
    return out;
  }
  var typesAsked = Object.create(null);
  function typesReady(x) {
    if (isNode()) return Promise.resolve();
    return Promise.all(typePathsIn(x, []).map(function (q) { return typeLoaded(q, []); })).then(function () {});
  }
  function typeLoaded(q, chain) {
    if (chain.indexOf(q) !== -1) return Promise.resolve();
    if (!typesAsked[q]) {
      var mine = chain.concat([q]);
      typesAsked[q] = Promise.resolve().then(function () { return self.requireScript(q); }).then(function (m) {
        if (!m || !isPlain(m.members)) return null;
        return Promise.all(typePathsIn(m.members, []).map(function (r) { return typeLoaded(r, mine); }));
      }, function () { delete typesAsked[q]; return null; });
    }
    return typesAsked[q];
  }
  function nodeFiles() { return nodeScript('spirit/fs/fileSystem/script.js'); }
  var PATH_SCRIPT = 'spirit/path/script.js';
  function nodeScript(p) {
    var at = placedAt(p);
    if (at && at._spiritPath === p) { if (at instanceof Error) throw at; return at; }
    var mod = null;
    try {
      if (!NODE_FS.existsSync(NODE_PATH.join(RUN_ROOT, p))) throw refusal('not-found', p + ' is not there');
      var was = root.spirit;
      var win = root.window && typeof root.window === 'object' ? root.window : null;
      var wasWin = win ? win.spirit : undefined;
      root.spirit = self;
      if (win) win.spirit = self;
      try { mod = nodeLoad(p); } finally { if (root.spirit === self) root.spirit = was; if (win && win.spirit === self) win.spirit = wasWin; }
      if (!placeable(mod)) throw refusal('not-placeable', p + ' exposes ' + typeof mod + ': a script exposes an object');
    } catch (e) { throw isSuitePath(p) ? notLoaded(p, e) : standsFailed(p, e); }
    if (isSuitePath(p)) return mod;
    markPath(mod, p);
    placeAt(required, p, mod);
    return mod;
  }
  function isSuitePath(p) {
    return p !== PATH_SCRIPT && nodeScript(PATH_SCRIPT).isSuite(p);
  }
  function notLoaded(p, e) {
    if (e instanceof Error && e._spiritPath === p) return e;
    var why = String((e && e.message) || e);
    return refusal((e && e.code) || 'not-loaded', why.indexOf(p + ' could not be loaded: ') === 0 ? why : p + ' could not be loaded: ' + why);
  }
  function standsFailed(p, e) {
    var err = markPath(notLoaded(p, e), p);
    placeAt(required, p, err);
    return err;
  }
  function asValue(p, answer) {
    return Promise.resolve(answer).then(null, function (e) { return notLoaded(p, e); });
  }
  var requiredOnce = Object.create(null);
  var collecting = null;
  function loadedByTag(p) {
    try { return !!(typeof document !== 'undefined' && document.querySelector && document.querySelector('script[src="/' + p + '"]')); } catch (e) { return false; }
  }
  function parsed() {
    if (typeof document === 'undefined' || document.readyState !== 'loading') return Promise.resolve();
    return new Promise(function (resolve) { document.addEventListener('DOMContentLoaded', function () { resolve(); }, { once: true }); });
  }
  var required = Object.create(null);
  required.spirit = self;
  var holders = typeof WeakSet === 'function' ? new WeakSet() : null;
  function isHolder(o) { return !!(holders && o && typeof o === 'object' && holders.has(o)); }
  function holder() { var h = {}; if (holders) holders.add(h); return h; }
  function own(o, k) { return o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }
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
  function branchNameOf(p) {
    if (p === 'spirit/server/app/verbs/script.js') return '';
    var m = /^(spirit\/.+)\/script\.js$/.exec(p);
    return m ? dottedPath(m[1]) : '';
  }
  function isInterface(v) { return !!v && typeof v === 'object' && !!v.verbs && typeof v.verbs === 'object' && !v.verbs._spiritPath; }
  function nodeBranchName(p) {
    var name = branchNameOf(p);
    if (!name || !isNode()) return '';
    var at = placedAt(p);
    var mod = null;
    if (at && at._spiritPath === p && !(at instanceof Error)) mod = at;
    else {
      if (!nodeFiles().statFile(p)) return '';
      try { mod = nodeScript(p); } catch (e) { return ''; }
    }
    return isInterface(mod) ? name : '';
  }
  var branchFolder = Object.create(null);
  var STORE = null;
  var LIMITS = null;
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
      branchFolder[dir] = post('spirit.fs.stat', { path: dir + '/client/script.js' }).then(function (r) {
        var b = r && r.status !== undefined ? r.body : r;
        return !!b && typeof b.size === 'number';
      }, function () { return false; });
    }
    return branchFolder[dir];
  }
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
          var outer = collecting;
          collecting = null;
          try { Promise.resolve(requireScript(pp)).then(null, function () { connected(pp); }); } catch (e) { connected(pp); } finally { collecting = outer; }
          return connectOf(pp);
        });
      }(parts.slice(0, i).join('/')));
    }
    return chain;
  }
  function requireScript(path, key, how) {
    var p = String(path == null ? '' : path);
    if (p.indexOf('spirit/') !== 0 || isRelativePath(p)) return refusal('bad-request', p + ' is no full spirit path: a script is named by its path from the run folder, starting spirit/, with no . or .. step');
    if (p === SPIRIT_PATH) {
      pathOf[SPIRIT_BRANCH] = SPIRIT_PATH;
      if (key) return asValue(p, bindPeer(key, SPIRIT_BRANCH, how));
      if (bound[SPIRIT_BRANCH]) return members[SPIRIT_BRANCH];
      var bindsSpirit = asValue(p, bindOwn(SPIRIT_BRANCH));
      if (collecting) collecting.push(bindsSpirit);
      return bindsSpirit;
    }
    if (p && p.slice(p.lastIndexOf('/') + 1).indexOf('.') === -1) {
      var asked = isNode() ? Promise.resolve(isBranchPath(p, function (q) { return !!nodeFiles().statFile(q); })) : isBranchFolder(p);
      var both = asked.then(function (yes) {
        if (!yes) throw refusal('not-found', p + ' is no branch');
        var parts = branchParts(p);
        return Promise.all([requireScript(parts[0], key, how), requireScript(parts[1])]).then(function (r) { return r[1] instanceof Error && !(r[0] instanceof Error) ? r[1] : r[0]; });
      });
      both = asValue(p, both);
      if (collecting) collecting.push(both);
      return both;
    }
    if (isNode()) {
      try { nodeScript(p); } catch (e) { return notLoaded(p, e); }
    }
    var fam = nodeBranchName(p);
    if (fam && key) { pathOf[fam] = pathOf[fam] || p; return asValue(p, bindPeer(key, fam, how)); }
    if (fam) {
      pathOf[fam] = pathOf[fam] || p;
      if (bound[fam]) return members[fam];
      var bindsTo = asValue(p, bindOwn(fam).then(function (m) { if (m && required !== m) standAt(required, p, m); return m; }));
      if (collecting) collecting.push(bindsTo);
      return bindsTo;
    }
    if (isNode()) return nodeScript(p);
    var stands = placedAt(p);
    if (stands && stands._spiritPath === p && !requiredOnce[p]) {
      if (stands instanceof Error) return stands;
      var bn = branchNameOf(p);
      if (!bn || pathOf[bn] !== p) return stands;
      if (key) return asValue(p, bindPeer(key, bn, how));
      if (bound[bn]) return members[bn];
      var rebinds = asValue(p, bindOwn(bn).then(function (own) { if (own && required !== own) standAt(required, p, own); return own; }));
      if (collecting) collecting.push(rebinds);
      return rebinds;
    }
    if (requiredOnce[p]) {
      var once = requiredOnce[p];
      var again = asValue(p, once.then(function (m) {
        if (m instanceof Error) return m;
        var n = branchNameOf(p);
        if (!n || pathOf[n] !== p) return m;
        if (key) return bindPeer(key, n, how);
        return bindOwn(n).then(function (own) { if (own && required !== own) standAt(required, p, own); return own; });
      }));
      if (collecting) collecting.push(again);
      return again;
    }
    if (loadedByTag(p)) { connected(p); return markPath(keptAt(p), p); }
    var answer = parentsFirst(p).then(function () { return get(p); }).then(function (r) {
      if (!r || r.status !== 200) throw refusal('not-found', p + ' answered ' + (r && r.status));
      var outer = collecting;
      var tree = collecting = [];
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
      var named = box && box.set && isInterface(box.exports) ? branchNameOf(p) : '';
      if (named) {
        pathOf[named] = pathOf[named] || p;
        if (key) { connected(p); return Promise.all(tree).then(function () { return bindPeer(key, named, how); }); }
        scriptDefs[named] = box.exports;
        var binds = bindOwn(named).then(function (m) { if (m && required !== m) standAt(required, p, m); return m; });
        binds.then(function () { connected(p); }, function () { connected(p); });
        return Promise.all(tree).then(function () { return binds; });
      }
      connected(p);
      return Promise.all(tree).then(function () { return markPath(box && box.set ? box.exports : keptAt(p), p); });
    }).then(null, function (e) {
      connected(p);
      return placedAt(p) && placedAt(p)._spiritPath === p ? notLoaded(p, e) : standsFailed(p, e);
    });
    requiredOnce[p] = answer;
    answer.then(function () { if (requiredOnce[p] === answer) delete requiredOnce[p]; });
    if (collecting) collecting.push(answer);
    return answer;
  }

  function markPath(obj, p) {
    if (obj && (typeof obj === 'object' || typeof obj === 'function') && obj._spiritPath !== p) {
      try { Object.defineProperty(obj, '_spiritPath', { value: p, enumerable: false, configurable: true, writable: true }); } catch (e) {  }
    }
    return obj;
  }
  function runPathOf(p) {
    var s = String(p == null ? '' : p);
    if (isNode()) {
      if (NODE_PATH.isAbsolute(s)) s = NODE_PATH.relative(RUN_ROOT, s);
    }
    return s.split('\\').join('/').replace(/^\/+/, '');
  }
  function appPath(elementPath) {
    var p = runPathOf(elementPath);
    var loaded = Promise.resolve(requireScript('spirit/fs/script.js')).then(null, function () {  });
    return loaded.then(function () {
      var fsData = fsClient();
      if (!fsData) return '';
      return new Promise(function (resolve) {
        if (fsData.ready()) { resolve(); return; }
        var release = fsData.watch(function () { if (fsData.ready()) { if (typeof release === 'function') release(); resolve(); } });
        if (fsData.ready()) { if (typeof release === 'function') release(); resolve(); }
      }).then(function () {
        for (var dir = p.slice(0, p.lastIndexOf('/')); dir; dir = dir.slice(0, Math.max(0, dir.lastIndexOf('/')))) {
          var row = fsData.file(dir);
          if (row && row.app === true) return dottedPath(dir);
        }
        return '';
      });
    });
  }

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

  var VERSION = '0.0.1';
  var DEFAULT_SPIRIT_PORT = 65432;
  var DEBUG = false;
  function debugLog(on) { if (typeof on === 'boolean') DEBUG = on && !(isNode() && process.argv.indexOf('--no-debug') !== -1); return DEBUG; }

  var B26_DIGITS = 'zabcdefghijklmnopqrstuvwxy';
  var B26_LIMIT = Math.floor(Number.MAX_SAFE_INTEGER / 26);
  var B26_LAST = Number.MAX_SAFE_INTEGER - B26_LIMIT * 26;
  function numberToBase26(n) {
    if (typeof n !== 'number' || !isFinite(n) || n < 0 || n > Number.MAX_SAFE_INTEGER || Math.floor(n) !== n) return null;
    if (n === 0) return 'z';
    var out = '';
    while (n > 0) { var r = n % 26; out = B26_DIGITS.charAt(r) + out; n = (n - r) / 26; }
    return out;
  }
  function base26ToNumber(text) {
    if (typeof text !== 'string' || !/^[a-z]+$/.test(text)) return null;
    if (text.charAt(0) === 'z') return text === 'z' ? 0 : null;
    var v = 0;
    for (var i = 0; i < text.length; i += 1) {
      var d = B26_DIGITS.indexOf(text.charAt(i));
      if (v > B26_LIMIT || (v === B26_LIMIT && d > B26_LAST)) return null;
      v = v * 26 + d;
    }
    return v;
  }
  function jsonPathError(code, why) { var e = new Error(why); e.code = code; return e; }
  function jsonPathFile(steps) {
    for (var k = 1; k < steps.length; k += 1) {
      if (steps[k] !== 'json') continue;
      var dir = RUN_ROOT;
      for (var p = 0; p < k; p += 1) {
        var file = NODE_PATH.join(dir, steps.slice(p, k).join('.') + '.json');
        if (NODE_FS.existsSync(file) && NODE_FS.statSync(file).isFile()) return { file: file, rest: steps.slice(k + 1) };
        dir = NODE_PATH.join(dir, steps[p]);
        if (!NODE_FS.existsSync(dir)) break;
      }
    }
    return null;
  }
  function jsonPath(route) {
    if (!isNode() || typeof route !== 'string') return undefined;
    var routeType = self.requireScript('spirit/type/string/route/script.js');
    var valid = false;
    try { valid = routeType.isValid(route) === true; } catch (e) { valid = false; }
    if (!valid) return undefined;
    var steps = route.split('.');
    if (steps[0] !== 'spirit') return undefined;
    var found = jsonPathFile(steps);
    if (!found) throw jsonPathError('not-found', 'no json file for ' + route);
    var value;
    try { value = JSON.parse(NODE_FS.readFileSync(found.file, 'utf8')); } catch (e) { throw jsonPathError('invalid-json', 'the json file of ' + route + ' does not parse'); }
    for (var i = 0; i < found.rest.length; i += 1) {
      var step = found.rest[i];
      var next = undefined;
      if (Array.isArray(value)) next = value.find(function (item) { return !!item && typeof item === 'object' && item.id === step; });
      else if (value && typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, step)) next = value[step];
      if (next === undefined) throw jsonPathError('not-found', 'nothing at ' + route);
      value = next;
    }
    return value;
  }

  self.isNode = isNode;
  self.isBrowser = isBrowser;
  self.isLoopback = isLoopback;
  self.logError = logError;
  self.formatBytes = formatBytes;
  self.formatTime = formatTime;
  self.escapeHtml = escapeHtml;
  self.normalizeString = normalizeString;
  self.normalizeParagraph = normalizeParagraph;
  self.numberToBase26 = numberToBase26;
  self.base26ToNumber = base26ToNumber;
  self.jsonPath = jsonPath;
  self.statePath = statePath;
  self.runRoot = RUN_ROOT;
  self.dottedPath = dottedPath;
  self.slashedPath = slashedPath;
  self.isBranchPath = isBranchPath;
  self.isAppPath = isAppPath;
  self.appParts = appParts;
  self.childPath = function (dotted, name) { return String(dotted == null ? '' : dotted) + '.' + String(name == null ? '' : name); };
  self.verbNamesOf = function (scriptPath) {
    try {
      var v = nodeScript(String(scriptPath)).verbs;
      return Array.isArray(v) ? v.slice() : Object.keys(v || {});
    } catch (e) { return []; }
  };
  self.checkArgs = checkArgs;
  self.checkRefusal = function (bad) {
    var body = { ok: false, code: String((bad && bad.code) || 'bad-request'), error: String((bad && bad.message) || 'bad-request') };
    if (bad && bad.argument !== undefined) body.argument = bad.argument;
    return { status: body.code === 'bad-reply' ? 500 : 400, body: body };
  };
  self.checkReply = checkReply;
  self.ruleNames = Object.keys(RULES);
  self.callOutcome = callOutcome;
  self.branch = branch;
  self.requireScript = requireScript;
  self.appPath = appPath;

  self.MIME_TYPES = MIME_TYPES;
  self.VERSION = VERSION;
  self.DEFAULT_SPIRIT_PORT = DEFAULT_SPIRIT_PORT;
  self.debugLog = debugLog;
  self.IS_RELAY = false;

  var streamSubs = [];
  var streamHandle = null;
  var streamUp = false;
  var streamWaiting = false;
  var streamJobs = new Map();
  function tellStream(name, arg) {
    streamSubs.slice().forEach(function (h) {
      if (typeof h[name] === 'function') { try { h[name](arg); } catch (e) {  } }
    });
  }

  var SILENT_MS = 5000;
  var RETRY_MAX_MS = 1000;
  function readStream(o) {
    var stopped = false;
    var now = null;
    var last = 0;
    var up = false;
    var stood = false;
    var told = false;
    var retry = null;
    var gap = 0;
    var every = typeof root.setInterval === 'function' ? root.setInterval.bind(root) : (typeof setInterval === 'function' ? setInterval : null);
    var check = every ? every(function () { if (!stopped && now && Date.now() - last >= SILENT_MS) end(now, 0, 'no bytes came for ' + SILENT_MS / 1000 + ' s'); }, 1000) : null;
    if (check && typeof check.unref === 'function') check.unref();
    function say(name, arg) { if (typeof o[name] === 'function') { try { o[name](arg); } catch (e) {  } } }
    function end(t, wait, why) {
      if (t !== now) return;
      now = null;
      try { if (t.ctrl) t.ctrl.abort(); } catch (e) {  }
      if (t.reader) { try { t.reader.cancel().catch(function () {  }); } catch (e) {  } }
      if (up || !told) { told = true; say('onDown', why || 'the stream ended'); }
      up = false;
      if (stopped) return;
      var after = wait == null ? gap : wait;
      if (wait == null) gap = gap ? Math.min(gap * 1.5, RETRY_MAX_MS) : 1;
      retry = setTimeout(function () { retry = null; open(); }, after);
    }
    function units(t) {
      var sep = o.lines ? '\n' : '\n\n';
      var dec = new TextDecoder();
      var buf = '';
      var chain = Promise.resolve();
      function hand(u) {
        if (!o.lines) { try { o.unit(u); } catch (e) {  } return; }
        chain = chain.then(function () { return o.unit(u); }).then(null, function () {  });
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
              if (u) { if (t.ok) gap = 0; hand(u); }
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
        return typeof o.url === 'function' ? (isNode() ? nodeAsk(o.url(), { signal: signal }) : fetch(o.url(), { credentials: 'same-origin', signal: signal })) : o.open(signal);
      }).then(function (r) {
        if (t !== now) { try { if (r && r.body) r.body.cancel(); } catch (e) {  } return; }
        if (!r || !r.body || (!r.ok && !o.any)) throw refusal('no-stream', 'the stream was answered ' + (r && r.status));
        t.reader = r.body.getReader();
        t.ok = !!r.ok;
        last = Date.now();
        up = true;
        told = false;
        say('onUp', stood);
        stood = true;
        return units(t);
      }).then(function () { end(t, null, 'the stream was ended from the other side'); }, function (e) { end(t, null, (e && e.message) || 'the stream failed'); });
    }
    open();
    return {
      stop: function () {
        stopped = true;
        if (check) { if (typeof root.clearInterval === 'function') root.clearInterval(check); else clearInterval(check); }
        if (retry) { clearTimeout(retry); retry = null; }
        var t = now;
        now = null;
        if (t) { try { if (t.ctrl) t.ctrl.abort(); } catch (e) {  } if (t.reader) { try { t.reader.cancel().catch(function () {  }); } catch (e) {  } } }
      },
      again: function (ms) { if (stopped) return; if (now) end(now, ms, 'the stream was asked for again'); else if (!retry) retry = setTimeout(function () { retry = null; open(); }, ms || 0); },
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
      if (data && data.id && !(data.alive === true && Object.keys(data).length === 2)) streamJobs.set(data.id, data);
      tellStream('onUpdate', data);
    } else if (kind === 'job-deleted') {
      streamJobs.delete(data);
      tellStream('onDelete', data);
    } else if (kind === 'packet') tellStream('onPacket', data);
    else if (kind === 'relay-event') tellStream('onRelayEvent', data);
    else if (kind === 'spirit.peer') tellStream('onPeerStatus', data);
    else if (kind === 'contact.rename') tellStream('onContactRename', data);
  }
  function openStream() {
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
    var doc = root.document;
    if (!streamHandle && !streamWaiting) {
      if (doc && doc.readyState === 'loading') {
        streamWaiting = true;
        doc.addEventListener('DOMContentLoaded', function () { streamWaiting = false; if (streamSubs.length && !streamHandle) openStream(); });
      } else openStream();
    } else if (streamHandle && streamUp) {
      if (h.onSnapshot) { try { h.onSnapshot(Array.from(streamJobs.values())); } catch (e) {  } }
      if (h.onConnection) { try { h.onConnection(true); } catch (e) {  } }
    }
    return function unsubscribe() {
      streamSubs = streamSubs.filter(function (x) { return x !== h; });
      if (!streamSubs.length && streamHandle) { var s = streamHandle; streamHandle = null; streamUp = false; s.stop(); }
    };
  }
  self.eventStream = { subscribe: subscribeEvents };

  if (isNode()) {
    var facts = {};
    try { var at = process.argv.indexOf('--node'); facts = at !== -1 ? (JSON.parse(String(process.argv[at + 1] || '')) || {}) : {}; } catch (e) { facts = {}; }
    var str = function (v) { return typeof v === 'string' ? v : ''; };
    self.nodeFacts = { port: port(), name: str(facts.name), key: str(facts.publicKey), ownerKey: str(facts.ownerKey) };

    self.eventStream.publish = function (obj) { return PROCESS_JOB.publish(obj); };

    var packet = null;
    self.peerPost = function (peer, app, body, how) {
      var o = how && typeof how === 'object' ? how : {};
      if (!port()) return Promise.resolve({ ok: false, code: 'not-posted', error: 'no node: spirit/state/environment.json names no port' });
      var peerClient = requireScript('spirit/peer/client/script.js');
      if (!packet) packet = requireScript('spirit/peer/packet/script.js');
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
          var timer = setTimeout(function () { finish({ ok: false, code: 'no-answer', error: 'no answer within the client\'s ' + (peerClient.LIFE_MAX_MS / 60000) + ' minutes' }); }, peerClient.LIFE_MAX_MS);
          var done = false;
          function finish(v) {
            if (done) return;
            done = true;
            if (want) peerClient.close(want);
            clearTimeout(timer);
            reader.cancel().catch(function () {  });
            resolve(v);
          }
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
          if (Number(o.patienceMs) > 0) args.patienceMs = Number(o.patienceMs);
          peerClient.post(args, function (a) { return post('spirit.peer.post', a); }).then(function (res) {
            var b = res && res.body;
            if (done) { if (b && b.hash) peerClient.close(b.hash); return; }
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
    module.exports = self;
    STORE = requireScript('spirit/client/script.js');
    LIMITS = requireScript('spirit/limits/script.js');
    PROCESS_JOB = requireScript('spirit/job/processjob/script.js');
    return;
  }

  self.peerPost = function (peer, app, body, how) {
    var whole = !!(how && how.answer === true);
    var P = null;
    return Promise.resolve(requireScript('spirit/limits/script.js')).then(function () { return requireScript('spirit/peer/packet/script.js'); }).then(function (got) {
      P = got;
      var made = P.encode(app, body);
      if (!made || !made.ok) return whole ? { ok: false, body: null, card: null, from: '', error: (made && made.error) || 'the ask could not be encoded' }
        : { ok: false, code: 'not-posted', error: (made && made.error) || 'the ask could not be encoded' };
      return Promise.resolve(requireScript('spirit/peer/client/script.js')).then(function (peerClient) {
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
          onPeerStatus: function (ev) {
            if (!ev || !ev.hash || !isEnd(ev)) return;
            if (!want) { earlyEnds.push(ev); return; }
            if (ev.hash === want) endedWith(ev);
          },
        });
        function unclock(x) { if (typeof clearTimeout === 'function') clearTimeout(x); }
        function clocked(x) { if (x && typeof x.unref === 'function') x.unref(); return x; }
        function done(v) { try { off(); } catch (e) {  } if (want) peerClient.close(want); return v; }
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
  var readyNow = null;
  if (isBrowser()) self.readyPromise = new Promise(function (resolve) { readyNow = resolve; });
  self.startPage = function () {
    if (started) return started;
    started = Promise.resolve().then(function () {
      return parsed().then(function () { return requireScript('spirit/client/script.js'); }).then(function (st) { STORE = st instanceof Error ? null : st || null; return requireScript('spirit/limits/script.js'); }).then(function (l) { LIMITS = l instanceof Error ? null : l || null; }, function () {  });
    }).then(function () {
      return Promise.resolve(requireScript(SPIRIT_PATH)).then(function (n) { return n.card(); }).then(function (c) {
        var key = c && typeof c.publicKey === 'string' ? c.publicKey : '';
        if (!key) return;
        (self.nodeFacts = self.nodeFacts && typeof self.nodeFacts === 'object' ? self.nodeFacts : {}).key = key;
      }, function () {  });
    }).then(function () { return self; });
    if (readyNow) readyNow(started);
    self.readyPromise = started;
    return started;
  };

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
      state: function () { return relayCall('face.state'); },
      login: function (text) { return relayCall('face.login', { text: String(text == null ? '' : text) }); },
      logout: function () { return relayCall('face.logout'); },
    };
  }

  var faceLink = { sealed: false, key: null, node: null, downs: [] };
  function linkText(bytes) { return new TextDecoder().decode(bytes); }
  function linkLines(t) { return String(t || '').split('\n').filter(Boolean); }
  function randomId() {
    var idBytes = new Uint8Array(12);
    root.crypto.getRandomValues(idBytes);
    return Array.prototype.map.call(idBytes, function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
  }
  function faceCall(x) { return fetch('/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: '{"call":"spirit.relay.face.call","args":{"request":' + JSON.stringify(x) + '}}' }); }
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
  function linkDown(why) { faceLink.downs.slice().forEach(function (fn) { try { fn(why); } catch (e) {  } }); }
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
  function linkCall(request) {
    var sending = faceLink.sealed
      ? SEAL.seal(faceLink.node.sealKey, faceLink.key.publicKey, faceLink.node.publicKey, JSON.stringify(request)).then(function (s) { s.k = faceLink.key.publicKey; return s; })
      : Promise.resolve(request);
    return sending.then(function (body) { return postCall(JSON.stringify(body)); }).then(function (r) {
      if (r.status === 503 || r.status === 504) linkDown('a call to the home node was answered ' + r.status);
      if (!faceLink.sealed || r.status !== 200) {
        return r.arrayBuffer().then(function (b) { return { status: r.status, type: r.headers.get('Content-Type') || '', bytes: new Uint8Array(b) }; });
      }
      return r.text().then(function (t) { return openAll(linkLines(t)); }).then(function (o) {
        return { status: (o.head && o.head.status) || 502, type: (o.head && o.head.type) || '', bytes: joined(o.parts) };
      });
    });
  }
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
  function linkAsk(verb, args) {
    if (String(verb) === 'spirit.fs.save' && args && typeof args.content === 'string' && new TextEncoder().encode(args.content).length > UPLOAD_PART) {
      return uploadSave(args).then(asAnswer);
    }
    return linkCall({ call: String(verb), args: args || {} }).then(asAnswer);
  }
  var SEAL = null;
  function makeLink() {
    return Promise.resolve(requireScript('spirit/shell/seal/script.js')).then(function (s) { SEAL = s instanceof Error ? null : s || null; return linkCall({ keys: 1 }); }).then(function (r) {
      var keys = null;
      try { keys = JSON.parse(linkText(r.bytes)); } catch (e) { keys = null; }
      if (r.status !== 200 || !keys || !keys.publicKey) throw refusal('no-home', 'the home node did not answer', { status: r.status });
      faceLink.node = { publicKey: keys.publicKey, sealKey: keys.sealKey || '' };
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

  var FACE = ['spirit/shell/boot/script.js'];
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
      var icon = root.document && root.document.querySelector('link[rel="icon"]');
      if (icon) icon.setAttribute('href', '/spirit/shell/ghost.svg');
      return boot(FACE);
    }
    return self.faceLogin.state().then(function (s) {
      self.faceState = { home: false, loggedIn: !!(s && s.loggedIn), name: String((s && s.face) || '') };
      if (s && s.face && root.document) root.document.title = String(s.face);
      if (!self.faceState.loggedIn) { drawLogin(''); return null; }
      return makeLink().then(function () { return boot(FACE); }, function (e) { if (root.document && root.document.body) root.document.body.textContent = 'The home node did not answer: ' + ((e && e.message) || e); return null; });
    }, function (e) { drawLogin('The relay did not answer: ' + ((e && e.message) || e)); return null; });
  }
  function placeable(v) { return !!v && typeof v === 'object'; }
  var boxes = 0;
  function injectBoxed(p, src) {
    if (/\.css$/.test(p) || !/\.js$/.test(p)) { inject(p, src); return null; }
    var id = 'b' + (boxes += 1);
    var start = {};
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
        markPath(keptAt(p), p);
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
