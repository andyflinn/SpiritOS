'use strict';
require('../../../script.js');
const fs = require('fs');

const KEPT = 10;

function open(file) {
  function read() {
    try {
      const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
      return Array.isArray(kept) ? kept : [];
    } catch (e) { return []; }
  }
  return {
    read: read,
    keep: function (entry) {
      const list = read().concat([entry]).slice(-KEPT);
      const tmp = file + '.' + process.pid + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(list));
      fs.renameSync(tmp, file);
      return list;
    },
  };
}

function entryOf(rows, tests, started, ended) {
  const count = function (list, test) { return list.filter(test).length; };
  return {
    suites: { run: rows.length, red: count(rows, function (r) { return r.outcome === 'red'; }), green: count(rows, function (r) { return r.outcome === 'green'; }) },
    tests: { run: tests.length, red: count(tests, function (t) { return t.verified !== 1; }), green: count(tests, function (t) { return t.verified === 1; }) },
    hangs: count(rows, function (r) { return r.reason === 'hung'; }),
    crashes: count(rows, function (r) { return r.reason === 'crashed'; }),
    ms: Math.max(1, ended - started),
  };
}

module.exports = { open, entryOf };
