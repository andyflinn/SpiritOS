'use strict';
require('../script.js');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');

// spirit/run/spirit/seenPeers/script.js
// WHO THIS NODE HAS SEEN, AND WHAT THEY ARE CALLED.
//
// Fed from a search answer, a packet arriving (whatever the door then decides about the sender), a relay's member
// announcement, and a relay named at acquisition: each says who, when, and maybe a label or presence.
//
// NO ROUTE IS KEPT (goal/G47.1, the cycle "the route caching goes"; Andy: "We can probably shut down the
// \"route-caching\" crap, and your system would not suffer"). This replaces his ruling "the node MUST be greedy about
// route acquisition": where somebody lives was kept for partner relays, which went with goal/G22.6, and nothing
// chooses where a post goes by it. A relay's own address is on its row (relayKeys.js).
//
// ── THE CONTACTS ARE ROWS OF THIS ONE TABLE (goal/G40.11) ────────────
//
// Andy's box, v24: "seen, the shadow in node.db, is the one table." A contact is
// a row here flagged `keep`; a search or an arrival writes a row and never
// keeps it — only the owner's act does (contacts.js, `set` below).
//
// ── ONE BOUND, SPACE ─────────────────────────────────────────────────
//
// 0016 argued for a space bound and an age bound together; the age bound
// went with 0021 (NO AGE LIMIT, below), so space is the only eviction.

// ── WHAT THIS IS, SAID PLAINLY ───────────────────────────────────────
//
//   Andy: "key the global cache by peer ID (it becomes a
//   shadow-contact-list)" — "and implicitly a duplicate of the relays
//   member-roll" — "(time-lagged, of course)" — "it is simply not
//   canonical."
//
// Keyed by peer, so a peer seen a thousand times is one row: growth is
// bounded by distinct people, not by traffic.
//
// NOT A DUPLICATE OF ANYTHING, and the distinction is the whole licence
// for it to exist:
//
//   Andy: "it's not duplication, it's like a browser's cache. it's just a
//   shadow and by definition not a duplicate, because it tracks the
//   node's traffic with the contacts IT knows."
//
// (He first called it "implicitly a duplicate of the relay's member-roll,
// time-lagged" and then sharpened it, which is the framing that holds. A
// duplicate is derived FROM the roll and aims at completeness. This is
// derived from this node's OWN TRAFFIC: it can only ever hold people this
// node searched for, was written to by, or exchanged with. Any overlap
// with a membership list is incidental, the way a browser's cache
// overlaps with a website without being a copy of it.)
//
// IT MAY GUESS AND MAY NEVER ASSERT. A wrong hint costs one failed
// attempt; "is X on relay R" is the relay's answer and not this one. Not
// canonical, not a roster, not a count, not a membership check.
//
// AND IT STAYS INSIDE THIS NODE — for a better reason than the roll
// rules give. 0012 and PARTNERS.md's "a relay NEVER persists a partner's
// members" are about a RELAY holding another relay's people, which this
// is not. What exposing this would leak is not a relay's membership: it
// is WHOSE BUSINESS THIS NODE HAS BEEN DOING. Give it a verb, an app
// surface or a route and the node's own dealings become readable by
// whoever asks. Its readers are the node's own: the acquisition path, the
// owner's contact acts (contacts.js) and the owner's search of the listed
// rows, and that is a boundary rather than an omission.

// ── THE SPACE BOUND IS BYTES, BECAUSE THAT IS WHAT AN OWNER SPENDS ──
//
//   Andy: "why is the max for nodeStore not in Megabytes: it's say 20
//   MBytes = 10 jpeg images from a modern cell phone?"
//
// It was `MAX_ENTRIES = 500`, a row count — a unit nobody thinks in, and
// one that says nothing about the thing being spent. **Measured at 225
// bytes a row** on a real file with its index, five hundred rows is
// **110 KB**: about a five-hundredth of what a person would call
// reasonable, and no way to tell that from the number.
//
// TWENTY MEGABYTES IS ANDY'S ANCHOR AND HIS UNIT: *"say 20 MBytes = 10
// jpeg images from a modern cell phone"*.
//
//   Andy: "we can easily default to a small city...."
//
// **A LARGE TOWN, corrected 2026-09-21.** The first figure said 93,000
// people, from 222 bytes a row; with routes kept beside it a row cost 577
// bytes, about 36,000 people in 20 MB. No route is kept since goal/G47.1,
// so a row is back near its own 157 bytes: more people, not fewer.
//
// The bound does not move, because it was never meant to be reached: it
// exists so the failure mode is chosen rather than discovered (0016), and
// so an owner on a small box can make it smaller. 36,000 is still more
// people than anyone meets.
//
// STILL THE OWNER'S TO SET (cycle R31). This is the default and the
// enforcement; the setting and the screen that shows it are the rest of
// that requirement.
var MAX_BYTES = 20 * 1024 * 1024;

// How entitled a source is to be believed. Lower wins, and the names are
// what the callers pass rather than numbers nobody can read at the call
// site.
var HOST = 1;      // the relay that holds them said so
var PROVED = 2;    // a signature this node checked
var ARRIVED = 3;   // a packet came from there
var HEARSAY = 4;   // carried by a partner, or unstated

// ── NO AGE LIMIT (0021) ─────────────────────────────────────────────
//
//   Andy: "I don't see why the node should throw away memories when the
//   20 Megabyte cap is not exhausted yet..... It would be a mistake we're
//   trying to rectify."
//
// MAX_AGE_MS stood here: thirty days, "declared, not measured", and the
// comment said itself that age was "the backstop, not the ceiling". It was
// a second way to forget, and it forgot while there was room. Space is the
// only eviction now; age still orders who goes first.

// ── THE ROWS LIVE ON DISC NOW (cycle R26) ────────────────────
//
// This file keeps the RULES — what is worth writing down, what greedy
// means, when a row goes — and spirit/nodeStore/script.js keeps the rows, a relay's members among them (goal/G49.43).
//
// A CALLER WITH NO STORE GETS NO MEMORY, and that is deliberate rather
// than a fallback: a second in-memory implementation would be a code path
// the product never runs and every suite would silently test instead. The
// suites open a store in a temp home, which is the same path the node
// takes.
function createSeenPeers(opts) {
  opts = opts || {};
  var nowFn = opts.now || Date.now;
  var maxBytes = opts.maxBytes || MAX_BYTES;
  var store = opts.store || (opts.rootDir ? nodeStore.open(opts.rootDir) : null);
  if (!store) throw new Error('seenPeers needs a store: pass rootDir or store');
  var rows = store.contact;

  // THE ONE SHEDDING, AS A QUERY. Unflagged first, then ignored and
  // blocked, then held, oldest first within each; never a kept or owned row
  // (0021, goal/G40.11). The order lives in nodeStore, beside the index that serves it.
  function sweep() {
    rows.sweepToBytes(maxBytes);
  }

  // ── GREEDY, WHICH MEANS NEVER BLANKING WHAT IT KNOWS ─────────────────
  //
  //   Andy: "the node MUST be greedy about route acquisition and updates,
  //   the (updated) public labels must be part of it."
  //
  // A field is updated when the caller HAS one and left alone when it does
  // not. This wrote every field on every call, and the callers do not all
  // know the same things: a search knows the label, an arriving packet
  // knows only the road it came in on. So a label learned from a search
  // was destroyed the moment that person sent anything — greedy about
  // forgetting, which is the opposite of the rule.
  //
  // The seen moment is always refreshed, because the entry WAS seen. That is the
  // one field every caller knows by virtue of calling.
  //
  // ── RANK FIRST, RECENCY SECOND (cycle R29) ───────────────────
  //
  // Every caller now says how entitled it is to be believed. Greed alone
  // could not refuse a DOWNGRADE: a second-hand name carried by a partner
  // would overwrite a rename from the relay the person is actually on,
  // simply by arriving later.
  //
  //   HOST     1  the relay that holds them said so
  //   PROVED   2  a signature this node checked
  //   ARRIVED  3  a packet came from there
  //   HEARSAY  4  second-hand, weakly
  // (For the label alone since goal/G47.1: no route is kept.)
  //
  // The default is HEARSAY, which is the safe end: a caller that forgets
  // to say loses an argument it might have won, rather than winning one
  // it should have lost.
  function note(publicKey, what) {
    var key = String(publicKey || '').trim();
    var label = String((what && what.label) || '');
    var rank = (what && what.rank) || HEARSAY;
    var present = (what && what.present);
    var hasPresence = present === true || present === false;
    // Seen is always worth writing: an arrival with nothing else to say still moves lastSeen.
    if (!key) return false;

    // The merge lives in the statement (nodeStore's `put`): a blank field
    // leaves what is there, a worse-ranked one is refused, and the seen moment is
    // always written. Doing it in SQL rather than by reading first keeps
    // it one round trip and makes both rules properties of the write
    // instead of disciplines each caller has to remember.
    // A caller holding the moment the word was said passes it (its seen field,
    // goal/G2.9: the proof presenceNode publishes is persisted with its
    // own stamp); everybody else is stamped now.
    var now = (what && typeof what.seen === 'number' && what.seen > 0) ? what.seen : nowFn();
    // A caller that knows the ID is a relay says so (relay: true); the flag never goes back to false here.
    rows.put(key, {
      label: label, labelRank: rank, labelAt: now, relay: !!(what && what.relay === true),
      present: hasPresence ? present : undefined, seen: now,
    });
    // NO ROUTE IS WRITTEN (goal/G47.1, box v69: "The node keeps no route of a peer ... every write of a route (an
    // arrival, a relay's route event, presence, a contact added)"): where somebody was heard from is not kept; the row
    // above keeps that they were seen, and when.
    sweep();
    return true;
  }

  // Null rather than an empty shape, so a caller cannot act on a miss by
  // accident. No route on it (goal/G47.1): the row as it is, and when it was last seen.
  function get(publicKey) {
    var key = String(publicKey || '').trim();
    var row = rows.get(key);
    if (!row) return null;
    return Object.assign({}, row, { seen: row.lastSeen });
  }

  function size() { sweep(); return rows.size(); }

  // ── DELETING A CONTACT MUST NOT REACH IN HERE ────────────────────────
  //
  //   Andy: "a shadow route must not be dropped when a contact is
  //   deleted." (No route is kept since goal/G47.1; the row is what survives.)
  //
  // contacts.js's `forget` says the same thing about itself: it "takes
  // YOUR side of a relationship: not kept, no name of yours. The row
  // stays in the table". Deleting a contact is a statement about an address book, not about
  // what this node was told — so the shadow survives.
  //
  // THE OBJECTION, and why it does not land: it can look as though delete
  // should mean erase. It cannot mean that here, because the traffic log
  // already keeps more than this does and keeps it for good ("the log
  // should be permanent. period." — Andy). A cache that expires on its
  // own schedule holds strictly less than the record beside it.
  //
  // This `forget` removes the row itself and is not what a contact's
  // Remove calls (that is contacts.js's). Nothing in run/ calls it.
  function forget(publicKey) { rows.forget(String(publicKey || '').trim()); }

  // ── THE FLAGS, AND THE ROOM THEY NEED (0021, goal/G40.11) ──────────────
  //
  // The owner's acts (contacts.js, relayKeys.js) and the door's 'ignored' write a row's flags through set. Who a
  // search reads is listed: the kept, the owned and the held ("the search lists kept and held rows only").
  function set(publicKey, fields) { var r = rows.set(publicKey, fields); sweep(); return r; }
  function listed() { return rows.listed(); }

  //   Andy: "once the memory is full with 'added' statuses no more can be
  //   chosen/added until eviction by blocking or ignoring...." — "it's
  //   just reality."
  //
  // Room for one more added person: somebody already added needs none,
  // and otherwise the sweep runs first, so "full" means the cap is spent
  // on added rows alone and nothing else is left to shed.
  function roomToAdd(publicKey) {
    var row = rows.get(String(publicKey || '').trim());
    if (row && (row.keep || row.mine)) return true;
    // THE NEVER-SHED ROWS' OWN CAP (goal/G49.43, points 10 and 11), a relay's seats on a relay: past it nobody new is kept.
    if (typeof store.roomForNeverShed === 'function' && !store.roomForNeverShed(publicKey)) return false;
    sweep();
    return rows.bytes() <= maxBytes;
  }
  function reset() { rows.clear(); }

  return {
    note: note,
    get: get,
    size: size,
    forget: forget,
    reset: reset,
    set: set,
    listed: listed,
    roomToAdd: roomToAdd,
    maxBytes: maxBytes,
    bytes: function () { return rows.bytes(); },
  };
}

module.exports = {
  createSeenPeers: createSeenPeers,
  HOST: HOST,
  PROVED: PROVED,
  ARRIVED: ARRIVED,
  HEARSAY: HEARSAY,
  MAX_BYTES: MAX_BYTES,
};
