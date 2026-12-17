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

module.exports = { fieldsOf: fieldsOf, membersOf: membersOf };
