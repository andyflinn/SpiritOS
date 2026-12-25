'use strict';
(function () {


var TRUE = true;
var FALSE = false;
var NONE = null;

var CATALOGUE = [];
var BY_CODE = Object.create(null);
var BY_TEXT = Object.create(null);
var BY_PREFIX = [];

let nextId = 0;

function define(name, e) {
  var code = String(name);
  if (BY_CODE[code]) throw new Error('spiritErrors: ' + code + ' is already declared');
  var entry = {
    code: code,
    id: ++nextId,
    status: e.status,
    text: e.texts ? e.texts[0] : (e.prefixes ? e.prefixes[0] : code),
    texts: e.texts || [],
    prefixes: e.prefixes || [],
    alsoStatus: e.alsoStatus || [],
    presence: e.presence === undefined ? NONE : e.presence,
    retry: e.retry || 'no',
    fault: e.fault || 'caller',
    note: e.note || '',
  };
  CATALOGUE.push(entry);
  BY_CODE[code] = entry;
  entry.texts.forEach(function (t) { BY_TEXT[t] = entry; });
  entry.prefixes.forEach(function (p) { BY_PREFIX.push({ prefix: p, entry: entry }); });
  return entry;
}


define('peer-unreachable', {
  status: 503, presence: FALSE, retry: 'after', fault: 'target',
  texts: ['peer not reachable', 'that peer is not reachable right now'],
  note: 'The relay speaking about its own member: nobody is on the other end. ' +
    'The one refusal that says ABSENT.',
});
define('target-busy', {
  status: 503, presence: TRUE, retry: 'after', fault: 'target',
  texts: ['target is busy'],
  note: 'They are there and occupied. A busy refusal PROVES presence, which ' +
    'is why "a failed post means absent" was never right.',
});
define('target-unreached', {
  status: 502, presence: NONE, retry: 'after', fault: 'relay',
  texts: ['target could not be reached'],
  note: 'The relay could not hand the request to the target. Says nothing ' +
    'about the person, only about the road.',
});
define('address-too-early', {
  status: 429, presence: NONE, retry: 'after', fault: 'caller',
  prefixes: ['too early — wait'],
  note: 'This address asked the relay again inside its ban; the ban doubled. Wait retryAfterMs.',
});
define('address-busy', {
  status: 503, presence: NONE, retry: 'after', fault: 'relay',
  texts: ['busy'],
  note: 'The relay\'s strangers\' table is full and no entry has expired. Wait retryAfterMs.',
});
define('claim-key-mismatch', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['the claim names a different key than the one that signed it'],
  note: 'A claim on the one door names a key other than the post\'s own signer (goal/G22.6).',
});
define('no-answer', {
  status: 504, presence: NONE, retry: 'after', fault: 'target',
  texts: ['no answer yet'], prefixes: ['no answer within'],
  note: 'Delivered, not answered in time. Presence is left alone: a slow ' +
    'reply is not an absence, and the delivery happened before now.',
});
define('gave-up', {
  status: 504, presence: NONE, retry: 'no', fault: 'node',
  prefixes: ['gave up after'],
  note: 'This node\'s own patience ran out. A fact about the waiting, not ' +
    'about anybody.',
});


define('no-time-left', {
  status: 503, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['no time left', 'not enough time to try'],
  note: 'The budget the caller carried ran out before the wire. A fact about ' +
    'the REQUEST, so retrying it cannot help (R5).',
});
define('router-full', {
  status: 503, presence: NONE, retry: 'after', fault: 'relay',
  texts: ['router full'],
});
define('too-many-in-flight', {
  status: 429, presence: NONE, retry: 'after', fault: 'caller',
  texts: ['too many in flight'],
});
define('already-in-flight', {
  status: 409, presence: NONE, retry: 'after', fault: 'caller',
  texts: ['already in flight'],
});
define('too-many-claims', {
  status: 429, presence: NONE, retry: 'after', fault: 'caller',
  texts: ['too many claims'],
});
define('node-queue-full', {
  status: 503, presence: NONE, retry: 'after', fault: 'node',
  texts: ['this node has too much waiting to send'],
  note: 'Refused at this node\'s own door, before anything was signed.',
});
define('memory-full', {
  status: 507, presence: NONE, retry: 'no', fault: 'node',
  texts: ['memory is full of the people you added'],
  note: 'The owner\'s cache cap is spent on added people alone (0021). Not ' +
    'a retry: nothing changes until the owner raises the cap or lets ' +
    'somebody go — "it\'s just reality".',
});
define('relay-not-configurable', {
  status: 501, presence: NONE, retry: 'no', fault: 'target',
  texts: ['this relay has no configuration file to write'],
  note: 'A relay built in process (a suite) has no config.json and no hands ' +
    'to write one. Nothing to retry and nothing the owner can fix from here.',
});
define('shrink-would-strand', {
  status: 409, presence: NONE, retry: 'no', fault: 'caller',
  prefixes: ['that disc figure is smaller than the roll', 'that RAM figure allows'],
  note: 'The figure asked for would leave existing members outside it — off ' +
    'the disc, or past the connection allowance. Refused whole: nobody is ' +
    'evicted by a number (Andy: "the owner must evict before shrinkage"). ' +
    'The owner removes members and asks again.',
});
define('config-not-written', {
  status: 500, presence: NONE, retry: 'no', fault: 'target',
  texts: ['could not write spirit/state/config.json'],
  note: 'The figures were valid and the file would not take them — a disc ' +
    'that is full or read-only. The running relay is unchanged; this is an ' +
    'SSH problem.',
});
define('relay-cannot-write', {
  status: 507, presence: NONE, retry: 'no', fault: 'target',
  prefixes: ['this relay cannot write its own state'],
  note: 'The disc is full or the store is read-only. Measured in cycle 9: ' +
    'node:sqlite throws out of mint, and the claim route calls in from a ' +
    'promise, so this used to end the PROCESS. It is now a refusal — the ' +
    'relay keeps forwarding, holding streams and answering searches, none ' +
    'of which touch the store, and takes nobody new until its owner frees ' +
    'space. The sibling of relay-full: that one is the owner\'s configured ' +
    'figure, this one is the disc itself.',
});
define('relay-full', {
  status: 507, presence: NONE, retry: 'no', fault: 'target',
  prefixes: ['this relay is full'],
  note: 'The relay\'s roll is at its configured disc limit (cycle 9, ' +
    'relayConfig discLimitMB). Not a retry and not the caller\'s doing: ' +
    'nothing changes until its owner raises the figure or removes ' +
    'members — and nobody is ever evicted to make room (Andy: "the owner ' +
    'must evict before shrinkage"). The sibling of memory-full, one level ' +
    'up: that one is a node\'s cache, this is a relay\'s disc.',
});
define('too-big', {
  status: 413, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['too big'],
});
define('process-not-included', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['process not included on this node'],
});
define('not-a-process', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['only this node\'s own processes start'],
});
define('already-running', {
  status: 409, presence: NONE, retry: 'after', fault: 'caller',
  texts: ['already running'],
});
define('line-too-large', {
  status: 413, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['line too large to come back in one answer'],
});
define('too-big-to-tunnel', {
  status: 413, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['too big to tunnel'], prefixes: ['too big to tunnel'],
});
define('packet-too-long', {
  status: 413, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['packet too long'], prefixes: ['packet too long'],
});
define('reply-too-big', {
  status: 413, presence: NONE, retry: 'no', fault: 'target',
  texts: ['reply too big to tunnel', 'reply was oversized'],
});


define('no-router', {
  status: 503, presence: NONE, retry: 'no', fault: 'node',
  texts: ['this node has no router to claim with'],
});
define('no-relay-url', {
  status: 503, presence: NONE, retry: 'no', fault: 'node',
  texts: ['no relay url in the relay list of this node'],
});
define('not-connected', {
  status: 503, presence: NONE, retry: 'after', fault: 'node',
  texts: ['this node is not connected to a relay'],
});
define('search-failed', {
  status: 503, presence: NONE, retry: 'after', fault: 'relay',
  texts: ['search failed'],
});
define('relay-no-owner', {
  status: 503, presence: NONE, retry: 'no', fault: 'relay',
  texts: ['relay has members but no owner — restore owner.json over SSH',
    'relay has no owner — the owner is written at install, not claimed'],
  note: 'A relay is owned at install (bash/install-units, OWNER_KEY), never ' +
    'over the wire (goal/G16.8), so with no owner file it takes no claim at all.',
});
define('relay-no-identity', {
  status: 503, presence: NONE, retry: 'no', fault: 'relay',
  texts: ['this relay has no identity'],
});
define('relay-no-key', {
  status: 409, presence: NONE, retry: 'no', fault: 'relay',
  texts: ['this relay has no key yet'],
});
define('request-failed', {
  status: 500, presence: NONE, retry: 'after', fault: 'node',
  prefixes: ['this node could not make the request:'],
});
define('write-failed', {
  status: 500, presence: NONE, retry: 'no', fault: 'node',
  texts: ['could not write identity.json', 'could not move the owner record'],
});
define('internal', {
  status: 500, presence: NONE, retry: 'no', fault: 'relay',
  texts: ['open() requires the delivery'], prefixes: ['unknown requester class:'],
  note: 'A programming error, not a condition. Reported so it is seen.',
});


define('bad-signature', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['bad post signature', 'bad claim signature', 'bad hint signature',
    'bad inner signature', 'bad receipt signature', 'bad stream signature',
    'stream signature must be a header'],
});
define('not-a-sender', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['your id is not a valid sender here'],
  prefixes: ['not sent: this relay refused this node'],
});
define('this-machine', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  prefixes: ['net.fetch does not reach this machine:'],
  note: 'A url on loopback, localhost, 0.0.0.0, :: or one of this machine\'s own addresses (or a name resolving to ' +
    'one). Andy: "fetch will not be able to reach ports on this machine, and agents may use it." Nothing was sent.',
});
define('job-not-found', {
  status: 404, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['job not found'],
  note: 'spirit.job.get named a key no job has now: it may have been deleted since the search that found it (puppets/G2).',
});
define('no-such-relay', {
  status: 404, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['no such relay'],
  note: 'relay.get or relay.remove named a url that is not in this node\'s relay list: removed since the search that found it, or never added (puppets/G2).',
});
define('contact-not-in-book', {
  status: 404, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['not in the book'],
  note: 'contact.get named a key the book on this node does not hold: forgotten since the search that found it, or never chosen (puppets/G2).',
});
define('proxy-no-entry', {
  status: 404, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['no such entry'], prefixes: ['no entry names', 'nothing closed for'],
  note: 'A proxy verb named an entry, key or website the list does not have.',
});
define('proxy-bad-entry', {
  status: 400, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['key: an environment variable name'],
  note: 'A proxy verb was given a malformed key name, website or method.',
});
define('no-such-peer', {
  status: 404, alsoStatus: [403], presence: NONE, retry: 'no', fault: 'caller',
  texts: ['no such peer'],
  note: 'INCONSISTENT: emitted as 404 in seven places and 403 in two. The ' +
    'same condition with two statuses. Recorded rather than changed, ' +
    'because changing a relay status is a wire change.',
});
define('one-verb-per-request', {
  status: 400, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['one verb per request'],
  note: 'A question to the relay carries exactly one verb, and a card ask ' +
    'carries nothing else (goal/G16.2): a second verb would run by riding ' +
    'along with the first. Send each verb as its own request.',
});
define('unsealed-post', {
  status: 400, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['unsealed posts are refused'],
  note: 'A post that is not a card must be sealed to the recipient\'s ' +
    'cipher key. Refused by the RECEIVER as well as the sender, because ' +
    'a sender-only check is bypassed by not being the sender. Not worth ' +
    'retrying as sent: fetch the card and seal to it.',
});
define('will-not-open', {
  status: 400, presence: NONE, retry: 'after', fault: 'caller',
  texts: ['this did not open for me'],
  note: 'Sealed, but not to this box — or altered on the way. The three ' +
    'causes (wrong key, tampering, a blob lifted from another exchange ' +
    'and re-addressed) are deliberately not distinguished: telling them ' +
    'apart is only useful to somebody trying them.',
});
define('no-cipher-key', {
  status: 428, presence: NONE, retry: 'after', fault: 'caller',
  texts: [
    'no cipher key for that peer — ask for their card first',
    "that peer's cipher key cannot be used",
    'no cipher key for that peer',
    'cipher key cannot be used',
  ],
  note: 'THE SENDER\'S OWN REFUSAL, before anything leaves. Andy: "if ' +
    'you can\'t get the card, you can\'t post anyways." Never a plaintext ' +
    'fallback — that would hand everything to an attacker who can simply ' +
    'withhold a card. Ask for the card, then post.',
});
define('no-card-for-you', {
  status: 428, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['this relay holds no card for you, so it cannot seal a reply'],
  note: 'NOT a verb failure. The verb may well have succeeded; what ' +
    'failed is the relay being able to say so privately. Fixed text AND ' +
    'fixed status, because the verb\'s status is the verb\'s information ' +
    'too, and this asker is owed one fact only: hand over a card, then ' +
    'ask again.',
});
define('replayed', {
  status: 409, presence: NONE, retry: 'no', fault: 'caller',
  texts: [
    'this message has already been delivered here',
    'this message is dated further ahead than a clock can explain',
    'this message is older than this node remembers, and cannot be told from a replay',
  ],
  note: 'THE THIRD ONE IS NOT AN ACCUSATION. A message older than the ' +
    'index\'s retention is refused because the index CANNOT VOUCH either ' +
    'way — its hash may already have been swept — and the window and the ' +
    'memory are deliberately the same number (C2), so that a row leaving ' +
    'the index can never silently make an old message replayable again. ' +
    'The second is clock skew past the tolerance, not a forgery claim.',
});
define('card-not-yours', {
  status: 400, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['that card is not yours'],
  note: 'The card verified — it is a real card — and it was signed by a ' +
    'key other than the one that signed the post carrying it. A member ' +
    'delivers only its own, which is the same check the claim route makes.',
});
define('card-not-newer', {
  status: 409, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['not newer than the card on file'],
  note: 'THE ROLLBACK REFUSAL. A validly signed OLD card can be re-served ' +
    'after a rotation and it still verifies — a downgrade needing no ' +
    'forgery, only a copy, possibly back to the very key whose compromise ' +
    'caused the rotation. The roll takes a card only when its counter is ' +
    'strictly higher. Not an error to retry: it means the relay already ' +
    'holds this card or a better one.',
});
define('not-owner', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['not the owner', 'no owner key on this relay', 'the owner cannot be removed'],
});
define('rotate-not-saved', {
  status: 500, presence: NONE, retry: 'after', fault: 'node',
  texts: ['the new cipher key could not be saved'],
  note: 'A rotation refused before anything was published: a card naming a key ' +
    'that is not on disc would send every peer to seal to a key this node ' +
    'cannot open with after a restart (nodeCard.rotate).',
});
define('no-such-verb', {
  status: 400, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['no such verb'],
  note: 'The group is carried, and nothing in it answers this name.',
});
define('no-such-argument', {
  status: 400, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['no such argument'],
  note: 'appPair/G1.2. The verb exists, and the arguments do not match its request ' +
    'prototype: a key missing or extra, or a value of another type (nested objects ' +
    'the same way). Said by the appServer helper, so the verb never runs and the app ' +
    'writes no validation (Andy: "intolerance to malformed requests, at every level").',
});
define('answer-too-large', {
  status: 413, presence: NONE, retry: 'no', fault: 'target',
  texts: ['answer too large for a packet'],
  note: 'A node ran the verb and its answer cannot travel as one packet ' +
    '(puppets/G1). Said by name with the verb and the size, instead of the asker ' +
    'waiting out its wait. The cure is a narrower question: ' +
    'a search, never a list.',
});
define('app-intrinsic', {
  status: 409, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['the app is intrinsic: it is always active'],
  note: 'goal/G43.15: app.active on an app whose manifest.json says intrinsic true and that has no server (goal/G49.36). Its ' +
    'development team keeps it on; nothing is written.',
});
define('app-off', {
  status: 409, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['the app is off on this node'],
  note: 'goal/G49.75, box section App and branch state: a call to a verb of an app whose folder row in the fs tree says not ' +
    'live, the owner having switched it off. Refused by the node with nothing loaded, not as no-such-verb: the verb exists.',
});
define('app-not-served', {
  status: 404, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['no app by that name runs a server here'],
  note: 'No app on this node by that name says "serves": true in its manifest, so ' +
    'nothing was started for it.',
});
define('app-request-too-large', {
  status: 413, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['request too large for the app server'],
  note: 'Over BODY_MAX, refused before the app\'s door, unsent.',
});
define('app-not-running', {
  status: 503, presence: NONE, retry: 'after', fault: 'target',
  texts: ['the app server is not running'],
  note: 'Nothing answers on its pipe. The node starts it again when it exits (a ' +
    '\'server\' job), so this is a moment, not a state.',
});
define('app-did-not-answer', {
  status: 504, presence: NONE, retry: 'after', fault: 'target',
  texts: ['the app server did not answer in time'],
  note: 'Its door took longer than DOOR_WAIT_MS, which nests inside the face\'s own waits.',
});
define('app-answer-too-large', {
  status: 502, presence: NONE, retry: 'no', fault: 'target',
  texts: ['the app server\'s answer is too large to travel'],
  note: 'The answer rides back to the face in one sealed packet. Refused by name, never cut.',
});
define('handler-failed', {
  status: 500, presence: NONE, retry: 'no', fault: 'target',
  texts: ['the handler failed'],
  note: 'A carried handler threw inside the shim, for example by reaching for ' +
    'req.headers, which a command has none of (G3). That command fails ALONE.',
});
define('not-target', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['not the target of that request'],
});
define('node-not-now', {
  status: 403, presence: NONE, retry: 'after', fault: 'caller',
  texts: ['not now'],
});
define('url-not-listed', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['url not in the relay list of this node'],
});
define('last-public-relay', {
  status: 409, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['this node must keep one public relay'],
});
define('kept-relay', {
  status: 409, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['noderoutes.net is kept on every node'],
});


define('invite-required', { status: 403, texts: ['invite required'] });
define('invite-used', { status: 403, texts: ['invite already used'] });
define('invite-expired', { status: 403, texts: ['invite expired'] });
define('invite-mismatch', { status: 403, texts: ['invite label mismatch'] });
define('invite-not-found', { status: 403, texts: ['invite not found'] });


define('no-row', { status: 404, texts: ['no row for that key'] });
define('not-granted', { status: 403, texts: ['not granted to this caller'] });
define('already-granted', { status: 409, texts: ['already granted'] });
define('owner-only', { status: 403, texts: ['the owner\'s alone'] });
define('client-mode', { status: 409, texts: ['this server is in client mode: it serves its own node alone'] });
define('unknown-path', { status: 404, texts: ['no server serves that path, and no grant names it'] });
define('not-a-path', { status: 400, texts: ['not an app or app.verb path'] });
define('no-such-bundle', { status: 404, texts: ['no such bundle'] });
define('no-such-branch', { status: 404, texts: ['no branch of this node serves that path'] });
define('already-in-bundle', { status: 409, texts: ['the bundle holds that path already'] });
define('not-in-bundle', { status: 404, texts: ['the bundle does not hold that path'] });
define('no-such-provider', { status: 404, texts: ['no such provider'] });
define('no-such-offer', { status: 404, texts: ['no such pairing'] });
define('provider-busy', { status: 409, texts: ['that provider is busy with another request'] });
define('provider-in-use', { status: 409, texts: ['a pairing names that provider'] });
define('default-needed', { status: 409, texts: ['that api keeps one default'] });
define('api-inactive', { status: 409, texts: ['that api has no provider'] });
define('provider-unreachable', { status: 502, texts: ['the provider could not be reached'], fault: 'target' });
define('proxy-down', { status: 503, texts: ['the proxy is not running'], fault: 'node' });
define('proxy-failed', { status: 502, texts: ['the proxy could not make the call'], fault: 'node' });
define('store-unavailable', { status: 503, texts: ['the grants cannot be read'], fault: 'node' });
define('no-governor', { status: 404, texts: ['no Governor'] });
define('no-such-request', { status: 404, texts: ['no such request'] });
define('key-claimed', { status: 409, texts: ['key already claimed'] });
define('slot-held', { status: 409, texts: ['this name is held by another id'] });
define('minting-incomplete', { status: 409, retry: 'after', texts: ['minting incomplete'] });
define('name-reserved', { status: 409, texts: ['name reserved by a live invite'] });


define('bad-request', {
  status: 400, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['text required', 'to required', 'verb required', 'peer key required', 'a post carries no hints', 'bad label',
    'bad token', 'claim needs publicKey', 'claim needs publicKey and sig',
    'forward needs from, to, text and sig',
    'hash required', 'hash, requester and target required', 'invite label required',
    'partner relay key required', 'partner relay url required',
    'pick a relay url', 'that is the peer’s own key, not their relay’s',
    'that is this relay', 'Invalid JSON body', 'bad body',
    'publicKey and url required', 'publicKey required', 'that key is this node', 'key required', 'path outside the run folder'],
  prefixes: ['policy must be one of:'],
});
define('bad-reply', {
  status: 500, presence: NONE, retry: 'no', fault: 'target',
  texts: ['the reply does not fit its verb file'],
  note: 'goal/G49.42. A reply its <verb>.json refuses, in the words of the one check: the server answers this instead of sending ' +
    'it, and the caller refuses it the same way as it arrives (spirit.checkReply).',
});
define('relay-no-face', {
  status: 403, presence: NONE, retry: 'no', fault: 'caller',
  texts: ['a relay applies for no face name'],
  note: 'goal/G49.43, the point 17 of its box: a relay is never a face client; its public face is its own address.',
});



var UNKNOWN = {
  code: 'unknown', status: 0, text: '', texts: [], prefixes: [], alsoStatus: [],
  presence: NONE, retry: 'no', fault: 'caller',
  note: 'Not catalogued. Deliberately claims nothing.',
};

function classify(status, text, body) {
  var b = body || {};
  if (typeof b.code === 'string' && BY_CODE[b.code]) return BY_CODE[b.code];
  if (b.busy) return BY_CODE['target-busy'];
  if (b.tooLittleTime) return BY_CODE['no-time-left'];
  if (b.gaveUp) return BY_CODE['gave-up'];
  if (b.queueFull) return BY_CODE['node-queue-full'];
  if (b.stillOpen) return BY_CODE['no-answer'];

  var t = String(text == null ? '' : text).trim();
  if (BY_TEXT[t]) return BY_TEXT[t];
  for (var i = 0; i < BY_PREFIX.length; i += 1) {
    if (t.indexOf(BY_PREFIX[i].prefix) === 0) return BY_PREFIX[i].entry;
  }
  return Object.assign({}, UNKNOWN, { status: Number(status) || 0, text: t });
}

function classifyAnswer(answer) {
  var a = answer || {};
  if (a.ok) return null;
  return classify(a.status, a.error, a);
}

function byCode(code) { return BY_CODE[code] || null; }

if (typeof module !== 'undefined' && module) module.exports = {
  define: define,
  classify: classify,
  classifyAnswer: classifyAnswer,
  byCode: byCode,
  all: function () { return CATALOGUE.slice(); },
  UNKNOWN: UNKNOWN,
};
}());
