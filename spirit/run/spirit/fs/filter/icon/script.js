'use strict';
(function () {
function icon(dir, read) {
  if (!/^spirit\/app\/.+$/.test(String(dir || ''))) return '';
  const text = read(spirit.statePath(String(dir)) + '/node.json');
  if (text == null) return '';
  try { const v = JSON.parse(String(text)).icon; return typeof v === 'string' ? v : ''; } catch (e) { return ''; }
}
module.exports = { icon: icon };
}());
