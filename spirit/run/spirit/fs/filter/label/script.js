'use strict';
(function () {
function label(dir, read) {
  if (!/^spirit\/app\/.+$/.test(String(dir || ''))) return '';
  const text = read(spirit.statePath(String(dir)) + '/node.json');
  if (text == null) return '';
  try { const v = JSON.parse(String(text)).label; return typeof v === 'string' ? v : ''; } catch (e) { return ''; }
}
module.exports = { label: label };
}());
