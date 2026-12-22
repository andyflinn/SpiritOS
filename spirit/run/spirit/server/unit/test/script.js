'use strict';
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/server/unit/script.js';
const FILE = path.join(spirit.runRoot, SUBJECT);

let M = null;
const USER_CGROUP = '0::/user.slice/user-1000.slice/user@1000.service/app.slice/spirit-labmaster.service\n';
const SYSTEM_CGROUP = '0::/system.slice/spirit-relay.service\n';
const SCOPE_CGROUP = '0::/user.slice/user-1000.slice/user@1000.service/app.slice/snap.code.code-1.scope\n';
const asked = [];
const answering = function (stdout, exitCode) {
  return function (args) { asked.push(args); return { exitCode: exitCode === undefined ? 0 : exitCode, stdout: stdout, stderr: '' }; };
};

test.run('spirit/server/unit/script.js exists and loads, and holds the function own', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { M = SPIRIT.requireScript(SUBJECT); } catch (e) { M = null; }
  return (!!M && typeof M.own === 'function') || false;
}, test.limit.quick);
test.run('a process that is its user unit\'s main process owns it: the unit, user true, and systemctl asked --user show -p MainPID --value of that unit', 0.8, function () {
  if (!M) return false;
  asked.length = 0;
  const got = M.own({ cgroup: USER_CGROUP, pid: 4242, systemctl: answering('4242\n') });
  return (!!got && got.unit === 'spirit-labmaster.service' && got.user === true && asked.length === 1 &&
    asked[0].join(' ') === '--user show -p MainPID --value spirit-labmaster.service') || false;
}, test.limit.quick);
test.run('a process inside a unit whose main process is another, as a scratch relay a suite starts inside a node\'s unit, owns no unit', 0.9, function () {
  if (!M) return false;
  return M.own({ cgroup: USER_CGROUP, pid: 5151, systemctl: answering('4242\n') }) === null;
}, test.limit.quick);
test.run('a system unit is asked about without --user, and its main process owns it', 0.6, function () {
  if (!M) return false;
  asked.length = 0;
  const got = M.own({ cgroup: SYSTEM_CGROUP, pid: 77, systemctl: answering('77') });
  return (!!got && got.unit === 'spirit-relay.service' && got.user === false && asked.length === 1 && asked[0].indexOf('--user') === -1) || false;
}, test.limit.quick);
test.run('a process in no service, as one an editor starts in its scope, owns no unit, and systemctl is not asked', 0.6, function () {
  if (!M) return false;
  asked.length = 0;
  return (M.own({ cgroup: SCOPE_CGROUP, pid: 4242, systemctl: answering('4242') }) === null && asked.length === 0) || false;
}, test.limit.quick);
test.run('when systemctl fails, answers no main process, or throws, the process owns no unit', 0.6, function () {
  if (!M) return false;
  const failed = M.own({ cgroup: USER_CGROUP, pid: 4242, systemctl: answering('4242', 1) });
  const none = M.own({ cgroup: USER_CGROUP, pid: 4242, systemctl: answering('0\n') });
  const threw = M.own({ cgroup: USER_CGROUP, pid: 4242, systemctl: function () { throw new Error('no systemctl'); } });
  return (failed === null && none === null && threw === null) || false;
}, test.limit.quick);
