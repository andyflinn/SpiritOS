'use strict';

(function () {


var stringMatch = typeof require === 'function'
  ? require('../../script.js').requireScript('spirit/search/string/script.js').probabilityStringMatch
  : null;
if (!stringMatch && typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') {
  Promise.resolve(window.spirit.requireScript('spirit/search/string/script.js')).then(function (got) { stringMatch = got && got.probabilityStringMatch; }, function () {  });
}
function probabilityStringMatch(a, b) {
  return stringMatch ? stringMatch(a, b) : 0;
}

function isPlainObject(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

function measureObject(object) {
  var table = [];
  var seen = [];
  function value(v, path) {
    if (typeof v === 'string') { if (v !== '') table.push({ objectString: v, weight: 0.0, path: path }); }
    else if (typeof v === 'number') table.push({ objectString: String(v), weight: 0.0, path: path });
    else if (Array.isArray(v)) { if (seen.indexOf(v) === -1) { seen.push(v); v.forEach(function (e, i) { value(e, path + '[' + i + ']'); }); } }
    else if (isPlainObject(v)) walk(v, path);
  }
  function walk(o, at) {
    if (seen.indexOf(o) !== -1) return;
    seen.push(o);
    Object.keys(o).forEach(function (key) {
      var v = o[key];
      var path = at ? at + '.' + key : key;
      if (key !== '' && v !== false) table.push({ objectString: key, weight: 0.0, path: path, isKey: true, flag: v === true });
      value(v, path);
    });
  }
  walk(object, '');
  return table;
}

function weigh(table) {
  if (table.length === 1) { table[0].weight = 1.0; return table; }
  var S = table.reduce(function (sum, row) { return sum + row.objectString.length; }, 0);
  var n = table.length;
  table.forEach(function (row) { row.weight = (S - row.objectString.length) / S / (n - 1); });
  return table;
}

function probabilityStringObjectMatch(string, object) {
  if (typeof string !== 'string' || string === '' || !isPlainObject(object)) return 0.0;
  var table = weigh(measureObject(object));
  if (!table.length) return 0.0;
  return table.reduce(function (sum, row) { return sum + probabilityStringMatch(string, row.objectString) * row.weight; }, 0);
}

if (typeof module !== 'undefined' && module && module.exports) module.exports = { measureObject: measureObject, probabilityStringObjectMatch: probabilityStringObjectMatch };
}());
