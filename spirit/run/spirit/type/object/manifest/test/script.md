# spirit/type/object/manifest/script.js — its own test

The tests of spirit/type/object/manifest/script.js, and of no other module (goal/G49.29, box v15: "the manifest file stands at
<appFolder>/manifest.json", "it is defined in spirit.type.object.manifest", "the manifest will be small and flat, without
sub-objects"; "three mandatory trunk level fields": icon spirit.type.string.glyph, label spirit.type.string.label, intrinsic
spirit.type.boolean; "remote:spirit.type.boolean", optional; "spirit.type.object.manifest no longer has a shell member", "no more
node section"). A type script.js is an object of static functions (goal/G48.4): defaultValue() passes its own check,
isValid(v) answers true or throws. Each field's good and bad values are its own type's, read from that type.

## What it judges

- spirit/type/object/manifest/script.js exists and loads
- its defaultValue passes its own isValid
- its defaultValue holds icon, label and intrinsic, each its type's
- a manifest of icon, label and intrinsic, each its type's, is valid
- a manifest with remote true, or remote false, beside them is valid
- a manifest without icon is refused
- a manifest without label is refused
- a manifest without intrinsic is refused
- an icon that is no glyph is refused
- a label that is no label is refused
- an intrinsic that is no boolean is refused
- a remote that is no boolean is refused
- a manifest with a shell member is refused
- a manifest with a node member is refused
- a manifest with any sub-object is refused: it is flat
- what is no object is refused: null, a list, a string, a number

## Its members (goal/G49.52)

- It holds its members under the one name `members`: icon, label, intrinsic and the optional remote; no FIELDS.
