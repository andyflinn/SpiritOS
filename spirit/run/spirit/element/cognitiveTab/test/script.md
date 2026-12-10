# cognitiveTab

goal/G49.65, box v23: "One FIXED testicle tab ... a row per judged script read from the cognitive suite's rows (a search, not 370 file reads): gaps worst first, the hash, current or to be re-judged. It reads test/script.json with spirit.fs.load". Its test is `./script.js`; the element is `../script.js`.

## Requirements

- `create(container)` answers `{ destroy }`; it draws one block per script of the rows testicle.search answers for the job file of identifyDocStaleness as the suite (goal/G49.65), each script once.
- A block: the script, its hash's first 8 characters with `current` or `to be re-judged` (the hash compared with the hash of the script, its test and its spec), then its gaps worst severity first, or `nothing wrong`; `not judged` for a script whose test/script.json holds no documentationJudged.
- With no row: `no script judged yet`. It redraws when testicle's data moves. destroy empties the container.

## What its test must try to break

A tab that lists gaps in the order filed; a hash taken of the script alone; a script shown twice; a list of its own instead of the search; an old staleDocumentation text read as a judgement.
