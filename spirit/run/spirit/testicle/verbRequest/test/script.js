'use strict';
const SPIRIT = require('../../../script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const VR = SPIRIT.requireScript('spirit/testicle/verbRequest/script.js');
const ASK = 'spirit/type/object/deleteAsk/script.js';
const OWN = 'spirit/app/chat/type/object/lineKept/script.js';
const BARE = 'spirit/type/string/label/script.js';
const NOT_A_TYPE = 'spirit/testicle/verbRequest/script.js';
const GONE = 'spirit/type/object/zzgone/script.js';

test.run('it hands out fieldsOf, membersOf, shapeOf and shaped', 0.4, function () {
  return (typeof VR.fieldsOf === 'function' && typeof VR.membersOf === 'function' && typeof VR.shapeOf === 'function' && typeof VR.shaped === 'function') || false;
}, test.limit.quick);
test.run('a request that is a type\'s path answers that type\'s members', 0.6, function () {
  const f = VR.fieldsOf(ASK);
  return (!!f && JSON.stringify(Object.keys(f)) === JSON.stringify(['key', 'path'])) || false;
}, test.limit.quick);
test.run('a type\'s path with a trailing question mark answers the same members', 0.4, function () {
  const f = VR.fieldsOf(ASK + '?');
  return (!!f && f.path === 'spirit/type/string/path/script.js') || false;
}, test.limit.quick);
test.run('a request that is the path of a type in a branch\'s own type folder answers that type\'s members', 0.4, function () {
  const f = VR.fieldsOf(OWN);
  return (!!f && JSON.stringify(Object.keys(f)) === JSON.stringify(['kept'])) || false;
}, test.limit.quick);
test.run('a request that is an object answers that object', 0.4, function () {
  const o = { text: 'spirit/type/string/label/script.js' };
  return VR.fieldsOf(o) === o || false;
}, test.limit.quick);
test.run('a type that is not there, a type with no members, a path in no type folder and a list each answer null', 0.6, function () {
  return (VR.fieldsOf(GONE) === null && VR.fieldsOf(BARE) === null &&
    VR.fieldsOf(NOT_A_TYPE) === null && VR.fieldsOf([ASK]) === null) || false;
}, test.limit.quick);
test.run('shapeOf answers a type\'s members for its path, and anything it cannot read as it was given', 0.4, function () {
  const f = VR.shapeOf(ASK);
  return (!!f && f.path === 'spirit/type/string/path/script.js' && VR.shapeOf(GONE) === GONE) || false;
}, test.limit.quick);
test.run('shaped answers a verb file with its request and reply read through their types, the rest kept, the file itself untouched', 0.4, function () {
  const j = { description: 'd', request: ASK, reply: { said: 'spirit/type/string/label/script.js' } };
  const o = VR.shaped(j);
  return (o !== j && o.description === 'd' && !!o.request && o.request.path === 'spirit/type/string/path/script.js' && o.reply === j.reply && j.request === ASK) || false;
}, test.limit.quick);
