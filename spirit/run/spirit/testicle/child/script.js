'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');

const MARK = '@@';

function optionsOf(spec) {
  const s = Object.assign({}, spec || {});
  const rest = (s.args || []).map(String);
  const args = s.code !== undefined ? ['-e', String(s.code)].concat(rest) : s.file !== undefined ? [String(s.file)].concat(rest) : rest;
  delete s.code;
  delete s.file;
  return Object.assign(s, { command: process.execPath, args: args });
}

function answerOf(stdout) {
  const text = String(stdout == null ? '' : stdout);
  const at = text.lastIndexOf(MARK);
  const body = (at === -1 ? text : text.slice(at + MARK.length)).trim();
  if (body === '') return null;
  try { return JSON.parse(body); } catch (e) { }
  try { return JSON.parse(body.split('\n').pop()); } catch (e) { return null; }
}

function withAnswer(r) {
  r.answer = Buffer.isBuffer(r.stdout) ? null : answerOf(r.stdout);
  return r;
}

function run(spec) { return withAnswer(jobRun.runSync(optionsOf(spec))); }

function runAsync(spec) { return jobRun.runAsync(optionsOf(spec)).then(withAnswer); }

function output(spec) { return jobRun.output(optionsOf(spec)); }

function start(spec) { return jobRun.run(optionsOf(spec)); }

module.exports = { run: run, runAsync: runAsync, output: output, start: start, answerOf: answerOf, MARK: MARK };
