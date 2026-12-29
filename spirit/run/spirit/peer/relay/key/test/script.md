# spirit/peer/relay/key/script.js

What this node knows of the relays it has met. This test holds one part of it.

## Requirements

- **A report sets no star.** The star on a relay carries no signature: only the arming button puts it on and takes it
  away, and its documentation states the risk precisely. `ownerSeat(rootDir, url, label)`, what a relay's report to its
  owner does here, notes the seat and leaves `mine` as it found it: it neither sets it nor clears it. A report is the
  relay's own word, and any relay can say it.

## What its test must try to break

- A relay made "mine" by saying so.
- A star taken away by a report.
