'use strict';
require('../../script.js');
const readline = require('readline');
const command = spirit.requireScript('spirit/console/command/script.js');

function promptOf(p) { return p + ': '; }

function inScope(line, here) {
  const m = /^path (.+)$/.exec(line);
  if (!m && !here) return Object.prototype.hasOwnProperty.call(spirit.verbs || {}, String(line).split(' ')[0]) ? line : null;
  if (!m) return line.indexOf(here + ' ') === 0 ? line.slice(here.length + 1) : null;
  if (m[1] === '<<') return here ? line : null;
  if (!here) return line;
  return m[1].indexOf(here + '.') === 0 ? 'path ' + m[1].slice(here.length + 1) : null;
}
function historyAt(here) {
  const seen = {};
  return command.state().history.slice().reverse().map(function (l) { return inScope(l, command.relative(here)); })
    .filter(function (l) { if (!l || seen[l]) return false; seen[l] = true; return true; });
}

function start() {
  let here = command.state().path;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: promptOf(here), history: historyAt(here), historySize: command.HISTORY_MAX });
  let queue = Promise.resolve();
  let closed = false;
  const again = function () { rl.setPrompt(promptOf(here)); rl.history = historyAt(here); rl.prompt(); };
  rl.prompt();
  rl.on('line', function (text) {
    queue = queue.then(function () {
      if (String(text).trim() === 'exit') process.exit(0);
      return command.run(text).then(function (r) {
        if (r.out) console.log(r.out);
        here = r.path;
        if (!closed) again();
      });
    });
  });
  rl.on('close', function () { closed = true; queue.then(function () { process.exit(0); }); });
}

module.exports = { start: start, inScope: inScope };
