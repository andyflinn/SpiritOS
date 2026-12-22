'use strict';
(function () {
const SPIRIT = spirit;

const TYPE = /^spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js$/;

function membersOf(at) {
  const bare = String(at || '').replace(/\?$/, '');
  if (!TYPE.test(bare)) return null;
  let T = null;
  try { T = SPIRIT.requireScript(bare); } catch (e) { return null; }
  if (T && typeof T.then === 'function') { T.then(null, function () { return null; }); return null; }
  return T && T.members && typeof T.members === 'object' && !Array.isArray(T.members) ? T.members : null;
}
function fieldsOf(request) {
  if (typeof request === 'string') return membersOf(request);
  return request && typeof request === 'object' && !Array.isArray(request) ? request : null;
}

function shapeOf(side) {
  const f = fieldsOf(side);
  return f === null ? side : f;
}
function shaped(j) {
  if (!j || typeof j !== 'object' || Array.isArray(j)) return j;
  const o = Object.assign({}, j);
  if ('request' in o) o.request = shapeOf(o.request);
  if ('reply' in o) o.reply = shapeOf(o.reply);
  return o;
}

if (typeof module !== 'undefined' && module) module.exports = { fieldsOf: fieldsOf, membersOf: membersOf, shapeOf: shapeOf, shaped: shaped };
}());
