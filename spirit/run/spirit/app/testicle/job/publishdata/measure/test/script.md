# measure.js

The figures of a platform README's Summary, measured on lab nodes and a lab
relay only, never the node publishdata was started by, never a live relay. Spec of `spirit/app/testicle/job/publishdata/measure/script.js`;
its test is `./script.js`.

## rssOf(pid)

- A running process's resident memory, in bytes, as the operating system holds it: `/proc/<pid>/status` on Linux, the
  process list on Windows, its digits grouped as the locale groups them.
- 0 for a process that is not there (not judged: it would need a process of its own).

## measure(say)

- Takes two lab nodes and one lab relay from `spirit/testicle/labNodes/script.js`, and frees all three when it is done, whether it
  succeeds or throws.
- Answers `{ nodeAtRestMB, relayAtRestRss, loop: { median, max }, relayed: { median, max, crypto } }`:
  - `nodeAtRestMB`: a lab node's memory 30 s after its start, in MB.
  - `relayAtRestRss`: the lab relay's memory soon after its start, in bytes; the members figure takes it, by the relay's
    own rule.
  - `loop`: 100 plain card asks at that node's door on 127.0.0.1, nothing sealed, nothing relayed, in ms.
  - `relayed`: 100 card asks from one lab node to the other through the lab relay, both seated on it (the first owns
    it, the second claims with an invite the first minted), in ms; `crypto` the sealing and signing of both hops, timed
    apart 1000 times on packets of the same size, in ms per request.
- Medians and the worst only: no list of the iterations leaves it: no raw numbers.
- `say`, when given, hears each step.

## setup(lab, say)

All six lab nodes and the relay are started at the beginning and shut down at the very end. The tests test only the
setup and instrumentation: all six nodes can send one card request to all others, and no more transactions.

- Starts the six lab nodes at once, and the lab relay as soon as node a is up; says 'six lab nodes and the lab relay are up'.
- Node a claims the relay as its owner; b to f each take a seat with an invite a minted; each seat is said.
- Every node sends one card request through the relay to each of the five others, and each answers; said per node.
- Answers `{ nodes, relay, packet, release }`; `release` stops them all and frees their locks.
- `measure` runs on it. The six nodes are one stranger address on 127.0.0.1 to the relay; its stranger pause starts at 20 ms, so
  their seats are not held off.

## What the suite judges

- The setup only, one check per step it says, and that `release` frees every lock. No round, no member cost: the full
  measurement is publishdata's, not its suite's.
- The pure parts: what is exported, `rssOf` of its own process, and `plan()` with and without a divisor.

## What would be a fault

- A memory figure of 0 for a running process, or one for a process that is gone.
- A median above its worst, a crypto share of 0 or above the request it is a share of.
- A lab node or relay still held after it answered.
- A figure taken from the node that started publishdata, or from a live relay.

## The 120/720 measurement

- One lab relay, the lab's six personal nodes. Group 1: one pair, then two pairs at once, then three pairs at once, each pair sending one
  way. Group 2: rounds of 3, 4, 5 and 6 nodes, each node sending to every other.
- Every sender sends 720 requests divided by the divisor, split evenly over its peers; the divisor is configurable, 4 unless given, so 180 a sender: 90, 60, 45 and 36 to each peer in group 2.
- Its answer holds `rounds: { divisor, pairs: { '1', '2', '3' }, mesh: { '3', '4', '5', '6' } }`, each round `{ nodes, senders,
  perSender, perPeer, posts, slowest, fastest, average, refused }`, the three figures per request in ms. No list, as the rest of the answer holds none.
- `measure(say, { divisor })` takes the divisor. `plan(divisor)` answers the same rounds without figures, the counts a run with
  that divisor makes; the default is judged on `plan()` with no lab. The lab run is handed 12 (60 a sender), not the default, which
  would spend some 6 minutes sending (a test takes a minute at most; the run limit is 10 minutes).
- Where a request waits, apart: each round carries `wait`, its senders'
  posts' average queue wait, and `flight`, their average ms less that wait, both in ms.
- One clock for a request: slowest, fastest and average come from the nodes' own log, as wait and flight
  do; the outside clock times only the round's runtime. So a round's average is its wait plus its flight, within 1 ms of rounding.

## The relay's processor time

The relay process's processor time is read before and after each round. Every round carries `relay`, the relay's processor
time over the round divided by its posts, in ms, above 0.

## The whole lab

It calls `test.wholeLab()` at its top: testicle shuts its shared test node and Chrome before its first test and lets it go five minutes silent, so its RAM numbers are its own nodes' alone; testicle names no suite for it.
