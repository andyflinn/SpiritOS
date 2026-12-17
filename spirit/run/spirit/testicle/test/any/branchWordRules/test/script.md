# branchWordRules: the old word for a branch is gone

The spec of `../script.js`, a rule module of the general test (goal/G49.39). The box: "a case-insensitive grep of the repo
... must return exactly 0 results", "eliminated from all documents, comments, code, functions etc.", exemptions "*.css file
references to font-..." and "vendored code and css"; Andy: "inline style is fucking css language". Before goal/G49.39 a branch
had another name, a six-letter word beginning "fam"; this spec, like the module and its test, never writes it whole.

- Every file git keeps or has not been told to ignore, in the whole repository, is read as text, in any case.
- Each file under spirit/run that holds the word is a red row of its own; the files outside spirit/run are one check, red while
  any of them holds it. Asked about one file, it judges that file alone.
- Spared: the CSS property for a typeface, in a stylesheet, an inline style or as the CSSOM names it (only the property is
  blanked; the word beside it still counts); binary files; vendored folders (VENDORED_FOLDERS) and node_modules; files git ignores.

- Node's own address option, net.SocketAddress({ address, <the word>: 'ipv6' }), is spared and only it (Andy: "exemption granted"); the word as a name of ours beside it still counts.

## What its test must try to break

The word in a comment, inside a name, in capitals, in a plural, in JSON and in a document; the word beside the font property in
the same stylesheet; a file outside spirit/run; and the spared cases, each kept green or left unjudged.
- A file that quotes test titles, a script record or one of the four published files moduleRules' `quotesTitles` names, is judged with every title of the rule modules and their tests taken out by `titlesOut`: a title naming a forbidden word is how a rule says itself; any other mention there, a stale title of a renamed test or a path in a record's facts, stays red.
