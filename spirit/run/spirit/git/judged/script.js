'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');
const PATH = spirit.requireScript('spirit/path/script.js');
const HOOK = spirit.requireScript('spirit/git/hook/script.js');
const DATABASE = spirit.requireScript('spirit/app/testicle/database/script.js');
const TESTS = spirit.requireScript('spirit/app/testicle/testicle/script.js');
const SUITES = spirit.requireScript('spirit/app/testicle/suite/script.js');

const RUN_IN_REPO = 'spirit/run/';

function git(args, cwd) { const r = runSync({ command: 'git', args: args, cwd: cwd }); return { status: r.exitCode, stdout: String(r.stdout || '') }; }

function hashOf(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }

function staged(top) {
  return git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'], top).stdout.split('\0').filter(Boolean)
    .filter(function (f) { return f.indexOf(RUN_IN_REPO) === 0; })
    .map(function (f) { return f.slice(RUN_IN_REPO.length); })
    .filter(function (f) { return /\.js$/.test(f) && !PATH.isVendored(f) && !f.split('/').some(PATH.isStateFolder); });
}

function verdict(rel, hash, tests, suites) {
  const owed = suites.ofScript(rel).filter(function (r) { return !r.deleted && r.test; });
  if (owed.length) return 'owes ' + owed.map(function (r) { return r.suite; }).join(', ');
  const rows = tests.currentOf(rel);
  if (!rows.length) return 'no test has judged it';
  const other = rows.filter(function (r) { return r.judged !== hash; });
  if (other.length) return 'judged on other code by ' + other.map(function (r) { return r.suite + ': ' + r.test; }).slice(0, 5).join('; ');
  const red = rows.filter(function (r) { return !r.verified; });
  if (red.length) return 'red in ' + red.map(function (r) { return r.suite + ': ' + r.test; }).slice(0, 5).join('; ');
  return '';
}

function suiteVerdict(rel, hash, tests, suites) {
  const owed = suites.ofSuite(rel).filter(function (r) { return !r.deleted && r.test; });
  if (owed.length) return 'owes a run for ' + owed.map(function (r) { return r.script; }).slice(0, 5).join(', ');
  const rows = tests.currentOfSuite(rel);
  if (!rows.length) return 'no run of it has judged anything';
  const other = rows.filter(function (r) { return r.suiteHash !== hash; });
  if (other.length) return 'judged as other code in ' + other.map(function (r) { return r.script + ': ' + r.test; }).slice(0, 5).join('; ');
  const red = rows.filter(function (r) { return !r.verified; });
  if (red.length) return 'red in ' + red.map(function (r) { return r.script + ': ' + r.test; }).slice(0, 5).join('; ');
  return '';
}

function refusals(top) {
  if (!HOOK.aimsAtSpiritRepo(git(['remote', 'get-url', 'origin'], top).stdout)) return [];
  const files = staged(top);
  if (!files.length) return [];
  const run = path.join(top, 'spirit', 'run');
  const db = DATABASE.open({ dir: path.join(run, ...spirit.statePath('spirit/app/testicle').split('/'), 'data'), readOnly: true });
  if (!db) return files.map(function (f) { return f + ': no testicle on this clone has judged anything'; });
  try {
    const tests = TESTS.open(db);
    const suites = SUITES.open(db);
    return files.map(function (f) {
      if (git(['diff', '--quiet', '--', RUN_IN_REPO + f], top).status !== 0) return f + ': changed since it was staged';
      const why = (PATH.isSuite(f) ? suiteVerdict : verdict)(f, hashOf(path.join(run, f)), tests, suites);
      return why ? f + ': ' + why : '';
    }).filter(Boolean);
  } finally { db.close(); }
}

module.exports = { refusals: refusals, verdict: verdict, suiteVerdict: suiteVerdict, staged: staged };

if (PATH.isStarted('spirit/git/judged/script.js')) {
  const top = git(['rev-parse', '--show-toplevel'], process.cwd()).stdout.trim();
  const bad = top ? refusals(top) : [];
  if (bad.length) {
    process.stderr.write('Refused: a script is committed only as testicle judged it, all green, on this very content.\n' + bad.join('\n') + '\n');
    process.exit(1);
  }
  process.exit(0);
}
