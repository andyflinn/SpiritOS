'use strict';

const fs = require('fs');
const path = require('path');

const FILE = path.resolve(__dirname, '..', '..', '..', '..', '..', 'state', 'job', 'publishdata', 'times.json');

function number(x) { return typeof x === 'number' && isFinite(x) && x >= 0; }

function write(times) {
  const given = times && typeof times === 'object' ? times : {};
  if (!number(given.ms) || !Array.isArray(given.steps) || !given.steps.every(number)) throw new Error('times needs ms and a list of step times, all numbers');
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ ms: given.ms, steps: given.steps }));
  fs.renameSync(tmp, FILE);
}

function read(count, done, into) {
  let saved = null;
  try { saved = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { return undefined; }
  if (!saved || !Array.isArray(saved.steps) || saved.steps.length !== count || !saved.steps.every(number)) return undefined;
  const left = saved.steps.slice(Number(done) || 0).reduce(function (sum, x) { return sum + x; }, 0);
  return Math.max(0, left - (Number(into) || 0));
}

module.exports = { write: write, read: read };
