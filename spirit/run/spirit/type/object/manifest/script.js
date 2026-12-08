'use strict';
// spirit/run/spirit/type/object/manifest/script.js
// THE TYPE spirit.type.object.manifest (goal/G49.29, box v15): a new-format app's <appFolder>/manifest.json, as JSON.parse makes it.
// Andy, the box: "the manifest will be small and flat, without sub-objects"; "three mandatory trunk level fields: icon:
// spirit.type.string.glyph, label: spirit.type.string.label, intrinsic: spirit.type.boolean"; "remote:spirit.type.boolean (only
// applies to appservers and is presumed to be true if not specified)"; "spirit.type.object.manifest no longer has a shell member";
// "no more \"node\" section". So it is valid when it holds exactly those fields, each valid by its own type, and nothing else: a
// shell or a node member is refused as any field it does not name.
// WHAT KIND OF APP IT IS, ITS FOLDERS SAY (the box): a face by element/script.js, an app server by server/script.js, a one-shot job
// by run/script.js; spirit.isAppPath judges those, not this type, which sees the manifest alone.
// Checked by the spirit object's own argument check against each field's type by its path (spirit.checkArgs), so the field rules
// live once, in their types. A type script.js is an object of static functions (goal/G48.4): defaultValue() passes its own check,
// isValid(v) answers true or throws. The same file on the node and on a page. Its test: ./test/script.js.
(function (root) {
  // ITS MEMBERS (goal/G49.52): each a name and a type path, judged by the one argument check.
  var MEMBERS = {
    icon: 'spirit/type/string/glyph/script.js',
    label: 'spirit/type/string/label/script.js',
    intrinsic: 'spirit/type/boolean/script.js',
    remote: 'spirit/type/boolean/script.js?',
    // goal/G49.58 (Andy, 2026-12-08 20:30: "addendum to app manifest format: runArguments:spirit.type.boolean"): whether the app's run takes arguments.
    runArguments: 'spirit/type/boolean/script.js?',
  };
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return { icon: '?', label: 'app', intrinsic: false }; },
    ruleDescription: function () { return 'an app\'s manifest: icon a glyph, label a label, intrinsic a boolean, remote and runArguments optional booleans, and nothing else'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('a manifest is an object');
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no('a manifest is checked by the spirit object, which is not loaded');
      var fault = sp.checkArgs('manifest', MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
