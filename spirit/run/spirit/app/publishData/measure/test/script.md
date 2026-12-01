# measure.js

The figures of a platform README's Summary (goal/G47.1, box v170, "#### publishData"), measured on lab nodes and a lab
relay only, never the node publishData was started by, never a live relay. Spec of `spirit/app/publishData/measure/script.js`;
its test is `./measure.js`.

## rssOf(pid)

- A running process's resident memory, in bytes, as the operating system holds it: `/proc/<pid>/status` on Linux, the
  process list on Windows, its digits grouped as the locale groups them.
- 0 for a process that is not there.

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
- Medians and the worst only: no list of the iterations leaves it (the box: "no raw numbers").
- `say`, when given, hears each step.

## What would be a fault

- A memory figure of 0 for a running process, or one for a process that is gone.
- A median above its worst, a crypto share of 0 or above the request it is a share of.
- A lab node or relay still held after it answered.
- A figure taken from the node that started publishData, or from a live relay.

## Members posting at once (goal/G49.40, box v6, "throughput")

- Its answer holds atOnce.pairs, case 1 (A to B while C to D, 100 card requests each: 200 posts), and atOnce.three, case 2 (A, B and C
  each posting 50 to both others: 300 posts), each { ms, posts, refused }: the run timed whole, its posts counted, and every post that
  failed or was tried more than once counted as refused. Judged by shape, not by its times.

## The 120/720 measurement (goal/G49.40, box v16, v17)

- One lab relay, the lab's six personal nodes. Group 1: one pair, then two pairs at once, then three pairs at once, each pair sending one
  way. Group 2: rounds of 3, 4, 5 and 6 nodes, each node sending to every other.
- Every sender sends 720 requests divided by the divisor, split evenly over its peers; the divisor is 4 unless given (box v17: "the
  default divisor is 4"; Andy, Q5: "configurable"), so 180 a sender: 90, 60, 45 and 36 to each peer in group 2.
- Its answer holds `rounds: { divisor, pairs: { '1', '2', '3' }, mesh: { '3', '4', '5', '6' } }`, each round `{ nodes, senders,
  perSender, perPeer, posts, slowest, fastest, average, refused }`, the three figures per request in ms (box: "slowest, fastest,
  average"). No list, as the rest of the answer holds none.
- `measure(say, { divisor })` takes the divisor. `plan(divisor)` answers the same rounds without figures, the counts a run with
  that divisor makes; the default is judged on `plan()` with no lab. The lab run is handed 12 (60 a sender), not the default, which
  would spend some 6 minutes sending (goal/G49.41: a test in a minute; the 10-minute run limit).
