'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const MODULE_RULES = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const FORBIDS = tools.forbids || {};
function unforbidden(rel, text) {
  const r = String(rel || '').replace(/^spirit\/run\//, '');
  const own = Object.keys(FORBIDS).filter(function (dir) { return (require('path').posix.dirname(r) === dir && require('path').posix.basename(r) === 'script.js') || r.indexOf(dir + '/test/') === 0; })[0];
  if (!own) return text;
  let t = String(text);
  FORBIDS[own].forEach(function (n) { t = t.split(n).join(String(n).replace(/[^\n]/g, ' ')); });
  return t;
}
if (!String(ARGS[0] || '')) {
  const SH = { run: tools.run };
  const shFs = require('fs');
  const shPath = require('path');
  const productCode = function () {
    const vendored = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
    const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
    return require('child_process').execFileSync('git', ['ls-files', '--', '.'], { cwd: SH.run, encoding: 'utf8' }).split('\n').filter(Boolean)
      .filter(function (f) { return /\.js$/.test(f) && !underTest(f) && !(vendored && isVendored(f)) && shFs.existsSync(shPath.join(SH.run, f)); });
  };
  const PATH_FUNCTIONS = ['slashedPath', 'dottedPath', 'statePath', 'requireScript', 'parentsFirst', 'isBranchPath', 'isAppPath', 'branchParts', 'nodeLoad', 'appParts'];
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
  const isLiteral = function (a) { return /^(['"])[^'"]*\1$/.test(a) || /^`[^`$]*`$/.test(a); };
  const unquote = function (a) { return a.slice(1, -1); };
  const reEscape = function (s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); };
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
  const joinsPieces = function (a) {
    const re = /\bpath\.(?:posix\.)?(?:join|resolve)\s*\(/g;
    let m;
    while ((m = re.exec(a))) { if (argsAt(a, m.index + m[0].length - 1).filter(Boolean).length > 1) return true; }
    return false;
  };
  const gluedArg = function (a) {
    return /['"`]\s*\+|\+\s*['"`]|\$\{/.test(a) || /\.concat\(/.test(a) || joinsPieces(a) ||
      /\.join\(\s*['"]\/['"]\s*\)/.test(a.replace(/\.split\((?:[^()]|\([^()]*\))*\)\.join\(\s*['"]\/['"]\s*\)/g, '')) ||
      /\+/.test(a.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, "''").replace(/(^|[(,=:[!&|?{};]\s*)\/(?:\\.|\[[^\]\n]*\]|[^\/\n\\])+\/[gimsuy]*/g, '$1RE').replace(/\((?:[^()]|\([^()]*\))*\)/g, '()'));
  };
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
  const SHAPES = new Map();
  const shapeOf = function (c) {
    if (SHAPES.has(c)) return SHAPES.get(c);
    const inStr = new Uint8Array(c.length);
    const opens = [];
    const fns = [];
    let q = '';
    for (let i = 0; i < c.length; i++) {
      const ch = c[i];
      if (q) { if (ch === '\n' && q !== '`') { q = ''; continue; } inStr[i] = 1; if (ch === '\\') { inStr[i + 1] = 1; i++; } else if (ch === q) q = ''; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { q = ch; inStr[i] = 1; continue; }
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
  const ownText = function (c, sh, from, to) {
    let t = c.slice(from, to);
    sh.fns.filter(function (g) { return g.from > from && g.to < to; }).forEach(function (g) {
      t = t.slice(0, g.from - from) + ' '.repeat(g.to - g.from + 1) + t.slice(g.to - from + 1);
    });
    return t;
  };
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
    if (new RegExp('(?<![\\w$.])' + name + '\\s*\\+=').test(text)) return false;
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
  const FULL = /^(['"])spirit\/[^'"+`$]+\.(js|css|json)\1$/;
  const literalArgsOf = function (c, fn) {
    const out = [];
    const re = new RegExp('(?<![\\w$.])' + fn + '\\s*\\(\\s*([^),]*)', 'g');
    let m;
    while ((m = re.exec(c))) out.push(m[1].trim());
    return out;
  };
  const fullList = function (l) {
    const items = l.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    return items.length > 0 && items.every(function (x) { return FULL.test(x); });
  };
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
      const wrapped = /^String\(\s*([A-Za-z_$][\w$]*)\s*\)$/.exec(a);
      if (wrapped) a = wrapped[1];
      else a = a.replace(/\)$/, '').trim();
      if (FULL.test(a)) continue;
      if (/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/.test(a)) continue;
      if (/^[A-Za-z_$][\w$]*$/.test(a)) {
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
          const out = new RegExp('(?<![\\w$.])([A-Za-z_$][\\w$]*)\\s*:\\s*' + d[1] + '\\b').exec(c);
          if (out) { const away = callsEverywhere(out[1], at); if (away.length && away.every(function (x) { return FULL.test(String(x || '')); })) { helped = true; break; } }
          if (calls.length && calls.every(function (x) { return /^[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*$/.test(String(x || '')); })) {
            const fields = calls.map(function (x) { return String(x).split('.')[1]; }).filter(function (v, i, all) { return all.indexOf(v) === i; });
            const given = [].concat.apply([], fields.map(function (fl) { return optionEverywhere(f, fl); }));
            if (given.length && given.every(function (x) { return FULL.test(String(x || '')); })) { helped = true; break; }
          }
        }
        if (helped) continue;
        const into = new RegExp('(\\[[^\\[\\]]*\\]|[A-Za-z_$][\\w$]*)\\s*\\.(?:map|forEach|reduce)\\(\\s*function\\s*\\((?:\\s*[A-Za-z_$][\\w$]*\\s*,)?\\s*' + a + '\\s*[,)]', 'g');
        const lists = [];
        let L;
        while ((L = into.exec(c))) {
          if (L[1].charAt(0) === '[') { lists.push(L[1].slice(1, -1)); continue; }
          const held = new RegExp('(?:const|var|let)\\s+' + L[1] + '\\s*=\\s*\\[([^\\[\\]]*)\\]').exec(c);
          lists.push(held ? held[1] : null);
        }
        if (lists.length && lists.every(function (l) { return l !== null && fullList(l); })) continue;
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
  const WORD_TO_PATH = /['"`]spirit\/(?:app\/)?['"`]\s*\+|path\.join\([^)]*['"]spirit['"]\s*,\s*(?:['"]app['"]\s*,\s*)?(?!['"])[A-Za-z_$][\w$.()]*/;
  test.over('no product script makes a branch path from a single word: nothing joins spirit/ or spirit/app/ with a name', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) { const c = codeText(f); return !(c.split('\n').some(function (l) { return WORD_TO_PATH.test(l); }) || gluedTo(c, 'spirit/') || gluedTo(c, 'spirit/app/')); }, test.limit.quick);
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
  test.over('no product script but the spirit object makes a state path from a name: each asks spirit.statePath', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    let c = codeText(f);
    return !(/['"`]spirit\/state\/['"`]?\s*\+/.test(c) || /path\.join\([^)]*['"]spirit['"]\s*,\s*['"]state['"]\s*,\s*(?!['"])[A-Za-z_$]/.test(c) || gluedTo(c, 'spirit/state/'));
  }, test.limit.quick);
  test.over('no product script builds an app\'s path from a name: no \'spirit/app/\' + a name, no path.join of \'app\' with one', 0.6, function () {
    const files = productCode();
    return files.length < 100 ? null : files;
  }, function (f) {
    const c = codeText(f);
    return !(/['"`]spirit\/app\/['"`]?\s*\+/.test(c) || /path\.join\([^)]*['"]app['"]\s*,\s*(?!['"])[A-Za-z_$]/.test(c) || gluedTo(c, 'spirit/app/'));
  }, test.limit.quick);
}
}

const FORBIDS_NAMES = ['PAGE_FILES', 'pageFile'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
