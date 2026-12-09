'use strict';
require('../../script.js');


var fs = require('fs');
var os = require('os');
var path = require('path');

var RAM_MARGIN_MB = 25;

var DISC_MARGIN_MB = 1024;
var DISC_MARGIN_SHARE = 0.05;

var DEFAULT_MAX_MB = 256;

var CGROUP_V1_UNLIMITED = 9223372036854771712;

function mbOf(bytes) { return Number(bytes) / (1024 * 1024); }

function parseMemAvailable(text) {
  var m = /^MemAvailable:\s+(\d+)\s*kB/m.exec(String(text || ''));
  if (!m) return null;
  return Number(m[1]) / 1024;
}

function cgroupDirs(cgroupText, v1) {
  var lines = String(cgroupText || '').split('\n');
  var rel = null;
  for (var i = 0; i < lines.length; i += 1) {
    var parts = lines[i].split(':');
    if (parts.length < 3) continue;
    var controllers = parts[1];
    var isV2 = controllers === '';
    if (v1 ? /(^|,)memory(,|$)/.test(controllers) : isV2) { rel = parts.slice(2).join(':'); break; }
  }
  if (rel === null) return [];
  var base = v1 ? '/sys/fs/cgroup/memory' : '/sys/fs/cgroup';
  var segments = rel.split('/').filter(Boolean);
  var out = [];
  while (segments.length) {
    out.push(base + '/' + segments.join('/'));
    segments.pop();
  }
  out.push(base);
  return out;
}

function parseCgroupAvailable(limitText, usageText) {
  var raw = String(limitText == null ? '' : limitText).trim();
  if (!raw || raw === 'max') return null;
  var limit = Number(raw);
  if (!isFinite(limit) || limit <= 0 || limit >= CGROUP_V1_UNLIMITED) return null;
  var used = Number(String(usageText == null ? '' : usageText).trim());
  if (!isFinite(used) || used < 0) used = 0;
  return Math.max(0, mbOf(limit - used));
}

function ceilings(measured) {
  var m = measured || {};
  var availableMB = Number(m.availableMB);
  var discFreeMB = Number(m.discFreeMB);
  var out = {};

  if (isFinite(availableMB) && availableMB > 0) {
    out.ramMaxMB = Math.max(1, Math.floor(availableMB - RAM_MARGIN_MB));
  }
  if (isFinite(discFreeMB) && discFreeMB > 0) {
    var margin = Math.min(discFreeMB / 2, Math.max(DISC_MARGIN_MB, discFreeMB * DISC_MARGIN_SHARE));
    out.discMaxMB = Math.max(1, Math.floor(discFreeMB - margin));
  }
  return out;
}

function defaults(measured) {
  var m = measured || {};
  var caps = ceilings(m);
  var out = {};

  var totalMB = Number(m.totalMB);
  if (isFinite(totalMB) && totalMB > 0) {
    out.ramLimitMB = Math.max(1, Math.min(Math.floor(totalMB / 2), DEFAULT_MAX_MB));
    if (isFinite(caps.ramMaxMB)) out.ramLimitMB = Math.min(out.ramLimitMB, caps.ramMaxMB);
  }

  var discTotalMB = Number(m.discTotalMB);
  if (isFinite(discTotalMB) && discTotalMB > 0) {
    out.discLimitMB = Math.max(1, Math.min(Math.floor(discTotalMB / 2), DEFAULT_MAX_MB));
    if (isFinite(caps.discMaxMB)) out.discLimitMB = Math.min(out.discLimitMB, caps.discMaxMB);
  }
  return out;
}

function measure(rootDir, deps) {
  var d = deps || {};
  var readFile = d.readFileSync || function (p) { return fs.readFileSync(p, 'utf8'); };
  var statfs = d.statfsSync || fs.statfsSync;
  var totalmem = d.totalmem || os.totalmem;
  var freemem = d.freemem || os.freemem;
  var platform = d.platform || process.platform;
  var out = {};

  out.totalMB = mbOf(totalmem());

  var hostAvailable = null;
  if (platform === 'linux') {
    try { hostAvailable = parseMemAvailable(readFile('/proc/meminfo')); } catch (e) { hostAvailable = null; }
  }
  if (hostAvailable == null) hostAvailable = mbOf(freemem());
  out.availableMB = hostAvailable;
  out.hostAvailableMB = hostAvailable;

  if (platform === 'linux') {
    var self = tryRead(readFile, '/proc/self/cgroup');
    var dirs = cgroupDirs(self, false).concat(cgroupDirs(self, true));
    if (!dirs.length) dirs = ['/sys/fs/cgroup', '/sys/fs/cgroup/memory'];
    var capped = null;
    dirs.forEach(function (dir) {
      var found = null;
      var v2 = tryRead(readFile, dir + '/memory.max');
      if (v2 != null) {
        found = parseCgroupAvailable(v2, tryRead(readFile, dir + '/memory.current'));
      } else {
        var v1 = tryRead(readFile, dir + '/memory.limit_in_bytes');
        if (v1 != null) found = parseCgroupAvailable(v1, tryRead(readFile, dir + '/memory.usage_in_bytes'));
      }
      if (found != null) capped = capped === null ? found : Math.min(capped, found);
    });
    if (capped != null) out.availableMB = Math.min(out.availableMB, capped);
  }

  try {
    var st = statfs(path.join(rootDir || '.', 'spirit', 'state'));
    if (st && st.bsize > 0) {
      out.discTotalMB = mbOf(st.bsize * st.blocks);
      out.discFreeMB = mbOf(st.bsize * (st.bavail === undefined ? st.bfree : st.bavail));
    }
  } catch (e) {
    try {
      var st2 = statfs(rootDir || '.');
      if (st2 && st2.bsize > 0) {
        out.discTotalMB = mbOf(st2.bsize * st2.blocks);
        out.discFreeMB = mbOf(st2.bsize * (st2.bavail === undefined ? st2.bfree : st2.bavail));
      }
    } catch (e2) {  }
  }

  return out;
}

function tryRead(readFile, p) {
  try { return readFile(p); } catch (e) { return null; }
}

module.exports = {
  RAM_MARGIN_MB: RAM_MARGIN_MB,
  DEFAULT_MAX_MB: DEFAULT_MAX_MB,
  DISC_MARGIN_MB: DISC_MARGIN_MB,
  DISC_MARGIN_SHARE: DISC_MARGIN_SHARE,
  parseMemAvailable: parseMemAvailable,
  parseCgroupAvailable: parseCgroupAvailable,
  cgroupDirs: cgroupDirs,
  ceilings: ceilings,
  defaults: defaults,
  measure: measure,
};
