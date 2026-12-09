'use strict';

(function () {
  function fromJob(data, opened) {
    var d = data || {};
    return {
      seated: !!d.seated, relayUrl: String(d.relayUrl || ''), contact: !!d.contact,
      face: String(d.face || ''), faceUrl: String(d.faceUrl || ''), opened: !!opened,
    };
  }

  function done(step, f) {
    var until = step && step.until;
    if (until === 'email') return !!f.seated;
    if (until === 'contact') return !!f.contact;
    if (until === 'face') return !!f.face;
    if (until === 'opened') return !!f.opened;
    return false;
  }

  function current(steps, f) {
    var list = Array.isArray(steps) ? steps : [];
    for (var i = 0; i < list.length; i += 1) {
      if (!list[i].optional && !done(list[i], f)) return list[i];
    }
    return null;
  }

  function linkRelay(key, items) {
    var k = String(key || '');
    if (!k) return '';
    var hit = (Array.isArray(items) ? items : []).filter(function (i) { return i && i.key === k; })[0];
    var row = null;
    try { row = hit ? JSON.parse(hit.label) : null; } catch (e) { row = null; }
    return row && row.relay === true ? String(row.url || '') : '';
  }

  module.exports = { fromJob: fromJob, done: done, current: current, linkRelay: linkRelay };
}());
