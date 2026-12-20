'use strict';
(function () {
  function relaysOf(c, name) {
    function said(e) { return { status: (e && e.status) || 0, text: '', body: (e && e.body) || { ok: false, error: String((e && e.message) || e) } }; }
    return Promise.resolve(c.search({ q: '*', relay: true, keep: true })).then(function (s) {
      if (!s || !Array.isArray(s.items)) return { status: 200, text: JSON.stringify(s || {}), body: s };
      return Promise.all((s.items || []).map(function (i) { return Promise.resolve(c.get({ key: i.key })).then(null, function () { return null; }); })).then(function (gets) {
        var rows = [];
        var relayStatus = {};
        gets.forEach(function (g) { if (!g || !g.relay) return; rows.push(g.relay); if (g.report) relayStatus[g.relay.url] = g.report; });
        var ownedUrls = rows.filter(function (r) { return r.owned; }).map(function (r) { return r.url; });
        var body = { name: name || '', rows: rows, ownedUrls: ownedUrls,
          claimedUrls: rows.filter(function (r) { return r.owned || r.claimed; }).map(function (r) { return r.url; }),
          mustPick: ownedUrls.length > 1, relayStatus: relayStatus, more: !!s.more };
        return { status: 200, text: JSON.stringify(body), body: body };
      });
    }, said);
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/type/string/label/script.js');
  var ndTime = null;
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/time/script.js')).then(function (m) { ndTime = m; }, function () {});
  function escaper() { return (typeof spirit !== 'undefined' && spirit && spirit.escapeHtml) || window.spirit.escapeHtml; }
  function factRow(pairs) {
    var esc = escaper();
    return '<div class="fact-row">' + (pairs || []).map(function (pair) {
      return '<div class="fact"><span class="fact-label">' + esc(String(pair[0])) + '</span><span class="fact-value">' + esc(String(pair[1])) + '</span></div>';
    }).join('') + '</div>';
  }
  function labelBlockHtml(person, buttons, withStorage, mine) {
    mine = mine == null ? (person.myLabel || '') : mine;
    var pairs = [
      ['Public Handle', person.publicLabel || '(none)'],
      ['My Label', mine || '(none)'],
    ];
    if (withStorage) pairs.push(['Storage', spirit.formatBytes(person.bytesHeld || 0)]);
    var esc = escaper();
    var handle = person.publicLabel || '';
    var caption = handle ? 'Change My Label for ' + esc(handle) : 'Change My Label';
    return '<div class="stat-tile wide">' +
      factRow(pairs) +
      '<div class="start-job-form card">' +
        '<label class="field-label grow">' + caption +
          '<input type="text" id="cd-label-input"' +
          ' value="' + esc(mine) + '"' +
          ' placeholder="' + esc(person.publicLabel || '') + '">' +
        '</label>' +
        (buttons || '') +
      '</div>' +
    '</div>';
  }

  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/contact/ownerBadge/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/contact/script.js');
  function contacts() { var b = window.spirit.requireScript('spirit/contact/script.js'); return (b && b.client) || null; }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/faceForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/joinForm/script.js');

function cdInstance(cdRoot) {
function cdById(id) { return cdRoot.querySelector('[id="' + id + '"]'); }
var cdEscapeHtml = spirit.escapeHtml;
var cdLayer = {};

var cdKey = '';
var cdPerson = null;
var cdChanged = false;

function cdPost(apiPath, verb, body) {
  return Promise.resolve(spirit.readyPromise).then(function () { return window.spirit.requireScript(apiPath); }).then(function (s) { return s[verb](body || {}); }).then(function (b) {
    return { status: 200, text: JSON.stringify(b), body: b };
  }, function (e) {
    var b = (e && e.body) || { ok: false, error: String((e && e.message) || e) };
    return { status: (e && e.status) || 500, text: JSON.stringify(b), body: b };
  });
}

var cdMessage = '';

function cdStatus(text) {
  cdMessage = String(text || '');
  var el = cdById('cd-status');
  if (el) el.textContent = cdMessage;
}

var cdClaim = null;
function cdRelayClaim() {
  cdClaim = null;
  return Promise.resolve(spirit.readyPromise).then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return relaysOf(s, ''); }).then(function (r) {
    ((r.body && r.body.rows) || []).forEach(function (row) {
      if (row && (row.key === cdKey || (row.roll && row.roll.relayKey === cdKey))) cdClaim = { owned: !!row.owned, ownerLabel: String(row.ownerLabel || '') };
    });
  }, function () { cdClaim = null; });
}
function cdFaceWords() {
  var gives = '<b>What 😏 gives:</b> your face on this relay can run programs, read and change files, and change grants ' +
    'on this machine. That person and anyone holding this relay can do all of that as you, and so can anyone who reads your login mail.';
  if (cdPerson.faceable) return gives + ' <b>Taking 😏 away</b> ends that.';
  if (cdClaim && cdClaim.owned) return '<b>This relay says you own it.</b> Its word proves nothing. If you DID install this relay on a VPS and ' +
    'you DID set its DNS records, press this. If you did not, this relay is lying to you: do not press. ' + gives;
  var who = cdClaim && cdClaim.ownerLabel ? 'this relay says it is owned by ' + cdEscapeHtml(cdClaim.ownerLabel) : 'this relay does not say who owns it';
  return '<b>You do not own this relay:</b> ' + who + '. You would have to trust whoever runs it, and whoever can break into its ' +
    'machine, with this machine. ' + gives;
}
function cdFaceBlock() {
  if (window.spirit && window.spirit.transport) return '';
  if (!cdPerson.relay) return '';
  if (!cdPerson.faceable && !cdPerson.seated) return '';
  return '<div class="stat-tile wide"><div class="label">😏 Face</div><div>' + cdFaceWords() + '</div>' +
    '<div class="start-job-form card"><button type="button" class="cancel-btn" id="cd-faceable">' + (cdPerson.faceable ? 'Take 😏 away' : 'Give it 😏') + '</button></div></div>';
}
function cdFaceable() {
  return cdPost('spirit/contact/script.js', 'faceable', { key: cdKey, faceable: !cdPerson.faceable }).then(function () { return cdLoad(); });
}

function cdLoad() {
  return cdPost('spirit/contact/script.js', 'get', { key: cdKey })
    .then(function (r) { return JSON.parse(r.text); })
    .then(function (data) {
      cdPerson = (data && data.person) || null;
      return cdPerson && cdPerson.relay ? cdRelayClaim() : null;
    })
    .then(function () { cdRender(); })
    .catch(function (e) { cdStatus('could not read the book: ' + e.message); });
}

function cdTitle() {
  if (!cdPerson) return 'Contact';
  var mark = cdPerson.blocked ? '❌' + ' ' : '';
  var name = cdPerson.publicLabel || '';
  var mine = cdPerson.myLabel || '';
  if (mine && name && mine !== name) return mark + name + ' (' + mine + ')';
  return mark + (mine || name || '(no name)');
}


function cdArming(id, label, armedLabel, run) {
  var button = cdById(id);
  var E = window.spirit.requireScript('spirit/element/armingButton/script.js');
  if (E instanceof Error || typeof (E && E.then) === 'function') E = null;
  if (!button || !E) return;
  E.attach(button, { label: label, armedLabel: armedLabel, run: run });
}

function cdBlock() {
  return cdPeerAction('block');
}

function cdForget() {
  return cdPeerAction('forget').then(function (ok) {
    if (ok) { cdChanged = true; if (typeof cdLayer.close === 'function') cdLayer.close(); }
  });
}

function cdRender() {
  var body = cdById('cd-body');
  if (!body) return;

  if (typeof cdLayer.setTitle === 'function') cdLayer.setTitle(cdTitle());

  if (!cdPerson) {
    body.innerHTML = '<div class="stat-tile wide">' +
      '<div class="job-log-empty">That contact is no longer in the book.</div>' +
      '</div>';
    return;
  }


  var buttons = '';
  if (cdPerson.blocked) {
    buttons = '<button type="button" class="cancel-btn" id="cd-unblock">Unblock</button>';
  } else {
    if (!cdPerson.keep && !cdPerson.mine) {
      buttons += '<button type="button" class="cancel-btn" id="cd-accept">Accept</button>';
    }
    buttons += '<button type="button" class="cancel-btn" id="cd-block">Block</button>';
  }

  buttons += '<button type="button" class="cancel-btn" id="cd-forget">Forget</button>';

  body.innerHTML =
    labelBlockHtml(cdPerson, buttons, true) +
    cdFaceBlock() +
    '<div class="job-manifest-note" id="cd-status">' +
      cdEscapeHtml(cdMessage) + '</div>';
  cdTypeFields(body);

  cdArming('cd-block', 'Block', 'Block — press again', cdBlock);
  cdArming('cd-forget', 'Forget', 'Forget — press again', cdForget);
  cdArming('cd-faceable', cdPerson.faceable ? 'Take 😏 away' : 'Give it 😏', cdPerson.faceable ? 'Take 😏 away — press again' : 'Give it 😏: I accept this risk — press again', cdFaceable);
}



function cdPeerAction(action, extra) {
  var body = { publicKey: cdKey };
  Object.keys(extra || {}).forEach(function (k) { body[k] = extra[k]; });
  return cdPost('spirit/contact/script.js', action, body).then(function (r) {
    if (r.status !== 200) {
      cdStatus(action + ' failed: ' + r.status + ' ' + r.text);
      return false;
    }
    cdStatus('');
    cdChanged = true;
    return cdLoad().then(function () { return true; });
  });
}

var cdPage = ({
  mount: function (container, layer) {
    cdLayer = layer || {};
    container.innerHTML = '<div id="cd-body" class="stack fill" style="overflow:auto"></div>';

    cdById('cd-body').addEventListener('click', function (event) {
      var id = event.target && event.target.id;
      if (id === 'cd-accept') { cdPeerAction('accept'); return; }
      if (id === 'cd-unblock') { cdPeerAction('unblock'); return; }
    });

    cdById('cd-body').addEventListener('change', function (event) {
      if (!event.target || event.target.id !== 'cd-label-input') return;
      var typed = event.target.value.trim();
      var bad = typed ? ndLabelProblem(typed) : '';
      if (bad) { cdStatus(bad); return; }
      cdPeerAction('label', { myLabel: typed });
    });

  },

  open: function (params) {
    cdKey = (params && params.key) || '';
    cdPerson = null;
    cdChanged = false;
    cdLoad();
  },

});
return cdPage;
}

var cdRelay = (function () {
var iconReady = Promise.all(['spirit/element/icon/script.js', 'spirit/element/joinForm/script.js', 'spirit/element/faceForm/script.js', 'spirit/element/armingButton/script.js', 'spirit/contact/ownerBadge/script.js'].map(function (p) {
  return window.spirit && window.spirit.requireScript ? window.spirit.requireScript(p) : null;
}));

function panel(ndContainer, ndOptions) {
var ndEscapeHtml = spirit.escapeHtml;
function ndIconHtml(glyph) {
  var I = window.spirit.requireScript('spirit/element/icon/script.js');
  if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
  if (!I || typeof I.create !== 'function') return ndEscapeHtml(glyph);
  var hold = document.createElement('span');
  I.create(hold, { glyph: glyph });
  return hold.innerHTML;
}

function ndRelayKey() {
  if (!ndBadge) return '';
  return (ndBadge.roll && ndBadge.roll.relayKey)
    || (ndBadge.report && ndBadge.report.key)
    || ndBadge.key
    || '';
}

function ndNoKey(out, cls) {
  out.className = 'job-manifest-note ' + cls + ' is-error';
  out.textContent = 'this relay has not answered yet';
}

function ndLabelProblem(name) {
  var T = (typeof window !== 'undefined' && window.spirit && window.spirit.requireScript('spirit/type/string/label/script.js')) || null;
  if (!T || T instanceof Error || typeof T.isValid !== 'function') return '';
  try { T.isValid(name); return ''; } catch (e) { return (e && e.message) || 'not a label'; }
}
var ndLayer = {};

var ndKey = '';
var ndUrl = '';
var ndBadge = null;
var ndRows = [];
var ndLabel = '';
var ndMinted = '';
var ndChanged = false;
var ndRelayLabel = '';
var ndRelayNamed = '';

var ndOpenPanel = '';

var ndOwnerGroupOpen = false;


function ndPanel(id, mark, title, inner, extraClass) {
  var shut = ndOpenPanel !== id;
  return '<div class="stat-tile wide' + (extraClass ? ' ' + extraClass : '') + '">' +
    '<div class="panel-heading nd-fold" data-fold="' + ndEscapeHtml(id) + '"' +
      ' title="' + (shut ? 'Show' : 'Hide') + ' this">' +
      '<span class="nd-fold-mark">' + ndIconHtml(shut ? '▶️' : '🔽') + '</span> ' +
      (mark ? mark + ' ' : '') + ndEscapeHtml(title) +
    '</div>' +
    (shut ? '' : '<div class="nd-panel-body">' + inner + '</div>') +
    '</div>';
}

var ndAsked = false;

var ndUnlisted = false;

function ndPost(apiPath, verb, body) {
  return Promise.resolve(spirit.readyPromise).then(function () { return window.spirit.requireScript(apiPath); }).then(function (s) { return s[verb](body || {}); }).then(function (b) {
    return { status: 200, text: JSON.stringify(b), body: b };
  }, function (e) {
    var b = (e && e.body) || { ok: false, error: String((e && e.message) || e) };
    return { status: (e && e.status) || 500, text: JSON.stringify(b), body: b };
  });
}

function ndPeerPost(app, key, body) {
  return spirit.peerPost(String(key), app, body, { answer: true });
}


function ndBody() { return ndContainer.querySelector('[id="nd-body"]'); }


function ndLoad() {
  ndAsked = false;
  ndUnlisted = false;
  return Promise.resolve(spirit.readyPromise).then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return relaysOf(s, ndLabel || ''); }).then(function (r) { return r && r.body; })
    .then(function (data) {
      ndAsked = true;
      var rows = (data && data.rows) || [];
      ndBadge = rows.filter(function (row) { return row && row.key === ndKey; })[0] || null;
      if (ndBadge) ndUrl = ndBadge.url;
      ndUnlisted = !ndBadge && !!(data && Array.isArray(data.rows));
      ndRows = rows;
      if (ndBadge) {
        var said = (data && data.relayStatus) || {};
        ndBadge.report = said[ndUrl] || null;
      }
      ndSetTitle();
      ndRender();
    })
    .catch(function () { ndAsked = true; ndRender(); });
}


function ndIsLoopback(url) {
  var target;
  try { target = new URL(String(url || '')); }
  catch (e) { return false; }
  var host = String(target.hostname || '').toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
}

function ndWhyNotGreen() {
  if (!ndBadge.status) {
    return ndPanel('why-red', '⚠️', 'This relay did not answer',
      '<div>' + ndEscapeHtml(ndBadge.error || 'no answer') + '</div>' +
      '<div class="muted">Nothing is wrong with your node. A relay that is ' +
        'switched off and an address with a typo in it look the same from here, ' +
        'so this does not guess between them. If the address is right, it will ' +
        'go green by itself when the relay comes back.</div>');
  }

  return ndPanel('why-red', '⚠️', 'This relay answered, and you are not on it',
    '<div>It is running and reachable. It simply has no row in your name, ' +
      'so this node cannot send through it or be reached on it.</div>' +
    '<div class="muted">Rows are not self-service: whoever owns this relay ' +
      'mints an invite and gives you the token, and you claim a name with ' +
      'it. Until then the relay is listed here and does nothing for you.</div>');
}

function ndLocalHtml() {
  if (!ndIsLoopback(ndUrl)) return '';
  return ndPanel('local', '⚠️', 'Why this relay is not useful',
    '<div>This address points back at the machine you are on. ' +
      'Only programs running on this same computer can reach it — ' +
      'nobody else on the internet can, however well it is working.</div>' +
    '<div class="muted">A relay is the thing your friends\' nodes connect ' +
      'to in order to find yours. One that only this machine can reach has ' +
      'nobody to introduce you to: it is fine for trying things out on your ' +
      'own, and it cannot carry a single message to or from anyone else.' +
      '<br><br>' +
      'It stays in the list and costs you nothing. What it cannot do is be ' +
      'the relay you rely on — for that you want an address other people ' +
      'can reach, which is what the public one in this list is for.</div>');
}

function ndRefusedHtml(refused) {
  var when = Number(refused.at) > 0 && ndTime ? ndTime.local(Number(refused.at)) : String(refused.at || 'an unknown time');
  var remove = ndRemoveBody();
  return '<div class="stat-tile wide">' +
    '<div class="panel-heading">' + '⚠️' + ' This relay refused this node</div>' +
    '<div>Since ' + ndEscapeHtml(when) + ' it has answered “' +
      ndEscapeHtml(refused.why || 'your id is not a valid sender here') + '”. ' +
      'Your seat is gone: the relay no longer holds a row for this node, so it sends nothing through it ' +
      'and holds no stream to it.</div>' +
    '<div class="muted">Only a new invite from its owner brings the seat back. ' +
      'Ask them for one, then claim with it below.</div>' +
    remove +
    '</div>';
}

function ndRemoveRefusal() {
  var badge = window.spirit && window.spirit.requireScript('spirit/contact/ownerBadge/script.js');
  if (!badge || typeof badge.removalRefusal !== 'function') return 'this page cannot tell whether it may be removed';
  return badge.removalRefusal(ndRows, ndUrl);
}
function ndRemoveBody() {
  var why = ndRemoveRefusal();
  if (why) return '<div class="job-manifest-note">It cannot be removed: ' + ndEscapeHtml(why) + '.</div>';
  return '<div class="start-job-form"><button type="button" class="cancel-btn nd-remove">Remove this relay</button></div>' +
    '<div class="job-manifest-note nd-remove-out">Remove takes it off this node\'s list and gives up the seat record here.</div>';
}
function ndFaceableHtml() {
  if (!ndBadge || !ndRelayKey() || (window.spirit && window.spirit.transport)) return '';
  if (!ndBadge.faceable && !(ndBadge.claimed || ndBadge.owned)) return '';
  var gives = '<b>What 😏 gives:</b> your face on this relay can run programs, read and change files, and change grants on ' +
    'this machine. That person and anyone holding this relay can do all of that as you, and so can anyone who reads your login mail.';
  var words = gives + ' <b>Taking 😏 away</b> ends that.';
  if (!ndBadge.faceable) {
    if (ndBadge.owned) words = '<b>This relay says you own it.</b> Its word proves nothing. If you DID install this relay on a VPS and you ' +
      'DID set its DNS records, press this. If you did not, this relay is lying to you: do not press. ' + gives;
    else words = '<b>You do not own this relay:</b> ' + (ndBadge.ownerLabel ? 'this relay says it is owned by ' + ndEscapeHtml(ndBadge.ownerLabel) : 'this relay does not say who owns it') +
      '. You would have to trust whoever runs it, and whoever can break into its machine, with this machine. ' + gives;
  }
  return ndPanel('faceable', '😏', 'Give this relay full face capability', '<div>' + words + '</div>' +
    '<div class="start-job-form"><button type="button" class="cancel-btn nd-faceable">' + (ndBadge.faceable ? 'Take 😏 away' : 'Give it 😏') + '</button></div>');
}
function ndFaceable() {
  return ndPost('spirit/contact/script.js', 'faceable', { key: ndRelayKey(), faceable: !ndBadge.faceable });
}

function ndRemoveHtml() {
  return ndPanel('remove', '⚠️', 'Remove this relay from your list', ndRemoveBody());
}

function ndLeaveHtml() {
  if (!ndBadge || !ndBadge.claimed || ndBadge.owned) return '';
  return ndPanel('leave', '🚪', 'Leave this relay',
    '<div class="start-job-form"><button type="button" class="cancel-btn nd-leave">Leave this relay</button></div>' +
    '<div class="job-manifest-note nd-leave-out">Leave gives up your seat on this relay, and the email and face name it holds for you. It stays on your list, so you can join again.</div>');
}
function ndLeave(button) {
  button.disabled = true;
  return ndPost('spirit/contact/script.js', 'leave', { key: ndKey }).then(function (r) {
    var said = (r && r.body) || {};
    var out = ndContainer.querySelector('.nd-leave-out');
    if (r && r.status === 200 && said.url) { if (out) out.textContent = 'You left this relay.'; return; }
    button.disabled = false;
    if (out) out.textContent = 'not left: ' + (said.error || 'no answer');
  });
}

function ndRemove() {
  if (ndRemoveRefusal()) return;
  return ndPost('spirit/contact/script.js', 'forget', { publicKey: ndKey }).then(function (r) {
    var said = (r && r.body) || {};
    if (said.forgotten) { if (typeof ndLayer.close === 'function') ndLayer.close(); return; }
    var out = ndContainer.querySelector('.nd-remove-out');
    if (out) out.textContent = 'not removed: ' + (said.error || 'no answer');
  });
}

function ndReportHtml() {
  if (!ndBadge) {
    if (!ndAsked) {
      return '<div class="stat-tile wide"><div class="job-log-empty">asking that relay…</div></div>';
    }
    if (ndUnlisted) {
      return '<div class="stat-tile wide"><div class="job-log-empty">' +
        ndEscapeHtml(ndUrl) + ' is not on this node’s relay list yet. ' +
        'Claim a seat on it below: a claim that succeeds is what puts it on the list.' +
        '</div></div>';
    }
    return '<div class="stat-tile wide"><div class="job-log-empty">' +
      'This node could not get an answer about ' + ndEscapeHtml(ndUrl) + '. ' +
      'It is either unreachable from here, or this node is running older code than it is.' +
      '</div></div>';
  }

  if (ndBadge.refused) return ndRefusedHtml(ndBadge.refused);

  if (!ndBadge.owned && ndBadge.claimed) {
    var c = ndBadge.roll || {};
    return ndPanel('relay', 'ℹ️', 'What this relay says', factRow([
      ['Owner', c.owner || '(unknown)'],
      ['You', c.myLabel || '(unknown)'],
    ]));
  }

  if (!ndBadge.owned) return ndWhyNotGreen();

  if (!ndBadge.report) {
    return ndPanel('relay', 'ℹ️', 'What this relay says',
      '<div class="job-log-empty">this relay has not reported yet</div>');
  }
  var report = ndBadge.report;
  var facts = [
    ['Owner', report.owner || '(none)'],
    ['Mode', report.mode || '(unknown)'],
    ['Peers', report.peers == null ? '(unknown)' : report.peers],
    ['Connected', report.present == null ? '(unknown)' : report.present],
  ];
  return ndPanel('relay', 'ℹ️', 'What this relay says',
    factRow(facts.concat(ndGovernorFacts(report))));
}

function ndGovernorFacts(report) {
  var rows = [];
  var mem = report.memory || {};
  var mb = function (b) { return (Math.round((b || 0) / 104857.6) / 10) + ' MB'; };
  if (typeof mem.heapUsed === 'number') {
    var heap = mb(mem.heapUsed);
    if (typeof report.ramLimitMB === 'number') {
      heap += ' of ' + report.ramLimitMB + ' MB (' +
        Math.round(mem.heapUsed / (report.ramLimitMB * 1048576) * 100) + '%)';
    }
    rows.push(['Heap', heap]);
    if (typeof mem.rss === 'number') rows.push(['RSS', mb(mem.rss)]);
  }
  if (typeof report.routes === 'number') rows.push(['In flight', report.routes]);
  var m = report.meter;
  if (m && typeof m.posts === 'number') {
    rows.push(['Activity', m.posts + ' posts, ' + (m.bytesPerSec || 0) + ' B/s over ' + (m.seconds || 0) + ' s']);
  }
  var c = report.capacity;
  if (c && typeof c.members === 'number') rows.push(['Members it can serve', c.members + (typeof c.ramLimitMB === 'number' ? ' with ' + c.ramLimitMB + ' MB of RAM' : '')]);
  var d = report.decision;
  if (d) {
    rows.push(['Last move', d.from + ' → ' + d.to + ': ' + d.why +
      (d.closed ? ', closed ' + d.closed : '') + (d.at && ndTime ? ' at ' + ndTime.clock(Number(d.at)) : '')]);
  }
  return rows;
}


function ndClaimHtml() {
  if (!ndUnlisted) {
    if (!ndBadge || ndBadge.owned || ndBadge.claimed) return '';
  }
  return ndPanel('claim', '▶️', 'Claim a seat on this relay',
    '<div class="nd-join-form"></div>',
    'natter-claim');
}

function ndEmailHtml() {
  if (!ndBadge || !(ndBadge.owned || ndBadge.claimed)) return '';
  if (!(ndBadge.services && ndBadge.services.sendMail === true)) return '';
  if (!ndJoinForm()) return '';
  var w = ndJoinForm().words({ seated: true });
  return ndPanel('email', '✉️', w.title, '<div class="nd-join-form"></div>', 'natter-email');
}

function ndFaceHtml() {
  var form = window.spirit.requireScript('spirit/element/faceForm/script.js');
  if (form instanceof Error || typeof (form && form.then) === 'function') form = null;
  if (!ndBadge || !form || !form.offers([ndBadge])) return '';
  return ndPanel('face', '🌐', 'A face name', '<div class="nd-face-form"></div>', 'natter-face');
}

function ndJoinForm() { return (window.spirit.requireScript('spirit/element/joinForm/script.js')) || null; }

function ndInviteRowsHtml() {
  var report = ndBadge && ndBadge.report;
  if (!report) {
    return '<div class="job-log-empty">' +
      (ndAsked ? 'this relay has not said what is outstanding' : 'asking that relay\u2026') +
      '</div>';
  }
  var rows = (report.invites || []).slice();

  var body;
  if (!rows.length) {
    body = '<div class="job-log-empty">nothing outstanding — every invite ' +
      'has been claimed, revoked or expired</div>';
  } else {
    rows.sort(function (a, b) {
      return (Number(a && a.expires) || 0) - (Number(b && b.expires) || 0);
    });
    body = '<table class="jobs-table"><thead><tr>' +
      '<th>Name on the invite</th><th>Expires</th><th>Invited by</th><th></th>' +
      '</tr></thead><tbody>' +
      rows.map(function (row) {
        var label = String((row && row.label) || '');
        var lapsed = ndInviteLapsed(row);
        return '<tr class="job-row">' +
          '<td class="label-cell">' + ndEscapeHtml(label) + '</td>' +
          '<td' + (lapsed ? ' title="this one has lapsed and no longer opens anything"' : '') + '>' +
            ndEscapeHtml(ndInviteWhen(row)) + '</td>' +
          '<td class="label-cell">' + ndEscapeHtml(String((row && row.invitedBy) || '')) + '</td>' +
          '<td><button type="button" class="cancel-btn nd-inv-revoke"' +
            ' data-invite-label="' + ndEscapeHtml(label) + '">Revoke</button></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table>';
  }

  return body +
    '<div class="job-manifest-note">Revoking a name takes back every ' +
    'outstanding invite under it. An invite that has already been claimed ' +
    'is not here — the seat is on the peer list now.</div>' +
    '<div class="job-manifest-note nd-inv-revoke-out"></div>';
}

function ndInviteCount() {
  var report = ndBadge && ndBadge.report;
  if (!report) return '';
  var n = (report.invites || []).length;
  return n ? ' (' + n + ')' : '';
}

function ndInviteLapsed(row) {
  var at = Number(row && row.expires);
  return !isNaN(at) && at <= Date.now();
}

function ndInviteWhen(row) {
  var at = Number(row && row.expires);
  if (isNaN(at) || !at) return 'unknown';
  var ms = at - Date.now();
  if (ms <= 0) return 'expired';
  var mins = Math.floor(ms / 60000);
  if (mins < 60) return 'in ' + mins + (mins === 1 ? ' minute' : ' minutes');
  var hours = Math.floor(mins / 60);
  if (hours < 48) return 'in ' + hours + (hours === 1 ? ' hour' : ' hours');
  return 'in ' + Math.floor(hours / 24) + ' days';
}

function ndOwnerGroupHtml(inner) {
  if (!ndBadge || !ndBadge.owned) return '';
  var shut = !ndOwnerGroupOpen;
  return '<div class="stat-tile wide nd-group">' +
    '<div class="panel-heading nd-group-fold"' +
      ' title="' + (shut ? 'Show' : 'Hide') + ' what you can do as owner">' +
      '<span class="nd-fold-mark">' +
        ndIconHtml(shut ? '▶️' : '🔽') + '</span> ' +
      '⭐' + ' Managing my relay' +
    '</div>' +
    (shut ? '' : '<div class="nd-group-body">' + inner + '</div>') +
    '</div>';
}

function ndRelayLabelHtml() {
  if (!ndBadge || !ndBadge.owned) return '';
  var roll = ndBadge.roll || {};
  var now = ndRelayNamed || roll.relayLabel || '';
  return ndPanel('relaylabel', 'ℹ️', 'Change what this relay is called',
    '<div class="start-job-form card">' +
    '<label class="field-label grow">Public label of this relay' +
      '<input type="text" class="nd-relay-label"' +
      ' value="' + ndEscapeHtml(now) + '"' +
      ' placeholder="' + (now ? '' : 'this relay has not been named') + '"></label>' +
    '<button type="button" class="cancel-btn nd-relay-label-go">Change</button>' +
    '</div>' +
    '<div class="job-manifest-note">Everybody on this relay sees this. The name in ' +
      'your own list is yours alone and nobody else ever sees it.</div>' +
    '<div class="job-manifest-note nd-relay-label-out"></div>',
    'natter-relaylabel');
}

function ndMyLabelHtml() {
  if (!ndBadge) return '';
  return '<div class="nd-my-label">' + labelBlockHtml(ndBadge, '', false, ndBadge.myLabel || ndBadge.label || '') + '<div class="job-manifest-note nd-my-label-out"></div></div>';
}

function ndSetMyLabel(input) {
  var out = ndContainer.querySelector('.nd-my-label-out');
  function say(text) { if (out) out.textContent = text; }
  var typed = String(input.value || '').trim();
  var bad = typed ? ndLabelProblem(typed) : '';
  if (bad) { say(bad); return; }
  if (!ndKey) { ndNoKey(out, 'nd-my-label-out'); return; }
  say('asking…');
  ndPost('spirit/contact/script.js', 'label', { publicKey: ndKey, myLabel: typed }).then(function (r) {
    if (r.status !== 200) { say('label failed: ' + r.status + ' ' + r.text); return; }
    ndChanged = true;
    say('');
    ndLoad();
  });
}

function ndSetRelayLabel(button) {
  var panel = button.closest('.natter-relaylabel');
  var out = panel.querySelector('.nd-relay-label-out');
  var wanted = panel.querySelector('.nd-relay-label').value.trim();

  function say(text, bad) {
    out.className = 'job-manifest-note nd-relay-label-out ' + (bad ? 'is-error' : 'is-token');
    out.textContent = text;
  }

  var badName = ndLabelProblem(wanted);
  if (badName) { say(badName, true); return; }

  var relayKey = ndRelayKey();
  if (!relayKey) { ndNoKey(out, 'nd-relay-label-out'); return; }

  say('asking…');
  ndPeerPost('relay', relayKey, { relayLabel: { label: wanted } }).then(function (r) {
    var said = r && r.reply;
    if (r && r.ok && said && said.ok !== false) {
      say('this relay is called ' + (said.label || wanted) + ' now');
      ndRelayNamed = String(said.label || wanted);
      ndChanged = true;
      return;
    }
    say((said && said.error) || (r && r.error) || 'refused', true);
  });
}

var ndAlloc = null;
var ndAllocAsked = false;
var ndAllocSaid = '';
function ndAllocMembers(ramMB) {
  var r = (ndAlloc && ndAlloc.running) || {};
  var mb = Number(ramMB) - Number(r.atRestMB || 0);
  if (!(mb > 0)) return 0;
  return Math.floor(Math.floor(mb * Number(r.streamsPerMB || 16)) / Number(r.seatStreams || 3));
}
function ndReadAlloc() {
  var relayKey = ndRelayKey();
  if (!relayKey) return;
  ndAllocAsked = true;
  ndPeerPost('relay', relayKey, { config: {} }).then(function (r) {
    ndAlloc = r && r.ok && r.body ? r.body : null;
    if (!ndAlloc) ndAllocSaid = (r && (r.error || (r.body && r.body.error))) || 'the relay did not say';
    ndRender();
  });
}
function ndAllocationHtml() {
  if (!ndBadge || !ndBadge.owned) return '';
  if (!ndAlloc && !ndAllocAsked) ndReadAlloc();
  if (!ndAlloc) {
    return ndPanel('allocation', 'ℹ️', 'Memory and disc',
      '<div class="job-manifest-note">' + ndEscapeHtml(ndAllocSaid || 'asking that relay…') + '</div>', 'natter-allocation');
  }
  var f = ndAlloc.onFile || {};
  var run = ndAlloc.running || {};
  var room = ndAlloc.room || {};
  var roll = ndAlloc.roll || {};
  var ram = f.ramLimitMB !== undefined ? f.ramLimitMB : run.ramLimitMB;
  var disc = f.discLimitMB !== undefined ? f.discLimitMB : run.discLimitMB;
  var gb = function (mb) { return mb === undefined || mb === null ? 'not known' : (Math.round(Number(mb) / 1024 * 100) / 100) + ' GB'; };
  return ndPanel('allocation', 'ℹ️', 'Memory and disc',
    factRow([
      ['Memory set', ram + ' MB'], ['Memory running', run.ramLimitMB + ' MB'],
      ['The box can give', (room.ramMaxMB !== undefined ? room.ramMaxMB + ' MB' : 'not known')],
      ['The relay at rest', (run.atRestMB || 0) + ' MB'], ['Members served now', run.members === undefined || run.members === null ? 'no limit' : run.members],
    ]) +
    factRow([
      ['Disc set', gb(disc)], ['Disc running', gb(run.discLimitMB)],
      ['The box can give', gb(room.discMaxMB)],
      ['The roll uses', (roll.discUsedMB || 0) + ' MB'],
    ]) +
    '<div class="start-job-form card">' +
      '<label class="field-label">Memory, MB<input type="number" min="1" class="nd-alloc-ram" value="' + ndEscapeHtml(ram) + '"></label>' +
      '<span class="job-manifest-note nd-alloc-serves">serves ' + ndAllocMembers(ram) + ' members</span>' +
      '<label class="field-label">Disc, GB<input type="number" min="0.01" step="0.01" class="nd-alloc-disc" value="' + ndEscapeHtml(Math.round(Number(disc) / 1024 * 100) / 100) + '"></label>' +
      '<button type="button" class="cancel-btn nd-alloc-save">Save</button>' +
      '<button type="button" class="cancel-btn nd-alloc-restart">Restart</button>' +
    '</div>' +
    '<div class="job-manifest-note">More memory or disc applies at once; less applies at the next restart of the relay.</div>' +
    '<div class="job-manifest-note nd-alloc-out">' + ndEscapeHtml(ndAllocSaid) + '</div>',
    'natter-allocation');
}
function ndAllocTyped(input) {
  var panel = input.closest('.natter-allocation');
  var said = panel && panel.querySelector('.nd-alloc-serves');
  if (said) said.textContent = 'serves ' + ndAllocMembers(input.value) + ' members';
}
function ndAllocAsk(ask, out) {
  var relayKey = ndRelayKey();
  if (!relayKey) { ndNoKey(out, 'nd-alloc-out'); return; }
  out.textContent = 'asking…';
  ndPeerPost('relay', relayKey, { config: ask }).then(function (r) {
    var b = r && r.body;
    if (r && r.ok && b && b.ok !== false) {
      var when = function (w) { return w === 'now' ? 'now' : 'at the next restart'; };
      ndAllocSaid = ask.restart
        ? (b.restarting ? 'restarting now: it comes back on the figures in its file' : 'this relay cannot restart itself: ' + (b.restartRefused || 'no restarter'))
        : 'saved: ' + b.after.ramLimitMB + ' MB memory (' + b.after.members + ' members) ' + when(b.ram) + ', ' +
          (Math.round(b.after.discLimitMB / 1024 * 100) / 100) + ' GB disc ' + when(b.disc);
      ndAlloc = null;
      ndAllocAsked = false;
      ndRender();
      return;
    }
    ndAllocSaid = (b && b.error) || (r && r.error) || 'refused';
    out.className = 'job-manifest-note nd-alloc-out is-error';
    out.textContent = ndAllocSaid;
  });
}
function ndAllocSave(button) {
  var panel = button.closest('.natter-allocation');
  ndAllocAsk({ ramLimitMB: Number(panel.querySelector('.nd-alloc-ram').value), discLimitMB: Math.round(Number(panel.querySelector('.nd-alloc-disc').value) * 1024) },
    panel.querySelector('.nd-alloc-out'));
}
function ndAllocRestart(button) {
  ndAllocAsk({ restart: true }, button.closest('.natter-allocation').querySelector('.nd-alloc-out'));
}





function ndInvitePanel() {
  if (!ndBadge || !ndBadge.owned) return '';
  return ndPanel('invite', '⭐', 'Invites' + ndInviteCount(),
    '<div class="start-job-form card">' +
    '<label class="field-label grow">Invite name<input type="text" class="natter-inv-label" placeholder="e.g. saint"></label>' +
    '<label class="field-label">Days<input type="number" class="natter-inv-days" min="1" max="15" value="7"></label>' +
    '<label class="field-label grow">Token<input type="text" class="natter-inv-token" placeholder="(optional, spoken)"></label>' +
    '<button type="button" class="cancel-btn natter-inv-go">Invite</button>' +
    '</div>' +
    '<span class="natter-inv-out"></span>' +
    ndInviteRowsHtml(),
    'natter-mint natter-invites');
}



function ndRelayName() {
  var roll = (ndBadge && ndBadge.roll) || {};
  return roll.relayLabel || ndRelayLabel || ndUrl || '';
}

function ndSetTitle() {
  if (typeof ndLayer.setTitle !== 'function') return;
  var name = ndRelayName();
  ndLayer.setTitle(name ? 'Relay Details for ' + name : 'Relay Details');
}

function ndArming(body) {
  var E = window.spirit.requireScript('spirit/element/armingButton/script.js');
  if (E instanceof Error || typeof (E && E.then) === 'function') E = null;
  if (!E) return;
  var each = function (selector, fn) { Array.prototype.forEach.call(body.querySelectorAll(selector), fn); };
  var attach = function (button, armedLabel, run) {
    E.attach(button, { label: button.textContent, armedLabel: armedLabel, run: function () { return run(button); } });
  };
  each('.nd-alloc-restart', function (b) { attach(b, 'Restart? Every stream drops', ndAllocRestart); });
  each('.nd-inv-revoke', function (b) { attach(b, 'Revoke ' + (b.getAttribute('data-invite-label') || '') + '?', ndRevoke); });
  each('.nd-faceable', function (b) { attach(b, ndBadge && ndBadge.faceable ? 'Take 😏 away: press again' : 'Give it 😏, I accept this risk: press again', ndFaceable); });
  each('.nd-remove', function (b) { attach(b, 'Press again to remove', ndRemove); });
  each('.nd-leave', function (b) { attach(b, 'Press again to leave', ndLeave); });
}

function ndRender() {
  var body = ndBody();
  if (!body) return;
  var name = ndRelayNamed || ndRelayName();
  body.innerHTML =
    (name ? '<div class="panel-heading nd-name">' + ndEscapeHtml(name) + '</div>' : '') +
    ndMyLabelHtml() +
    ndReportHtml() +
    ndLocalHtml() +
    ndClaimHtml() +
    ndEmailHtml() +
    ndFaceHtml() +
    ndOwnerGroupHtml(
      ndRelayLabelHtml() +
      ndAllocationHtml() +
      ndInvitePanel()
    ) +
    ndFaceableHtml() +
    ndLeaveHtml() +
    ndRemoveHtml();
  ndTypeFields(body);
  ndMountForms(body);
  ndArming(body);
}

function ndMountForms(body) {
  var here = Object.assign({ url: ndUrl, label: (ndBadge && ndBadge.label) || ndUrl, key: ndKey }, ndBadge || {});
  var claimed = function () { ndChanged = true; if (typeof ndLayer.close === 'function') ndLayer.close(); };
  Array.prototype.forEach.call(body.querySelectorAll('.nd-join-form'), function (box) { if (typeof window.spirit.requireScript('spirit/element/joinForm/script.js').mount === 'function') window.spirit.requireScript('spirit/element/joinForm/script.js').mount(box, { relays: [here], fixed: ndUrl, claimed: claimed }); });
  var face = body.querySelector('.nd-face-form');
  if (face && typeof window.spirit.requireScript('spirit/element/faceForm/script.js').mount === 'function') window.spirit.requireScript('spirit/element/faceForm/script.js').mount(face, { relays: [here], fixed: ndUrl, reload: function () { return Promise.resolve(); } });
}




function ndRevoke(button) {
  var panel = button.closest('.natter-invites');
  var out = panel.querySelector('.nd-inv-revoke-out');
  var label = button.getAttribute('data-invite-label') || '';
  if (!label) return;


  var relayKey = (ndBadge && ndBadge.report && ndBadge.report.key) || '';
  if (!relayKey) {
    out.className = 'job-manifest-note nd-inv-revoke-out is-error';
    out.textContent = 'this relay has not answered yet';
    return;
  }

  button.disabled = true;
  return ndPeerPost('relay', relayKey, { revoke: { label: label } }).then(function (r) {
    var said = r.body;
    var ok = r.ok && said && said.ok;
    out.className = 'job-manifest-note nd-inv-revoke-out ' + (ok ? 'is-token' : 'is-error');
    if (!ok) {
      out.textContent = (said && said.error) || r.error || ('HTTP ' + r.status);
      button.disabled = false;
      return;
    }
    var n = Number(said.revoked) || 0;
    out.textContent = n
      ? 'revoked ' + n + (n === 1 ? ' invite for ' : ' invites for ') + label
      : 'nothing outstanding for ' + label + ' — it had already lapsed or been claimed';
    ndChanged = true;
  });
}

function ndMint(button) {
  var panel = button.closest('.natter-mint');
  function field(cls) { return panel.querySelector('.' + cls); }
  var out = field('natter-inv-out');
  var label = field('natter-inv-label').value.trim();
  var days = Number(field('natter-inv-days').value) || 7;
  var spoken = field('natter-inv-token').value.trim();

  var relayKey = ndRelayKey();
  if (!relayKey) { ndNoKey(out, 'natter-inv-out'); return; }

  ndPeerPost('relay', relayKey, {
    invite: { label: label, days: days, token: spoken },
  }).then(function (r) {
    var said = r.body;
    var token = (said && said.invite && said.invite.token) || '';
    if (token) {
      ndMinted = label;
      ndChanged = true;
    }
    var ok = !!token;
    out.className = 'natter-inv-out ' + (ok ? 'is-token' : 'is-error');
    out.textContent = ok
      ? token + '  ->  ' + ndUrl
      : (said && said.error) || r.error || ('HTTP ' + r.status);
  });
}

var ndPage = ({

  mount: function (container, layer) {
    ndLayer = layer || {};
    container.innerHTML = '<div id="nd-body" class="stack fill" style="overflow:auto"></div>';

    ndStops.push(Promise.resolve(window.spirit.requireScript('spirit/contact/script.js')).then(function () {
      if (ndGone || !contacts()) return function () {};
      return contacts().watch(ndHearRow);
    }));
    ndStops.push(Promise.resolve(window.spirit.requireScript('spirit/contact/script.js')).then(function () {
      if (ndGone || !contacts() || typeof contacts().hear !== 'function') return function () {};
      return contacts().hear(function (event) {
        if (ndGone || !event || event.kind !== 'status' || !event.report || !ndBadge || event.relay !== ndUrl) return;
        ndBadge.report = event.report;
        ndRender();
      });
    }));

    ndBody().addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) return;

      if (target.closest('.nd-group-fold')) {
        ndOwnerGroupOpen = !ndOwnerGroupOpen;
        ndRender();
        return;
      }

      var bar = target.closest('.nd-fold');
      if (bar) {
        var id = bar.getAttribute('data-fold');
        if (id) {
          ndOpenPanel = (ndOpenPanel === id) ? '' : id;
          ndRender();
        }
        return;
      }

      var mintBtn = target.closest('.natter-inv-go');
      if (mintBtn) { ndMint(mintBtn); return; }

      var relayLabelBtn = target.closest('.nd-relay-label-go');
      if (relayLabelBtn) { ndSetRelayLabel(relayLabelBtn); return; }

      var allocSave = target.closest('.nd-alloc-save');
      if (allocSave) { ndAllocSave(allocSave); return; }







    });


    ndBody().addEventListener('change', function (event) {
      var t = event.target;
      if (t && t.id === 'cd-label-input') ndSetMyLabel(t);
    });

    ndBody().addEventListener('input', function (event) {
      var t = event.target;
      if (t && t.classList && t.classList.contains('nd-alloc-ram')) ndAllocTyped(t);
    });

  },

  open: function (params) {
    ndKey = (params && params.key) || '';
    ndUrl = (params && params.url) || '';
    ndRelayNamed = '';
    ndLabel = (params && params.label) || '';
    ndRelayLabel = (params && params.relayLabel) || '';
    ndBadge = null;
    ndAsked = false;
    ndMinted = '';
    ndChanged = false;
    ndOpenPanel = '';

    ndSetTitle();
    ndRender();
    ndLoad();
  },

});

var ndGone = false;
var ndStops = [];
function ndShown(badge) {
  var plain = Object.assign({}, badge);
  delete plain.present;
  delete plain.at;
  return JSON.stringify(plain);
}
function ndHearRow(key, row) {
  if (ndGone || !key) return;
  if (row && row.relay === true && row.url) {
    var kept = false;
    ndRows = ndRows.map(function (r) { if (r && r.url === row.url) { kept = true; return Object.assign({}, r, row); } return r; });
    if (!kept) ndRows.push(row);
  }
  if (key !== ndKey) return;
  if (!row) {
    if (contacts() && contacts().contact(key)) return;
    ndBadge = null; ndUnlisted = true; ndRender(); return;
  }
  var next = Object.assign({}, ndBadge || {}, row);
  next.face = { name: typeof row.face === 'string' ? row.face : ((ndBadge && ndBadge.face && ndBadge.face.name) || ''), email: '' };
  if (ndBadge && ndShown(ndBadge) === ndShown(next)) return;
  ndUnlisted = false;
  if (row.url) ndUrl = row.url;
  if ((next.roll || {}).relayLabel && (next.roll || {}).relayLabel !== ((ndBadge && ndBadge.roll) || {}).relayLabel) ndRelayNamed = '';
  ndBadge = next;
  ndSetTitle();
  ndRender();
}

ndPage.mount(ndContainer, ndOptions.layer);
ndPage.open(ndOptions);
iconReady.then(function () { if (!ndGone) ndRender(); }, function () {});
return {
  destroy: function () {
    ndGone = true;
    ndStops.forEach(function (stop) { Promise.resolve(stop).then(function (fn) { if (typeof fn === 'function') fn(); }); });
    ndStops = [];
    ndContainer.innerHTML = '';
  },
};
}

return panel;
}());

if (window.spirit && window.spirit.requireScript) window.spirit.requireScript('spirit/element/armingButton/script.js');
if (window.spirit && window.spirit.requireScript) window.spirit.requireScript('spirit/element/fieldInput/script.js');
if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/word/script.js'); window.spirit.requireScript('spirit/type/number/integer/script.js'); window.spirit.requireScript('spirit/type/number/float/script.js'); }
function typedField() { var FI = window.spirit.requireScript('spirit/element/fieldInput/script.js'); return FI && !(FI instanceof Error) && typeof FI.attach === 'function' ? FI : null; }
function cdTypeFields(scope) {
  var FI = typedField();
  if (!FI || !scope) return;
  var label = scope.querySelector('#cd-label-input');
  if (label) FI.attach(label, 'spirit/type/string/label/script.js');
}
function ndTypeFields(scope) {
  var FI = typedField();
  if (!FI || !scope) return;
  var one = function (sel) { return scope.querySelector(sel); };
  if (one('.nd-relay-label')) FI.attach(one('.nd-relay-label'), 'spirit/type/string/label/script.js');
  if (one('#cd-label-input')) FI.attach(one('#cd-label-input'), 'spirit/type/string/label/script.js');
  if (one('.nd-alloc-ram')) FI.attach(one('.nd-alloc-ram'), 'spirit/type/number/integer/script.js');
  if (one('.nd-alloc-disc')) FI.attach(one('.nd-alloc-disc'), 'spirit/type/number/float/script.js');
  if (one('.natter-inv-label')) FI.attach(one('.natter-inv-label'), 'spirit/type/string/label/script.js');
  if (one('.natter-inv-days')) FI.attach(one('.natter-inv-days'), 'spirit/type/number/integer/script.js');
  if (one('.natter-inv-token')) FI.attach(one('.natter-inv-token'), 'spirit/type/string/word/script.js');
}
  module.exports = {
  create: function (container, options) {
    var o = options || {};
    var done = { destroy: function () { container.innerHTML = ''; } };
    if (!o.key) {
      var note = document.createElement('div');
      note.className = 'job-manifest-note';
      note.textContent = 'not configured: no contact named';
      if (note.style) note.style.overflow = 'hidden';
      container.appendChild(note);
      return done;
    }
    var C = contacts();
    var held = C && typeof C.contact === 'function' ? C.contact(o.key) : null;
    var relay = o.relay === true || (o.relay !== false && !!held && held.relay === true);
    if (relay) return cdRelay(container, o);
    var page = cdInstance(container);
    page.mount(container, o.layer);
    page.open(o);
    return done;
  },
};
}());
