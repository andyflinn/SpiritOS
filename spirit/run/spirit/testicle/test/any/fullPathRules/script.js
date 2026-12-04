'use strict';
// spirit/run/spirit/testicle/test/any/fullPathRules/script.js
// A RULE MODULE OF THE GENERAL TEST: every path written out whole (goal/G49.13), in a requireScript, a branch, a type file,
// a state path, an app's path, the face's own.
// goal/G49.27 (the box, Andy's Go: "the general file's seven parts ... each become such a module; generalRules is split
// further by topic"; "a new standard is a new folder, not a longer file"): its checks came from the one general rules
// module, the old general rules module (split into the rule modules with goal/G49.27), moved here unchanged in what they check and in their titles.
// Its runner is spirit/testicle/run/none/script.js. Its own test: ./test/script.js. A rule module hands out { appliesTo, resource, own, forbids, checks }:
//   appliesTo(scriptPath)      whether a path handed may be one this module judges (the runner asks it before checks)
//   resource                   'none' | 'node' | 'browser' | 'relay': what its checks stand on
//   own                        true when its checks change their node, which then is one of its own
//   forbids                    the names its checks look for, which the name rules skip in its own files (Andy: "All, cw's way")
//   checks(scriptPath, tools)  says its tests, each a test.run with its title; scriptPath '' judges every script it
//                              applies to. tools: { test, run, spirit, node, forbids }, the reporter, the run root judged, its
//                              spirit object, the run's one shared scratch node ({ node }) and every module's forbids by folder.
const SPIRIT = require('../../../../script.js');
// The code reader the module rules use (goal/G49.27: one codeOf, handed out by spirit/testicle/test/any/moduleRules/script.js).
const MODULE_RULES = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js');

function appliesTo(scriptPath) {
  // Every path: given no file, the tree is judged from git; given a file, nothing (its rules judge the tree).
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
// A MODULE'S OWN FORBIDDEN NAMES ARE NOT ITS FAULT (goal/G49.27; Andy: "All, cw's way"): a rule module names what it forbids,
// in its titles, its patterns and its comments. A name rule skips exactly the names a module hands out as forbids, and only
// in that module's own files (its script.js and its test/): each such name is blanked, its length kept, before the file is
// read; every other name in those files, and every other file, is judged as any product file. tools.forbids maps each
// module's folder (spirit/testicle/test/<rule>) to its forbids; the runner hands it.
const FORBIDS = tools.forbids || {};
function unforbidden(rel, text) {
  const r = String(rel || '').replace(/^spirit\/run\//, '');
  const own = Object.keys(FORBIDS).filter(function (dir) { return (require('path').posix.dirname(r) === dir && require('path').posix.basename(r) === 'script.js') || r.indexOf(dir + '/test/') === 0; })[0];
  if (!own) return text;
  let t = String(text);
  FORBIDS[own].forEach(function (n) { t = t.split(n).join(String(n).replace(/[^\n]/g, ' ')); });
  return t;
}
// THE TREE'S OWN RULES, GIVEN NO FILE (goal/G49.27: they stood at the top level of the old -general runner of spirit/test/,
// before and after its parts; they are this module's now, the first before its rules of a module and the second after).
// EVERY PATH WRITTEN OUT WHOLE, AND NO SHIM (goal/G49.13; Andy: "that's NOT acceptable. all your saying is that your hacking a fix to
// compensate for lazyness in properly requiring the fucking interface by it's motherfucking full path", "YOU FUCKING FIX THE CALLERS AND
// REMOVE THE MOTHERFUCKING SHIM"). Over the whole tree, from git: no product script joins a requireScript argument from pieces, and no
// server serves an address from another file, so the browser asks every file by its own path.
if (!String(ARGS[0] || '')) {
  const SH = { run: tools.run };
  const shFs = require('fs');
  const shPath = require('path');
  const productCode = function () {
    const vendored = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
    return require('child_process').execFileSync('git', ['ls-files', '--', '.'], { cwd: SH.run, encoding: 'utf8' }).split('\n').filter(Boolean)
      .filter(function (f) { return /\.js$/.test(f) && !/(^|\/)test\//.test(f) && !(vendored && vendored.holds(f)) && shFs.existsSync(shPath.join(SH.run, f)); });
  };
  // THE FUNCTIONS THAT MAKE A PATH FROM A NAME FOR EVERYBODY ARE THE JOB, NOT A BREAK (goal/G49.27; Andy: "the rules name
  // EXACTLY THOSE FUNCTIONS THAT ARE DOING THAT JOB FOR EVRYBODY"): in the spirit object, slashedPath, dottedPath and statePath,
  // and the loader's parentsFirst, which finds a script's parent folder's script.js. Their bodies, named here, are not judged;
  // everywhere else a path made from a name by hand is red, and the fix is to call one of them.
  // REQUIRESCRIPT IS ONE OF THEM (goal/G49.27, Andy accepted "slashedPath, dottedPath, statePath, requireScript" as the one place,
  // "parentsFirst is an internal function"): spirit.requireScript is self.requireScript = requireOne, so the body spared is
  // requireOne's, and parentsFirst is its internal part, spared with it. The trunk test (spirit/test/script.js) holds each to its job.
  // ISBRANCHPATH AND ISAPPPATH TOO (goal/G49.27, Andy: "spirit.isFuckingBranchPath(path) and spirit.isFuckingAppPath(path) and all
  // exeptions are kept to one sincle script"; cw's 3afdcc87a): what a branch's or an app's folder holds is named in their bodies alone.
  const PATH_FUNCTIONS = ['slashedPath', 'dottedPath', 'statePath', 'requireOne', 'parentsFirst', 'isBranchPath', 'isAppPath', 'branchParts', 'nodeLoad', 'appParts'];
  const withoutPathFunctions = function (t) {
    let out = t;
    PATH_FUNCTIONS.forEach(function (name) {
      const at = out.indexOf('function ' + name + '(');
      if (at === -1) return;
      let depth = 0, i = out.indexOf('{', at);
      for (; i < out.length; i++) { if (out[i] === '{') depth++; else if (out[i] === '}') { depth--; if (!depth) break; } }
      out = out.slice(0, at) + out.slice(at, i + 1).replace(/[^\n]/g, ' ') + out.slice(i + 1);
    });
    return out;
  };
  const codeText = function (f) {
    let t = '';
    try { t = shFs.readFileSync(shPath.join(SH.run, f), 'utf8'); } catch (e) { return ''; }
    if (f === 'spirit/script.js') t = withoutPathFunctions(t);
    return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  };
  // The arguments of a call whose '(' is at i, split at its top-level commas, each trimmed.
  const argsAt = function (c, i) {
    const out = [];
    let depth = 0, q = '', cur = '';
    for (let j = i + 1; j < c.length; j++) {
      const ch = c[j];
      if (q) { cur += ch; if (ch === '\\') { cur += c[++j] || ''; } else if (ch === q) q = ''; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { q = ch; cur += ch; continue; }
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      if (ch === ')' || ch === ']' || ch === '}') { if (depth === 0) { out.push(cur.trim()); return out; } depth--; }
      if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    return out;
  };
  // THE GLUE IN EVERY SPELLING (goal/G49.27, cw's find, agreed: the rules read one spelling of the glue): a path made from a
  // prefix and a name by +, by String.concat, by a template literal (${...} right after the prefix), by an array of pieces
  // joined with '/' (its leading strings making the prefix, a name after them), or by path.join or path.resolve of the prefix's
  // words and a name. prefix is written with its trailing slash, 'spirit/app/'; each spelling is judged for that prefix exactly.
  const isLiteral = function (a) { return /^(['"])[^'"]*\1$/.test(a) || /^`[^`$]*`$/.test(a); };
  const unquote = function (a) { return a.slice(1, -1); };
  const reEscape = function (s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); };
  // Pieces in order, strings first: true when the strings starting at some piece make the prefix's words exactly and the next
  // piece is a name, not a string.
  const piecesMake = function (pieces, prefix) {
    const words = prefix.replace(/\/$/, '');
    for (let i = 0; i < pieces.length; i++) {
      let made = '';
      for (let j = i; j < pieces.length && isLiteral(pieces[j]); j++) {
        made = made ? made + '/' + unquote(pieces[j]).replace(/^\/|\/$/g, '') : unquote(pieces[j]).replace(/\/$/, '');
        if (made === words && j + 1 < pieces.length && pieces[j + 1] && !isLiteral(pieces[j + 1])) return true;
      }
    }
    return false;
  };
  const gluedTo = function (c, prefix) {
    const lit = reEscape(prefix);
    const bare = reEscape(prefix.replace(/\/$/, ''));
    if (new RegExp('[\'"`]' + lit + '[\'"`]?\\s*\\+').test(c)) return true;
    if (new RegExp('[\'"`](?:' + lit + '|' + bare + ')[\'"`]\\s*\\.concat\\(').test(c)) return true;
    if (new RegExp('`(?:[^`]*[^\\w/.`])?' + lit + '\\$\\{').test(c)) return true;
    const arr = /\[([^\[\]]*)\]\s*\.(join\(\s*['"]\/['"]\s*\)|concat\()/g;
    let m;
    while ((m = arr.exec(c))) {
      const items = m[1].split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      if (/^join/.test(m[2]) ? piecesMake(items, prefix) : (items.length && items.every(isLiteral) && items.map(unquote).join('/') === prefix.replace(/\/$/, ''))) return true;
    }
    const call = /\bpath\.(?:posix\.)?(?:join|resolve)\s*\(/g;
    while ((m = call.exec(c))) { if (piecesMake(argsAt(c, m.index + m[0].length - 1), prefix)) return true; }
    return false;
  };
  // script.js put on a path held in a name, in every spelling: + 'script.js', [..., 'script.js'].join('/') with a name in it,
  // .concat('/script.js'), path.join or path.resolve ending in 'script.js', ${...} followed by script.js in a template.
  const scriptGlued = function (c) {
    if (/\+\s*['"]\/?script\.js['"]/.test(c) || /\$\{[^}]*\}\/?script\.js/.test(c)) return true;
    if (/\.concat\(\s*['"]\/?script\.js['"]/.test(c)) return true;
    if (/path\.(?:posix\.)?(?:join|resolve)\([^)]*,\s*['"]script\.js['"]\s*\)/.test(c)) return true;
    const arr = /\[([^\[\]]*)\]\s*\.join\(\s*['"]\/['"]\s*\)/g;
    let m;
    while ((m = arr.exec(c))) {
      const items = m[1].split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      if (items.length > 1 && /^['"]\/?script\.js['"]$/.test(items[items.length - 1]) && !items.every(isLiteral)) return true;
    }
    return false;
  };
  // An argument made of pieces, in any spelling: a string glued on by + or a template's ${...}, an array or a split joined
  // with '/' (a split path joined again with '/', .split(x).join('/'), only changes its separators and is whole), a
  // .concat(, or a path.join or path.resolve of two pieces or more (path.resolve(x) of one whole path only makes it absolute).
  const joinsPieces = function (a) {
    const re = /\bpath\.(?:posix\.)?(?:join|resolve)\s*\(/g;
    let m;
    while ((m = re.exec(a))) { if (argsAt(a, m.index + m[0].length - 1).filter(Boolean).length > 1) return true; }
    return false;
  };
  const gluedArg = function (a) {
    return /['"`]\s*\+|\+\s*['"`]|\$\{/.test(a) || /\.concat\(/.test(a) || joinsPieces(a) ||
      /\.join\(\s*['"]\/['"]\s*\)/.test(a.replace(/\.split\((?:[^()]|\([^()]*\))*\)\.join\(\s*['"]\/['"]\s*\)/g, '')) ||
      // A + at its top level, outside strings and calls: two names glued.
      /\+/.test(a.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, "''").replace(/(^|[(,=:[!&|?{};]\s*)\/(?:\\.|\[[^\]\n]*\]|[^\/\n\\])+\/[gimsuy]*/g, '$1RE').replace(/\((?:[^()]|\([^()]*\))*\)/g, '()'));
  };
  // AN ARGUMENT FOLLOWED THROUGH ITS FILE (goal/G49.27; Andy: "your tests make bloody well sure that paths are passed in whole
  // into those functions (and your cheat by assembling the path in another function)"): whole is a string written out, a field
  // taken whole (a row's path, o._spiritPath), or a call of an accepted function (its own argument judged where it is called).
  // A name is whole only when every assignment of it in the file is, and, where it is a function's parameter, every call of that
  // function in the file hands a whole one at its place; a call of a function of the file is whole only when each of its returns
  // is. Pieces anywhere on that way (gluedArg) are red. Followed four steps deep; a name met again is not followed twice.
  // One call of an accepted function and nothing after it: its closing parenthesis ends the argument.
  const accepted = function (a) {
    const m = /^(?:[A-Za-z_$][\w$]*\.)*(?:slashedPath|dottedPath|statePath|requireScript)\s*\(/.exec(a);
    if (!m) return false;
    let d = 0, q = '';
    for (let i = m[0].length - 1; i < a.length; i++) {
      const ch = a[i];
      if (q) { if (ch === '\\') i++; else if (ch === q) q = ''; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
      if (ch === '(') d++;
      else if (ch === ')') { d--; if (!d) return i === a.length - 1; }
    }
    return false;
  };
  // THE FILE'S FUNCTIONS AND STRINGS, read once per text: each function's name (or ''), its parameters and its body's range;
  // and where its strings lie, so a call written inside a string (code a script sends elsewhere) is not this file's call.
  const SHAPES = new Map();
  const shapeOf = function (c) {
    if (SHAPES.has(c)) return SHAPES.get(c);
    const inStr = new Uint8Array(c.length);
    const opens = [];
    const fns = [];
    let q = '';
    for (let i = 0; i < c.length; i++) {
      const ch = c[i];
      // A quote's string ends at its line's end too: the comments blanked before may have cut its close.
      if (q) { if (ch === '\n' && q !== '`') { q = ''; continue; } inStr[i] = 1; if (ch === '\\') { inStr[i + 1] = 1; i++; } else if (ch === q) q = ''; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { q = ch; inStr[i] = 1; continue; }
      // A regular expression literal, where one may stand, is passed over whole: its quotes open no string.
      if (ch === '/' && /(?:^|[(,=:[!&|?{};+\-*%<>~^]|\breturn|\btypeof)\s*$/.test(c.slice(Math.max(0, i - 12), i))) {
        let cls = false, j = i + 1;
        for (; j < c.length && c[j] !== '\n'; j++) {
          if (c[j] === '\\') { j++; continue; }
          if (c[j] === '[') cls = true; else if (c[j] === ']') cls = false; else if (c[j] === '/' && !cls) break;
        }
        if (j < c.length && c[j] === '/') { i = j; continue; }
      }
      if (ch === '{') opens.push(i);
      else if (ch === '}') {
        const at = opens.pop();
        if (at === undefined) continue;
        const head = c.slice(Math.max(0, at - 300), at);
        const fm = /function\s*([A-Za-z_$][\w$]*)?\s*\(([^()]*)\)\s*$/.exec(head) || /(?<![\w$])\(([^()]*)\)\s*=>\s*$/.exec(head);
        if (!fm) continue;
        const isFn = /function/.test(fm[0]);
        let name = isFn ? (fm[1] || '') : '';
        if (!name) { const held = /([A-Za-z_$][\w$]*)\s*[:=]\s*(?:async\s+)?$/.exec(head.slice(0, head.length - fm[0].length)); if (held) name = held[1]; }
        const params = (isFn ? fm[2] : fm[1]).split(',').map(function (x) { return x.trim().replace(/\s*=[\s\S]*$/, ''); });
        fns.push({ name: name, params: params, from: at, to: i });
      }
    }
    const out = { inStr: inStr, fns: fns };
    SHAPES.set(c, out);
    return out;
  };
  // The text of a range with every function inside it blanked, so what is found is that scope's own.
  const ownText = function (c, sh, from, to) {
    let t = c.slice(from, to);
    sh.fns.filter(function (g) { return g.from > from && g.to < to; }).forEach(function (g) {
      t = t.slice(0, g.from - from) + ' '.repeat(g.to - g.from + 1) + t.slice(g.to - from + 1);
    });
    return t;
  };
  // AN ARGUMENT FOLLOWED THROUGH ITS FILE (goal/G49.27; Andy: "your tests make bloody well sure that paths are passed in whole
  // into those functions (and your cheat by assembling the path in another function)"): whole is a string written out, a field
  // taken whole (a row's path, o._spiritPath), or one call of an accepted function (its own argument judged where it is called).
  // A name is followed to the scope that holds it, the innermost function around the place declaring it or taking it as a
  // parameter, else the file's top: every assignment of it there is followed, and where it is a named function's parameter,
  // every call of that function in the file at that place. A call of a function of the file is followed to each of its
  // returns. Pieces anywhere on that way (gluedArg) are red. Four steps deep; a name met again is not followed twice.
  const wholeArg = function (c, arg, pos, depth, seen) {
    let a = String(arg || '').trim();
    const wrapped = /^String\(\s*([\s\S]*)\)$/.exec(a);
    if (wrapped && accepted('requireScript(' + wrapped[1] + ')')) a = wrapped[1].trim();
    if (accepted(a)) return true;
    if (gluedArg(a)) return false;
    if (!a || isLiteral(a) || depth > 4) return true;
    const sh = shapeOf(c);
    const call = /^([A-Za-z_$][\w$]*)\s*\(/.exec(a);
    if (call) {
      if (seen['f:' + call[1]]) return true;
      seen['f:' + call[1]] = true;
      return sh.fns.filter(function (g) { return g.name === call[1]; }).every(function (g) {
        const body = ownText(c, sh, g.from, g.to + 1);
        const ret = /\breturn\s+([^;\n]+)/g;
        let r;
        while ((r = ret.exec(body))) { if (!wholeArg(c, r[1], g.from + r.index, depth + 1, seen)) return false; }
        return true;
      });
    }
    if (!/^[A-Za-z_$][\w$]*$/.test(a)) return true;
    const name = reEscape(a);
    const around = sh.fns.filter(function (g) { return g.from < pos && g.to > pos; }).sort(function (x, y) { return y.from - x.from; });
    const declares = new RegExp('(?:const|let|var)\\s+(?:[^;=]*,\\s*)?' + name + '\\b');
    let scope = null;
    for (const g of around) {
      if (g.params.indexOf(a) !== -1 || declares.test(ownText(c, sh, g.from, g.to + 1))) { scope = g; break; }
    }
    const key = 'n:' + a + '@' + (scope ? scope.from : -1);
    if (seen[key]) return true;
    seen[key] = true;
    const from = scope ? scope.from : 0;
    const text = ownText(c, sh, from, scope ? scope.to + 1 : c.length);
    const set = new RegExp('(?:(?:const|let|var)\\s+|(?<![\\w$.]))' + name + '\\s*=(?![=>])\\s*([^;\\n]+)', 'g');
    let s;
    while ((s = set.exec(text))) { if (!wholeArg(c, s[1], from + s.index, depth + 1, seen)) return false; }
    // a += x glues a piece on.
    if (new RegExp('(?<![\\w$.])' + name + '\\s*\\+=').test(text)) return false;
    // A named function's parameter: every call of it in the file, at that place.
    if (scope && scope.name && scope.params.indexOf(a) !== -1) {
      const at = scope.params.indexOf(a);
      const calls = new RegExp('(?<![\\w$.])' + reEscape(scope.name) + '\\s*\\(', 'g');
      let k;
      while ((k = calls.exec(c))) {
        if (sh.inStr[k.index] || /function\s+$/.test(c.slice(Math.max(0, k.index - 12), k.index))) continue;
        if (!wholeArg(c, String(argsAt(c, k.index + k[0].length - 1)[at] || ''), k.index, depth + 1, seen)) return false;
      }
    }
    return true;
  };
  // EACH A WHOLE-TREE CHECK OVER THE PRODUCT CODE (goal/G49.27, testReport's test.over; Andy: "why cannot a "whole-tree-red" set
  // a testicle row for the failing script and itself as the suite?"): a red row under each file that breaks the rule; fewer
  // than 100 files is no list, a red under the runner, as the floor in each was.
  test.over('every spirit.requireScript argument in product code is one path written out whole, never joined from pieces', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    const c = codeText(f);
    const re = /requireScript\s*\(/g;
    let m;
    while ((m = re.exec(c))) { if (shapeOf(c).inStr[m.index]) continue; if (!wholeArg(c, String(argsAt(c, m.index + m[0].length - 1)[0] || ''), m.index, 0, {})) return false; }
    return true;
  }, test.limit.quick);
  // HOLE 1 (goal/G49.27; Andy accepted slashedPath, dottedPath, statePath and requireScript as the one place a name becomes a
  // path, then: "NOW EXPLAIN HOW YOU STILL WILL CHEAT!", and "your tests make bloody well sure that paths are passed in whole into
  // those functions (and your cheat by assembling the path in another function)"): each is handed a name or path held whole,
  // followed through the file as the requireScript argument is (wholeArg).
  test.over('every call of spirit.slashedPath, dottedPath and statePath in product code takes one name or path held whole, never joined from pieces', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    const c = codeText(f);
    const re = /(?<![\w$])(?:slashedPath|dottedPath|statePath)\s*\(/g;
    let m;
    while ((m = re.exec(c))) {
      if (shapeOf(c).inStr[m.index] || /function\s+$/.test(c.slice(Math.max(0, m.index - 12), m.index))) continue;
      const a = String(argsAt(c, m.index + m[0].length - 1)[0] || '');
      if (!wholeArg(c, a, m.index, 0, {})) return false;
    }
    return true;
  }, test.limit.quick);
  test.over('no server serves an address from another file: serveCommon has no PAGE_FILES and no pageFile, and nothing calls one', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) { return !(/\bPAGE_FILES\b|\bpageFile\s*\(/.test(unforbidden(f, codeText(f)))); }, test.limit.quick);
  // THE FULL PATH, AND THE ONLY WAY (goal/G49.13; Andy: "WSL, YOU WRITE A FUCKING TEST THAT ENSURES THAT PRODUCT FILES DO SUPPLY THE
  // FULL PATH in spirit.requireScript() and that's the ONLY WAY to require modules."). A full path: a run-root path written out as one
  // string, 'spirit/<...>.js' (or .css, .json). It may reach requireScript through a helper's parameter, at any place in its
  // list, function ask(api, verb, args) { ... requireScript(api) ... }, or a list mapped into it, written in place or held by a
  // name, var SHEETS = [...]; SHEETS.map(function (p) { ... }), only where every value so handed in the file is such a string
  // (cw's ask, goal/G49.13); anything else, a path built, joined, resolved or looked up, is red.
  const FULL = /^(['"])spirit\/[^'"+`$]+\.(js|css|json)\1$/;
  const literalArgsOf = function (c, fn) {
    const out = [];
    const re = new RegExp('(?<![\\w$.])' + fn + '\\s*\\(\\s*([^),]*)', 'g');
    let m;
    while ((m = re.exec(c))) out.push(m[1].trim());
    return out;
  };
  // Every item of a list written out: [ 'spirit/...', ... ], each a full path.
  const fullList = function (l) {
    const items = l.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    return items.length > 0 && items.every(function (x) { return FULL.test(x); });
  };
  // ACROSS FILES (cw's ask, goal/G49.13: "a helper whose path parameter is handed a full path at every call"): a helper a script
  // hands out as <key>: <helper> is judged at every .<key>( call in product code; an option <o>.<field> an element is created
  // with, at every <field>: in each product script that requires that element by its path.
  let ALL_CODE = null;
  const allCode = function () {
    if (!ALL_CODE) ALL_CODE = productCode().map(function (g) { return { f: g, c: codeText(g) }; });
    return ALL_CODE;
  };
  const callsEverywhere = function (key, at) {
    const out = [];
    allCode().forEach(function (o) {
      const re = new RegExp('\\.' + key + '\\s*\\(', 'g');
      let k;
      while ((k = re.exec(o.c))) out.push(argsAt(o.c, k.index + k[0].length - 1)[at]);
    });
    return out;
  };
  const optionEverywhere = function (f, field) {
    const out = [];
    allCode().forEach(function (o) {
      if (o.f === f || o.c.indexOf("'" + f + "'") === -1) return;
      const re = new RegExp('(?<![\\w$.])' + field + '\\s*:\\s*', 'g');
      let k;
      while ((k = re.exec(o.c))) { const rest = o.c.slice(k.index + k[0].length); const v = /^(['"])[^'"]*\1/.exec(rest); out.push(v ? v[0] : rest.slice(0, 40)); }
    });
    return out;
  };
  const unfull = function (f) {
    const c = codeText(f);
    const bad = [];
    const re = /requireScript\s*\(\s*([^),]*\)?)/g;
    let m;
    while ((m = re.exec(c))) {
      let a = m[1].trim();
      // String(x) hands x as it is.
      const wrapped = /^String\(\s*([A-Za-z_$][\w$]*)\s*\)$/.exec(a);
      if (wrapped) a = wrapped[1];
      else a = a.replace(/\)$/, '').trim();
      if (FULL.test(a)) continue;
      // A WHOLE PATH HELD IN A NAME (goal/G49.23, Q7; Andy: "yes, aggreed." to "a path that comes whole (wire, user, fs cache), or
      // the loader's parent lookup: may requireScript take it held in a name"; and Q6: slashedPath/dottedPath "are exactly for
      // that"): a name or a field, x or o.path, is handed in as it is. A path glued from pieces stays red where it is glued: the
      // checks beside this one judge every 'spirit/' + a word, every .split('.').join('/') and every + 'script.js' in product code.
      if (/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/.test(a)) continue;
      if (/^[A-Za-z_$][\w$]*$/.test(a)) {
        // A helper's parameter, at any place in its list: function <name>(..., a, ...) whose every call in the file hands a
        // full path there.
        const decl = new RegExp('function\\s+([A-Za-z_$][\\w$]*)\\s*\\(([^)]*)\\)', 'g');
        let d, helped = false;
        while ((d = decl.exec(c))) {
          const at = d[2].split(',').map(function (s) { return s.trim(); }).indexOf(a);
          if (at === -1) continue;
          const calls = [];
          const call = new RegExp('(?<![\\w$.])' + d[1] + '\\s*\\(', 'g');
          let k;
          while ((k = call.exec(c))) { if (c.slice(Math.max(0, k.index - 9), k.index).indexOf('function') !== -1) continue; calls.push(argsAt(c, k.index + k[0].length - 1)[at]); }
          if (calls.length && calls.every(function (x) { return FULL.test(String(x || '')); })) { helped = true; break; }
          // Handed out as <key>: <helper>, judged at every .<key>( call in product code.
          const out = new RegExp('(?<![\\w$.])([A-Za-z_$][\\w$]*)\\s*:\\s*' + d[1] + '\\b').exec(c);
          if (out) { const away = callsEverywhere(out[1], at); if (away.length && away.every(function (x) { return FULL.test(String(x || '')); })) { helped = true; break; } }
          // Handed an option, <o>.<field>, at each call in the file: every <field>: in the scripts that require this one is a full path.
          if (calls.length && calls.every(function (x) { return /^[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*$/.test(String(x || '')); })) {
            const fields = calls.map(function (x) { return String(x).split('.')[1]; }).filter(function (v, i, all) { return all.indexOf(v) === i; });
            const given = [].concat.apply([], fields.map(function (fl) { return optionEverywhere(f, fl); }));
            if (given.length && given.every(function (x) { return FULL.test(String(x || '')); })) { helped = true; break; }
          }
        }
        if (helped) continue;
        // A list mapped into it, written out in place or held by a name: [ 'spirit/...', ... ].map|forEach|reduce(function (a) or
        // (chain, a), or NAME.map|forEach|reduce(...) where NAME = [ 'spirit/...', ... ].
        const into = new RegExp('(\\[[^\\[\\]]*\\]|[A-Za-z_$][\\w$]*)\\s*\\.(?:map|forEach|reduce)\\(\\s*function\\s*\\((?:\\s*[A-Za-z_$][\\w$]*\\s*,)?\\s*' + a + '\\s*[,)]', 'g');
        const lists = [];
        let L;
        while ((L = into.exec(c))) {
          if (L[1].charAt(0) === '[') { lists.push(L[1].slice(1, -1)); continue; }
          const held = new RegExp('(?:const|var|let)\\s+' + L[1] + '\\s*=\\s*\\[([^\\[\\]]*)\\]').exec(c);
          lists.push(held ? held[1] : null);
        }
        if (lists.length && lists.every(function (l) { return l !== null && fullList(l); })) continue;
        // A constant holding one: const (or var) a = 'spirit/...'.
        const k = new RegExp('(?:const|var|let)\\s+' + a + '\\s*=\\s*([^;\\n]+);').exec(c);
        if (k && FULL.test(k[1].trim())) continue;
      }
      bad.push(a);
    }
    return bad;
  };
  test.over('every spirit.requireScript in product code is handed a full path, \'spirit/<...>.js\', written out as one string or held whole in a name', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) { return !(unfull(f).length > 0); }, test.limit.quick);
  test.over('spirit.requireScript is the only way a product script requires a module of the tree: its one plain require is the spirit object, the rest are node\'s own', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    // A REQUIRE WRITTEN INSIDE A STRING IS NO CALL (goal/G49.41, cw's trace: headLessChrome's standIn writes a stand-in server whose own
    // require of spirit stood in this file's text and was judged as this file's): found in the code with its strings' insides blanked,
    // every offset kept, and read where it stands, both by moduleRules' codeOf. Read from the file itself: codeText's line-comment
    // cut took a // inside a string for a comment and cut the string's closing quote with it, so no string after it was one.
    let raw = '';
    try { raw = shFs.readFileSync(shPath.join(SH.run, f), 'utf8'); } catch (e) { return true; }
    if (f === 'spirit/script.js') raw = withoutPathFunctions(raw);
    const c = MODULE_RULES.codeOf(raw, false);
    const bare = MODULE_RULES.codeOf(raw, true);
    const re = /(?<![\w$.])require\s*\(\s*([^)]*)\)/g;
    let m;
    while ((m = re.exec(bare))) {
      const a = (/^require\s*\(\s*([^)]*)\)/.exec(c.slice(m.index)) || [null, ''])[1].trim();
      if (/^(['"])(node:)?[a-z_][\w/]*\1$/.test(a) && !/^(['"])\.|\//.test(a.slice(1))) continue;
      const lit = /^(['"])([^'"]+)\1$/.exec(a);
      if (lit && shPath.resolve(shPath.dirname(shPath.join(SH.run, f)), lit[2]) === shPath.join(SH.run, 'spirit', 'script.js')) continue;
      if (/^path\.join\(\s*[A-Za-z_$][\w$]*\s*,\s*['"]spirit['"]\s*,\s*['"]script\.js['"]\s*\)$/.test(a)) continue;
      return false;
    }
    return true;
  }, test.limit.quick);
  // NO WORD MADE INTO A BRANCH PATH (goal/G49.13; Andy: "WSL, AND NO FUCKING PATH TRANSLATORS FROM SINGLE BRANCH-WORD TO FUCKING BRANCH
  // PATH EITHER!!!!!!!!!!!!!!!"): anywhere in product code, not only in a requireScript, no path is made by joining 'spirit/' or
  // 'spirit/app/' with a name, nor by path.join of 'spirit' (and 'app') with one; a branch is always held by its full path.
  const WORD_TO_PATH = /['"`]spirit\/(?:app\/)?['"`]\s*\+|path\.join\([^)]*['"]spirit['"]\s*,\s*(?:['"]app['"]\s*,\s*)?(?!['"])[A-Za-z_$][\w$.()]*/;
  test.over('no product script makes a branch path from a single word: nothing joins spirit/ or spirit/app/ with a name', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) { const c = codeText(f); return !(c.split('\n').some(function (l) { return WORD_TO_PATH.test(l); }) || gluedTo(c, 'spirit/') || gluedTo(c, 'spirit/app/')); }, test.limit.quick);
  // NO DOTTED NAME MADE INTO A PATH (goal/G49.13; Andy: "WHAT A FUCKING CHEAT, AND WHAT ABOUT THOSE DYNAMICALLY CREATED TYPE
  // SCRIPTS????????"): a type named spirit.type.string.label, or a branch named by dots, is never turned into a file path by
  // .split('.') and .join('/'); a file is always held by its full path.
  test.over('no product script turns a dotted name into a path: no .split(\'.\') joined with \'/\'', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) { return !(/\.split\(\s*['"]\.['"]\s*\)(?:\.slice\([^)]*\))?\.join\(\s*['"]\/['"]\s*\)/.test(codeText(f))); }, test.limit.quick);
  test.over('no product script builds a path to a type file or a script.js from pieces: no spirit/type/ joined with a name, no \'script.js\' appended or joined on', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    const c = codeText(f);
    return !(/['"`]spirit\/type\/['"`]?\s*\+/.test(c) || /`[^`]*spirit\/type\/[^`]*\$\{/.test(c) ||
      /path\.join\([^)]*['"]type['"]\s*,/.test(c) ||
      /\+\s*['"]\/?script\.js['"]/.test(c) || /`[^`]*\$\{[^}]*\}\/script\.js`/.test(c) ||
      /path\.join\([^)]*,\s*['"]script\.js['"]\s*\)/.test(c) || gluedTo(c, 'spirit/type/') || scriptGlued(c));
  }, test.limit.quick);
  test.run('the face page loads the spirit object by its own path, /spirit/script.js', 0.6, function () {
    let t = '';
    try { t = shFs.readFileSync(shPath.join(SH.run, 'spirit', 'shell', 'face.html'), 'utf8'); } catch (e) { return false; }
    return (/<script src="\/spirit\/script\.js"><\/script>/.test(t) && !/src="\/spirit\.js"/.test(t)) || false;
  }, test.limit.quick);
  test.run('the face boots the shell by its own path, spirit/shell/boot/script.js', 0.6, function () {
    const c = codeText('spirit/script.js');
    return (/var FACE = \['spirit\/shell\/boot\/script\.js'\]/.test(c) && !/['"]shell\/boot\.js['"]/.test(c)) || false;
  }, test.limit.quick);
  // ONE TRANSLATOR OF A PRODUCT PATH TO ITS STATE (goal/G49.17, box v5; Andy: "i'm looking for one central translator of
  // branch-path to state path", "agreed spirit.statePath(productPath) beside normalizeString() and escapeHtml()"): outside the
  // spirit object, which holds statePath, no product script makes a state path of its own: no 'spirit/state/' joined with a
  // name, no path.join of 'spirit' and 'state' with one. A fixed file of the node's own (spirit/state/identity.json) is no
  // translation and stays written out.
  test.over('no product script but the spirit object makes a state path from a name: each asks spirit.statePath', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    let c = codeText(f);
    return !(/['"`]spirit\/state\/['"`]?\s*\+/.test(c) || /path\.join\([^)]*['"]spirit['"]\s*,\s*['"]state['"]\s*,\s*(?!['"])[A-Za-z_$]/.test(c) || gluedTo(c, 'spirit/state/'));
  }, test.limit.quick);
  // AN APP IS KNOWN BY ITS PATH, NEVER BUILT FROM A NAME (goal/G49.19, box v13: "An app's path comes from one source: the fs
  // cache's app rows ... Never \"spirit/app/\" + a name"; Andy: "all translation from name to path or back is NOT PERMITTED in
  // SpiritOS"; "yes, i need the pages fixed in this item, too"): no product script, node side or page, joins 'spirit/app/'
  // with a name, nor path.joins 'app' with one.
  test.over('no product script builds an app\'s path from a name: no \'spirit/app/\' + a name, no path.join of \'app\' with one', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    const c = codeText(f);
    return !(/['"`]spirit\/app\/['"`]?\s*\+/.test(c) || /path\.join\([^)]*['"]app['"]\s*,\s*(?!['"])[A-Za-z_$]/.test(c) || gluedTo(c, 'spirit/app/'));
  }, test.limit.quick);
}
}

// The names its checks look for (goal/G49.27, Andy: "All, cw's way"): the name rules skip exactly these, in this module's own files.
const FORBIDS_NAMES = ['PAGE_FILES', 'pageFile'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
