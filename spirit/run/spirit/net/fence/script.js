'use strict';
require('../../script.js');


const os = require('os');
const dns = require('dns');
const netlib = require('net');

function ownAddresses() {
  const out = [];
  let all = {};
  try { all = os.networkInterfaces() || {}; } catch (e) { all = {}; }
  Object.keys(all).forEach(function (name) { (all[name] || []).forEach(function (i) { if (i && i.address) out.push(String(i.address).toLowerCase().replace(/%.*$/, '')); }); });
  return out;
}

function asIPv4(a) {
  if (netlib.isIP(a) !== 6) return a;
  let s = a;
  try { s = new netlib.SocketAddress({ address: a.replace(/%.*$/, ''), family: 'ipv6' }).address.toLowerCase(); } catch (e) { return a; }
  const dotted = /^::(?:ffff:)?(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (dotted) return dotted[1];
  const hex = /^::(ffff:)?([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(s);
  if (!hex) return a;
  const hi = parseInt(hex[2], 16);
  const lo = parseInt(hex[3], 16);
  return [hi >> 8, hi & 255, lo >> 8, lo & 255].join('.');
}

function isThisMachine(address) {
  let a = String(address == null ? '' : address).trim().toLowerCase();
  if (a.charAt(0) === '[' && a.charAt(a.length - 1) === ']') a = a.slice(1, -1);
  if (a === 'localhost' || /\.localhost$/.test(a)) return true;
  a = asIPv4(a);
  const kind = netlib.isIP(a);
  if (kind && ownAddresses().indexOf(a.replace(/%.*$/, '')) !== -1) return true;
  if (kind === 4) return /^127\./.test(a) || a === '0.0.0.0';
  if (kind === 6) {
    let full = '';
    try { full = new netlib.SocketAddress({ address: a, family: 'ipv6' }).address; } catch (e) { full = a; }
    return full === '::1' || full === '::' || /^0*(:0*){6}:0*1$/.test(a) || /^0*(:0*){7}$/.test(a);
  }
  return false;
}

function lookup(hostname, options, callback) {
  if (typeof options === 'function') { callback = options; options = {}; }
  const refuse = function (address) {
    const err = new Error('net.fetch does not reach this machine: ' + hostname + (address && address !== hostname ? ' is ' + address : ''));
    err.code = 'this-machine';
    return err;
  };
  if (isThisMachine(hostname)) { process.nextTick(callback, refuse(hostname)); return; }
  dns.lookup(hostname, options || {}, function (err, address, ipKind) {
    if (err) return callback(err);
    const all = Array.isArray(address) ? address : [{ address: address }];
    const near = all.filter(function (x) { return isThisMachine(x.address); })[0];
    if (near) return callback(refuse(near.address));
    return callback(null, address, ipKind);
  });
}

module.exports = { isThisMachine: isThisMachine, lookup: lookup };
