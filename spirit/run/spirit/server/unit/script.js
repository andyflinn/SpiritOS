'use strict';
(function () {

function own(o) {
  const cgroup = String(o && o.cgroup || '');
  const line = cgroup.split(/\r?\n/).filter(function (l) { return /^0::/.test(l); })[0] || cgroup.split(/\r?\n/)[0] || '';
  const unit = line.split('/').pop().trim();
  if (!/^[A-Za-z0-9@_.\\-]+\.service$/.test(unit) || /^user@\d+\.service$/.test(unit)) return null;
  const user = /\/user@\d+\.service\//.test(cgroup);
  let said = null;
  try { said = o.systemctl((user ? ['--user'] : []).concat(['show', '-p', 'MainPID', '--value', unit])); } catch (e) { said = null; }
  if (!said || said.exitCode !== 0) return null;
  const main = Number(String(said.stdout || '').trim());
  if (!main || main !== Number(o.pid)) return null;
  return { unit: unit, user: user, cgroup: cgroup };
}

if (typeof module !== 'undefined' && module) module.exports = { own: own };
}());
