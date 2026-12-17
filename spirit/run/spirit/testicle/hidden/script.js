'use strict';
require('../../script.js');
const cp = require('child_process');
const fs = require('fs');
const path = require('path');

const plain = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x); };
function hidden(fn, withArgs) {
  if (typeof fn !== 'function' || fn.__hidden) return fn;
  const wrapped = function () {
    const a = Array.prototype.slice.call(arguments);
    const at = withArgs && Array.isArray(a[1]) ? 2 : 1;
    if (plain(a[at])) { if (a[at].windowsHide === undefined) a[at] = Object.assign({}, a[at], { windowsHide: true }); }
    else if (typeof a[at] === 'function' || a[at] === undefined || a[at] === null) a.splice(at, a[at] === undefined || a[at] === null ? 1 : 0, { windowsHide: true });
    return fn.apply(this, a);
  };
  wrapped.__hidden = true;
  return wrapped;
}
['spawn', 'spawnSync', 'execFile', 'execFileSync', 'fork'].forEach(function (k) { cp[k] = hidden(cp[k], true); });
['exec', 'execSync'].forEach(function (k) { cp[k] = hidden(cp[k], false); });

if (process.env.SPIRIT_RUN_PIDS) { try { fs.writeFileSync(path.join(process.env.SPIRIT_RUN_PIDS, String(process.pid)), ''); } catch (e) {  } }

module.exports = { hidden: hidden };
