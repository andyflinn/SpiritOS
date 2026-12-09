'use strict';
require('../../../script.js');
const fs = require('fs');
const path = require('path');
(function () {
  const EFFORTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'effort.json'), 'utf8'));
  function request(verb, args) {
    if (verb === 'models') return { path: '/models', method: 'GET', headers: {} };
    const body = Object.assign({}, args.body);
    const asked = body.thinking;
    delete body.thinking;
    const effort = asked && asked.effort !== undefined ? String(asked.effort) : '';
    if (effort !== '' && EFFORTS.indexOf(effort) === -1) return { refused: { code: 'bad-effort', why: 'the effort ' + effort + ' is not one of ' + EFFORTS.join(', ') } };
    if (effort === 'on') body.reasoning_effort = 'medium';
    return { path: '/chat/completions', method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), thinking: true };
  }
  module.exports = { api: 'spirit/api/openaiChat', request: request };
}());
