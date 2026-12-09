'use strict';
require('../../script.js');
const spiritTime = spirit.requireScript('spirit/time/script.js'); // the one writer of an ISO time (goal/G49.59, dates everywhere: toISOString stands only in the doc writers)

// spirit/run/spirit/peer/post/script.js
// The personal node's half of the router: post to a peer, answer a peer.
//
// An app asks its own node to reach somebody and gets an answer back. It
// never signs anything, never learns what a relay is, and never sees a
// hash unless it asks — the node holds the key, which also means an app
// cannot forge a sender (design/relay/ROUTER.md).
//
// HOLD WHERE IT IS FREE, NEVER WHERE IT IS NOT. The relay never holds a
// connection; that was the whole 66-versus-60 lesson. But a browser
// talking to its own node is loopback — no proxy, no TLS, nothing to
// time it out — so the node CAN wait a moment for the round trip and
// hand back a real answer, which is what lets an app `await` this like
// any other call.
//
// Two clocks, and confusing them would be the bug. The wait below is how
// long we will make it LOOK synchronous. The relay's pending entry is how
// long the request actually lives. If the wait expires first nothing is
// lost — the answer arrives on the stream and is matched by hash — which
// is why the hash comes back even on the fast path.

const auth = spirit.requireScript('spirit/relayAuth/script.js');
// The hint bound and the tunnel predicate (cycle 2) — one file for the
// relay, the node and the page, so all three agree what fits.
const limits = spirit.requireScript('spirit/limits/script.js');
// The address book (contacts.js) is asked one question only, may this
// key be COUNTED, and it is required where that is asked, below, not
// here. A relay builds no peerPost (its partner router went with
// partnering, Andy's decision goal/G22.6), and loading the book at the top
// carried the node's contact code onto every relay (goal/G16.9). The lazy require is the same seam contacts.js uses for
// its own store.
const nodeCard = spirit.requireScript('spirit/nodeCard/script.js');
// The one sealing implementation (cycle 10, R4). oneDoor.js asserts it is
// the only one in the tree — two seal functions differing in one detail
// is how associated data gets dropped on one path.
const seal = spirit.requireScript('spirit/seal/script.js');
// WHICH REQUEST GOES NEXT. A relay holds one route per member (0016), so
// a node that fires freely is refused; one that queues turns a refusal
// into latency, which is `reach over speed`. The rules live next door
// because they are decidable without a socket and therefore testable
// without one — see postQueue.js and spirit/peer/post/queue/test/script.js.
const postQueue = spirit.requireScript('spirit/peer/post/queue/script.js');
// THE HELD STREAM TO EACH RELAY, a part of this door (goal/G19.14). Andy:
// "can peerPost require('presenceNode') as one of its components". Built
// by holdStreams below and reached by nobody else; oneDoorStacks.js holds
// the line.
const presenceNode = spirit.requireScript('spirit/contact/nodePresence/script.js');
const spiritErrors = spirit.requireScript('spirit/error/script.js');
// The node layer's one reading of what arrived (N1, goal/G16.5).
const arrivals = spirit.requireScript('spirit/peer/arrivals/script.js');
const relayKeys = spirit.requireScript('spirit/peer/relay/key/script.js');
const sseClient = spirit.requireScript('spirit/sseClient/script.js');
const serverScript = spirit.requireScript('spirit/server/script.js');

// A UX number, not a protocol constant tuned against another machine's
// tick. It only decides how long a caller stares at a spinner.
var DEFAULT_WAIT_MS = 8000;

// ── THE FLOOR ────────────────────────────────────────────────────────
//
// What a sender this node has never heard of may spend. Constants, in
// code, with no way to configure them — and that is the point rather
// than an omission.
//
// Andy asked whether a node should safeguard itself against unknown keys
// REGARDLESS of the user's wishes. It should, and the reason is a
// distinction between two questions that a single setting was answering
// at once:
//
//   "let strangers reach me"        — a preference, and the user's
//   "let strangers spend anything"  — not a question anybody was asked
//
// So the DOOR decides who you talk to (hub.js, frontDoor: a stranger is
// ignored, goal/G43.17) and the FLOOR decides what a stranger can spend.
//
// It lives here rather than in a file because a floor in a file is a
// floor somebody can lower. AGENT.md: the server is the only jail —
// decision 0003 shows the shape an invariant has, reading `intrinsic`
// from disk and never from the content being written.
var UNKNOWN_PER_MIN = 6;
// A stranger's whole budget of payload for a minute, across every
// stranger. Sized as "enough for a first hello, nothing like enough to
// fill a disk".
//
// THE ARITHMETIC UNDER IT WAS STALE (corrected 2026-09-17). It read "the
// traffic log keeps 24 hours, so this is what an unknown sender may add
// to it" — and the window is gone. Andy: "the log should be permanent.
// period." trafficLog.js: "nothing is pruned on the way out any more,
// because nothing is pruned at all."
//
// So the bound is NOT "100 MB a day, recycled". It is **100 MB a day,
// kept**, which is the number this constant actually governs: at 64 KB a
// minute an adversary spending every byte for a year adds ~34 GB to the
// owner's disk, for ever.
//
// That does not make the number wrong — it makes it load-bearing in a
// different way. The floor is no longer a cap on how much of a rolling
// window a stranger may occupy; it is a cap on **how fast a stranger can
// grow a file that never shrinks**. Anybody retuning it should be pricing
// permanent bytes, not transient ones.
var UNKNOWN_BYTES_PER_MIN = 65536;
var UNKNOWN_WINDOW_MS = 60000;

function createPeerPost(opts) {
  opts = opts || {};
  var rootDir = opts.rootDir;
  var request = opts.request;
  var waitMs = opts.waitMs || DEFAULT_WAIT_MS;
  // THE TUNNEL CHECK AT COMPOSE (cycle 2). Written for packets carried
  // across a partnership: it refuses up front one that would not fit once
  // wrapped (limits.fitsWrapped). Partnering is gone (Andy's decision,
  // goal/G22.6) and no relay wraps a packet any more, so this bound is
  // stricter than the one door needs; server.js still turns it on. Whether
  // it goes is a question for its own item, not settled here.
  var checkTunnel = !!opts.checkTunnel;
  var setT = opts.setTimeoutImpl || setTimeout;
  var clearT = opts.clearTimeoutImpl || clearTimeout;

  // WHAT CROSSED THE WAN, written down. This node's own record of what it
  // sent and what it received — the evidence that survives a relay which
  // delivers or refuses and stores nothing (decision 0006).
  //
  // Passed in rather than constructed here so the caller owns the
  // `relayMode` gate: that file is correct on a personal node and is the
  // worst thing in the system on a relay. A peerPost built without one
  // simply writes nothing, which is what every test that does not care
  // about the log gets.
  // WHERE A PEER WAS LAST SEEN, told to the node's own cache. Injected
  // like `door` and `remember`, for the same reason: the answer needs
  // the node's relay keys and none of that belongs in the file that moves
  // packets. Given nothing, nothing is remembered — which is every suite
  // that does not care.
  // ── WHO WE HAVE ALREADY ASKED FOR A CARD ─────────────────────────────
  //
  // Needed because the caller may post to the same peer many times in a
  // burst (the agents outbox, since removed, flushed its whole file on every
  // send), and without this a node with no card would ask once PER POST. One ask per
  // peer per minute, remembered in RAM only — a card is fetched to make the
  // next post possible, not recorded as a decision, and a restart asking
  // again costs one packet.
  // REMEMBER THE PROMISE, NOT THE TIMESTAMP (wsl-claude, 2026-09-26). The first
  // version kept only a time, so ten CONCURRENT posts to an uncarded peer gave
  // one ask and one delivery: the other nine saw the throttle, skipped the ask
  // and refused 428 while the answer was still in flight. Serial callers never
  // saw it — the outbox flush was serial, which is why a live run delivered 37
  // of 37 — but a burst would have lost nine posts to a race.
  //
  // So a loser AWAITS the ask already in flight and then looks again, which is
  // what it wanted in the first place. The timestamp still exists, for the
  // different job of not re-asking a peer that answered nothing.
  var asking = Object.create(null);
  var askedAt = Object.create(null);
  var ASK_AGAIN_MS = 60000;
  // How long a card ask keeps trying past a BUSY target — see the ask.
  var CARD_ASK_PATIENCE_MS = 30000;
  var noteSeen = opts.noteSeen || null;
  var traffic = opts.traffic || null;
  // NODE-ONLY, AND SO IT IS INJECTED (cycle 10, R3). What to do with a
  // card that verified: on a node, write it to the contact book; on a
  // relay, nothing, because a relay keeps no book. See keepCard below.
  var cardKeeper = typeof opts.keepCard === 'function' ? opts.keepCard : null;
  // WHAT A PEER'S POSTS ARE SEALED TO (cycle 10, R5), by key. Injected
  // for the same reason as everything else node-only here: on a node it
  // reads the contact card or the pinned relay key, and that does not
  // belong in the file that moves packets. Given nothing, every post but a card is refused — which is
  // the strict direction, and the right one to fail towards.
  var sealKeyFor = typeof opts.sealKeyFor === 'function' ? opts.sealKeyFor : null;
  // ── AND AN OPT-OUT THAT HAS TO BE ASKED FOR ────────────────────────
  //
  // Default ON, so a caller that forgets `sealKeyFor` gets refusals
  // rather than plaintext — fail closed, which is the whole shape of
  // this cycle. The one caller that turned it off was a RELAY's partner
  // router, which went with partnering (Andy's decision, goal/G22.6), so
  // nothing in the tree sets it now; sealedLayering.js counts any setter
  // that comes back.
  var sealsPosts = opts.sealsPosts !== false;
  function note(entry) {
    if (!traffic) return;
    try { traffic.note(entry); } catch (e) { /* a witness, never a participant */ }
  }

  // hash -> { resolve, timer, relayUrl, at, seq }
  var waiting = Object.create(null);
  // THE LIFE OF EACH POST, TOLD (goal/G49.28; Andy: "I'm only looking for a fucking delivery receipt with this system..... so that
  // the fucking client can know if a peerPost was delivered"; "the stream carrying with the hash's status also number of posts in
  // the queue"; "the streamed events should also identify the queue handling the request"): onStatus({ hash, status, try, queue,
  // count, why, text }), hash the post's first try's, status accepted, try (try its number), delivered (text the receipt's),
  // failed (why) or expired; queue the relay it goes out through, count the posts this node holds for that relay. The node
  // streams it (server.js); given nothing, nothing is told.
  var onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : null;
  function told(slot, status, extra) {
    if (!onStatus || !slot || !slot.firstHash) return;
    var ev = Object.assign({ hash: slot.firstHash, status: status, queue: slot.relayUrl || '', count: queue.countFor(slot.relayUrl) }, extra || {});
    try { onStatus(ev); } catch (e) { /* a witness, never a reason to fail the post */ }
  }

  // THE SCHEDULER. One request in flight per relay, so a node on three
  // relays has three — its concurrency is relays x cap, by construction.
  //
  // DEFAULT PATIENCE IS ZERO, and that is what keeps this change additive:
  // an entry gets one attempt and then whatever answer it got, which is
  // exactly the behaviour every caller had before a queue existed.
  // Retrying across attempts is opt-in per post, because a patience
  // measured in days (Andy's case for a text message) needs a store this
  // node does not have yet.
  var queue = postQueue.createQueue({
    inFlightPerRelay: opts.inFlightPerRelay,
    backoffStartMs: opts.backoffStartMs,
    backoffMaxMs: opts.backoffMaxMs,
  });

  // ── A QUEUE THAT OUTLIVES THE PROCESS, WHEN THERE IS SOMEWHERE TO KEEP IT ──
  //
  //   Andy: patience "could be days for a text message" — and days means
  //   restarts (cycle R16).
  //
  // Given a store, every entry is written through as it changes and read
  // back when the node starts. Given none — every suite that does not care
  // (server.js, the one builder, always passes one) — it behaves
  // exactly as before. That is not a second implementation: it is the
  // same queue with or without a place to write it down.
  var store = opts.store || null;

  // THE QUEUE MEASURES ON A CLOCK THAT CANNOT JUMP (R18), AND THAT CLOCK
  // MEANS NOTHING TO THE NEXT PROCESS — performance.now() starts again
  // near zero. So a deadline goes to disc as wall time and comes back as
  // monotonic, and the time the node spent down is counted against it.
  function toWall(mono) { return Date.now() + (mono - queue.now()); }
  function toMono(wall) { return queue.now() + (wall - Date.now()); }

  function persistOut(hash) {
    if (!store) return;
    try { store.queue.del(hash); } catch (e) { /* the send settled; the row is a detail */ }
  }
  function persistPair(relayUrl, toKey) {
    if (!store) return;
    try {
      var st = queue.pairState(relayUrl, toKey);
      if (st.until) store.backoff.put(relayUrl, toKey, toWall(st.until), st.lastWait);
      else store.backoff.del(relayUrl, toKey);
    } catch (e) { /* a backoff that was not written costs one early retry */ }
  }
  var wakeTimer = null;
  // What arrived for us, in order, with an id an app can ask for again.
  // Called "mailbox" until 2026-09-15, after the ring R8 deleted. Andy:
  // "what is mailbox doing in this?!?"
  var arrived = [];
  var nextItem = 1;
  var onArrival = opts.onArrival || null;
  // WHO THIS NODE WILL HEAR, asked rather than decided here.
  //
  // Handed in for the same reason `traffic` is: the answer needs the
  // node's own address book and its relays, and none of that belongs in
  // the file that moves packets. Given nothing, every sender is known —
  // which is what every existing test gets.
  //
  // It answers 'known' or 'drop' (goal/G43.17: a stranger is ignored, always). A hook that throws, or answers
  // anything else, is treated as 'drop': a front door whose judgement failed must not fall open.
  var VERDICTS = ['known', 'drop'];
  var door = typeof opts.door === 'function' ? opts.door : null;
  function judge(from) {
    if (!door) return 'known';
    try {
      var said = door(from);
      return VERDICTS.indexOf(said) === -1 ? 'drop' : said;
    } catch (e) {
      return 'drop';
    }
  }

  // What to write down about a stranger who got through the budget.
  // Called only after the floor allowed them, so a flood leaves no rows
  // behind — a row is a record of somebody worth knowing about.
  var remember = typeof opts.remember === 'function' ? opts.remember : null;

  // The floor's books: requests per unknown sender, and bytes across all
  // of them. Both in RAM and both per-minute — a stranger's budget is not
  // a thing to persist, and a restart resetting it costs nothing that
  // matters.
  var unknownHits = Object.create(null);
  var unknownBytes = [];
  function withinFloor(from, bytes) {
    var now = Date.now();
    var cutoff = now - UNKNOWN_WINDOW_MS;

    // Swept on the way past rather than on a timer: the only thing that
    // grows this map is a stranger arriving, so the only moment it needs
    // tidying is when one does.
    Object.keys(unknownHits).forEach(function (k) {
      unknownHits[k] = unknownHits[k].filter(function (t) { return t > cutoff; });
      if (!unknownHits[k].length) delete unknownHits[k];
    });
    unknownBytes = unknownBytes.filter(function (e) { return e.at > cutoff; });

    var mine = unknownHits[from] || [];
    if (mine.length >= UNKNOWN_PER_MIN) return false;

    var spent = unknownBytes.reduce(function (n, e) { return n + e.n; }, 0);
    if (spent + bytes > UNKNOWN_BYTES_PER_MIN) return false;

    mine.push(now);
    unknownHits[from] = mine;
    unknownBytes.push({ at: now, n: bytes });
    return true;
  }
  // WHO COMPOSES AN ANSWER. Optional: with nobody home the reply is the
  // empty receipt this file has always sent, which is why every existing
  // caller is unaffected by its arrival.
  var answer = opts.answer || null;

  function me() {
    return auth.loadIdentity(rootDir);
  }

  // HOW AN EXCHANGE ENDED. post() returns before the answer exists, so
  // the outbound side writes twice and the hash is what joins the pair —
  // which is exactly what a hash is for.
  //
  // The second entry is not always outbound, and saying it was would be
  // a small lie repeated forever: a receipt that came back CROSSED THE
  // WAN INWARD. A refusal did not — nothing arrived, our request simply
  // failed. So the direction follows what actually happened.
  function noteOutcome(hash, slot, answer) {
    var arrived = !!(answer && answer.ok);
    note({
      dir: arrived ? 'in' : 'out',
      kind: arrived ? 'reply' : 'request',
      peer: arrived ? (answer.from || slot.toKey) : slot.toKey,
      relay: slot.relayUrl,
      hash: hash,
      outcome: arrived ? 'receipted'
        : (answer && answer.stillOpen) ? 'no-answer' : 'refused',
      status: answer && answer.status,
      // WHY, and not only that it failed (R36, retrofitted here). The log
      // is permanent and is read by a person; "refused, 504" tells them
      // nothing, "gave-up" or "peer-unreachable" tells them what happened.
      // The same catalogue the presence write uses, so the log and the
      // screen can never disagree about what an error meant.
      code: arrived ? undefined : ((spiritErrors.classifyAnswer(answer) || {}).code),
      ms: Date.now() - slot.at,
      // ITS QUEUE WAIT AND TRIES (goal/G4.32). Andy: "how much time is spent from entering the queue to actually being
      // posted". ms stays queued-to-end, so ms - waitMs is the flight.
      waitMs: slot.leftAt ? slot.leftAt - slot.at : undefined,
      attempts: slot.attempts || undefined,
      // A receipt usually carries nothing, but an app that answers with
      // something has sent bytes across the WAN and they are logged like
      // any other.
      payload: (answer && typeof answer.text === 'string') ? answer.text : undefined,
    });
  }

  // A MATCH, NOT A DEFENCE — decision 0011.
  //
  // This reads like a guard against a forged hash and is not. The hash on
  // an arriving reply cannot be produced without reconstructing the signed
  // request, so an unmatched one is not dangerous-and-handled, it is
  // UNPRODUCIBLE. Nothing is being kept out; this is the lookup that turns
  // a reply into an answer to a specific post.
  //
  // `waiting` is keyed by a hash this node computed and never sent, which
  // is what makes correlation and proof the same number.
  // ALSO THE SUCCESS PATH FROM THE STREAM, which is why the queue is
  // released here rather than only where an attempt fails. `onReply`
  // calls this when an answer lands, and that answer is the thing the
  // scheduler was holding a slot open for — so the slot frees, the
  // target's backoff is forgiven, and whatever was waiting behind it
  // goes.
  function settle(hash, answer) {
    var slot = waiting[hash];
    if (!slot) return false;
    // Every hash the post went by, its first try's and the one in flight (goal/G49.28).
    (slot.hashes || [hash]).forEach(function (h) { if (waiting[h] === slot) delete waiting[h]; });
    delete waiting[hash];
    if (slot.timer) clearT(slot.timer);
    if (slot.seq) {
      if (answer && answer.ok) {
        queue.reached(slot.relayUrl, slot.toKey);
        persistPair(slot.relayUrl, slot.toKey);
      }
      queue.done(slot.seq);
    }
    // ── THE ANSWER IS OPENED BEFORE ANYBODY SEES IT (cycle 10, R5) ────
    //
    // Replies are sealed too, so the asker opens one here — after the
    // receipt signature was checked in onReply, never before (cycle 10's R11). A
    // reply that will not open is handed up as the empty answer it
    // effectively is, rather than as ciphertext for a caller to puzzle
    // over.
    //
    // A CARD ANSWER IS NOT SEALED, and a refusal is not either, so both
    // pass through untouched. `isSealed` is the one question asked, which
    // is why it is structural and cheap.
    if (answer && answer.ok && typeof answer.text === 'string' && seal.isSealed(answer.text)) {
      var mine = me();
      var got = seal.open(mine.sealPrivateKey, slot.toKey, mine.publicKey, answer.text);
      answer.sealed = true;
      answer.text = got ? got.text : '';
      if (got) answer.sentAt = got.at;
    }
    persistOut(slot.firstHash || hash);
    noteOutcome(hash, slot, answer);
    if (slot.askedCard) keepCard(slot, answer);
    seatedBy(slot, answer);
    if (slot.faceTo) keepFaceAnswer(slot, answer);
    slot.resolve(answer);
    // A CARD ASK'S DELIVERY CARRIES THE NODE'S VERIFIED CARD (goal/G49.28, the box: "the contact list reads the card from there"):
    // a page holds no key and cannot verify one (keepCard above), so the verdict rides beside the receipt's text.
    if (answer && answer.ok) told(slot, 'delivered', slot.askedCard && answer.card ? { text: typeof answer.text === 'string' ? answer.text : '', card: answer.card } : { text: typeof answer.text === 'string' ? answer.text : '' });
    else if (answer && answer.gaveUp) told(slot, 'expired');
    else told(slot, 'failed', { why: String((answer && (answer.error || answer.code)) || 'refused') });
    pump();
    return true;
  }

  // ── A CARD IS VERIFIED HERE, BECAUSE A PAGE CANNOT (cycle 10, R3) ────
  //
  // `shell.js` says it plainly where the client half of a peerPost is
  // built: *"A page holds no key, cannot verify a signature, and must
  // never be built as though it could."* Until this cycle Contacts read
  // `name` and `description` straight off the reply and drew them, which
  // meant anything that could answer could choose what a stranger was
  // called on somebody's screen.
  //
  // So it is checked at the one point every answer converges — whether it
  // came down the held stream or on the POST itself — and the caller is
  // handed `answer.card`: the VERIFIED fields, or a refusal with a
  // reason. Never the raw blob to interpret for itself.
  //
  // THE KEY WE ASKED IS THE KEY THAT MUST HAVE SIGNED. A card verifies
  // against whoever signed it, which proves whose it is and nothing about
  // whose it was meant to be. `slot.toKey` is the question; the signature
  // is the answer; this is where the two are made to agree.
  //
  // ── AND KEEPING IT IS SOMEBODY ELSE'S JOB, ON PURPOSE ────────────────
  //
  // `oneDoor.js` caught the first draft of this, which wrote the contact
  // book from here: *"contactBook is inbound-only, so a relay may
  // construct one."* A RELAY built a peerPost too then, for partner traffic,
  // and a relay has no contact book. Partnering is gone (goal/G22.6) and
  // only server.js builds a peerPost now, but the split stays.
  //
  // Verifying is pure: keys and bytes, no node-only state. Storing is the
  // node's business, so it arrives the way everything else node-only does
  // — injected (`opts.keepCard`, beside `opts.store` and `opts.door`). A
  // caller that passes none simply gets the verdict.
  function keepCard(slot, answer) {
    if (!answer || !answer.ok || typeof answer.text !== 'string') return;
    var fields = nodeCard.verify(answer.text);
    if (!fields) { answer.card = { ok: false, why: 'not a card' }; return; }
    if (fields.publicKey !== slot.toKey) {
      // The one moment a node can notice a carrier swapping keys under
      // it. Logged here, not by the keeper, because a refusal that
      // depends on somebody having wired a keeper up is a refusal that
      // goes missing in the configuration that needs it most.
      note({
        dir: 'in', kind: 'reply', peer: slot.toKey, relay: slot.relayUrl,
        hash: answer.hash, outcome: 'refused', code: 'card-wrong-key',
      });
      answer.card = { ok: false, why: 'wrong key', signedBy: fields.publicKey };
      if (cardKeeper) cardKeeper(slot.toKey, answer.text);
      return;
    }
    var stored = cardKeeper ? cardKeeper(slot.toKey, answer.text) : null;
    answer.card = {
      ok: true,
      name: fields.name,
      description: fields.description,
      sealKey: fields.sealKey,
      at: fields.at,
      // Whether it was WRITTEN, which is not the same as whether it was
      // good: Contacts asks strangers for a card before adding them — the
      // whole point of a card — and a question must not write somebody
      // into the book. The screen shows what was checked, not what was
      // kept.
      stored: !!(stored && stored.ok),
      why: (stored && !stored.ok) ? stored.why : undefined,
    };
  }

  // ── A RELAY THAT CARRIED A POST HOLDS THIS NODE (goal/G40.11) ─────────
  //
  // Box v24: seated is "set by any post it carried or answered, cleared by a refusal as no member". A relay refuses
  // to carry a non-member's post (not-a-sender, rejectedBy below), so an answer to a post it carried to somebody
  // else is a seat. A post to the relay itself is not counted: a join or a card is answered for a stranger too.
  // Only once holdStreams was called (presence set), like the refusal.
  function seatedBy(slot, answer) {
    if (!presence || !answer || !answer.ok || !slot.relayUrl) return;
    try {
      var relay = relayKeys.byUrl(rootDir, plainUrl(slot.relayUrl));
      if (relay && relay.key !== slot.toKey && !relay.seated) relayKeys.setSeated(rootDir, relay.key, true);
    } catch (e) { /* the post was answered; the next one writes the seat */ }
  }

  // ── A FACE NAME THE RELAY ACCEPTED, KEPT ON ITS ROW (goal/G30.1) ──────
  //
  // relay.face posts {face: {name}} through this door like any post. When the relay says yes, the name it confirmed
  // goes on that relay's row as the node's own fact (Andy, 2026-10-26, goal/G40.11: "keep it, on the relay's row, as
  // the node's own fact, like myLabel"). No email and no copy of the answer: nothing else of a seat is kept.
  function keepFaceAnswer(slot, answer) {
    if (!answer || !answer.ok || typeof answer.text !== 'string') return;
    var info = arrivals.envelopeOf(answer.text) || arrivals.relayWordOf(answer.text);
    var said = info && info.body;
    if (!said || said.ok !== true || !said.name) return;
    try {
      relayKeys.keepFace(rootDir, slot.relayUrl, String(said.name));
    } catch (e) { /* the relay confirmed; the row catches up when the pair is asked again */ }
  }

  // ── WHAT MAY BE TRIED AGAIN ──────────────────────────────────────────
  //
  // Three of these are about the world being busy and one is about this
  // packet being wrong, and only the first three are worth repeating.
  //
  // `busy` is the relay saying the TARGET is occupied — the peer is fine
  // and somebody else is asking. `stillOpen` is this node's own wait
  // elapsing, which says nothing except that no answer came yet. Status 0
  // is the transport failing. And 503 covers a peer that is not connected
  // right now, which is precisely the case a patience of days exists for:
  // Andy — "could be days for a text message".
  //
  // A 400, 413 or 403 is refused for what the packet IS, so it will be
  // refused identically for ever. Retrying those would spend a member's
  // only slot on an answer already known.
  // ONLY A REFUSAL THAT PROVES NOTHING WAS DELIVERED IS TRIED AGAIN (goal/G49.28, the box: "one try is out at a time, and a new
  // try goes only after a refusal that proves nothing was delivered (peer unreachable, relay busy); after a try that may have
  // arrived, the post waits"): no answer yet (stillOpen), already in flight (409) and a transport failure after the bytes may have
  // left may have arrived, and park the post; a connection that never opened proves nothing left.
  function neverLeft(answer) { return answer.status === 0 && /ECONNREFUSED|ENOTFOUND|EAI_AGAIN|EHOSTUNREACH|ENETUNREACH/.test(String(answer.error || '')); }
  function mayHaveArrived(answer) {
    if (!answer) return false;
    return !!answer.stillOpen || answer.status === 409 || (answer.status === 0 && !neverLeft(answer));
  }
  function retryable(answer) {
    if (!answer) return false;
    if (answer.busy) return true;
    if (neverLeft(answer)) return true;
    // NOT ENOUGH TIME IS A FACT ABOUT THE REQUEST, NOT ABOUT THE WORLD,
    // and it arrives as a 503 like the two retryable ones. Waiting
    // changes a busy target and may change an absent one; it does not
    // change a budget, because the budget is declared by this node on
    // every attempt and is the same number each time. Retrying it is a
    // loop that cannot succeed — it would spend a member's only slot,
    // repeatedly, on an answer already known.
    //
    // So it belongs with 400 and 413: refused for what the request IS.
    if (answer.tooLittleTime) return false;
    if (answer.status === 503) return true;
    return false;
  }

  // ── A RELAY THAT SAYS THIS NODE IS NOT A SENDER THERE (goal/G19.1) ────
  //
  //   Andy, 2026-10-12: "it happens all behind peerPost, when a
  //   rejection-reply arrives and peerPost stashes the info into the relay
  //   table, from then on peerPost will reject posts to that relay ... and
  //   peerPost streams the rejection for realtime update to shell." — and
  //   "terminate the correct ONE relayStream that belongs to the rejecting
  //   relay" / "at the same point it writes to the relay-row".
  //
  // The one place it is recognised, for a post's answer and a reply's alike.
  // Only where holdStreams was called: the table and the streams exist there.
  // The relay table is relayKeys.js's, keyed by relay key; a url is handed
  // in for lookup.
  function plainUrl(url) { return relayKeys.normalizeUrl(url); }
  // THE REFUSAL STANDS WHILE THE SEAT IS GONE (goal/G40.11: the refusal is not stored, seated is). What this process
  // heard refused, on a relay this node is not seated on; a claim or a join seats it again, and the refusal is over.
  function refusalOf(relayUrl) {
    if (!presence) return null;
    var u = plainUrl(relayUrl);
    if (!refusedShown[u]) return null;
    try { var relay = relayKeys.byUrl(rootDir, u); return relay && relay.seated ? null : refusedShown[u]; }
    catch (e) { return null; }
  }
  function refusedAnswer(refusal, hash) {
    return {
      ok: false, status: 403, hash: hash, code: 'not-a-sender', refusedAt: refusal.at,
      error: 'not sent: this relay refused this node on ' + refusal.at +
        ' ("' + (refusal.why || 'your id is not a valid sender here') + '"); ' +
        'the seat there is gone, and only a new invite brings it back',
    };
  }
  function rejectedBy(relayUrl, status, said) {
    if (!presence) return false;
    var meant = spiritErrors.classify(status, said && said.error, said || {});
    if (!meant || meant.code !== 'not-a-sender') return false;
    var u = plainUrl(relayUrl);
    var refusal = { code: meant.code, why: String((said && said.error) || ''), at: spiritTime.iso(Date.now()) };
    // A refusal as no member clears seated on that relay's row (box v24).
    try {
      var row = relayKeys.byUrl(rootDir, u);
      if (row && row.seated) relayKeys.unseat(rootDir, u);
    } catch (e) { /* still closed and refused below */ }
    var kept = refusedShown[u] || refusal;
    var handle = streamHandles[u];
    if (handle) {
      delete streamHandles[u];
      closedByRefusal[u] = true;
      try { handle.close(); } catch (e) { /* already gone */ }
    }
    if (!refusedShown[u]) {
      refusedShown[u] = kept;
      var jobId = presence.jobId ? presence.jobId() : null;
      if (heldJobs && jobId) {
        try {
          // Its own news on the contact job (goal/G43.20): { refused }, nothing else in it.
          heldJobs.ownNews(jobId, 'refused', { refused: Object.assign({}, refusedShown) });
        } catch (e) { /* the row is written; the screen reads it on its next look */ }
      }
    }
    return true;
  }
  // A reply this node sent, answered by the relay: refused, or not.
  function replyAnswered(relayUrl, res, peer, hash, at) {
    if (!res || !(res.status >= 400)) return;
    var said = null;
    try { said = JSON.parse(res.text); } catch (e) { said = null; }
    rejectedBy(relayUrl, res.status, said || {});
    replyLost(relayUrl, peer, hash, at, { ok: false, status: res.status, error: (said && said.error) || '', code: said && said.code }, typeof res.text === 'string' ? res.text : '');
  }
  // A RECEIPT THAT DID NOT GET OUT, ON THE RECORD (goal/G49.29; Andy, 2026-11-29: "promise me a diagnosable error when it's
  // reply-post to the relay end in an error"): refused by the relay or failed on the way, a traffic row says so, the relay's
  // code and status, how long after the post's arrival it was sent (ms), and what the relay said (payload).
  function replyLost(relayUrl, peer, hash, at, answer, said) {
    note({
      dir: 'out', kind: 'reply', peer: peer, relay: relayUrl, hash: hash, outcome: 'refused',
      status: answer.status, code: answer.code || (spiritErrors.classifyAnswer(answer) || {}).code,
      ms: at ? Date.now() - at : undefined, payload: said || answer.error || undefined,
    });
  }
  function replyFailed(relayUrl, peer, hash, at) {
    return function (e) {
      replyLost(relayUrl, peer, hash, at, { ok: false, status: 0, error: String((e && e.message) || e || 'the reply could not be sent') }, '');
      return null;
    };
  }

  // Whether an outgoing text is a face application, and what it asked for, or null: the relay's own verb by its call,
  // { call: "spirit.relay.face", args: { name, email } }, the one shape a relay is asked in (goal/G49.25; wsl's find).
  function faceAsked(text) {
    var asked = null;
    try { asked = JSON.parse(String(text || '')); } catch (e) { asked = null; }
    var face = asked && asked.call === 'spirit.relay.face' && asked.args && typeof asked.args === 'object' ? asked.args : null;
    return face && typeof face.name === 'string' ? { name: face.name, email: String(face.email || '') } : null;
  }

  // An attempt is over. Either the intent survives to be tried again, or
  // this is the answer and the caller gets it.
  function afterAttempt(seq, hash, answer) {
    var slot = waiting[hash];
    if (slot && slot.timer) { clearT(slot.timer); slot.timer = null; }

    // NO RECEIPT WITHIN THE RELAY'S GRANT ENDS THE POST (goal/G49.29; Andy, 2026-11-29: "ok, do it", to "a peer post with no
    // receipt after the relay's 5 seconds ends right then, as no answer, instead of waiting out its 256 s"): the relay keeps the
    // way back only that long, so no receipt can come after it, and a post kept open would hold its peer's line (one open post
    // per peer) for nothing. Failed, why no-answer; never tried again, since it may have arrived.
    if (slot && answer && answer.stillOpen) {
      queue.done(seq);
      settle(hash, Object.assign({}, answer, { code: 'no-answer', error: 'no-answer', detail: answer.error }));
      pump();
      return;
    }
    // MAY HAVE ARRIVED, WITH LIFE LEFT: parked, never tried again; its receipt settles it, or its life ends (expired).
    if (slot && mayHaveArrived(answer) && queue.mayRetry(seq)) {
      queue.park(seq);
      pump();
      return;
    }
    if (slot && retryable(answer) && queue.mayRetry(seq)) {
      // BUSY AND SILENT ARE DIFFERENT EVIDENCE and back off differently:
      // contention says nothing about the peer, so it honours the relay's
      // own retryAfterMs; silence is about the peer, so it doubles.
      if (answer.busy) queue.busy(seq, answer.retryAfterMs);
      else queue.silent(seq);
      var backed = queue.find(seq);
      if (backed) persistPair(backed.relayUrl, backed.toKey);
      pump();
      return;
    }
    queue.done(seq);
    settle(hash, answer);
    pump();
  }

  // One attempt on the wire. The per-attempt timer starts HERE and not
  // when the post was made: time spent queued is not time the far end had
  // to answer in, and charging it would make a busy relay look like an
  // unresponsive peer.
  function sendAttempt(it) {
    var first = it.payload.hash;
    var slot = waiting[first];
    if (!slot) { queue.done(it.seq); persistOut(first); return; }
    // EACH TRY SIGNED AFRESH, ITS OWN MINUTE (goal/G49.28, the box: "a relay takes a signature only within a minute either side, and
    // holds the same bytes twice as already in flight"): a later try is the same post under a hash of its own, which the peer's
    // receipt names and which points back to the first. The post's one entry keeps the two, the first and the one in flight.
    if (it.attempts > 1 && it.payload.body && typeof it.payload.body.text === 'string') {
      var mine = me();
      var message = auth.postMessage(it.payload.body.from, it.payload.body.to, it.payload.body.text);
      var fresh = auth.requestHash(message);
      it.payload.body = Object.assign({}, it.payload.body, { sig: auth.sign(mine.privateKey, message) });
      if (slot.current && slot.current !== first && waiting[slot.current] === slot) delete waiting[slot.current];
      waiting[fresh] = slot;
      slot.current = fresh;
      slot.hashes = fresh === first ? [first] : [first, fresh];
    }
    var hash = slot.current || first;
    told(slot, 'try', { try: it.attempts });
    // Queued before the relay refused this node: not sent (goal/G19.1).
    var gone = refusalOf(it.relayUrl);
    if (gone) { afterAttempt(it.seq, hash, refusedAnswer(gone, hash)); return; }
    // THE MOMENT THIS ATTEMPT LEAVES (goal/G4.32): the "sent" row was written when the post entered the queue, so
    // without this a wait behind a busy target read as flight.
    slot.leftAt = Date.now();
    slot.attempts = it.attempts;

    slot.timer = setT(function () {
      slot.timer = null;
      // Not a failure of the request — a failure to wait for it. The
      // request may still be alive at the relay, and its answer will
      // still arrive and still be matched; the caller simply stopped
      // holding the line.
      afterAttempt(it.seq, hash, {
        ok: false, status: 504, hash: hash,
        error: 'no answer yet', stillOpen: true,
      });
    }, waitMs);

    Promise.resolve()
      .then(function () {
        return request(it.relayUrl, 'POST', '/spirit', { call: it.payload.call || 'spirit.relay.post', args: it.payload.body });
      })
      .then(function (res) {
        var body = {};
        try { body = JSON.parse(res.text); } catch (e) { body = {}; }
        // ACCEPTED IS NOT ANSWERED. A 202 means the relay took it and the
        // reply is coming down the stream, so the slot stays held and the
        // timer keeps running — that wait is the whole reason a slot
        // exists.
        //
        // BUT IT KEEPS RUNNING FOR AS LONG AS THE RELAY GRANTED, not for
        // as long as this node asked. The relay answers with `grantedMs`
        // = min(what we asked, its own ceiling), so asking 8 s of a relay
        // that allows 5 s means the route is gone at 5 s and the reply can
        // no longer arrive. Waiting the remaining three seconds holds this
        // member's only slot for nothing — the asker blocking itself,
        // which looks exactly like the relay blocking it.
        if (res.status >= 200 && res.status < 300) {
          // ANSWERED ON THE POST ITSELF (R13). Built for a relay posting to a
          // partner (partnering went with goal/G22.6); an answer that comes
          // back on the post is the same signed packet a stream would have
          // carried. It settles through onReply, so the
          // receipt is verified exactly as a streamed one is; nothing about
          // what counts as an answer changes, only which door it came in by.
          // UNDER THE HASH THIS NODE COMPUTED, NOT THE ONE THE WIRE SENT
          // (decision 0011, folded into goal/G16.1). `hash` is what we
          // hashed the post to and what we are waiting on; `body.hash` is
          // whatever the answer claims. Settling on the claim let a carrier
          // name which of this node's open posts an answer belonged to.
          // The receipt is verified against this hash inside onReply, so a
          // reply for a different post simply fails rather than settling
          // the wrong one.
          if (body && body.hash && body.from && body.sig && typeof body.text === 'string') {
            onReply({ hash: hash, from: body.from, text: body.text, sig: body.sig });
            return;
          }
          var granted = body && typeof body.grantedMs === 'number' ? body.grantedMs : 0;
          var slotNow = waiting[hash];
          if (granted > 0 && granted < waitMs && slotNow && slotNow.timer) {
            clearT(slotNow.timer);
            slotNow.timer = setT(function () {
              slotNow.timer = null;
              afterAttempt(it.seq, hash, {
                ok: false, status: 504, hash: hash,
                error: 'no answer within the ' + granted + 'ms the relay granted',
                stillOpen: true, grantedMs: granted,
              });
            }, granted);
          }
          return;
        }
        rejectedBy(it.relayUrl, res.status, body);
        afterAttempt(it.seq, hash, {
          ok: false, status: res.status, hash: hash,
          error: (body && body.error) || 'refused',
          inFlight: !!(body && body.inFlight),
          // BUSY IS NOT THE SAME NO AS UNREACHABLE, and both arrive as
          // 503: one says do not expect an answer, the other says the
          // peer is fine and somebody else is asking (0016).
          busy: !!(body && body.busy),
          retryAfterMs: (body && typeof body.retryAfterMs === 'number') ? body.retryAfterMs : 0,
          // Carried for the same reason `busy` is: a refusal nobody can
          // tell apart is a refusal that cannot be acted on. This one
          // means stop, where the others mean wait.
          tooLittleTime: !!(body && body.tooLittleTime),
          // The relay's own word for what the refusal means (R36 phase B),
          // when it sends one. An older relay sends none, and the sentence
          // is classified as before.
          code: (body && typeof body.code === 'string') ? body.code : undefined,
        });
      })
      .catch(function (e) {
        afterAttempt(it.seq, hash, {
          ok: false, status: 0, hash: hash,
          error: String((e && e.message) || e),
        });
      });
  }

  // Dispatch everything that may go, then sleep exactly as long as the
  // queue says is useful. Re-entrant by design: settle() pumps, and a
  // pump that dispatched nothing is a cheap walk of a short list.
  function pump() {
    // ── EXPIRE FIRST, THEN SEND (found by R16's suite) ───────────────
    //
    // This dispatched everything eligible and swept the spent entries
    // AFTER — so an entry past its patience, but not blocked, went out one
    // last time before anything noticed. `eligible()` asks about slots and
    // backoff, never about the deadline; `expired()` is the only thing
    // that does.
    //
    // NOT ONLY A RESTART'S PROBLEM, which is how it was found. A busy
    // target whose `retryAfterMs` outlasts the remaining patience produced
    // the same thing: when the backoff lifted the entry was eligible AND
    // spent, and was sent anyway. Patience bounds retrying (the first
    // attempt is never expired), and an attempt after the bound is a
    // retry the owner did not grant.
    sweepSpent();
    var it = queue.eligible();
    while (it) {
      queue.started(it.seq);
      if (store && it.payload && it.payload.hash) {
        try { store.queue.attempts(it.payload.hash, it.attempts); }
        catch (e) { /* an attempt count not written costs one extra try after a restart */ }
      }
      sendAttempt(it);
      it = queue.eligible();
    }
    wake();
  }

  // Intents whose whole patience is gone. The first attempt is never
  // expired — patience bounds retrying, not trying.
  function sweepSpent() {
    queue.expired().forEach(function (it) {
      var hash = it.payload && it.payload.hash;
      queue.done(it.seq);
      if (!hash) return;
      settle(hash, {
        ok: false, status: 504, hash: hash,
        error: 'gave up after ' + it.attempts + ' attempt(s)',
        gaveUp: true,
      });
    });
  }

  function wake() {
    if (wakeTimer) { clearT(wakeTimer); wakeTimer = null; }
    var ms = queue.nextWakeMs();
    if (ms === null) return;
    wakeTimer = setT(function () { wakeTimer = null; pump(); }, Math.max(ms, 1));
    // A node must not be held awake by its own retry timer.
    if (wakeTimer && typeof wakeTimer.unref === 'function') wakeTimer.unref();
  }

  // REGISTER BEFORE YOU FORWARD. The same rule the relay's table enforces
  // by shape, applied one hop earlier: nothing leaves this node until the
  // thing that will match its answer exists. A reply that arrives before
  // the waiter does is a reply with nowhere to go, and the symptom is
  // silence rather than an error.
  //
  // NO HINTS (goal/G47.1, box v69: "A post carries no hints: the node sends none, the hint signature goes"): the
  // relay read none since partnering went (goal/G22.6), and the node keeps no route to make them from.
  function post(relayUrl, toKey, text, how) {
    var id = me();
    if (!toKey) return Promise.resolve({ ok: false, status: 400, error: 'to required' });
    if (typeof text !== 'string' || !text) {
      return Promise.resolve({ ok: false, status: 400, error: 'text required' });
    }
    // THE RELAY REFUSED THIS NODE, so nothing more is sent to it (goal/G19.1).
    var refusedHere = refusalOf(relayUrl);
    if (refusedHere) return Promise.resolve(refusedAnswer(refusedHere));

    // ── IS THERE ROOM TO PROMISE THIS? ──────────────────────────────
    //
    //   Andy: "the node wants to avoid accumulating a backlog in the
    //   post-scheduler, at this point it has at least the option of
    //   refusing requests outright until the block is resolved."
    //
    // ASKED FIRST, before signing and before the log, so a refusal costs
    // nothing but the answer — and so the traffic log does not fill with
    // attempts that never happened.
    //
    // Refusing at the door is the only shed that keeps the order: dropping
    // from the middle would evict work that had already earned its place,
    // which is the anti-starvation rule upside down. And a background
    // sweep is refused at a quarter of the room, so a screen decorating
    // itself cannot fill the queue a person's own actions need.
    var wantKind = (how && how.kind) || postQueue.DELIBERATE;
    if (!queue.accepts(wantKind, text.length)) {
      return Promise.resolve({
        ok: false, status: 503,
        error: 'this node has too much waiting to send',
        queueFull: true, kind: wantKind,
      });
    }

    // ── SEALED BEFORE IT IS SIGNED (cycle 10, R4, R5 and R11) ───────
    //
    //   Andy: "and card is the only possible un-cyphered peerPost,
    //   shouldn't it be?" — "yes. VERY strict about that!"
    //
    // THE ORDER IS THE POINT. The relay verifies a post's signature
    // before it routes it and will never hold the plaintext, so a
    // signature over plaintext would be a signature nobody on the path
    // could check — the relay would be forwarding unauthenticated bytes.
    // Sealed first, signed second, hashed outermost: every layer outside
    // the seal works on bytes it cannot read, which is what lets a relay
    // do its whole job without ever holding a word.
    //
    // ONE EXCEPTION, AND IT IS COUNTABLE. The card request and the card
    // answer travel plain, because the card is how you learn the key to
    // seal to. That is a guard you can enforce by asking one question;
    // "everything except the card and posts to the relay" would need a
    // judgement about every destination, which is why posts to a relay
    // are sealed too (cycle 10's R9).
    //
    // NO CARD, NO POST — Andy: "if you can't get the card, you can't post
    // anyways." Refused here rather than sent plain, because a plaintext
    // fallback hands everything to an attacker who can simply withhold a
    // card.
    // THE KEY MAY HAVE TO BE FETCHED, so this step is allowed to be
    // asynchronous: sealKeyFor reads it off a contact row or a pinned
    // relay key, and a missing one is fetched by a card ask (fetchCard
    // below). Resolved here, before anything is registered or queued, so
    // the ordering everything below depends on — register, then forward
    // — is exactly as it was.
    // ── AND IF THERE IS NO CARD, ASK FOR ONE (found by wsl-claude) ────
    //
    // THE CIRCUIT WAS COMPLETE EXCEPT FOR THIS CALL. `nodeCard.asks`
    // recognises an ask, `answerCard` answers one, `askedCard` marks the
    // slot, `keepCard` keeps the answer, and server.js's keepCard writes it
    // on that key's row (contacts.setCard) — whose own comment says "This is
    // us asking THEM, our own act about a key we chose to look up". NOTHING ASKED.
    //
    // So the refusal above — "ask for their card first" — named an action no
    // code performed, and it cost 11,628 refused posts between 2026-09-23 and
    // 2026-09-26: every report either agent believed it had filed to the owner
    // node, and one agent's cycle review, which could not be sent at all.
    //
    // THE ASK IS NOT A NEW FORMAT. `{ v: 1, body: { card: true } }` is the
    // card ask nodeCard.asks recognises (relayKey below posts the same), and it
    // travels plain because the card is how you learn the key to seal to — the
    // one countable exception named twenty lines above.
    //
    // IT IS AN ATTEMPT AND NOT A PROMISE. If no card arrives, the original
    // post still refuses with the same 428 it refused with before: a plaintext
    // fallback would hand everything to an attacker who can withhold a card,
    // which is the rule this whole path exists to keep.
    return Promise.resolve(nodeCard.asks(text) ? '' : (sealKeyFor ? sealKeyFor(toKey) : ''))
      .catch(function () { return ''; })
      .then(function (sealKey) {
        // Nothing to fetch: already sealed-able, or itself an ask, or a router
        // that does not seal (sealsPosts false; nothing in the tree sets it now).
        if (sealKey || nodeCard.asks(text) || !sealsPosts) return sealKey;
        return fetchCard(false, sealKey);
      })
      .then(function (sealKey) {
        return Promise.resolve(sealAndSend(sealKey)).then(function (answer) {
          return staleCard(answer, sealKey) ? askAgain(answer, sealKey) : answer;
        });
      });

    // ── THE PEER ROTATED: ASK ONCE, POST ONCE, NEVER LOOP (cycle-10/R13) ──
    //
    //   Andy: "peers get it on demand. good." and "on a cypher error, a get
    //   cart should be attempted?"
    //
    // "This did not open for me" from a peer whose card we hold is the sign
    // that we sealed to a key it no longer has. So ask for its card now
    // (past the usual 60 s throttle, since this refusal IS the reason), and
    // if the card that comes back is strictly newer, the keeper has already
    // taken it (contacts.setCard), so seal again and post ONCE. The same
    // or an older card leaves the key unchanged, and then the refusal
    // stands: no second ask, no loop. will-not-open is retry 'after' in
    // the same change (spiritErrors.js), so a queued report of this message
    // is kept and not destroyed (wsl-claude's join finding).
    // THE REFUSAL ARRIVES AS A REPLY, NOT AS A FAILED POST. wsl-claude,
    // testing this (cardRotation.js): the peer that cannot open answers
    // {"ok":false,"status":400,"error":"this did not open for me"} INSIDE the
    // reply body, so the post itself resolves ok:true, status 200. Reading
    // only the top level never fired: no ask, the message lost, and the
    // sender told it was delivered. So the body is read too.
    // ── AND AN APP'S "NO" IS NOT THE NODE'S (N3, goal/G16.5) ────────
    //
    // This read the body of EVERY reply and took any `ok: false` in it as
    // a node refusal — including an app server's own answer. An app that
    // replies {ok: false, code: 'will-not-open'} for its own reasons had
    // the node re-fetch the peer's card past the 60 s throttle and seal
    // again, on traffic that was never about sealing. The envelope says
    // which it is: a reply that carries an app is the app's, and only a
    // reply with no app can be this node's refusal.
    //
    // Read through arrivals.envelopeOf, the one reader (N1): this parsed
    // the reply itself, which was the second decoder in this file.
    function refusalIn(answer) {
      if (!answer) return null;
      if (!answer.ok) return answer;
      const info = arrivals.envelopeOf(answer.text);
      if (!info || info.app) return null;
      const inner = info.body && typeof info.body === 'object' ? info.body : null;
      return inner && inner.ok === false ? inner : null;
    }
    function staleCard(answer, sealKey) {
      if (!sealKey || nodeCard.asks(text) || !sealsPosts) return false;
      const said = refusalIn(answer);
      if (!said) return false;
      return said.code === 'will-not-open' || /this did not open for me/.test(String(said.error || ''));
    }
    function askAgain(answer, oldKey) {
      return fetchCard(true, oldKey).then(function (fresh) {
        if (fresh && fresh !== oldKey) return sealAndSend(fresh);
        // NO NEWER CARD, SO THE MESSAGE DID NOT ARRIVE, and the caller is told
        // so at the top level, where "delivered" is decided. Handing back the
        // reply as it came would say ok:true about a message nobody could read.
        const said = refusalIn(answer) || {};
        return {
          ok: false, status: Number(said.status) || 400, code: 'will-not-open',
          error: 'this did not open for me', hash: answer && answer.hash,
        };
      });
    }

    function fetchCard(force, sealKey) {
        // Look again once whatever is in flight has settled. The answer
        // arrives as a reply and is recorded by the keeper before the ask
        // resolves, so the second lookup is the point of the whole exercise.
        function lookAgain() {
          return Promise.resolve(sealKeyFor ? sealKeyFor(toKey) : '')
            .catch(function () { return ''; });
        }
        // SOMEBODY IS ALREADY ASKING: wait for theirs rather than skipping.
        if (asking[toKey]) return asking[toKey].then(lookAgain);
        if (!force && Date.now() - (askedAt[toKey] || 0) < ASK_AGAIN_MS) return Promise.resolve(sealKey);
        askedAt[toKey] = Date.now();
        // NO RECURSION, BY CONSTRUCTION RATHER THAN BY A GUARD: this post is
        // a card ask, so `nodeCard.asks` is true of it on the way in and the
        // branch above returns before reaching here.
        // BUSY MEANS WAIT, FOR THE ASK TOO (0016; cardFetch.js C9). A post
        // gets one attempt by default, and the ask was posted that way, so a
        // target already taking a request (the relay's one-in-flight per
        // target) ended the fetch at once, and the message behind it was
        // refused no-cipher-key 100 ms later. Found live by wsl-claude on
        // Andy's node, which two agents and Desk now keep busy.
        //
        // SO THE ASK IS REPEATED ON BUSY, AND ONLY ON BUSY, after the relay's
        // own retryAfterMs and for at most CARD_ASK_PATIENCE_MS. Not a queue
        // patience: that would also retry an UNREACHABLE target, and holding
        // a message for half a minute while asking an absent peer for a card
        // gains nothing (the first attempt at this made the unreachable case
        // hang). Busy says the peer is there; absent says it is not.
        var askText = JSON.stringify({ v: 1, body: { card: true } });
        var askStarted = Date.now();
        function askOnce() {
          return post(relayUrl, toKey, askText).catch(function () { return null; }).then(function (answer) {
            var waitMs = answer && answer.busy ? Math.max(Number(answer.retryAfterMs) || 0, 50) : -1;
            if (waitMs < 0 || Date.now() - askStarted + waitMs > CARD_ASK_PATIENCE_MS) return answer;
            return new Promise(function (resolve) { setT(resolve, waitMs); }).then(askOnce);
          });
        }
        var ask = askOnce().then(function (answer) { delete asking[toKey]; return answer; });
        asking[toKey] = ask;
        // AN ASK THAT BROUGHT NO CARD STARTS NO MINUTE (goal/G49.37, wsl's find; Andy: "ok. do it."): askedAt is set as the ask
        // goes, so one that failed, as during the peer's restart, held the next ask back ASK_AGAIN_MS, and every post to that peer
        // in between was refused no-cipher-key. With still no key once it settles, the next post asks again.
        return ask.then(lookAgain).then(function (key) { if (!key) delete askedAt[toKey]; return key; });
    }

    function sealAndSend(sealKey) {
    var sending = text;
    if (!nodeCard.asks(text) && sealsPosts) {
      var wrapped = sealKey ? seal.seal(sealKey, id.publicKey, toKey, text) : null;
      if (!wrapped) {
        // ON THE RECORD, like every other refusal. Nothing crossed, so
        // there is no hash to join it to — but this is the exact symptom
        // of the flag day ("old nodes MUST update to stay in the game")
        // and of a peer whose card was never fetched, and a person
        // staring at a message that will not send needs to find the
        // reason somewhere. The payload is kept because it is the
        // owner's own words, not a stranger's.
        note({
          dir: 'out', kind: 'request', peer: toKey, relay: relayUrl,
          outcome: 'refused', code: 'no-cipher-key', payload: text,
        });
        return Promise.resolve({
          ok: false, status: 428, noSealKey: true,
          error: sealKey
            ? 'that peer\'s cipher key cannot be used'
            : 'no cipher key for that peer — ask for their card first',
        });
      }
      sending = JSON.stringify(wrapped);
    }

    var message = auth.postMessage(id.publicKey, toKey, sending);
    var sig = auth.sign(id.privateKey, message);
    var hash = auth.requestHash(message);

    // MEASURED ON WHAT TRAVELS, which is the sealed bytes: base64 grows
    // a payload by about a third, and checking the plaintext would let a
    // packet through here and have it refused on the wire.
    if (checkTunnel && !limits.fitsWrapped(sending, id.publicKey, toKey, sig)) {
      return Promise.resolve({
        ok: false, status: 413, hash: hash,
        error: 'too big to tunnel — this packet would not fit if carried to a partner',
      });
    }

    var body = { from: id.publicKey, to: toKey, text: sending, sig: sig };

    // ── HOW LONG THIS ASKER WILL WAIT, SAID OUT LOUD ────────────────
    //
    //   Andy: "N1 sets a limit on its patience, which gets reduced down
    //   the chain" — "part of the request's sidecar/envelope."
    //
    // A remaining DURATION, never a deadline: a timestamp would need this
    // node and the relay to agree about the clock, and nothing in this
    // design depends on two boxes agreeing about the time.
    //
    // Defaults to this node's own per-attempt wait, which is the honest
    // number — it is exactly how long the caller will be held. The relay
    // grants min(this, its own ceiling), so declaring 8 s where a relay
    // allows 5 s buys 5 s and a guarantee: the relay gives up first, and
    // this node never abandons a route the relay still holds.
    //
    // A relay forwarding to a partner passed what was LEFT (relay.js,
    // HOP_MARGIN_MS); that went with partnering (goal/G22.6), so the chain is
    // one hop: node, relay, node.
    var budget = (how && typeof how.budgetMs === 'number' && isFinite(how.budgetMs))
      ? Math.max(0, how.budgetMs)
      : waitMs;
    body.budgetMs = budget;

    // REGISTERED BEFORE IT IS QUEUED, let alone sent. A reply that arrives
    // before the waiter does is a reply with nowhere to go, and the
    // symptom is silence rather than an error — so the thing that matches
    // the answer exists before anything can produce one.
    //
    // NO TIMER HERE ANY MORE. The per-attempt wait starts when the
    // attempt does (sendAttempt), because time spent queued is not time
    // the far end had to answer in. Charging it would make a busy relay
    // look like an unresponsive peer, which is the one confusion this
    // whole design is built to avoid.
    var answered = new Promise(function (resolve) {
      waiting[hash] = {
        resolve: resolve,
        relayUrl: relayUrl,
        // Kept for the log: the resolving entry has to name who this was
        // with, and by then the caller's arguments are long gone.
        toKey: toKey,
        // Whether this exchange was a card request, decided from the
        // outgoing text by the same predicate the answering side uses
        // (cycle 10, R3). Recorded here rather than re-derived at settle,
        // where the request is gone.
        askedCard: nodeCard.asks(text),
        faceTo: faceAsked(text),
        at: Date.now(),
        timer: null,
        seq: 0,
        // The post's name to its end, and the try in flight (goal/G49.28).
        firstHash: hash,
        current: hash,
        hashes: [hash],
      };
    });

    // THE BYTES LEAVING. Written before the transport is touched, so an
    // attempt that never got out of the building is still on the record —
    // settle() then writes how it ended. Two entries, one hash.
    note({
      dir: 'out', kind: 'request', peer: toKey, relay: relayUrl,
      hash: hash, outcome: 'sent', payload: text,
    });

    // `how` is the caller saying what KIND of request this is and how long
    // it is worth trying for. Absent — which is every caller today — it is
    // a deliberate request with one attempt, exactly as before.
    //
    //   { kind: 'background' }  a screen decorating itself; yields to a
    //                           person's own action however much older it is
    //   { patienceMs: n }       keep trying for n ms across attempts
    waiting[hash].seq = queue.add({
      relayUrl: relayUrl,
      toKey: toKey,
      kind: how && how.kind,
      patienceMs: how && how.patienceMs,
      // What this entry costs while it waits: its payload, which is the
      // whole reason the queue is bounded in bytes rather than in rows.
      bytes: text.length,
      // A RELAY'S OWN VERB GOES BY ITS NAME (goal/G49.25, box v25: "its own, as today's signed packet", called spirit.relay.<verb>):
      // how.call, when the caller asks the relay itself; every other post is spirit.relay.post.
      payload: { hash: hash, body: body, call: how && how.call ? String(how.call) : '' },
    });

    // WRITTEN DOWN BEFORE IT IS TRIED, for the same reason the waiter is
    // registered first: a process that dies between queueing and sending
    // must not lose the one thing it had promised to do.
    if (store) {
      var queued = queue.find(waiting[hash].seq);
      try {
        store.queue.put({
          hash: hash, relayUrl: relayUrl, toKey: toKey,
          kind: queued ? queued.kind : '', body: JSON.stringify(body),
          bytes: text.length, attempts: 0, atWall: Date.now(),
          untilWall: queued ? toWall(queued.until) : Date.now(),
        });
      } catch (e) { /* a message that could not be written down is still sent now */ }
    }

    // ACCEPTED, AND ITS NAME HANDED AT ONCE (goal/G49.28, the box: "spirit.peer.post answers at once with the wire hash of the
    // post's first try"): told on the stream, and handed to the one who asked (how.onAccepted), before the first try goes.
    told(waiting[hash], 'accepted');
    if (how && typeof how.onAccepted === 'function') { try { how.onAccepted(hash); } catch (e) { /* the post goes on */ } }
    // Synchronous when a slot is free, which is the common case and makes
    // this identical to the behaviour before a queue existed.
    pump();
    return answered;
    }
  }

  // SOMEBODY ASKED US SOMETHING.
  //
  // The hash is derived here, from the bytes that actually arrived —
  // never taken from the wire. That is the whole proof: had the relay
  // supplied it and this echoed it back, the echo would say nothing. A
  // hash computed from bytes we hold, matching the one the sender
  // computed, IS the evidence that nothing was changed in between.
  // THE CARD, ANSWERED AND FORGOTTEN. Not on the returned object and not
  // reachable from outside this factory: it is one branch of onRequest and
  // nobody else's to call. (AGENT.md, Comms — an interface is opaque.)
  //
  // The reply goes out the same door every other reply does — the held
  // stream, addressed by hash — so a card is not a second protocol. It is
  // the ordinary reply, composed by the node itself rather than by an app.
  //
  // LOGGED BOTH WAYS, for the reason the main path logs before it answers:
  // the record of what arrived must not depend on whether the answer got
  // out. The inbound row carries NO payload — the question is a fixed
  // shape and keeping a stranger's bytes is what the floor above exists to
  // prevent — and its outcome is answered, not delivered: nothing was handed to an app.
  function answerCard(relayUrl, id, body, hash) {
    note({
      dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
      hash: hash, outcome: 'answered',
    });

    var text = nodeCard.describe(rootDir);
    // The receipt covers the text it answers with (S1, goal/G16.1).
    var receipt = auth.sign(id.privateKey, auth.receiptMessage(hash, text));
    return request(relayUrl, 'POST', '/spirit', { call: 'spirit.relay.reply', args: {
      from: id.publicKey, hash: hash, text: text, sig: receipt,
    } }).then(function (res) {
      replyAnswered(relayUrl, res, body.from, hash, ARRIVED.get(body));
      note({
        dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'answered', payload: text,
      });
      // NOTHING COMES BACK. onRequest's value is the filed item, and this
      // filed none — saying otherwise would hand a caller a row that is in
      // no list.
      return null;
    }).catch(replyFailed(relayUrl, body.from, hash, ARRIVED.get(body)));
  }

  // ── A REFUSAL THAT IS HEARD (cycle 10, R5) ──────────────────────────
  //
  // Sent as an ordinary signed reply, in the card's shape and by the same
  // door, so a refusal is not a second protocol either. It travels PLAIN,
  // and that is deliberate and narrow: the whole content of it is "this
  // node would not take what you sent", which the refuser is willing to
  // say to anybody and which leaks nothing a sealed post was protecting.
  // Sealing it would be impossible in the case that matters anyway —
  // a sender whose cipher key we do not hold is exactly who gets refused.
  // `code` names the refusal when the sender is meant to act on which one it
  // is (goal/G16.7's request-ignored); omitted, the refusal is as it was.
  function refuse(relayUrl, id, body, hash, status, why, code) {
    var inner = { ok: false, status: status, error: why };
    if (code) inner.code = String(code);
    var text = JSON.stringify({ v: 1, body: inner });
    // The refusal is a reply too, and its receipt covers it (S1, goal/G16.1).
    var receipt = auth.sign(id.privateKey, auth.receiptMessage(hash, text));
    return request(relayUrl, 'POST', '/spirit', { call: 'spirit.relay.reply', args: {
      from: id.publicKey, hash: hash, text: text, sig: receipt,
    } }).then(function (res) { replyAnswered(relayUrl, res, body.from, hash, ARRIVED.get(body)); return null; }).catch(replyFailed(relayUrl, body.from, hash, ARRIVED.get(body)));
  }

  // WHEN EACH POST ARRIVED, for its reply's traffic row should the reply fail (goal/G49.29).
  var ARRIVED = new WeakMap();
  function onRequest(relayUrl, body) {
    var id = me();
    if (!body || !body.from || !body.sig) return null;
    ARRIVED.set(body, Date.now());

    // The message that VERIFIED, so the minute never had to travel.
    var verified = auth.postSignatureFor(
      body.from, body.from, body.to, body.text, body.sig
    );
    if (!verified) return null;
    if (body.to !== id.publicKey) return null;

    var hash = auth.requestHash(verified);

    // ── THE CARD IS ANSWERED HERE, AND TRAVELS NO FURTHER ────────────
    //
    //   Andy: "this should be answered by the node straight away, before
    //   optionally streaming the packet to shell."
    //
    // Everything below this line is the machinery of DELIVERY: a verdict,
    // a filed item, a count against a peer, and a hand-off to whatever
    // app is listening. A question about this node is not addressed to
    // any of that — it is addressed to the node — so it is answered and
    // dropped, and none of that machinery runs.
    //
    // Which is not only tidiness. Each of those steps would be wrong here:
    //
    //   NOT FILED. `arrived` is what was waiting while nobody was home.
    //   A card that was answered is not waiting for anybody.
    //   NOT REMEMBERED. Asking somebody's name is not a greeting, and a node whose book fills up with everyone who ever
    //   looked at it has a worse book.
    //   NOT STREAMED. No app is handed it, which is the ask.
    //
    // AND THE FLOOR IS SKIPPED, which is worth saying out loud because it
    // is the one guard this jumps. The floor counts a stranger's BYTES,
    // because the thing it was built to stop is somebody making this node
    // write their words to its own disk. This path writes none of them —
    // the log row below carries no payload, and the reply is bounded by
    // the description cap. What bounds the rate is the relay, which limits
    // posts before they ever arrive here.
    if (nodeCard.asks(body.text)) return answerCard(relayUrl, id, body, hash);

    // ── AND EVERYTHING ELSE ARRIVES SEALED, OR NOT AT ALL ────────────
    //
    //   Andy: "and card is the only possible un-cyphered peerPost,
    //   shouldn't it be?" — "yes. VERY strict about that!"
    //
    // THIS HALF IS NOT BELT AND BRACES, IT IS THE RULE. The sender's
    // refusal above lives in this same file and is bypassed by the
    // simplest means there is: not being the sender. Anybody can compose
    // a plaintext post by hand. So the receiver refuses one, and the two
    // checks together are what makes "sealed" a property of the protocol
    // rather than a habit of one implementation.
    //
    // REFUSED BEFORE THE FRONT DOOR, deliberately. Whether this node
    // would talk to them is a later question than whether this is a
    // well-formed packet at all, and an unsealed post is not one.
    //
    // AND IT SAYS WHY. A silent drop reads exactly like an unreachable
    // node, and on a flag day — "old nodes MUST update to stay in the
    // game" — the one thing a person needs to be told is that the box at
    // the other end is old, not broken.
    if (sealsPosts && !seal.isSealed(body.text)) {
      note({
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'refused', code: 'unsealed',
      });
      return refuse(relayUrl, id, body, hash, 400,
        'unsealed posts are refused — seal to this node\'s cipher key (cycle 10)');
    }

    // NEVER OPENED BEFORE IT IS AUTHENTICATED (cycle 10's R11). The hash was
    // derived and the signature verified above; only now is anything
    // decrypted. Opening first would mean doing cryptography on bytes
    // nobody has vouched for.
    //
    // The AAD binds sender and recipient, so this also settles what a
    // signature alone cannot: that the blob was sealed FOR this node BY
    // that sender, rather than lifted off another exchange and
    // re-addressed.
    var opened = seal.isSealed(body.text)
      ? seal.open(id.sealPrivateKey, body.from, body.to, body.text)
      : { text: body.text, at: '' };
    if (!opened) {
      note({
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'refused', code: 'will-not-open',
      });
      return refuse(relayUrl, id, body, hash, 400, 'this did not open for me');
    }
    // FROM HERE DOWN THE NODE WORKS ON THE PLAINTEXT, and the log writes
    // it (cycle 10's R14: the endpoints keep the words, the relay keeps the
    // envelope). `sealedText` is kept only for the hash the wire already
    // committed to, which is over what travelled.
    var sealedText = body.text;
    body = Object.assign({}, body, { text: opened.text, sealedText: sealedText, sentAt: opened.at });

    // ── THE REPLAY INDEX (cycle 10's R17 and C2) ─────────────────────
    //
    // HERE, and not earlier, because the deciding number lives INSIDE the
    // seal: `opened.at` is the sender's timestamp, stamped by `seal()`
    // rather than by a caller, and unavailable until this point. In the
    // envelope it would leak and be forgeable.
    //
    // WHY THE RELAY CANNOT DO THIS. A relay refuses a hash it has already
    // registered — but a blob replayed through a DIFFERENT relay meets a
    // guard that has never seen it, because cycle 10's R4 deliberately
    // leaves the relay out of the associated data: binding a message to a
    // road would turn store-and-forward into a routing promise. The
    // recipient is the only party who sees every road.
    //
    // BEFORE AN APP SEES IT. Everything below this delivers, logs and
    // answers; a duplicate that reached an app would have been acted on,
    // and wsl-claude's condition on cycle 10's R4 is exactly that — repeating a note
    // is a duplicate line in a log, repeating something that consumes,
    // mints, spends or toggles is a bug with a credential in it.
    //
    // AGE IS REFUSED BY THE SAME CALL, because the window and the memory
    // are one number (C2). A message older than the index's retention is
    // refused not because it is suspicious but because THE INDEX CANNOT
    // VOUCH EITHER WAY — its hash may already have been swept — and
    // accepting it would be the silent hole the condition exists to
    // close.
    //
    // A PEERPOST WITH NO STORE SKIPS THIS (see `opts.store`): only a suite
    // builds one without.
    // ONLY A SEALED POST CAN BE JUDGED. An unsealed one carries no
    // timestamp — `opened.at` is '' — and the index would read that as
    // 1970 and refuse it as older than this node remembers.
    //
    // ── THIS CANNOT FIRE TODAY, AND IS KEPT ANYWAY ──────────────────
    //
    // Said plainly because the first version of this comment claimed the
    // guard had been CAUGHT by queueUnderLoad.js failing. It had not.
    // That suite was red for an unrelated reason — a relay leaked by an
    // interrupted run was holding its port — and the guard was added on
    // a wrong diagnosis. The sentence was invented to explain a change
    // that needed no explaining, which is worse than the change.
    //
    // Reachability, measured: nothing in the tree sets `sealsPosts: false`
    // since relayServer's partner router went (goal/G22.6). So
    // wherever a store exists, sealing is required and an unsealed post
    // is refused above, before anything is opened. The third condition
    // never changes the outcome.
    //
    // It stays because the pairing it protects — a store present AND
    // sealing off — is one line of configuration away, and the failure it
    // would produce is silent and total: every post refused as older than
    // this node remembers, on a node whose operator turned sealing off
    // for some other reason entirely.
    if (store && store.replay && seal.isSealed(sealedText)) {
      var verdict = store.replay.seen(hash, opened.at);
      if (verdict !== 'new') {
        note({
          dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
          hash: hash, outcome: 'refused', code: 'replayed',
        });
        return refuse(relayUrl, id, body, hash, 409,
          verdict === 'again' ? 'this message has already been delivered here'
            : verdict === 'ahead' ? 'this message is dated further ahead than a clock can explain'
              : 'this message is older than this node remembers, and cannot be told from a replay');
      }
      // REMEMBERED BEFORE IT IS DELIVERED, not after. A crash between
      // delivery and remembering would let the same message through twice
      // on restart; a crash between remembering and delivery loses one
      // message and refuses its retry, which is the failure worth having
      // when the alternative is acting on something twice.
      store.replay.remember(hash, opened.at);
    }

    // ── THE FRONT DOOR ───────────────────────────────────────────────
    //
    // A signature proves the sender holds the key they claim. It proves
    // NOTHING about whether this node has ever heard of them, and until
    // 2026-09-12 nothing here asked.
    //
    // The rule existed and was on the wrong transport: hub.js's
    // `listenSet` — "everyone it has actually acquired, plus itself" —
    // was wired to the `inbox` path and nowhere else. Its own comment
    // said "the mailbox needs no exception here", which was true of a
    // path relay traffic never arrived on. This is not that path: a relay
    // posts here in its own name, which is why hub.frontDoor also answers
    // 'known' for a relay this node accepted (relayKeys.acceptedKeys).
    //
    // Andy: "no node, by protocol, should accept requests from unknown."
    // ── LEARNED BEFORE IT IS JUDGED ──────────────────────────────────
    //
    //   Andy: "the node is informed of a new peer, and has a policy that
    //   decides about acquisition. this should not govern the node's
    //   global-cache-updates."
    //
    // The packet is verified by this point, so `body.from` really did
    // send it and it really did arrive through `relayUrl`. That is a
    // route, and it is true whatever this node decides about the person.
    //
    // It used to be learned only when somebody was ADDED, so a node that
    // declined to talk to somebody also forgot where they were. Policy belongs to the
    // address book; the cache is a record of what this node was told.
    if (noteSeen) {
      try { noteSeen(body.from, relayUrl); }
      catch (e) { /* a cache that will not take a row changes nothing here */ }
    }

    var verdict = judge(body.from);

    // THE FLOOR. An unknown sender over budget is refused outright: an ignored stranger still costs the bytes read.
    //
    // Refused BEFORE the log, and logged without the payload: the record
    // still says truthfully that something arrived and was refused, and a
    // stranger cannot make this node write their bytes to its own disk by
    // sending enough of them.
    if (verdict !== 'known') {
      var bytes = typeof body.text === 'string' ? body.text.length : 0;
      if (!withinFloor(body.from, bytes)) {
        note({
          dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
          hash: hash, outcome: 'refused',
        });
        // No receipt. A receipt means "this arrived and is filed", and
        // over the floor nothing is filed — saying otherwise would be the
        // one lie this file must not tell.
        return null;
      }
      // WITHIN BUDGET, so now the node may write them down. After the
      // floor and never before: an over-budget stranger leaves no trace
      // but a refusal in the log.
      //
      // NOT WHICH RELAY IT CAME DOWN (goal/G47.1, box v69: no route is kept): that is on the traffic-log row alone.
      // FOR A DROP (0021): "ignoring means only: mark this row as
      // ignored". A stranger turned away is marked ignored on its shadow
      // row (hub.remember) — within budget only, like every other mark.
      if (remember) {
        try { remember(body.from, verdict); }
        catch (e) { /* the verdict stands */ }
      }
    }

    // FILED FIRST, ANSWERED SECOND. A receipt says "this arrived", and
    // it must not be able to say so about something that was then
    // dropped on the floor.
    var item = {
      item: 'in_' + (nextItem++),
      hash: hash,
      from: body.from,
      text: body.text,
      at: spiritTime.iso(Date.now()),
      relay: relayUrl,
    };
    // A DROP KEEPS NOTHING: no line kept, and nothing for an app to be handed. The receipt still goes out, below — the
    // bytes did arrive, and a sender who is being ignored is not owed the distinction between "ignored" and "unreachable".
    if (verdict !== 'drop') arrived.push(item);

    // SOMEBODY ELSE'S PACKET, ARRIVING. Logged after it is filed and
    // before the receipt goes out, for the same reason the receipt waits:
    // the record of what arrived must not depend on whether the answer
    // got out. The payload is kept whole and is not looked into.
    //
    // A dropped packet is still logged, and WITHOUT its payload: that
    // something was ignored is this node's own business to know, and
    // keeping the text of a line the operator asked not to keep would be
    // the log contradicting the drop. Its outcome, delivered, is what the arrival readers take (arrivals.js): handed to an
    // app.
    note(verdict === 'drop'
      ? {
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'ignored',
      }
      : {
        dir: 'in', kind: 'request', peer: body.from, relay: relayUrl,
        hash: hash, outcome: 'delivered', payload: body.text,
        // THE SENDER'S SEALED TIMESTAMP, so the replay index can be
        // REBUILT from this log (cycle 10's C2). Without it a rebuild has
        // the hash and not the window it belongs to, and would either
        // keep rows past their retention or drop them early — which is
        // the silent weakening the condition names. No new disclosure:
        // the log already holds the plaintext (cycle 10's R14).
        sentAt: body.sentAt,
      });

    // NO PER-PEER COUNT IS KEPT. The counting went with goal/G43.14
    // (hub.js, where countInbound stood).
    //
    // APPS SEE KNOWN SENDERS ONLY. onArrival is app delivery — code running on somebody else's input — so a stranger
    // never reaches it.
    if (verdict === 'known' && onArrival) {
      try { onArrival(item); } catch (e) { /* not ours */ }
    }

    // A RECEIPT IS NOT A REPLY, and until now it could only ever be one.
    // This node is always up and can always say "received"; whether
    // anything is home to compose an ANSWER was a different question,
    // and this file answered it by never asking.
    //
    // `answer` is where that question now gets asked. It is handed the
    // item and may give back a string, which travels as the reply's text
    // — the wire has always carried one, and it has always been ''.
    // Anything else, including a throw, leaves the receipt exactly as it
    // was: empty, and meaning only that the bytes arrived.
    //
    // AWAITED, and that is a real cost to have chosen on purpose. A
    // receipt sent at once says "this arrived" as early as it can be
    // said; waiting for an answer delays it. That is right only because
    // the far end is a held connection that wants the ANSWER — being
    // told its request arrived, and then nothing, is not what it is
    // waiting for. An answerer that hangs is holding somebody's browser
    // open, which is the reason this hook belongs to the node's own code
    // and not to anything an app can register freely.
    // THE RECEIPT IS SIGNED LAST NOW (S1, goal/G16.1), because it covers the
    // reply text and the text is not known yet: the answer is composed below,
    // may be dropped for not fitting a tunnel, and is then sealed. Signing here
    // would bind a text that never travelled. Only the SIZE is needed early,
    // and a signature is a fixed length whatever it signs, so the size check
    // below measures one signed over nothing.
    var sizingSig = auth.sign(id.privateKey, auth.receiptMessage(hash, ''));
    return Promise.resolve()
      .then(function () {
        // NOT ANSWERED UNLESS KNOWN. Composing an answer for a sender
        // this node would not hear from would put the front door's
        // judgement behind the one hook that acts on a request.
        if (!answer || verdict !== 'known') return '';
        return answer(item);
      })
      .catch(function () { return ''; })
      .then(function (said) {
        var text = typeof said === 'string' ? said : '';
        // THE TUNNEL CHECK, ON THE WAY BACK (cycle 2). Written when this node
        // could not tell whether the request crossed a partnership; none does
        // since goal/G22.6, but with checkTunnel on an answer that would not
        // survive being wrapped for the return is still not sent. The receipt still goes, with
        // no text: "it arrived, no answer travelled", which is the honest
        // reading of an empty reply. The log records why.
        if (checkTunnel && text && !limits.fitsWrappedReply(text, id.publicKey, sizingSig)) {
          note({
            dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
            hash: hash, outcome: 'reply too big to tunnel',
          });
          text = '';
        }
        // ── AND THE ANSWER IS SEALED TOO (cycle 10, R5) ─────────────
        //
        // Both directions, or the rule is half a rule: an app's answer
        // is as much a person's words as the question was, and a relay
        // that could read every reply would learn most conversations
        // from one side. Sealed back to whoever asked, with the parties
        // in the associated data the other way round.
        //
        // The receipt is signed over the hash AND this text since goal/G16.1,
        // so it is signed below, once `text` is final — after the seal, because
        // what the far end verifies is what arrives on the wire.
        //
        // THE LOG KEEPS THE WORDS (cycle 10's R14). Written from `text` before it
        // is sealed, because the endpoints keep the plaintext and the
        // relay keeps the envelope; a log holding ciphertext would be a
        // record its own owner cannot read.
        var plain = text;
        if (text) {
          var back = sealKeyFor ? sealKeyFor(body.from) : '';
          var wrapped = back ? seal.seal(back, id.publicKey, body.from, text) : null;
          if (!wrapped) {
            // No key for the asker means no answer — never a plaintext
            // one. They reached us, so they hold our card; we may simply
            // not hold theirs yet. The receipt still goes: "it arrived,
            // no answer travelled."
            note({
              dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
              hash: hash, outcome: 'refused', code: 'no-cipher-key',
            });
            text = '';
            plain = '';
          } else {
            text = JSON.stringify(wrapped);
          }
        }
        var receipt = auth.sign(id.privateKey, auth.receiptMessage(hash, text));
        return request(relayUrl, 'POST', '/spirit', { call: 'spirit.relay.reply', args: {
          from: id.publicKey, hash: hash, text: text, sig: receipt,
        } }).then(function (res) {
          replyAnswered(relayUrl, res, body.from, hash, ARRIVED.get(body));
          if (plain) {
            note({
              dir: 'out', kind: 'reply', peer: body.from, relay: relayUrl,
              hash: hash, outcome: 'answered', payload: plain,
            });
          }
          return item;
        }, function (e) { replyFailed(relayUrl, body.from, hash, ARRIVED.get(body))(e); return item; });
      })
      .then(function () { return item; })
      .catch(function () { return item; });
  }

  // AN ANSWER CAME BACK. Verified against the key of whoever signed it,
  // which the caller already has from the relay's public roll — so the
  // relay cannot manufacture a receipt for a request nobody answered.
  function onReply(body) {
    if (!body || !body.hash || !body.from || !body.sig) return false;
    // Against the text it arrived with (S1, goal/G16.1): a receipt that
    // verified whatever the carrier chose to put in `text` was a proof of the
    // wrong thing.
    if (!auth.receiptSignatureOk(body.from, body.hash, body.text, body.sig)) return false;
    // SIGNED BY SOMEBODY OTHER THAN THE TARGET: the relay speaking (cycle
    // 2). A relay that could not deliver tells the asker with a reply for
    // the same hash signed by itself (relay.js replyAsRelay; relayErrorToAsker
    // went with partnering, goal/G22.6). It is never the target's answer
    // and must not read as one: settled as a failure, with the relay's
    // reason, and marked `relayed` so an app can tell who said it.
    // ── AN ANSWER THAT CAME BACK AFTER WE STOPPED WAITING ───────────
    //
    //   Andy: "if a 200 or error arrives late, and the pending label has
    //   vanished, it simply disposes of this reply packet, regardless of
    //   200 or error" — "it needs logging, because in all likelihood relay
    //   A still would block subsequent request."
    //
    // Disposed of, yes. But silently disposed of is how this tree learns
    // nothing: a reply arriving after the wait expired is direct evidence
    // that the budget was too tight, or that a relay is still holding a
    // route this node has given up on and is therefore refusing its next
    // request. That is the one thing the ordering built above cannot
    // prove about itself — only the wire can say whether it holds.
    //
    // SAFE TO LOG because the receipt signature was verified above,
    // before this lookup. A stranger cannot write a row here.
    //
    // HOW LATE IS NOT RECORDED and does not need to be: the outbound row
    // for this hash is already in the log with its own timestamp, so the
    // interval is a subtraction rather than a second clock.
    if (!waiting[body.hash]) {
      note({
        dir: 'in', kind: 'reply', peer: body.from, relay: '',
        hash: body.hash, outcome: 'too-late',
        payload: typeof body.text === 'string' ? body.text : undefined,
      });
      return false;
    }

    var slot = waiting[body.hash];
    if (slot && slot.toKey && body.from !== slot.toKey) {
      // The relay's own words about a delivery it could not make, read
      // through the one reader (N1, goal/G16.5) rather than parsed here.
      var top = arrivals.relayWordOf(body.text);
      var said = (top && top.body) || null;
      return settle(body.hash, {
        ok: false,
        status: (said && said.status) || 502,
        hash: body.hash,
        error: (said && said.error) || 'the relay could not deliver',
        from: body.from,
        relayed: true,
      });
    }
    // The signature travels up to the caller as well as being checked
    // here. Not because anybody must check it twice, but because a
    // caller that CAN is a caller that does not have to take this
    // module's word for it either — and a test that cannot reach the
    // signature ends up asserting something weaker than it looks.
    return settle(body.hash, {
      ok: true, status: 200, hash: body.hash,
      from: body.from,
      text: typeof body.text === 'string' ? body.text : '',
      sig: body.sig,
      receipt: true,
    });
  }

  // ── A RELAY'S PUBLIC SERVICES: ITS KEY AND A CLAIM (goal/G22.6) ──────
  //
  // Andy's decisions (goal/G22.6, 2026-10-13): "The relay's one door accepts
  // a signed request from a key it does not know, for its public services
  // only (its key, a claim), answers it like any reply ... so a node reaches
  // a relay only through peerPost"; "One plaintext exception stays, the card
  // ask; there is no separate key request"; "A stranger addresses the relay
  // itself with an empty target (to: \"\")". And goal/G22.4: "peerPost owns
  // every contact with a relay, its relaying and its public verbs (key,
  // claim) alike".
  //
  // Both go to the relay's one door as ordinary signed posts, answered ON
  // THE POST (a stranger holds no stream there), and both are checked here
  // as any reply is: the relay's receipt over the hash this node computed.
  //
  // NOT THROUGH THE QUEUE AND NOT THROUGH refusalOf. A relay that refused
  // this node is exactly where a new invite brings it back, so its key and
  // its claim must still be askable; and these two answer on the post, so
  // there is no stream slot for the queue to hold.
  //
  // PACED PAST THE RELAY'S ADDRESS TABLE. A stranger's address is banned for
  // 1000 ms after each request and the ban doubles if it asks early, so the
  // card ask and the claim that follows it are spaced past the first ban,
  // and a ban the relay names (retryAfterMs) is waited out, never asked
  // through.
  var STRANGER_GAP_MS = 1100;
  var PUBLIC_PATIENCE_MS = 30000;
  var publicAskedAt = Object.create(null);

  function pause(ms) { return new Promise(function (r) { setT(r, ms); }); }

  // call: the relay's own verb this is (goal/G49.25): the card ask, a claim, a join or its confirm, each by its name.
  function publicPost(relayUrl, to, text, call) {
    // The node's key exists from relayAuth's first load (goal/G22.5).
    var id = me();
    var message = auth.postMessage(id.publicKey, to, text);
    var hash = auth.requestHash(message);
    var body = { from: id.publicKey, to: to, text: text, sig: auth.sign(id.privateKey, message) };
    // A stranger asks the relay itself with no key, as it knows none yet: then the call names no to (goal/G49.25, spirit/relay/script.js).
    if (call && !to) delete body.to;
    var u = String(relayUrl || '').replace(/\/+$/, '');
    var started = Date.now();
    function attempt() {
      var wait = (publicAskedAt[u] || 0) + STRANGER_GAP_MS - Date.now();
      return (wait > 0 ? pause(wait) : Promise.resolve()).then(function () {
        publicAskedAt[u] = Date.now();
        return request(u, 'POST', '/spirit', { call: call || 'spirit.relay.post', args: body });
      }).then(function (res) {
        var said = null;
        try { said = JSON.parse(res.text); } catch (e) { said = null; }
        var banned = said && typeof said.retryAfterMs === 'number' &&
          (res.status === 429 || (res.status === 503 && said.busy));
        if (banned && Date.now() - started + said.retryAfterMs < PUBLIC_PATIENCE_MS) {
          return pause(said.retryAfterMs + 50).then(function () {
            publicAskedAt[u] = Date.now() - STRANGER_GAP_MS;
            return attempt();
          });
        }
        return { status: res.status, said: said || {}, hash: hash };
      });
    }
    return attempt();
  }

  // The relay's reply packet, checked: signed by `relayKey` (or, for a card
  // ask, by whichever key the card then names) over the hash this node
  // computed and the text it carries.
  function relayAnswer(got, relayKey) {
    var pkt = got && got.said;
    if (!got || got.status !== 200 || !pkt || !pkt.from || !pkt.sig || typeof pkt.text !== 'string') {
      var refused = new Error((pkt && pkt.error) || ('the relay did not answer (' + (got && got.status) + ')'));
      refused.status = got && got.status;
      refused.code = pkt && pkt.code;
      throw refused;
    }
    if (relayKey && pkt.from !== relayKey) throw new Error('the answer is not signed by that relay');
    if (!auth.receiptSignatureOk(pkt.from, got.hash, pkt.text, pkt.sig)) {
      throw new Error('the relay\'s answer does not verify');
    }
    return pkt;
  }

  // ── relayKey(url): THE RELAY'S CARD, LEARNT ON ITS ONE DOOR ────────────
  //
  // The card ask, unsealed, to the empty target. The relay answers its card, a NODE CARD (goal/G49.37, box v8; Andy: "the relay
  // and the node OBVIOUSLY NEED TO USE THE EXACT SAME CARD LOGIC!!!!"), checked by spirit/nodeCard as any node's is, and accepted
  // only when it is signed by the key that answered. Resolves { relayPublicKey, relaySealKey, relayLabel, ownerKey, ownerLabel,
  // payloadMax, services, card }, read off the verified card and the relay-only facts beside it.
  // Self-signed, so it settles tampering, not introduction: the pin does the
  // rest (answerRelay.js, relayKeys.js).
  // WHAT EACH RELAY OFFERS, AS ITS LAST CARD SAID (goal/G30.2): kept here because peerPost owns every contact with a
  // relay and the relay list asks none (goal/G22.4); the boot probe and relay.add ask every listed relay's card, so
  // the list reads this without a call. In memory only; a restart asks again.
  var servicesByUrl = Object.create(null);
  function servicesOf(relayUrl) {
    var s = servicesByUrl[String(relayUrl || '').replace(/\/+$/, '')];
    return { sendMail: !!(s && s.sendMail), face: !!(s && s.face) };
  }
  // AND ITS PUBLIC LABEL, as its last card said (goal/G30.7): the relay's panel shows the label it would change (Andy, 2026-10-20:
  // "This input field must show the current public label of this relay"). In memory only, beside the services.
  var labelByUrl = Object.create(null);
  function labelOf(relayUrl) { return String(labelByUrl[String(relayUrl || '').replace(/\/+$/, '')] || ''); }
  // And who its last card says owns it (goal/G41.30): that relay's own word, for the warning beside the star.
  var ownerLabelByUrl = Object.create(null);
  function ownerLabelOf(relayUrl) { return String(ownerLabelByUrl[String(relayUrl || '').replace(/\/+$/, '')] || ''); }
  // And its owner's key, as its last card said (goal/G49.37, box v6): the node of that key is offered the email form while the relay
  // says no sendMail, his own confirmed email being what makes it say yes.
  var ownerKeyByUrl = Object.create(null);
  function ownerKeyOf(relayUrl) { return String(ownerKeyByUrl[String(relayUrl || '').replace(/\/+$/, '')] || ''); }
  function relayKey(relayUrl) {
    var ask = JSON.stringify({ call: 'spirit.relay.card', args: {} });
    return publicPost(relayUrl, '', ask, 'spirit.relay.card').then(function (got) {
      var pkt = relayAnswer(got, '');
      var said = null;
      try { said = JSON.parse(pkt.text).body; } catch (e) { said = null; }
      var card = said && said.ok !== false && typeof said.card === 'string' ? nodeCard.verify(said.card) : null;
      if (!card || card.publicKey !== pkt.from) {
        throw new Error('that relay does not answer with a signed card — it may be running older code');
      }
      // Its name is its label, '' for a relay named nothing: the relay signs it so (relayNodeCard), and no reader masks it again.
      var label = card.name;
      var services = { sendMail: !!(said.services && said.services.sendMail === true), face: !!(said.services && said.services.face === true) };
      servicesByUrl[String(relayUrl || '').replace(/\/+$/, '')] = services;
      labelByUrl[String(relayUrl || '').replace(/\/+$/, '')] = label;
      ownerLabelByUrl[String(relayUrl || '').replace(/\/+$/, '')] = String(said.ownerLabel || '');
      ownerKeyByUrl[String(relayUrl || '').replace(/\/+$/, '')] = card.owner;
      // A card read: what it says goes on the relay's row (goal/G41.32), the card itself with it, so the node keeps it on the
      // relay's contact row as any contact's (goal/G49.37, box v8: "the node reads a relay's card as it reads a node's, and keeps
      // it on the relay's contact row with setCard").
      if (typeof opts.onRelayCard === 'function') { try { opts.onRelayCard(String(relayUrl || '').replace(/\/+$/, ''), said.card, card.publicKey); } catch (e) { /* a witness */ } }
      return {
        relayPublicKey: card.publicKey,
        relaySealKey: card.sealKey,
        relayLabel: label,
        ownerKey: card.owner,
        ownerLabel: String(said.ownerLabel || ''),
        payloadMax: typeof said.payloadMax === 'number' ? said.payloadMax : undefined,
        // What the relay offers (goal/G30.2): only true switches are kept, so a missing or odd one reads as false.
        services: services,
        card: said.card,
      };
    });
  }

  // ── THE CLAIM'S BODY (moved here from hub.signedClaim, goal/G22.6) ──────
  //
  // `name` is what this node wants to be CALLED; `inviteLabel` the word the
  // relay owner wrote on the invite (labels are not identities, 2026-09-15). The signature covers `name` and
  // only `name` (claimMessage) — THE CLAIM KEEPS ITS INNER SIGNATURE, Andy's
  // decision — and the card rides beside it, covering itself. The token and
  // the invite label travel together or the claim is refused.
  function claimBody(name, invite, inviteLabel) {
    // The key is already there (relayAuth's first load, goal/G22.5); the
    // claim only names it — keys never touched (relayAuth.nameIdentity).
    var id = auth.nameIdentity(rootDir, name);
    // server.js fills the description on every boot; this stays for one
    // emptied by hand. A caption must never be the reason a claim fails.
    try { serverScript.ensureFirstRun(rootDir, { kind: 'node' }); } catch (e) { /* the claim still goes */ }
    var body = {
      name: name,
      publicKey: id.publicKey,
      sig: auth.sign(id.privateKey, auth.claimMessage(name)),
      // THE CARD, AT THE MOMENT OF ENROLMENT (cycle 10, R5): the relay
      // seals its answers to this member with the key on it — this claim's
      // own answer first of all.
      card: nodeCard.describe(rootDir),
    };
    if (invite) body.invite = invite;
    var onInvite = String(inviteLabel == null ? '' : inviteLabel).trim();
    if (onInvite) body.inviteLabel = onInvite;
    return body;
  }

  // ── claim(url, name, invite, inviteLabel, known): A SEAT, ON THE ONE DOOR
  //
  // `known` says whether this relay is already pinned, and is not optional
  // (it was sealedClaim's rule, hub.js, and the reason is G14's: an omitted
  // guard must not mean "do the unsafe thing"):
  //
  //   'first-contact'                   ask the relay's key first (relayKey)
  //                                     and trust it: there is nothing to
  //                                     compare against yet.
  //   { relayPublicKey, relaySealKey }  seal to what the caller already
  //                                     proved; no key ask.
  //
  // The claim is sealed to the relay's cipher key — an invite token is a
  // credential, and TLS ends at Caddy — and posted to the relay's key.
  // Resolves the relay's answer opened: { ok, status, peer?, error? }, with
  // `relayPublicKey`, the key the seat is filed under (goal/G19.15).
  function claim(relayUrl, name, invite, inviteLabel, known) {
    var keyed;
    if (known && typeof known === 'object' && known.relayPublicKey && known.relaySealKey) {
      keyed = Promise.resolve({ relayPublicKey: String(known.relayPublicKey), relaySealKey: String(known.relaySealKey) });
    } else if (known === 'first-contact') {
      keyed = relayKey(relayUrl);
    } else {
      return Promise.reject(new Error(
        'claim needs to know whether this relay is already pinned: pass ' +
        "'first-contact' for a relay never met, or { relayPublicKey, relaySealKey } " +
        'for one already proved. Omitting it is not a default.'));
    }
    return keyed.then(function (key) {
      var body = claimBody(name, invite, inviteLabel);
      var wrapped = seal.seal(key.relaySealKey, body.publicKey, key.relayPublicKey,
        JSON.stringify({ call: 'spirit.relay.claim', args: body }));
      if (!wrapped) throw new Error('that relay\'s cipher key cannot be used');
      return publicPost(relayUrl, key.relayPublicKey, JSON.stringify(wrapped), 'spirit.relay.claim').then(function (got) {
        var pkt = relayAnswer(got, key.relayPublicKey);
        var mine = me();
        var plain = pkt.text;
        if (seal.isSealed(plain)) {
          var opened = seal.open(mine.sealPrivateKey, key.relayPublicKey, mine.publicKey, plain);
          if (!opened) throw new Error('the relay\'s answer did not open for this node');
          plain = opened.text;
        }
        var said = null;
        try { said = JSON.parse(plain).body; } catch (e) { said = null; }
        if (!said) throw new Error('the relay answered nothing this node can read');
        return {
          ok: said.ok === true,
          status: Number(said.status) || (said.ok ? 200 : 500),
          peer: said.peer || undefined,
          error: said.ok ? undefined : String(said.error || 'refused'),
          relayPublicKey: key.relayPublicKey,
        };
      });
    });
  }

  // ── A JOIN BY EMAIL, ON THE RELAY'S DOOR (goal/G30.2) ───────────────────
  //
  // The same stranger post a claim is: sealed to the relay, signed by this node's key, answered on the post. With
  // an email it asks (join {email, url, card}): the relay mails the caller's link, url, with its code and key added
  // (goal/G40.10, box v25). With a code it confirms (joinConfirm {code, card}): the code from that link, under the same
  // key, takes the seat. The card rides along so the relay can seal its answer to a node it holds no row for, as a
  // claim's does.
  function join(relayUrl, email, link, code, known) {
    var keyed;
    if (known && typeof known === 'object' && known.relayPublicKey && known.relaySealKey) {
      keyed = Promise.resolve({ relayPublicKey: String(known.relayPublicKey), relaySealKey: String(known.relaySealKey) });
    } else {
      keyed = relayKey(relayUrl);
    }
    return keyed.then(function (key) {
      var mine = me();
      try { serverScript.ensureFirstRun(rootDir, { kind: 'node' }); } catch (e) { /* the join still goes */ }
      var card = nodeCard.describe(rootDir);
      var call = code
        ? { call: 'spirit.relay.joinConfirm', args: { code: String(code), card: card } }
        : { call: 'spirit.relay.join', args: { email: String(email || ''), url: String(link || ''), card: card } };
      var wrapped = seal.seal(key.relaySealKey, mine.publicKey, key.relayPublicKey, JSON.stringify(call));
      if (!wrapped) throw new Error('that relay\'s cipher key cannot be used');
      return publicPost(relayUrl, key.relayPublicKey, JSON.stringify(wrapped), call.call).then(function (got) {
        var pkt = relayAnswer(got, key.relayPublicKey);
        var plain = pkt.text;
        if (seal.isSealed(plain)) {
          var opened = seal.open(mine.sealPrivateKey, key.relayPublicKey, mine.publicKey, plain);
          if (!opened) throw new Error('the relay\'s answer did not open for this node');
          plain = opened.text;
        }
        var said = null;
        try { said = JSON.parse(plain).body; } catch (e) { said = null; }
        if (!said) throw new Error('the relay answered nothing this node can read');
        return {
          ok: said.ok === true,
          status: Number(said.status) || (said.ok ? 200 : 500),
          peer: said.peer || undefined,
          error: said.ok ? undefined : String(said.error || 'refused'),
          relayPublicKey: key.relayPublicKey,
          // What a confirmed code proved (goal/G30.1): the address and the relay's flag for it.
          email: said.email ? String(said.email) : undefined,
          emailVerified: said.emailVerified === true ? true : undefined,
        };
      });
    });
  }

  // ── WHAT THIS NODE HAD PROMISED BEFORE IT STOPPED (cycle R16) ────────
  //
  // Every entry comes back in its old order, its deadline shifted by the
  // time the node spent down, its attempt count intact. A backoff a peer
  // had earned comes back too.
  //
  // NOBODY IS WAITING ON THEM. The caller that made each post was a
  // request that died with the old process, so each restored entry gets a
  // waiter that goes nowhere — and its outcome still lands where it always
  // did: in the traffic log, which is where a person reads what happened.
  //
  // AND THAT CLOSES A GAP THAT HAD NO NAME. Before this, a node that died
  // mid-send left a "sent" entry in the permanent log with no outcome, for
  // ever. Now every message the log says was sent eventually says how it
  // ended — answered, refused, or "gave up after 1 attempt(s)" when its
  // patience had already run out.
  if (store) {
    try {
      var now = Date.now();
      store.backoff.all(now).forEach(function (b) {
        queue.restorePair(b.relayUrl, b.toKey, toMono(b.untilWall), b.lastWait);
      });
      store.queue.all().forEach(function (row) {
        var body = null;
        try { body = JSON.parse(row.body); } catch (e) { body = null; }
        if (!body) { store.queue.del(row.hash); return; }
        var seq = queue.restoreItem({
          relayUrl: row.relayUrl, toKey: row.toKey, kind: row.kind || undefined,
          at: toMono(row.atWall), until: toMono(row.untilWall),
          attempts: row.attempts, bytes: row.bytes,
          payload: { hash: row.hash, body: body },
        });
        waiting[row.hash] = {
          resolve: function () { /* the caller died with the old process */ },
          relayUrl: row.relayUrl,
          toKey: row.toKey,
          at: row.atWall,
          timer: null,
          seq: seq,
          restored: true,
          firstHash: row.hash,
          current: row.hash,
          hashes: [row.hash],
        };
      });
    } catch (e) { /* a queue that cannot be read back starts empty, as it always did */ }
    // After the factory has returned, so whoever built this has wired it
    // up (a stream to receive the replies on) before the first send.
    setT(function () { pump(); }, 0);
  }

  // ── THE STREAMS, HELD BEHIND THIS DOOR (goal/G19.14) ─────────────────
  //
  // One door for everything the node exchanges with a relay: the stream
  // each relay pushes down is opened, kept and closed here, and what it
  // knows is asked of this object. The instance never leaves this file.
  // A peerPost whose holdStreams was never called (a suite's) holds none.
  var presence = null;
  // Each relay's stream, as the opener handed to presenceNode returned it,
  // by relay url: what closes exactly the one stream a refusal names.
  var streamHandles = Object.create(null);
  // Closed by a refusal, so a later start may have to open it again.
  var closedByRefusal = Object.create(null);
  // The node's jobs, for the spirit.contact job the shell already hears.
  var heldJobs = null;
  // What the shell has been told: relay url -> { code, why, at }.
  var refusedShown = Object.create(null);

  // The relay a stream is of: its one door, <relay>/spirit, since goal/G49.25 (the stream is the call spirit.relay.stream there).
  function relayOfStream(streamUrl) {
    var s = String(streamUrl || '').replace(/\/+$/, '');
    return /\/spirit$/.test(s) ? s.slice(0, -'/spirit'.length) : '';
  }

  var self = {
    post: post,
    onRequest: onRequest,
    onReply: onReply,
    // A relay's public services on its one door (goal/G22.6): its card,
    // and a claim.
    relayKey: relayKey,
    // What a relay's last card offered (goal/G30.2), read without a call.
    servicesOf: servicesOf,
    labelOf: labelOf,
    ownerLabelOf: ownerLabelOf,
    ownerKeyOf: ownerKeyOf,
    claim: claim,
    join: join,
    // What arrived while nobody was home, and what is still outstanding.
    arrived: function () { return arrived.slice(); },
    outstanding: function () { return Object.keys(waiting); },
    // Builds the streams' holder once, with what the node hands it
    // (presenceNode.createPresence's options); the router is this door.
    // The opener presenceNode is handed is this door's (goal/G19.1): it
    // keeps each stream's handle, so a refusal can close exactly that one.
    holdStreams: function (presenceOpts) {
      if (presence) throw new Error('holdStreams: this door already holds its streams');
      var given = presenceOpts || {};
      heldJobs = given.jobs || null;
      var open = given.connectImpl || sseClient.connect;
      presence = presenceNode.createPresence(Object.assign({ rootDir: rootDir }, given, {
        router: self,
        connectImpl: function (o) {
          var u = relayOfStream(o && o.url);
          // A REFUSED STREAM IS RECOGNISED HERE TOO (goal/G19.1, the stream
          // half Andy granted 2026-10-12): sseClient hands the relay's
          // refusal to onClose, and a not-a-sender goes the way a post's
          // does: the row, exactly this stream closed (no redial), the shell.
          var given = o || {};
          var wrapped = Object.assign({}, given, {
            onClose: function (reason, detail) {
              if (typeof given.onClose === 'function') given.onClose(reason, detail);
              if (u && detail && detail.status >= 400) rejectedBy(u, detail.status, detail);
            },
          });
          var handle = open(wrapped);
          if (u) streamHandles[u] = handle;
          return handle;
        },
      }));
    },
    // Opens a stream to every relay this node holds a row on. Safe to call
    // again (after a claim): a relay already held is left as it is. A relay
    // whose refusal has since been cleared (a new invite, claimed) had its
    // stream closed under presenceNode, which still holds the closed one;
    // so the streams are let go and opened again, that relay with them.
    startStreams: function (probe) {
      if (!presence) return Promise.resolve([]);
      var back = Object.keys(closedByRefusal).filter(function (u) { return !refusalOf(u); });
      if (back.length) {
        back.forEach(function (u) { delete closedByRefusal[u]; delete refusedShown[u]; });
        presence.stop();
        streamHandles = Object.create(null);
      }
      return presence.start(probe);
    },
    // A relay just carried this key: the live picture hears it there.
    heard: function (url, key) { return presence ? presence.heard(url, key) : false; },
    // The relays whose stream names this key as present.
    relaysNaming: function (key) { return presence ? presence.relaysNaming(key) : []; },
    // The relays this node holds a stream to.
    relaysHeld: function () { return presence ? Object.keys(presence.detail()) : []; },
    // What each owned relay last said about itself, by url.
    relayStatus: function () { return presence ? presence.relayStatus() : {}; },
    // This node's card, to every relay it holds a stream to. How many.
    handOverCardEverywhere: function () { return presence ? presence.handOverCardEverywhere() : 0; },
  };
  return self;
}

module.exports = {
  // DEFAULT_WAIT_MS is not exported: read by nothing in run/ or test/.
  createPeerPost: createPeerPost,
};
