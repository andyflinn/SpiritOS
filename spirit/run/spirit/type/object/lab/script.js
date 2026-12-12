'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function limits() { return ((root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null)).requireScript('spirit/limits/script.js'); }
  var MEMBERS = ['id', 'state', 'holder', 'port', 'folder', 'since'];
  function count(v) { return typeof v === 'number' && isFinite(v) && v >= 0 && Math.floor(v) === v; }
  function slot(s) {
    if (!plain(s)) no('a slot is an object');
    Object.keys(s).forEach(function (k) { if (MEMBERS.indexOf(k) === -1) no('no member ' + k + ' in a slot'); });
    MEMBERS.forEach(function (m) { if (!(m in s)) no('a slot has its member ' + m); });
    if (typeof s.id !== 'string' || !s.id) no('the id of a slot is a word');
    if (s.state !== 'free' && s.state !== 'held') no('the state of a slot is free or held');
    if (typeof s.holder !== 'string') no('the holder of a slot is text');
    if (!count(s.port)) no('the port of a slot is a count');
    if (typeof s.folder !== 'string') no('the folder of a slot is text');
    if (!count(s.since)) no('the since of a slot is a UTC count');
  }
  var T = {
    members: ['spirit/type/object/lab/script.js'],
    defaultValue: function () { return []; },
    ruleDescription: function () { return 'a lab: an array of at most MAX_LAB_NODES slots, each with id, state (free or held), holder, port, folder and since, all required'; },
    isValid: function (v) {
      if (!Array.isArray(v)) no('a lab is an array of slots');
      if (v.length > limits().MAX_LAB_NODES) no('a lab holds at most ' + limits().MAX_LAB_NODES + ' slots');
      v.forEach(slot);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
