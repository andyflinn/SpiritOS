'use strict';
// spirit/run/spirit/bundle/entry/script.js
// THE spirit.bundle.entry BRANCH (goal/G49.39, box v12: "spirit.bundle.entry (Andy: \"wsl wins\"): add/get/delete {owner, label,
// path}, search {text?, owner?, label?, path?}"): what each bundle holds, one row per bundle and path, a branch's path (all of
// it) or a branch's and one verb (spirit.fs.read). No number (Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is
// absolutely and profoundly IDIOTIC"). Every argument is checked by its spirit.type (box v25). The node mounts it as
// spirit.bundle.entry, its handlers spirit/grant/auth/script.js's entry table, one operation per verb.
//   search {text?, owner?, label?, path?}   the rows, narrowed by each filter given
//   get {owner, label, path}                one row: { owner, label, path }
//   add {owner, label, path}                a path the live tree serves, into a node-owned bundle: { owner, label, path }
//   delete {owner, label, path}             that row alone: { owner, label, path }
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1): whoever requires this branch has its rows with it.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/bundle/entry/client/script.js'); else window.spirit.requireScript('spirit/bundle/entry/client/script.js');
module.exports = {
  verbs: {
    search: { text: 'spirit/type/string/descriptionSelect/script.js?', owner: 'spirit/type/string/word/script.js?', label: 'spirit/type/string/label/script.js?', path: 'spirit/type/string/word/script.js?' },
    get: { owner: 'spirit/type/string/word/script.js', label: 'spirit/type/string/label/script.js', path: 'spirit/type/string/word/script.js' },
    add: { owner: 'spirit/type/string/word/script.js', label: 'spirit/type/string/label/script.js', path: 'spirit/type/string/word/script.js' },
    delete: { owner: 'spirit/type/string/word/script.js', label: 'spirit/type/string/label/script.js', path: 'spirit/type/string/word/script.js' },
  },
};
