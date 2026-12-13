# spirit/type/object/doc/test/script.js

The test of `spirit/type/object/doc/script.js`, the doc type, the `spec` root of a `test/script.json` (goal/G49.60, issue 15; goal/G49.69, box v41): `{ segment, title, paragraph, detail: [ doc ] }`, recursive, with links inside the paragraph.

## The doc

- Its members are segment (the word type), title (the label type), paragraph (the paragraph type) and detail (a list of docs). Segment and title and paragraph are mandatory in the root and in every section; detail is optional. A member it does not hold, a detail that is no list and what is no object are refused. Its defaultValue holds a segment and is valid.
- A segment that is no word is refused in the root and deep down (capitals, a digit, a dash, a dot, 33 letters, empty, a number).
- Two sub-docs in one detail list with the same segment are refused, at any depth; the same segment in two different lists is fine.

## The links

- A link is `{link:route:text}` in a paragraph: the word link opens the brace; the route is a spirit.type.string.route; the text is a spirit.type.string.linklabel. `{link:route}` without text passes; `{link:route:}`, an empty or blank text, is refused. The route ends at the first colon, the text may hold one; the first closing brace ends the tag, so tags may follow each other. A brace that does not open `{link:` is plain text; a tag that is never closed is refused.
- The route starts with the segment of the root of the document, then the segments of the sections down to the target; a link to the root is the root segment alone. A link to a section that is not there (also one below a section that has no detail), one that does not start with the root segment, a relative one (`intro`, `.intro`, `../doc`, `./intro`) and a route that is no route are refused: a dead link cannot exist.
- A link text is a link label: 64 bytes pass, 65, an invisible character and an opening brace are refused. The paragraph is still a paragraph: 2049 bytes around a good link are refused.

## Who judges

- `isValid(doc)` judges the whole document from its root, through a private function: asked once, it does not call itself for a section, so a link deep down reaches a section of another branch. The type holds no member that judges a sub-doc: its keys are members, defaultValue, ruleDescription and isValid.
- A sub-doc is judged only as part of its document: a section whose link points at its document passes in the whole and is refused on its own, as a root of its own with a dead link.
- Assumed where the box is silent: a brace that does not open `{link:` is text; a section may repeat the segment of a section in another list (siblings only must differ); a parent and its child may share a segment (not tested).
