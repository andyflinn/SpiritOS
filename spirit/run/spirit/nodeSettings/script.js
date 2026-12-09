'use strict';
require('../script.js');


const fs = require('fs');
const path = require('path');

const DEFAULT_CACHE_MAX_MB = 20;

const MIN_CACHE_MAX_MB = 1;


function filePath(rootDir) {
  return path.join(rootDir, 'spirit', 'state', 'node.json');
}

const read_ = new Map();

function load(rootDir) {
  const key = path.resolve(rootDir);
  if (read_.has(key)) return read_.get(key);

  const settings = {
    cacheMaxMB: DEFAULT_CACHE_MAX_MB,
    problems: [],
  };
  let raw = null;
  try { raw = fs.readFileSync(filePath(rootDir), 'utf8'); }
  catch (e) {  }

  if (raw !== null) {
    let parsed = null;
    try { parsed = JSON.parse(raw); }
    catch (e) {
      settings.problems.push('node.json is not valid JSON; using the defaults');
    }
    if (parsed && parsed.cacheMaxMB !== undefined) {
      const n = Number(parsed.cacheMaxMB);
      if (!isFinite(n) || n <= 0) {
        settings.problems.push('cacheMaxMB must be a positive number of megabytes; using ' +
          DEFAULT_CACHE_MAX_MB);
      } else if (n < MIN_CACHE_MAX_MB) {
        settings.cacheMaxMB = MIN_CACHE_MAX_MB;
        settings.problems.push('cacheMaxMB ' + n + ' is below the floor of ' +
          MIN_CACHE_MAX_MB + ' MB; using ' + MIN_CACHE_MAX_MB);
      } else {
        settings.cacheMaxMB = n;
      }
    }
  }

  read_.set(key, settings);
  return settings;
}

function cacheMaxBytes(rootDir) {
  return Math.round(load(rootDir).cacheMaxMB * 1024 * 1024);
}

module.exports = {
  load: load,
  cacheMaxBytes: cacheMaxBytes,
  filePath: filePath,
  DEFAULT_CACHE_MAX_MB: DEFAULT_CACHE_MAX_MB,
  MIN_CACHE_MAX_MB: MIN_CACHE_MAX_MB,
};
