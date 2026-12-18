# spirit/limits/script.js — its own test

How big a thing may be, in one place (Andy: *"the redundant package-size limits must be collapsed to one
PAYLOAD_MAX"*). The node, the relay and the page read the same file. Owed since the rule *"every production script has
its own test"* (goal/G47.1, box v72). In process; the seal ceiling is measured off the real `spirit/seal/script.js`.

- The chosen bounds: `PLAINTEXT_MAX` 16384, `PAYLOAD_MAX` 22528, `WIRE_OVERHEAD` 246 (measured), `WIRE_HEADROOM` 512
  (Andy: *"let's say 512 bytes, avoids edge cases."*), `SEAL_ENVELOPE` 185.
- The derived (Andy, 2026-09-26: *"certain fixed values ("constants") must be derived from underlying constants ...
  figure out the correct formula, and test it."*): `BODY_MAX` = payload + headroom (no route-hint room since
  goal/G47.1, box v69); `STREAM_EVENT_MAX` = payload + headroom, payloads counted in bytes (goal/G49.40), `STREAM_BACKLOG_MAX` two of them (R35);
  `SEALED_MAX` = 3 x floor((payload - envelope) / 4); `ANSWER_MAX` half of it.
- The seal formula `4 * ceil(utf8(JSON text) / 3) + SEAL_ENVELOPE` holds on real seal output across ASCII, escapes,
  accented, CJK and emoji; `SEALED_MAX` is the exact ceiling (at it fits, one byte more does not); a `PLAINTEXT_MAX` of
  ASCII still travels.
- `fitsSealed` counts escaped UTF-8 bytes, not characters (Andy: *"the payload cap is BYTES."*).
- `fitsWrapped`, `fitsWrappedReply`: the wrapper built and measured against `PAYLOAD_MAX`, escaping counted.
- `boundedGet`: a fitting answer unchanged; one too big refused 413 `answer-too-large` with its byte size, never cut;
  no cap given bounds at `PLAINTEXT_MAX`.

## What its test must try to break

A derived constant written down instead of derived (the chain broken); the floor moved inside the multiply (two bytes
too generous); a byte cap measured in characters; an answer cut instead of refused.
- Two cache caps, each named here once (goal/G49.60, issue 5; Andy: the node cache files big, the browser cache much smaller): `CACHE_MAX_PAGE`,
  1 MB, for each branch a browser caches (Andy, goal/G49.70: "increase the MAX memory per browser-branch to 1 Megabyte"), and `CACHE_MAX_NODE`, 16 MB, for every cache a node or a process keeps, never below 4 MB. `CACHE_MAX`, the one
  shared 1 MB of goal/G49.39, is gone.
- How many members a relay admits (goal/G49.40, box v6): `MEMBER_IDLE_BYTES`, the measured idle cost of a member that
  publishdata writes, one for each platform (Andy: *"of course these measurements must be by platform"*),
  each an integer above zero, the rule counting with this machine's own, a platform with no figure yet counting with the largest; `STREAMS_PER_MB` and `allowanceFor` gone; `membersFor(ramMB, atRestMB)` counts
  every member at full blast, its idle cost plus `3 x STREAM_BACKLOG_MAX` (Andy: *"the relay must assume all members running
  full blast to compute how many members it allows"*); `idleMembersFor` at its idle cost alone; null with no RAM figure, never
  negative.

## MAX_LAB_NODES (goal/G49.60, issue 13)

The most lab nodes testicle holds at once: a whole number above zero, one number in this script. `spirit.type.object.lab` refuses a list of more slots than this number.

## The platform name (goal/G49.74)

Andy: *"can it just identify as wsl,ubuntu,fedora, etc"*. `platformFrom(machine)` names a machine from its platform,
processor, `/proc/version`, kernel release and `/etc/os-release`; `platformName()` is it for this machine:

- Windows is `windows`; a Linux whose `/proc/version` or kernel release says Microsoft is `wsl`, though its os-release
  says ubuntu.
- Every other Linux is the `ID` line of its os-release, quoted or not (`ubuntu`, `fedora`, `linuxmint`,
  `opensuse-tumbleweed`); no file, or no `ID` line, keeps `ubuntu`.
- Any other system is its own platform (`freebsd`).
- On ARM the processor is added (`debian-arm64`), so a Raspberry Pi never lands on the PC Debian.

`memberCostText(src, platform, bytes)` writes one platform's idle figure into the `MEMBER_IDLE_BYTES` line, keys sorted,
a name that is no JavaScript identifier quoted, and reads such a line back; no line answers null.
