'use strict';
const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const VR = SPIRIT.requireScript('spirit/testicle/verbRequest/script.js');
const ROUTE = 'spirit/testicle/verbRequest/test/script';
const RUN = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(RUN, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
plant('spirit/type/object/zzask/script.js', "'use strict';\nmodule.exports = { members: { name: 'spirit/type/string/label/script.js', count: 'spirit/type/number/integer/script.js?' } };\n");
plant('spirit/type/string/zzbare/script.js', "'use strict';\nmodule.exports = { isValid: function () { return true; } };\n");
plant('spirit/app/zzapp/type/zzown/script.js', "'use strict';\nmodule.exports = { members: { id: 'spirit/type/string/label/script.js' } };\n");
plant('spirit/zz/notatype/script.js', "'use strict';\nmodule.exports = { members: { a: 'spirit/type/boolean/script.js' } };\n");

test.run('it hands out fieldsOf, membersOf, shapeOf and shaped', 0.4, function () {
  return (typeof VR.fieldsOf === 'function' && typeof VR.membersOf === 'function' && typeof VR.shapeOf === 'function' && typeof VR.shaped === 'function') || false;
}, test.limit.quick);
test.run('a request that is a type\'s path answers that type\'s members', 0.6, function () {
  const f = VR.fieldsOf(RUN, 'spirit/type/object/zzask/script.js');
  return (!!f && JSON.stringify(Object.keys(f)) === JSON.stringify(['name', 'count'])) || false;
}, test.limit.quick);
test.run('a type\'s path with a trailing question mark answers the same members', 0.4, function () {
  const f = VR.fieldsOf(RUN, 'spirit/type/object/zzask/script.js?');
  return (!!f && f.name === 'spirit/type/string/label/script.js') || false;
}, test.limit.quick);
test.run('a request that is the path of a type in a branch\'s own type folder answers that type\'s members', 0.4, function () {
  const f = VR.fieldsOf(RUN, 'spirit/app/zzapp/type/zzown/script.js');
  return (!!f && JSON.stringify(Object.keys(f)) === JSON.stringify(['id'])) || false;
}, test.limit.quick);
test.run('a request that is an object answers that object', 0.4, function () {
  const o = { text: 'spirit/type/string/label/script.js' };
  return VR.fieldsOf(RUN, o) === o || false;
}, test.limit.quick);
test.run('a type that is not there, a type with no members, a path in no type folder and a list each answer null', 0.6, function () {
  return (VR.fieldsOf(RUN, 'spirit/type/object/zzgone/script.js') === null && VR.fieldsOf(RUN, 'spirit/type/string/zzbare/script.js') === null &&
    VR.fieldsOf(RUN, 'spirit/zz/notatype/script.js') === null && VR.fieldsOf(RUN, ['spirit/type/object/zzask/script.js']) === null) || false;
}, test.limit.quick);
test.run('shapeOf answers a type\'s members for its path, and anything it cannot read as it was given', 0.4, function () {
  const f = VR.shapeOf(RUN, 'spirit/type/object/zzask/script.js');
  return (!!f && f.name === 'spirit/type/string/label/script.js' && VR.shapeOf(RUN, 'spirit/type/object/zzgone/script.js') === 'spirit/type/object/zzgone/script.js') || false;
}, test.limit.quick);
test.run('shaped answers a verb file with its request and reply read through their types, the rest kept, the file itself untouched', 0.4, function () {
  const j = { description: 'd', request: 'spirit/type/object/zzask/script.js', reply: { said: 'spirit/type/string/label/script.js' } };
  const o = VR.shaped(RUN, j);
  return (o !== j && o.description === 'd' && !!o.request && o.request.name === 'spirit/type/string/label/script.js' && o.reply === j.reply && j.request === 'spirit/type/object/zzask/script.js') || false;
}, test.limit.quick);
