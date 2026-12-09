'use strict';
require('../../script.js');
const contactHub = spirit.requireScript('spirit/contact/hub/script.js');

function verbs(node) {
  const hub = node.hub;
  const readJsonBody = node.readJsonBody;
  const router = node.router;
  const port = function () { return Number(node.port) || spirit.DEFAULT_SPIRIT_PORT; };
  const probe = function () { return contactHub.relayKeyAsk(router()); };
  const peer = function (what, extra) { return function (rq, rs) { hub.handlePeer(rq, rs, readJsonBody, what, extra && extra()); }; };
  return {
    'search': { handler: node.proxyVerb(function (b) { return hub.contactSearch(b, { jobs: node.jobs, router: router() }); }) },
    'get': { handler: node.proxyVerb(function (b) { return hub.contactGet(b, { router: router() }); }) },
    'block': { handler: peer('block') },
    'unblock': { handler: peer('unblock') },
    'accept': { handler: peer('accept') },
    'label': { handler: peer('label') },
    'faceable': { handler: function (rq, rs) { hub.handleFaceable(rq, rs, readJsonBody); } },
    'add': { handler: node.proxyVerb(function (b) { return hub.relayAdd(b, { router: router() }); }) },
    'claim': { handler: function (rq, rs) {
      readJsonBody(rq).then(function (got) {
        const body = node.relayBody(got);
        if (!body.url) {
          rs.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          rs.end(JSON.stringify({ ok: false, error: 'no relay on this node under that key' }));
          return;
        }
        hub.handleClaim(rq, rs, function () { return Promise.resolve(body); }, { router: router(), probe: probe() });
      }).catch(function (e) { node.bodyRefused(rq, rs, e, true); });
    } },
    'face': { handler: node.onRelayRow(function (b) { return hub.relayFace(b, { router: router() }); }) },
    'join': { handler: node.onRelayRow(function (b) { return hub.relayJoin(b, { router: router(), port: port(), probe: probe() }); }) },
    'leave': { handler: node.onRelayRow(function (b) { return hub.relayLeave({ key: b.url }, { router: router() }); }) },
    'forget': { handler: peer('forget', function () { return { router: router() }; }) },
  };
}

module.exports = { verbs: verbs };
