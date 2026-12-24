'use strict';

const fs = require('fs');
const path = require('path');

const MAX_BYTES = 8192;
const FILE = 'crash.json';

function headCommit(runRoot) {
  try {
    const root = path.resolve(runRoot, '..', '..');
    let gitDir = path.join(root, '.git');
    if (fs.statSync(gitDir).isFile()) gitDir = path.resolve(root, fs.readFileSync(gitDir, 'utf8').replace(/^gitdir:\s*/, '').trim());
    const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
    const ref = /^ref:\s*(.+)$/.exec(head);
    return ref ? fs.readFileSync(path.join(gitDir, ...ref[1].split('/')), 'utf8').trim() : head;
  } catch (e) { return ''; }
}

function read(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, FILE), 'utf8')); } catch (e) { return null; }
}

function write(dir, record) {
  const was = read(dir);
  const out = Object.assign({ at: Date.now(), commit: headCommit(spirit.runRoot), count: ((was && Number(was.count)) || 0) + 1 }, record);
  let text = JSON.stringify(out);
  while (Buffer.byteLength(text, 'utf8') > MAX_BYTES && out.stack) { out.stack = out.stack.slice(0, Math.floor(out.stack.length * 0.8)); text = JSON.stringify(out); }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, FILE), text);
  return out;
}

function appStateOf(script) {
  const dir = path.posix.dirname(path.posix.dirname(String(script).split(path.sep).join('/')));
  return path.join(spirit.runRoot, ...spirit.statePath(dir).split('/'));
}

function nodeState() { return path.join(spirit.runRoot, 'spirit', 'state'); }

function noteCrashesIn(dir) {
  process.on('uncaughtException', function (e) {
    try { write(dir, { error: String((e && e.message) || e).slice(0, 500), stack: String((e && e.stack) || e), pid: process.pid }); } catch (x) {  }
    if (process.listenerCount('uncaughtException') > 1) return;
    console.error((e && e.stack) || e);
    process.exit(1);
  });
}

module.exports = { write: write, read: read, appStateOf: appStateOf, nodeState: nodeState, noteCrashesIn: noteCrashesIn, MAX_BYTES: MAX_BYTES, FILE: FILE };
