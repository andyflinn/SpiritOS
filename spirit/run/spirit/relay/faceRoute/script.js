'use strict';
(function () {


function nameOf(host, faceDomain) {
  var h = String(host || '').trim().toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  var d = String(faceDomain || '').trim().toLowerCase().replace(/\.$/, '');
  if (!h || !d) return null;
  var suffix = '.' + d;
  if (h.length <= suffix.length || h.slice(h.length - suffix.length) !== suffix) return null;
  var label = h.slice(0, h.length - suffix.length);
  return faceLabel(label);
}

function faceLabel(name) {
  var l = String(name == null ? '' : name).trim().toLowerCase();
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l) ? l : null;
}

var ROUTE_MS = 60 * 60 * 1000;
var NONE_MS = 60 * 1000;

function routeMessage(ownerKey, name, to, until, faceKey) {
  var NL = String.fromCharCode(10);
  return 'face-route' + NL + String(ownerKey || '') + NL + String(name || '') + NL +
    String(to || '') + NL + String(Number(until) || 0) + NL + String(faceKey || '');
}

function routeSignatureHolds(route, ownerKey, verify) {
  if (!route || route.route !== 'to' || !route.sig) return false;
  try { return !!verify(ownerKey, routeMessage(ownerKey, route.name, route.to, route.until, route.face), route.sig); }
  catch (e) { return false; }
}

function createRouteCache(opts) {
  var o = opts || {};
  var now = typeof o.now === 'function' ? o.now : function () { return Date.now(); };
  var held = Object.create(null);

  function take(answer, fromKey, re, askedHash, storeAs) {
    if (!answer || !o.ownerKey || fromKey !== o.ownerKey) return false;
    if (!askedHash || re !== askedHash) return false;
    var name = String(storeAs || answer.name || '');
    if (!name) return false;
    if (answer.route === 'none') { held[name] = { none: true, until: now() + NONE_MS }; return true; }
    if (answer.route === 'mine') { held[name] = { mine: true, until: now() + ROUTE_MS }; return true; }
    if (answer.route === 'owner') {
      if (!answer.to) return false;
      held[name] = { to: String(answer.to), route: answer, until: now() + ROUTE_MS };
      return true;
    }
    if (answer.route !== 'to' || !routeSignatureHolds(answer, o.ownerKey, o.verify)) return false;
    var until = Math.min(Number(answer.until) || 0, now() + ROUTE_MS);
    if (until <= now()) return false;
    held[name] = { to: answer.to, route: answer, until: until };
    return true;
  }

  function lookup(name) {
    var h = held[String(name || '')];
    if (!h) return null;
    if (h.until <= now()) { delete held[String(name || '')]; return null; }
    if (h.none) return { none: true };
    if (h.mine) return { mine: true };
    return { to: h.to, route: h.route };
  }

  function drop(name) { delete held[String(name || '')]; }

  return { take: take, lookup: lookup, drop: drop };
}

if (typeof module !== 'undefined' && module) module.exports = {
  nameOf: nameOf, faceLabel: faceLabel,
  createRouteCache: createRouteCache, ROUTE_MS: ROUTE_MS, NONE_MS: NONE_MS,
};
}());
