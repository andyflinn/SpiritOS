'use strict';
(function () {
['spirit/app/desk/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
function keptRows(p) { var b = window.spirit.requireScript(p); return b && !(b instanceof Error) && b.client ? b.client : null; }

(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/type/string/label/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/time/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/codeEditor/script.js');
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/desk/script.js')).catch(function () {});
function ddInstance() {
var ddRoot = null;
function ddEl(id) { return ddRoot ? ddRoot.querySelector('#' + id) : null; }
var ddRelease = null;
var ddWatching = '';
function ddListen() {
  var K = ddKept();
  if (!K || typeof K.hear !== 'function' || !K.parts || typeof K.parts.watch !== 'function') return;
  if (typeof ddRelease !== 'function') ddRelease = K.hear(ddTake);
  if (ddWatching !== ddId && ddId) {
    if (typeof ddWatchRelease === 'function') ddWatchRelease();
    ddWatching = ddId;
    ddWatchRelease = K.parts.watch(ddId, function (whole) {
      if (whole && ddId === ddWatching && typeof whole.box === 'string' && Array.isArray(whole.chat)) { ddBox = whole.box; ddChat = whole.chat; ddChatMore = !!whole.chatMore; if (Array.isArray(whole.checks)) ddChecks = whole.checks; ddPaint(); }
    });
  }
}
var ddWatchRelease = null;
var ddApi = null;
var ddId = '';
var ddFacts = null;
var ddBox = '';
var ddVersion = 0;
var ddChecks = [];
var ddChat = [];
var ddChatMore = false;
var ddPending = {};
var ddRowChange = {};
var ddRenaming = false;
var ddNote = '';

function ddEsc(s) { return ddApi.escapeHtml(String(s == null ? '' : s)); }

function ddAsk(verb, args) {
  return Promise.resolve(ddApi.verb('spirit/app/desk/script.js', verb, args)).then(function (r) {
    var body = (r && r.body) || {};
    if (body.ok === false) { var e = new Error(ddRefusalText(body)); e.refused = true; throw e; }
    return body;
  });
}
function ddRefusalText(body) {
  var x = body.extra || {};
  if (x.why) return String(x.why);
  return String(body.code || 'refused') + (typeof x.bytes === 'number' ? ': ' + x.bytes + ' bytes, the limit is ' + x.max : '') + (body.error ? ' (' + body.error + ')' : '');
}

function ddWrite(verb, args) {
  return ddAsk(verb, args).then(function () { ddNote = ''; return true; }, function (e) {
    ddNote = 'Not taken: ' + e.message;
    ddPaint();
    return false;
  });
}
function ddPress(what) { return ddWrite('press.' + String(what).replace(/-/g, '.'), { id: ddId }); }

var ddParts = Promise.resolve(typeof spirit !== 'undefined' && spirit.requireScript
  ? Promise.all([window.spirit.requireScript('spirit/element/armingButton/script.js'), window.spirit.requireScript('spirit/element/fieldInput/script.js')]) : null);
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/app/desk/type/string/box/script.js'); }
function ddArming() {
  return ddParts.then(function () {
    var A = typeof window !== 'undefined' && window.spirit.requireScript('spirit/element/armingButton/script.js');
    var F = typeof window !== 'undefined' && window.spirit.requireScript('spirit/element/fieldInput/script.js');
    var say = ddEl('dd-say');
    if (F && say && !say.getAttribute('data-held')) { F.attach(say, 'spirit/type/string/paragraph/script.js'); say.setAttribute('data-held', 'paragraph'); }
    var myName = ddEl('dd-name');
    if (F && myName && !myName.getAttribute('data-held')) { F.attach(myName, 'spirit/type/string/label/script.js'); myName.setAttribute('data-held', 'label'); }
    var boxText = ddEl('dd-box-input');
    if (F && boxText && !boxText.getAttribute('data-held')) { F.attach(boxText, 'spirit/app/desk/type/string/box/script.js'); boxText.setAttribute('data-held', 'box'); }
    var body = ddEl('dd-body');
    if (!A || !body || typeof body.querySelectorAll !== 'function') return;
    Array.prototype.forEach.call(body.querySelectorAll('[data-arming]'), function (b) {
      if (typeof b.armed === 'function') return;
      A.attach(b, { label: b.textContent, armedLabel: b.getAttribute('data-arming'), run: function () { ddSecondPress(b); } });
    });
  }, function () {  });
}
function ddSecondPress(b) {
  var qclear = b.getAttribute('data-qclear');
  if (qclear) { ddWrite('chat.add', { id: ddId, text: qclear + ': clear' }); return; }
  var g = b.getAttribute('data-grant');
  if (g) {
    var sent = g === 'all' ? ddChecks.filter(function (c) { return c.kind === 'G' && c.state === 'open'; }).map(function (c) { return c.number; }) : [g];
    sent.forEach(function (n) { ddPending[n] = true; });
    ddPaint();
    ddWrite('check.set', { id: ddId, check: g, state: 'granted' }).then(function (ok) {
      if (ok) return;
      sent.forEach(function (n) { delete ddPending[n]; });
      ddPaint();
    });
    return;
  }
  if (b.id === 'dd-close') { ddPress('close').then(function (taken) { if (taken) ddApi.closeDialog({}); }); return; }
  if (b.id === 'dd-delete') { ddWrite('item.delete', { id: ddId }).then(function (taken) { if (taken) ddApi.closeDialog({}); }); return; }
  ddPress(b.id.slice(3));
}

var ddBenchParts = typeof spirit !== 'undefined' && spirit.requireScript
  ? Promise.all([window.spirit.requireScript('spirit/element/workBench/script.js'), window.spirit.requireScript('spirit/element/icon/script.js')])
  : Promise.resolve(null);
var ddBench = null;
var ddBenchBoxes = {};
var ddFrameN = 0;
function ddFrame() {
  var el = ddEl('dd-body');
  if (!el) return;
  if (ddBench && typeof ddBench.destroy === 'function') ddBench.destroy();
  ddBench = null;
  ddBenchBoxes = {};
  var n = ++ddFrameN;
  el.innerHTML =
    '<div id="dd-bars" style="flex:none">' +
      '<div id="dd-name-row" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"></div>' +
    '</div>' +
    '<style>.dd-blink{animation:ddBlink 1s step-start infinite}@keyframes ddBlink{50%{opacity:.2}}</style>' +
    '<div id="dd-bench" class="fill" style="min-height:0"></div>' +
    '<div id="dd-hold">' +
      '<div id="dd-left" class="fill" style="min-height:0;overflow:hidden">' +
        '<div id="dd-add-row" style="flex:none;display:none"></div>' +
        '<div id="dd-review-row" style="flex:none;display:none"></div>' +
        '<div id="dd-panel" class="fill" style="min-height:0"></div>' +
      '</div>' +
      '<div id="dd-centre" class="fill" style="min-height:0">' +
        '<div id="dd-chat" style="flex:1 1 auto;min-height:0;overflow:auto"></div>' +
        '<div id="dd-error" class="job-start-error" style="flex:none"></div>' +
        '<div class="start-job-form card" style="flex:none"><label class="field-label grow">Say' +
          '<textarea id="dd-say" rows="3" placeholder="under this item" style="resize:vertical"></textarea></label>' +
          '<button type="button" id="dd-say-send">Send</button></div>' +
      '</div>' +
    '</div>';
  ddBenchParts.then(function () { ddMakeBench(n); }, function () {  });
  ddAddParts.then(function () { ddMakeAdd(n); }, function () {  });
  ddReviewParts.then(function (parts) { if (parts) ddMakeReview(n); }, function () {  });
}
var ddReviewParts = typeof spirit !== 'undefined' && spirit.requireScript
  ? Promise.all([window.spirit.requireScript('spirit/element/rowForm/script.js'), window.spirit.requireScript('spirit/element/table/list/script.js')])
  : Promise.resolve(null);
function ddDropReview() {  }
function ddReviewSay(text) { var said = ddEl('dd-review-said'); if (said) said.textContent = text; }
function ddMakeReview(n) {
  var R = window.spirit.requireScript('spirit/element/rowForm/script.js');
  if (R instanceof Error || typeof (R && R.then) === 'function') R = null;
  var T = window.spirit.requireScript('spirit/element/table/list/script.js');
  if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
  var row = ddEl('dd-review-row');
  if (n !== ddFrameN || !R || typeof R.create !== 'function' || !T || typeof T.whenBranch !== 'function' || !row || row.firstChild) return;
  R.create(row, { icon: '🔦', button: 'Review', press: function () { return ddReview(); } });
  var said = document.createElement('div');
  said.id = 'dd-review-said';
  said.className = 'job-manifest-note';
  said.style.overflow = 'hidden';
  row.appendChild(said);
  Promise.resolve(T.whenBranch()).then(function (here) {
    if (n !== ddFrameN) return;
    if (!here) ddReviewSay('the agent app does not run on this node');
  });
}
function ddReview() {
  var id = ddId;
  if (!ddBoxLoaded) { ddReviewSay('The box has not been read yet.'); return Promise.resolve(false); }
  ddReviewSay('');
  return Promise.resolve(ddApi.verb('spirit/app/agent/script.js', 'job.run', { job: 'spirit/app/desk/cognitive/job/review.json', replyType: 'spirit/app/desk/type/object/plainTextCallback/script.js',
    values: { title: String((ddFacts && ddFacts.title) || ''), box: ddBoxText() },
    callback: { call: 'spirit.app.desk.chat.reply', args: { id: id }, into: 'answer' } })).then(function (r) {
    var body = (r && r.body) || {};
    if (body.ok === false) throw new Error(ddRefusalText(body));
    if (ddId === id) ddReviewSay('Sent. The answer comes to this chat.');
    return true;
  }).catch(function (e) {
    if (ddId === id) ddReviewSay('Not sent: ' + e.message);
    return false;
  });
}
var ddAddParts = typeof spirit !== 'undefined' && spirit.requireScript
  ? Promise.all([window.spirit.requireScript('spirit/element/rowForm/script.js'), window.spirit.requireScript('spirit/element/fieldInput/script.js')])
  : Promise.resolve(null);
function ddMakeAdd(n) {
  var R = window.spirit.requireScript('spirit/element/rowForm/script.js');
  if (R instanceof Error || typeof (R && R.then) === 'function') R = null;
  var F = window.spirit.requireScript('spirit/element/fieldInput/script.js');
  if (F instanceof Error || typeof (F && F.then) === 'function') F = null;
  var row = ddEl('dd-add-row');
  if (n !== ddFrameN || !R || typeof R.create !== 'function' || !row || row.firstChild) return;
  var form = R.create(row, { icon: '➕', button: 'Add', press: function () { return ddAdd(); } });
  var words = document.createElement('span');
  words.textContent = 'Add blocking item';
  form.span.appendChild(words);
  var input = document.createElement('input');
  input.type = 'text';
  input.id = 'dd-add-title';
  input.placeholder = 'title';
  if (F && typeof F.attach === 'function') F.attach(input, 'spirit/type/string/label/script.js');
  form.span.appendChild(input);
}
function ddAdd() {
  var title = ddValue('dd-add-title');
  var f = ddFacts || {};
  if (!title) return Promise.resolve(false);
  var args = f.goal === '' ? { goal: ddId, title: title } : { goal: String(f.goal), title: title, blocks: ddId };
  return ddWrite('item.add', args).then(function (taken) {
    if (taken) { ddClear('dd-add-title'); ddLoad(); }
    return taken;
  });
}
function ddShowLeft(name) {
  var left = ddEl('dd-left');
  var box = ddBenchBoxes[name];
  if (left && box && left.parentNode !== box) box.appendChild(left);
}
function ddMakeBench(n) {
  var W = window.spirit.requireScript('spirit/element/workBench/script.js');
  if (W instanceof Error || typeof (W && W.then) === 'function') W = null;
  var host = ddEl('dd-bench');
  var hold = ddEl('dd-hold');
  var centre = ddEl('dd-centre');
  if (n !== ddFrameN || !W || typeof W.create !== 'function' || !host || !centre) return;
  ddBench = W.create(host, {
    left: DD_PANELS.map(function (p) {
      return { name: p.key, icon: p.icon, title: p.title, mount: function (box) { ddBenchBoxes[p.key] = box; if (ddPanelSel === p.key) ddShowLeft(p.key); } };
    }),
    right: [],
    changed: function (side, name) {
      if (side !== 'left' || !name) return;
      ddShowLeft(name);
      if (name === ddPanelSel) return;
      ddPanelSel = name;
      ddPaint();
    },
  });
  ddBench.center.appendChild(centre);
  if (ddBench.shown('left') !== ddPanelSel) ddBench.press('left', ddPanelSel);
  ddShowLeft(ddPanelSel);
  if (hold && hold.parentNode) hold.parentNode.removeChild(hold);
  ddPaint();
}

var DD_LABELS = { 'start-design': 'Start design', 'end-design': 'End design', go: 'Go!', done: 'Done', close: 'Close', reopen: 'Reopen' };

function ddEarlyClose(f) { return f.status !== 'done' && f.status !== 'closed' && (f.buttons || []).indexOf('close') !== -1; }
function ddButtonsHtml() {
  var f = ddFacts || {};
  var early = ddEarlyClose(f);
  var html = (f.buttons || []).filter(function (b) { return DD_LABELS[b] && !(early && b === 'close'); }).map(function (b) {
    var label = DD_LABELS[b];
    var design = b === 'start-design' || b === 'end-design' || b === 'close';
    return '<button type="button" id="dd-' + b + '"' + (design ? ' data-arming="' + label + ': sure?"' : '') + '>' + label + '</button>';
  }).join('');
  html += ddRenaming
    ? '<label class="field-label grow">Your name for it<input type="text" id="dd-name" data-field="label" placeholder="in your own words"></label>' +
      '<span class="job-manifest-note" id="dd-name-left"></span>' +
      '<button type="button" id="dd-name-save">Save</button>'
    : '<button type="button" id="dd-rename">Rename</button>';
  if (f.goal === '' && (f.buttons || []).indexOf('go-all') !== -1) {
    html += '<button type="button" id="dd-go-all" data-arming="Go all: sure?">Go all</button>';
  }
  if ((f.buttons || []).indexOf('delete') !== -1) {
    html += '<button type="button" id="dd-delete" data-arming="Delete: sure?">Delete</button>';
  }
  if ((f.buttons || []).indexOf('make-current') !== -1) {
    html += '<button type="button" id="dd-make-current">Make current goal</button>';
  }
  if (f.goal === '') {
    html += '<button type="button" id="dd-abandon" data-arming="Sure? Abandon the goal"' +
      ' style="margin-left:auto;background:#b00020;color:#fff">Abandon</button>';
  }
  var goalOpen = f.goal === '' ? ddOpenItems(f.id) : 0;
  if (early) html += '<button type="button" id="dd-close" data-arming="' + (goalOpen ? 'are you sure? ' + goalOpen + ' open' : 'Close: sure?') + '" style="margin-left:auto">Close</button>';
  return html;
}

var ddPanelSel = 'box';
var DD_PANELS = [
  { key: 'box', icon: '📃', title: 'the box' },
  { key: 'qs', icon: '❌', title: 'red Qs, grants and checks' },
  { key: 'blocks', icon: '🪠', title: 'add a blocking item' },
];
function ddWaits(kind) { return ddChecks.some(function (c) { return c.kind === kind && c.state === 'open'; }); }
function ddBlinkIcons() {
  var body = ddEl('dd-body');
  if (!body || typeof body.querySelectorAll !== 'function') return;
  var blink = { qs: ddWaits('Q') || ddWaits('G') };
  Array.prototype.forEach.call(body.querySelectorAll('[data-side="left"][data-tool]'), function (b) {
    var on = !!blink[b.getAttribute('data-tool')];
    if (b.classList) b.classList.toggle('dd-blink', on);
  });
}
function ddQsHtml() {
  var qs = ddChecks.filter(function (c) { return c.kind === 'Q' && c.state === 'open'; }).map(function (c) {
    return '<div><span data-question="' + ddEsc(c.number) + '" style="color:#d00;cursor:pointer" title="answer it below">' + ddEsc(c.number) + ': ' + ddEsc(c.words) + '</span> ' +
      (c.placedBy ? '<span class="job-manifest-note">(' + ddEsc(String(c.placedBy)) + ')</span> ' : '') +
      '<button type="button" data-qclear="' + ddEsc(c.number) + '" data-arming="Remove: sure?" title="remove this red Q">remove</button></div>';
  }).join('');
  var cs = ddChecks.filter(function (c) { return c.kind === 'C'; }).map(function (c) {
    var done = c.state === 'passed';
    return '<div><button type="button" data-check="' + ddEsc(c.number) + '"' + (done ? ' disabled' : '') + '>' + (done ? '✓ ' : '') + ddEsc(c.number) + '</button> ' + ddEsc(c.words) + '</div>';
  }).join('');
  return (qs || '<div class="job-manifest-note">No red Q is open.</div>') + cs;
}
function ddGrantsHtml(open) {
  var openCount = ddChecks.filter(function (c) { return c.kind === 'G' && c.state === 'open' && !ddPending[c.number]; }).length;
  var all = open && openCount > 1 ? '<div><button type="button" data-grant="all" data-arming="Grant all ' + openCount + ': sure?"' +
    ' style="background:#c00;color:#fff">Grant all ' + openCount + '</button></div>' : '';
  return all + ddChecks.map(function (c) {
    if (!open && c.kind === 'G' && c.state === 'granted') {
      return '<div data-granted="' + ddEsc(c.number) + '" style="color:#1a7f37" title="granted ' + ddEsc(ddStamp(c.created, 'local')) + '">✓ ' + ddEsc(c.number) + ' ' + ddEsc(c.words) + '</div>';
    }
    if (open && c.kind === 'G' && c.state === 'open' && ddPending[c.number]) {
      return '<div data-pending="' + ddEsc(c.number) + '"><button type="button" disabled style="background:#888;color:#fff">granting…</button> ' + ddEsc(c.words) + '</div>';
    }
    if (open && c.kind === 'G' && c.state === 'open') {
      return '<div><button type="button" data-grant="' + ddEsc(c.number) + '" data-arming="Grant ' + ddEsc(c.number) + ': sure?"' +
        ' style="background:#c00;color:#fff">Grant ' + ddEsc(c.number) + '</button> ' + ddEsc(c.words) + '</div>';
    }
    return '';
  }).join('');
}
function ddScrolls(html) { return '<div class="fill" style="min-height:0;overflow:auto">' + html + '</div>'; }
function ddPanelHtml() {
  if (ddPanelSel === 'qs') return '<div style="flex:none">' + ddGrantsHtml(true) + '</div>' + ddScrolls(ddQsHtml() + ddGrantsHtml(false));
  if (ddPanelSel === 'blocks') return '';
  return ddBoxHtml();
}

var ddBoxFocused = false;
var ddBoxFocusId = '';
var ddBoxAtFocus = '';
var ddBoxLoaded = false;
var ddBoxView = null;
var ddBoxViewAsked = '';
function ddBoxText() {
  if (ddBoxView && ddBoxView.id === ddId) return ddBoxView.view.value();
  var el = ddEl('dd-box-input');
  return el ? String(el.value || '') : '';
}
function ddBoxMount() {
  var host = ddEl('dd-box-host');
  if (!host) return;
  if (!ddBoxView || ddBoxView.id !== ddId) {
    if (ddBoxViewAsked === ddId) return;
    var id = ddId;
    ddBoxViewAsked = id;
    ddNeed('spirit/element/codeEditor/script.js').then(function () {
      var el = document.createElement('div');
      el.className = 'fill';
      el.style.cssText = 'min-height:0;height:100%;display:flex;flex-direction:column';
      el.innerHTML = '<div style="display:flex;gap:1em;align-items:center;margin-bottom:0.25em"><span class="job-manifest-note" data-box-version></span>' +
        '</div><div data-box-editor style="flex:1 1 0;min-height:0;position:relative"></div>';
      return window.spirit.requireScript('spirit/element/codeEditor/script.js').create(el.querySelector('[data-box-editor]'), { mode: 'edit', text: ddBox }).then(function (view) {
        if (ddId !== id || ddBoxFocused) { ddBoxViewAsked = ''; return; }
        view.cm.getWrapperElement().style.cssText += ';position:absolute;top:0;left:0;right:0;bottom:0;height:auto';
        view.cm.on('focus', ddBoxFocus);
        view.cm.on('blur', ddBoxBlur);
        ddBoxView = { id: id, el: el, view: view };
        ddPaint();
      });
    }).catch(function () {  });
    return;
  }
  var v = ddBoxView;
  host.innerHTML = '';
  host.appendChild(v.el);
  v.el.querySelector('[data-box-version]').textContent = 'version ' + ddVersion;
  if (!ddBoxFocused && v.view.value() !== ddBox) v.view.cm.setValue(ddBox);
  v.view.cm.refresh();
}
function ddBoxHtml() {
  if (!ddBoxLoaded) return '<div class="job-manifest-note">Reading the box.</div>';
  if (ddBoxView && ddBoxView.id === ddId) return '<div id="dd-box-host" class="fill" style="min-height:0;box-sizing:border-box"></div>';
  return '<div id="dd-box-host" class="fill" style="min-height:0;box-sizing:border-box">' +
    '<textarea id="dd-box-input" style="flex:1 1 auto;min-height:0;width:100%;box-sizing:border-box;white-space:pre-wrap;resize:none;overflow-y:auto">' + ddEsc(ddBox) + '</textarea></div>';
}

function ddQuote(number) {
  var c = ddChecks.filter(function (x) { return x.number === number; })[0];
  var say = ddEl('dd-say');
  if (!c || !say) return;
  var had = String(say.value || '');
  say.value = (had && !/\n$/.test(had) ? had + '\n' : had) + c.number + ': ' + c.words + '\n\n';
  if (typeof say.focus === 'function') say.focus();
}

function ddStamp(ms, how) { var T = window.spirit.requireScript('spirit/time/script.js'); return T && Number(ms) ? T[how](Number(ms)) : ''; }
function ddTime(ms) { return ddEsc(ddStamp(ms, 'clock')); }
function ddLineHtml(text) {
  var out = [];
  var list = [];
  var flush = function () { if (list.length) { out.push('<ul style="margin:2px 0 2px 18px">' + list.join('') + '</ul>'); list = []; } };
  String(text || '').split('\n').forEach(function (raw) {
    var line = ddEsc(raw).replace(/`([^`]+)`/g, '<code>$1</code>');
    if (/^- /.test(raw)) { list.push('<li>' + line.slice(2) + '</li>'); return; }
    flush();
    out.push(line);
  });
  flush();
  return out.join('<br>').replace(/<br>(<ul)/g, '$1').replace(/(<\/ul>)<br>/g, '$1');
}
function ddBubble(l) {
  var his = l.by === 'andy';
  var look = his
    ? ' style="margin:1em 0;padding:6px 10px;background:#000;color:#fff;border-radius:var(--spirit-radius,8px)"'
    : ' style="margin:1em 0;padding:6px 10px;background:rgba(255,255,255,0.08);border-radius:var(--spirit-radius,8px)"';
  return '<div' + look + '><b>' + ddEsc(his ? 'you' : l.by) + '</b> <span class="job-manifest-note">' + ddTime(l.created) + '</span> ' +
    ddLineHtml(l.text) + '</div>';
}
function ddChatHtml() {
  if (!ddChat.length) return '<div class="job-manifest-note">Nothing said here yet.</div>';
  var older = ddChatMore ? '<div class="job-manifest-note">Older lines are not shown.</div>' : '';
  return older + ddChat.map(ddBubble).join('');
}
var ddChatShown = { host: null, items: [], more: false };
function ddChatKey(l) { return String(l.created) + '|' + String(l.key || l.by); }
var ddChatPinned = true;
var ddChatWatched = null;
function ddChatPin(host) {
  host.scrollTop = host.scrollHeight;
  ddChatPinned = true;
  if (ddChatWatched === host || typeof ResizeObserver !== 'function' || typeof host.addEventListener !== 'function') return;
  ddChatWatched = host;
  host.addEventListener('scroll', function () { ddChatPinned = host.scrollTop >= host.scrollHeight - host.clientHeight - 2; });
  new ResizeObserver(function () { if (ddChatPinned) host.scrollTop = host.scrollHeight; }).observe(host);
}
function ddChatSync() {
  var host = ddEl('dd-chat');
  if (!host) return;
  var want = ddChat.map(function (l) { return { k: ddChatKey(l), h: ddBubble(l) }; });
  var whole = host !== ddChatShown.host || !want.length || !ddChatShown.items.length || ddChatMore !== ddChatShown.more;
  if (whole) {
    host.innerHTML = ddChatHtml();
    var kids = Array.prototype.slice.call(host.children || [], ddChatMore ? 1 : 0);
    ddChatShown = { host: host, more: ddChatMore, items: want.length ? want.map(function (w, i) { return { k: w.k, h: w.h, node: kids[i] }; }) : [] };
    ddChatPin(host);
    return;
  }
  var grew = want.length && ddChatShown.items.length && want[want.length - 1].k !== ddChatShown.items[ddChatShown.items.length - 1].k;
  var drawn = Object.create(null);
  ddChatShown.items.forEach(function (d) { drawn[d.k] = d; });
  var wanted = Object.create(null);
  want.forEach(function (w) { wanted[w.k] = true; });
  ddChatShown.items.forEach(function (d) { if (!wanted[d.k] && d.node && d.node.parentNode === host) host.removeChild(d.node); });
  var foot = null;
  var next = [];
  for (var i = want.length - 1; i >= 0; i--) {
    var w = want[i];
    var d = drawn[w.k];
    if (d && d.h === w.h) { next.unshift(d); continue; }
    var hold = document.createElement('div');
    hold.innerHTML = w.h;
    var node = hold.firstChild;
    if (d && d.node && d.node.parentNode === host) host.replaceChild(node, d.node);
    else host.insertBefore(node, next.length ? next[0].node : foot);
    next.unshift({ k: w.k, h: w.h, node: node });
  }
  ddChatShown = { host: host, more: ddChatMore, items: next };
  if (grew) ddChatPin(host);
}

function ddSet(id, html) { var el = ddEl(id); if (el) el.innerHTML = html; }

function ddPaint() {
  var typed = ddRenaming ? ddValue('dd-name') : '';
  ddSet('dd-name-row', ddButtonsHtml());
  var box = ddRenaming && typed && ddEl('dd-name');
  if (box) box.value = typed;
  ddBlinkIcons();
  if (!(ddPanelSel === 'box' && ddBoxFocused)) { ddSet('dd-panel', ddPanelHtml()); if (ddPanelSel === 'box') ddBoxMount(); }
  var addRow = ddEl('dd-add-row');
  if (addRow && addRow.style) addRow.style.display = ddPanelSel === 'blocks' ? '' : 'none';
  var reviewRow = ddEl('dd-review-row');
  if (reviewRow && reviewRow.style) reviewRow.style.display = ddPanelSel === 'box' ? '' : 'none';
  ddChatSync();
  var err = ddEl('dd-error');
  if (err) err.textContent = ddNote;
  if (ddFacts && typeof ddApi.setScreenTitle === 'function') ddApi.setScreenTitle(ddId + ' — ' + (ddFacts.title || '') + (ddFacts.status ? ' (' + ddFacts.status + ')' : ''));
  ddArming();
}

function ddValue(id) {
  var el = ddEl(id);
  return el ? String(el.value || '').trim() : '';
}
function ddClear(id) { var el = ddEl(id); if (el) el.value = ''; }

var ddLastChange = 0;
function ddRowKeyOf(obj) {
  if (!obj.table) return 'item|' + String((obj.item && obj.item.id) || '');
  var r = obj.row || {};
  var own = obj.removed ? String(obj.at || '') : obj.table === 'checks' ? String(r.number || '') : obj.table === 'chat' ? String(r.created || 0) + '|' + String(r.by || '') : '';
  return obj.table + '|' + String(obj.id || '') + '|' + own;
}
function ddTake(obj) {
  if (!obj) return;
  if (obj.dropped) { if (ddId) { ddForget(ddId); ddLoad(); } return; }
  var change = Number(obj.change) || 0;
  var rowKey = ddRowKeyOf(obj);
  if (change && ddRowChange[rowKey] && change < ddRowChange[rowKey]) return;
  if (change) ddRowChange[rowKey] = change;
  if (change > ddLastChange) ddLastChange = change;
  if (obj.table) { if (obj.id === ddId && ddTakeRow(obj)) ddPaint(); return; }
  if (!obj.item || obj.item.id !== ddId) return;
  ddFacts = obj.item;
  ddPaint();
}
function ddTakeRow(obj) {
  if (obj.table === 'box') {
    if (!obj.row) return false;
    ddBox = String(obj.row.text || '');
    ddVersion = Number(obj.row.version) || ddVersion;
    ddBoxLoaded = true;
    return true;
  }
  if (obj.table === 'chat' && obj.row && !obj.removed) {
    var at = -1;
    ddChat.forEach(function (l, i) { if (l.created === obj.row.created && l.by === obj.row.by && l.text === obj.row.text) at = i; });
    if (at === -1) ddChat.push(obj.row); else ddChat[at] = obj.row;
    return true;
  }
  if (obj.table === 'checks') {
    var number = obj.removed ? String(obj.at || '') : String((obj.row && obj.row.number) || '');
    var was = -1;
    ddChecks.forEach(function (c, i) { if (c.number === number) was = i; });
    var gone = obj.removed || !obj.row || obj.row.state === 'answered' || obj.row.state === 'cleared';
    if (gone) { if (was !== -1) ddChecks.splice(was, 1); } else if (was === -1) ddChecks.push(obj.row); else ddChecks[was] = obj.row;
    if (gone || (obj.row && obj.row.state !== 'open')) delete ddPending[number];
    return true;
  }
  return false;
}

function ddNeed(p) {
  var req = typeof window !== 'undefined' && window.spirit && window.spirit.requireScript;
  if (typeof req !== 'function') return Promise.reject(new Error('no spirit.requireScript on this page'));
  return Promise.resolve(req.call(window.spirit, String(p).replace(/^\/+/, '')));
}

var ddSending = false;
function ddSay() {
  var text = ddValue('dd-say');
  if (!text || ddSending) return;
  ddSending = true;
  ddWrite('chat.add', { id: ddId, text: text }).then(function () {
    ddSending = false;
    if (!ddNote) ddClear('dd-say');
  });
}
var DD_FIELD_ACTION = { 'dd-name': 'dd-name-save' };
function ddFieldRule() { return (typeof window !== 'undefined' && window && window.spirit && window.spirit.requireScript('spirit/type/string/label/script.js')) || null; }
function ddProblem(T, v) { try { T.isValid(v); return ''; } catch (e) { return (e && e.message) || 'not a label'; } }
function ddBytes(v) { return new TextEncoder().encode(window.spirit.normalizeString(v)).length; }
function ddFieldWhy(id) {
  var rule = ddFieldRule();
  var el = ddEl(id);
  var value = el ? String(el.value || '') : '';
  if (!rule || !value.trim()) return '';
  var problem = ddProblem(rule, value);
  if (!problem) return '';
  var bytes = ddBytes(value);
  return problem + (bytes > rule.MAX_BYTES ? ': ' + (bytes - rule.MAX_BYTES) + ' bytes over, the limit is ' + rule.MAX_BYTES : '');
}
function ddFieldCheck(id) {
  var rule = ddFieldRule();
  var el = ddEl(id);
  var left = ddEl(id + '-left');
  if (!rule || !el || !left) return;
  var bytes = ddBytes(String(el.value || ''));
  var why = ddFieldWhy(id);
  left.textContent = why || (rule.MAX_BYTES - bytes) + ' bytes left';
  left.className = why ? 'job-start-error' : 'job-manifest-note';
  var action = ddEl(DD_FIELD_ACTION[id]);
  if (action) action.disabled = !!why;
}
function ddBoxFocus() {
  if (ddBoxFocused) return;
  ddBoxFocused = true;
  ddBoxFocusId = ddId;
  ddBoxAtFocus = ddBoxText();
  var id = ddBoxFocusId;
  Promise.resolve().then(function () {
    return ddAsk('item.box', { id: id }).then(function (b) {
      if (ddId !== id || !ddBoxFocused) return;
      ddVersion = Number(b.version) || ddVersion;
      if (ddBoxText() !== ddBoxAtFocus || String(b.box || '') === ddBoxAtFocus) { ddPaint(); return; }
      ddBox = String(b.box || '');
      ddBoxAtFocus = ddBox;
      if (ddBoxView && ddBoxView.id === id) ddBoxView.view.cm.setValue(ddBox);
      else { var el = ddEl('dd-box-input'); if (el) el.value = ddBox; }
      ddPaint();
    });
  }).catch(function () {  });
}
function ddBoxBlur() {
  if (!ddBoxFocused) return;
  ddBoxFocused = false;
  var text = ddBoxText();
  var id = ddBoxFocusId || ddId;
  if (text !== ddBoxAtFocus) ddWrite('box.write', { id: id, text: text, version: ddVersion }).then(function () { ddLoad(); });
  else ddPaint();
}
function ddRename() {
  var title = ddValue('dd-name');
  if (!title) return;
  var why = ddFieldWhy('dd-name');
  if (why) { ddNote = 'Not sent: the name: ' + why; ddPaint(); return; }
  ddWrite('item.rename', { id: ddId, title: title }).then(function () { ddRenaming = false; ddPaint(); });
}

function ddKept() { var s = typeof window !== 'undefined' && window.spirit; return s && keptRows('spirit/app/desk/script.js') && typeof keptRows('spirit/app/desk/script.js').part === 'function' ? keptRows('spirit/app/desk/script.js') : null; }
function ddForget(id) { var K = ddKept(); if (K && id) K.forget(id); }
function ddOpenItems(goalId) {
  var K = ddKept();
  var rows = K && typeof K.items === 'function' ? K.items() || {} : {};
  return Object.keys(rows).filter(function (id) { var r = rows[id]; return r && r.goal === goalId && r.status !== 'done' && r.status !== 'closed'; }).length;
}
function ddCached(verb, args) {
  var K = ddKept();
  if (!K) return null;
  if (verb === 'item.get' && typeof K.item === 'function') {
    var row = K.item(String((args && args.id) || ''));
    if (row && row.id) return { item: JSON.stringify(row), version: Number(row.version) || 0, change: typeof K.change === 'function' ? K.change() : 0 };
  }
  if (typeof K.answer !== 'function') return null;
  try { return K.answer(verb, args, 7865) || null; } catch (e) { return null; }
}
function ddRead(verb, args) {
  var kept = ddCached(verb, args);
  return kept ? Promise.resolve(kept) : ddAsk(verb, args);
}
function ddLoad() {
  var id = ddId;
  return ddRead('item.get', { id: id }).then(function (got) {
    if (ddId !== id) return null;
    try { ddFacts = JSON.parse(got.item); } catch (e) { ddFacts = null; }
    ddVersion = Number(got.version) || 0;
    ddLastChange = Number(got.change) || ddLastChange;
    ddPaint();
    var K = ddKept();
    var whole = K ? K.part(id) : null;
    if (whole && typeof whole.box === 'string' && Array.isArray(whole.checks) && Array.isArray(whole.chat)) {
      ddBox = whole.box; ddVersion = Number(whole.version) || ddVersion; ddBoxLoaded = true;
      ddChecks = whole.checks; ddChat = whole.chat; ddChatMore = !!whole.chatMore;
      ddPaint();
      return null;
    }
    return Promise.all([
      ddAsk('item.box', { id: id }).then(function (b) { if (ddId !== id) return; ddBox = String(b.box || ''); ddVersion = Number(b.version) || ddVersion; ddBoxLoaded = true; ddPaint(); }),
      ddAsk('item.checks', { id: id }).then(function (k) { if (ddId !== id) return; ddChecks = k.checks || []; ddPaint(); }),
      ddAsk('item.chat', { id: id }).then(function (c) { if (ddId !== id) return; ddChat = c.chat || []; ddChatMore = !!c.chatMore; ddPaint(); }),
    ]).then(function () {
      if (K && ddId === id) K.keepPart(id, { box: ddBox, version: ddVersion, checks: ddChecks, chat: ddChat, chatMore: ddChatMore });
    });
  }).then(null, function (e) {
    ddNote = (e && e.refused ? 'Refused: ' : 'The desk server did not answer: ') + e.message;
    ddPaint();
  });
}

var ddApp = {
  mount: function (container, api) {
    ddApi = api;
    ddRoot = container;
    container.innerHTML = '<div id="dd-body" class="fill" style="min-height:0;overflow:auto"></div>';
    ddEl('dd-body').addEventListener('click', function (event) {
      var t = event.target;
      var question = t && t.closest ? t.closest('[data-question]') : null;
      if (question) { ddQuote(question.getAttribute('data-question')); return; }
      var check = t && t.getAttribute && t.getAttribute('data-check');
      if (check) { ddWrite('check.set', { id: ddId, check: check, state: 'passed' }); return; }
      if (t && t.closest && t.closest('[data-arming]')) return;
      var id = t && t.id;
      if (id === 'dd-go' || id === 'dd-done' || id === 'dd-reopen') { ddPress(id.slice(3)); return; }
      if (id === 'dd-make-current') { ddPress('make-current'); return; }
      if (id === 'dd-rename') {
        ddRenaming = true;
        ddPaint();
        var nameBox = ddEl('dd-name');
        if (nameBox) nameBox.value = (ddFacts && ddFacts.title) || '';
        return;
      }
      if (id === 'dd-name-save') { ddRename(); return; }
      if (id === 'dd-say-send') ddSay();
    });
    ddEl('dd-body').addEventListener('input', function (event) {
      var t = event && event.target;
      if (!t || !t.getAttribute || t.getAttribute('data-field') !== 'label') return;
      if (DD_FIELD_ACTION[t.id]) ddFieldCheck(t.id);
    });
    ddEl('dd-body').addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.repeat && event.target && event.target.id === 'dd-name') {
        event.preventDefault();
        ddRename();
      }
    });
    ['focus', 'focusin'].forEach(function (type) {
      ddEl('dd-body').addEventListener(type, function (event) {
        if (event && event.target && event.target.id === 'dd-box-input') ddBoxFocus();
      });
    });
    ['blur', 'focusout'].forEach(function (type) {
      ddEl('dd-body').addEventListener(type, function (event) {
        if (event && event.target && event.target.id === 'dd-box-input') ddBoxBlur();
      });
    });
    ddListen();
  },

  open: function (params) {
    ddId = String((params && params.id) || '');
    ddListen();
    ddPanelSel = 'box';
    ddFacts = null;
    ddBox = '';
    ddBoxLoaded = false;
    ddBoxView = null;
    ddBoxViewAsked = '';
    ddVersion = 0;
    ddChecks = [];
    ddChat = [];
    ddChatMore = false;
    ddPending = {};
    ddRowChange = {};
    ddRenaming = false;
    ddNote = '';
    ddLastChange = 0;

    ddFrame();
    ddPaint();
    return ddLoad();
  },

  destroy: function () {
    if (typeof ddRelease === 'function') ddRelease();
    ddRelease = null;
    if (typeof ddWatchRelease === 'function') ddWatchRelease();
    ddWatchRelease = null;
    ddWatching = '';
    ddDropReview();
    if (ddRoot) ddRoot.innerHTML = '';
    ddRoot = null;
  },
};
return ddApp;
}
module.exports = { create: function (container, opts) {
  var o = opts || {};
  var ddApp = ddInstance();
  ddApp.mount(container, o.via || null);
  if (o.via && o.id) ddApp.open(o);
  return { destroy: function () { ddApp.destroy(); } };
} };
}());
}());
