'use strict';
Promise.resolve(spirit.requireScript('spirit/fs/script.js')).then(null, function () {  });
const D = spirit.requireScript('spirit/client/script.js');

let fed = false;
let following = false;
function fill() {
  if (fed || following) return;
  following = true;
  D.followStream();
}
const FS_CLIENT = spirit.requireScript('spirit/fs/client/script.js');
function reads() { return FS_CLIENT; }
setImmediate(fill);

function CommandOf(op, p, at, row) {
  const c = { op: op, path: p, at: at };
  if (row && row.size !== undefined) c.size = row.size;
  if (row && row.modified !== undefined) c.modified = row.modified;
  if (row && row.core === true) c.core = true;
  if (row && row.branch === true) c.branch = true;
  if (row && row.app === true) c.app = true;
  if (row && row.live === true) c.live = true;
  if (row && row.debug === true) c.debug = true;
  if (row && typeof row.label === 'string' && row.label) c.label = row.label;
  if (row && typeof row.icon === 'string' && row.icon) c.icon = row.icon;
  return c;
}

module.exports = {
  file: function (p) { fill(); return reads().file(p); },
  files: function () { fill(); return reads().files(); },
  ready: function () { fill(); return reads().ready(); },
  watch: function (p, fn) { fill(); return reads().watch(p, fn); },
  get branch() { fill(); return reads().branch; },
  commands: function () {
    fill();
    const files = reads().files();
    const at = Date.now();
    return Object.keys(files).sort().map(function (p) { return CommandOf(files[p].kind === 'folder' ? 'createDirectory' : 'createFile', p, at, files[p]); });
  },
  entries: function () {
    fill();
    const files = reads().files();
    return Object.keys(files).sort().map(function (p) { return { name: p.slice(p.lastIndexOf('/') + 1), relativePath: p, kind: files[p].kind }; });
  },
  CommandOf: CommandOf,
  FedHere: function () { fed = true; },
};
