# spirit/limits/script.js — its own test

How big a thing may be, in one place: the package-size limits are collapsed to one PAYLOAD_MAX. The node, the relay
and the page read the same file. In process; the seal ceiling is measured off the real `spirit/seal/script.js`.

- The chosen bounds: `PLAINTEXT_MAX` 16384, `PAYLOAD_MAX` 22528, `WIRE_OVERHEAD` 246 (measured), `WIRE_HEADROOM` 512
  (to avoid edge cases), `SEAL_ENVELOPE` 185.
- The derived, each computed by its formula from the underlying constants, and tested: `BODY_MAX` = payload + headroom
  (no route-hint room); `STREAM_EVENT_MAX` = payload + headroom, payloads counted in bytes, `STREAM_BACKLOG_MAX` two of them;
  `SEALED_MAX` = 3 x floor((payload - envelope) / 4); `ANSWER_MAX` half of it.
- The seal formula `4 * ceil(utf8(JSON text) / 3) + SEAL_ENVELOPE` holds on real seal output across ASCII, escapes,
  accented, CJK and emoji; `SEALED_MAX` is the exact ceiling (at it fits, one byte more does not); a `PLAINTEXT_MAX` of
  ASCII still travels.
- `fitsSealed` counts escaped UTF-8 bytes, not characters: the payload cap is bytes.
- `fitsWrapped`, `fitsWrappedReply`: the wrapper built and measured against `PAYLOAD_MAX`, escaping counted.
- `boundedGet`: a fitting answer unchanged; one too big refused 413 `answer-too-large` with its byte size, never cut;
  no cap given bounds at `PLAINTEXT_MAX`.

## What its test must try to break

A derived constant written down instead of derived (the chain broken); the floor moved inside the multiply (two bytes
too generous); a byte cap measured in characters; an answer cut instead of refused.
- Two cache caps, each named here once, the node cache big and the browser cache much smaller: `CACHE_MAX_PAGE`,
  1 MB, for each branch a browser caches, and `CACHE_MAX_NODE`, 16 MB, for every cache a node or a process keeps, never
  below 4 MB. There is no `CACHE_MAX`.
- How many members a relay admits: `MEMBER_IDLE_BYTES`, the measured idle cost of a member that publishdata writes, one
  for each platform, each an integer above zero, the rule counting with this machine's own, a platform with no figure
  yet counting with the largest; there is no `STREAMS_PER_MB` and no `allowanceFor`; `membersFor(ramMB, atRestMB)`
  counts every member at full blast, its idle cost plus `3 x STREAM_BACKLOG_MAX`, since the relay assumes all members
  running full blast to compute how many members it allows; `idleMembersFor` at its idle cost alone; null with no RAM figure, never
  negative.

## MAX_LAB_NODES

The most lab nodes testicle holds at once: a whole number above zero, one number in this script. `spirit.type.object.lab` refuses a list of more slots than this number.

## The platform name

A platform is named plainly, such as wsl, ubuntu or fedora. `platformFrom(machine)` names a machine from its platform,
processor, `/proc/version`, kernel release and `/etc/os-release`; `platformName()` is it for this machine:

- Windows is `windows`; a Linux whose `/proc/version` or kernel release says Microsoft is `wsl`, though its os-release
  says ubuntu.
- Every other Linux is the `ID` line of its os-release, quoted or not (`ubuntu`, `fedora`, `linuxmint`,
  `opensuse-tumbleweed`); no file, or no `ID` line, keeps `ubuntu`.
- Any other system is its own platform (`freebsd`).
- On ARM the processor is added (`debian-arm64`), so a Raspberry Pi never lands on the PC Debian.

`memberCostText(src, platform, bytes)` writes one platform's idle figure into the `MEMBER_IDLE_BYTES` line, keys sorted,
a name that is no JavaScript identifier quoted, and reads such a line back; no line answers null.
