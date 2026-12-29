# spirit/app/testicle/job/publishdata/agentReadme/script.js

An agent's README in the measurement tree, written by publishdata.js into `agents/<agent>/`: the agent's name as the
title, then "Machine Description", "Summary" in three bullets, then "Measurements", a little table. The members figure is
the relay's own rule.

## API

- `write(out, agent, machine?)` writes `out/README.md`, and `out/summary.json` when there is a summary, from
  `out/capacity.json` and the files there; machine defaults to `machineOf()`. Answers the summary, or null.
- `summaryOf(capacity)` -> `{ members, ramMB, perMember, streams, peers, diskMB, measuredAt, commit }`, or null.
- `machineOf()` -> the facts of this machine now.
- `listOf(platforms)` -> the text of `platform/README.md`: its title, then one link per platform folder given, each once,
  sorted by name, whatever the system calls itself (fedora, opensuse-tumbleweed, debian-arm64 as well as
  windows, wsl, ubuntu).

## Requirements

- **summaryOf**: null without a capacity whose `relayAtRestRss` is a positive number. Members are
  `limits.allowanceFor(512, relayAtRestRss in MB)` in seats of `limits.SEAT_STREAMS` (spirit/limits/script.js, the formula's one home); streams are
  members times SEAT_STREAMS; peers are 512 MB of disk over `perReachablePeerBytes`, 0 when that is not measured;
  `measuredAt` and `commit` carried as text, `''` when left out.
- **write**: its README is judged where publishdata writes it, in `./publishdata.md`.
- **machineOf**: platform, OS, arch, total and used RAM, node's release, version, LTS and path from this process; the
  SpiritOS node processes (node processes running spirit/server/script.js, counted from the process list); the time asked.

## What its test must try to break

- A members figure that is not the relay's rule, or peers divided by zero.
- A summary made from a capacity with no memory at rest.

- Its scratch folder lies outside the run folder (the system temp folder), so it makes no folder at the run root: the product has one name in run://, "spirit".

## The Summary's members line

- summaryOf's members are limits.membersFor(512, at rest): every member counted at its idle cost plus three full stream backlogs.
- write puts "A SpiritOS relay given 512 MB of RAM serves at least <busy> members with every stream full, and up to <idle> idle ones."
  in the Summary, the busy figure limits.membersFor(512, at rest) and the idle one limits.idleMembersFor(512, at rest).
- Judged on planted numbers only; no measured value is checked here.

## The 120/720 measurement's lines

- write() on planted rounds gives each round a line of its own, naming its pairs (group 1) or its nodes (group 2) and carrying its
  slowest, fastest and average request; the seven lines run in round order, group 1 then group 2, so the degradation curve reads down
  the page, with increasing numbers of nodes. The words around
  the figures are not judged.
- Reds and greens marked with glyphs, which draw the eye to the faults: a round with refused posts starts its row with ❌ and shows its refused count as `❌ <n>`; a round with none starts with
  ✅ and shows a plain 0. The planted 2-pairs round has 7 refused.
- Where a request waits: each round's row shows its average queue wait and its
  average flight, planted as `wait` and `flight`, under one-word headings.

## The relay's processor time and what a core carries

One column, the relay's processor time per request in ms, and one Summary line, the requests a second one relay could carry on
a full core. Planted `relay` 1.1 to 1.6 ms, the 6-node round 2.5 ms:

- each round's row shows its `relay`;
- the rounds table has eleven columns, its heading one word with its fine print (the heading and legend checks judge it);
- a Summary bullet names 1000 / 2.5 = 400, the requests a second of the round with the most senders; its wording is not judged.
