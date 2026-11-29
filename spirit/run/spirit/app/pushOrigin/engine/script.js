'use strict';
require('../../../script.js');

// spirit/run/spirit/app/pushOrigin/engine/script.js
// PUSHORIGIN'S WORK (goal/G49.32, box v7: "its command line over spirit/git/push"): pushOrigin({repo}) pushes a clone through
// spirit/git/push, a missing repo refused as it always was; its command line, with no repo, pushes the clone this file stands in
// (Andy, Q1 of goal/G43.21: "of course it will push the repo it's in."), and so does its cgi/script.js for the verb run. A repo path
// is given only here, on the command line:
//   node spirit/run/spirit/app/pushOrigin/engine/script.js '{"repo":"/path/to/clone"}'
const { spawnSync } = require('child_process');
const { push } = spirit.requireScript('spirit/git/push/script.js');
function ownClone() { return (spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: __dirname, encoding: 'utf8' }).stdout || '').trim(); }
function pushOrigin(args) { return push(args || {}); }
module.exports = { pushOrigin: pushOrigin, ownClone: ownClone };

if (require.main === module) {
  const args = (function () { try { return JSON.parse(process.argv[2] || '{}'); } catch (e) { return {}; } })();
  if (!args.repo) args.repo = ownClone();
  pushOrigin(args).then(function (r) {
    if (r && r.ok) { console.log('pushOrigin: ok'); process.exit(0); }
    console.error('pushOrigin: ' + ((r && r.reason) || 'failed'));
    process.exit(1);
  }, function (e) {
    console.error('pushOrigin: ' + ((e && e.message) || e));
    process.exit(1);
  });
}
