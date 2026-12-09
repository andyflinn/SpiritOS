'use strict';
require('../../script.js');


var relayLimits = spirit.requireScript('spirit/relay/limits/script.js');

function parse(text, measured, opts) {
  var box = normalise(measured);
  var fallback = relayLimits.defaults(box);
  var atBoot = !!(opts && opts.atBoot);
  var running = opts && typeof opts.runningRamMB === 'number' ? opts.runningRamMB : null;

  if (text == null) {
    return check({
      ramLimitMB: fallback.ramLimitMB,
      discLimitMB: fallback.discLimitMB,
      source: 'default',
    }, box, atBoot, running);
  }
  var raw;
  try { raw = JSON.parse(String(text)); }
  catch (e) {
    return { ok: false, error: 'spirit/state/config.json is not valid JSON: ' + e.message };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'spirit/state/config.json must be an object, e.g. { "ramLimitMB": 256, "discLimitMB": 64 }' };
  }
  return check({
    ramLimitMB: raw.ramLimitMB === undefined ? fallback.ramLimitMB : raw.ramLimitMB,
    discLimitMB: raw.discLimitMB === undefined ? fallback.discLimitMB : raw.discLimitMB,
    source: 'file',
  }, box, atBoot, running);
}

function normalise(measured) {
  if (typeof measured === 'number') return { totalMB: measured, availableMB: measured };
  return measured || {};
}

function check(config, box, atBoot, running) {
  var caps = relayLimits.ceilings(box);

  var bad = positive('ramLimitMB', config.ramLimitMB);
  if (bad) return bad;
  bad = positive('discLimitMB', config.discLimitMB);
  if (bad) return bad;

  if (atBoot) {
    var over = null;
    var ram = config.ramLimitMB;
    var disc = config.discLimitMB;
    if (isFinite(caps.ramMaxMB) && ram > caps.ramMaxMB) {
      over = over || {};
      over.ramAsked = ram;
      ram = caps.ramMaxMB;
    }
    if (isFinite(caps.discMaxMB) && disc > caps.discMaxMB) {
      over = over || {};
      over.discAsked = disc;
      disc = caps.discMaxMB;
    }
    return {
      ok: true,
      config: {
        ramLimitMB: ram,
        discLimitMB: disc,
        source: config.source,
        overflow: over || undefined,
      },
    };
  }

  if (running !== null) {
    var more = config.ramLimitMB - running;
    var hostMB = isFinite(Number(box.hostAvailableMB)) ? Number(box.hostAvailableMB) : Number(box.availableMB);
    var room = Math.floor(hostMB - relayLimits.RAM_MARGIN_MB);
    if (more > 0 && isFinite(room) && more > room) {
      return {
        ok: false,
        error: 'raising ramLimitMB from ' + running + ' to ' + config.ramLimitMB + ' needs ' + more + ' MB more, and this box has ' +
          room + ' MB free, after the ' + relayLimits.RAM_MARGIN_MB + ' MB safety margin. Raise it by less, or free memory.',
      };
    }
  } else if (isFinite(caps.ramMaxMB) && config.ramLimitMB > caps.ramMaxMB) {
    return {
      ok: false,
      error: 'ramLimitMB ' + config.ramLimitMB + ' is more than this box can give (' +
        caps.ramMaxMB + ' MB available, after the ' + relayLimits.RAM_MARGIN_MB +
        ' MB safety margin). The configuration is bounded by the box; lower it, or free memory.',
    };
  }
  if (isFinite(caps.discMaxMB) && config.discLimitMB > caps.discMaxMB) {
    return {
      ok: false,
      error: 'discLimitMB ' + config.discLimitMB + ' is more than this disc can give (' +
        caps.discMaxMB + ' MB free, after the safety margin). Lower it, or free space.',
    };
  }

  return {
    ok: true,
    config: {
      ramLimitMB: config.ramLimitMB,
      discLimitMB: config.discLimitMB,
      source: config.source,
    },
  };
}

function asked(config) {
  var c = config || {};
  var over = c.overflow || {};
  return {
    ramLimitMB: over.ramAsked === undefined ? c.ramLimitMB : over.ramAsked,
    discLimitMB: over.discAsked === undefined ? c.discLimitMB : over.discAsked,
  };
}

function positive(name, mb) {
  if (typeof mb !== 'number' || !isFinite(mb) || mb <= 0) {
    return { ok: false, error: name + ' must be a positive number of megabytes, got ' + JSON.stringify(mb) };
  }
  return null;
}

function fileText(config) {
  return JSON.stringify({
    ramLimitMB: (config || {}).ramLimitMB,
    discLimitMB: (config || {}).discLimitMB,
  }, null, 2) + '\n';
}

module.exports = {
  parse: parse,
  fileText: fileText,
  asked: asked,
};
