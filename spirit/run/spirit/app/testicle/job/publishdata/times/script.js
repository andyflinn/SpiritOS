'use strict';

const fs = require('fs');
const path = require('path');

const REL = 'spirit/state/app/testicle/job/publishdata/data/times.json';
function fileOf(root) { return path.resolve(root || spirit.runRoot, REL); }

function number(x) { return typeof x === 'number' && isFinite(x) && x >= 0; }

function write(times, root) {
  const FILE = fileOf(root);
  const given = times && typeof times === 'object' ? times : {};
  if (!number(given.ms) || !Array.isArray(given.steps) || !given.steps.every(number)) throw new Error('times needs ms and a list of step times, all numbers');
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.' + process.pid + '.tmp';
  const saved = { ms: given.ms, steps: given.steps };
  if (number(given.perFile) && given.perFile > 0) saved.perFile = given.perFile;
  fs.writeFileSync(tmp, JSON.stringify(saved));
  fs.renameSync(tmp, FILE);
}

function read(count, done, into, root) {
  let saved = null;
  try { saved = JSON.parse(fs.readFileSync(fileOf(root), 'utf8')); } catch (e) { return undefined; }
  if (!saved || !Array.isArray(saved.steps) || saved.steps.length !== count || !saved.steps.every(number)) return undefined;
  const left = saved.steps.slice(Number(done) || 0).reduce(function (sum, x) { return sum + x; }, 0);
  return Math.max(0, left - (Number(into) || 0));
}

function perFile(root) {
  try { const saved = JSON.parse(fs.readFileSync(fileOf(root), 'utf8')); return number(saved && saved.perFile) ? saved.perFile : 0; } catch (e) { return 0; }
}

function stored(root) {
  try { const saved = JSON.parse(fs.readFileSync(fileOf(root), 'utf8')); return saved && typeof saved === 'object' ? saved : null; } catch (e) { return null; }
}

module.exports = { write: write, read: read, perFile: perFile, stored: stored };
