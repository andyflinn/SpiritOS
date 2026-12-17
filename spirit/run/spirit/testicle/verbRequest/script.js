'use strict';
require('../../script.js');
const path = require('path');

const TYPE = /^spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js$/;

function membersOf(run, at) {
  const bare = String(at || '').replace(/\?$/, '');
  if (!TYPE.test(bare)) return null;
  let T = null;
  try { T = require(path.join(String(run || ''), ...bare.split('/'))); } catch (e) { return null; }
  return T && T.members && typeof T.members === 'object' && !Array.isArray(T.members) ? T.members : null;
}
function fieldsOf(run, request) {
  if (typeof request === 'string') return membersOf(run, request);
  return request && typeof request === 'object' && !Array.isArray(request) ? request : null;
}

function shapeOf(run, side) {
  const f = fieldsOf(run, side);
  return f === null ? side : f;
}
function shaped(run, j) {
  if (!j || typeof j !== 'object' || Array.isArray(j)) return j;
  const o = Object.assign({}, j);
  if ('request' in o) o.request = shapeOf(run, o.request);
  if ('reply' in o) o.reply = shapeOf(run, o.reply);
  return o;
}

module.exports = { fieldsOf: fieldsOf, membersOf: membersOf, shapeOf: shapeOf, shaped: shaped };
