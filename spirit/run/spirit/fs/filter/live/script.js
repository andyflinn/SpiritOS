'use strict';
(function () {
function live(dir, read) {
  if (!/^spirit\/app\/[^/]+$/.test(String(dir || ''))) return false;
  const text = read(spirit.statePath(String(dir)) + '/node.json');
  if (text == null) return false;
  try { return JSON.parse(String(text)).active === true; } catch (e) { return false; }
}
module.exports = { live: live };
}());
