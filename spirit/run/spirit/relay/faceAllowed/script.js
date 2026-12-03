'use strict';
require('../../script.js');
// spirit/run/spirit/relay/faceAllowed/script.js
// THE ADDRESS CADDY ASKS BEFORE A FACE'S CERTIFICATE (goal/G49.42; Andy: "the namespace in run://spirit, window.spirit and
// globalThis.spirit is the same namespace, no collision allowed", "THIS, HOWEVER, IF IT IS SO, IS FORBIDDEN::: /face/allowed",
// "do those things! GO!"): GET /spirit/relay/faceAllowed?domain=<name> answers 200 for a face this relay serves now, 404 for any
// other name. It stands at its own folder's path, so the address, the folder and its place on the spirit object are one name.
// It is one of the GETs that are no file's path, and says why in ./route.md. Its test: ./test/script.js.
//
//   answer(relay, url, res)   relay: the relay's processor (its faceAt); url: the request's URL; res: the response
//   ADDRESS                   the address it answers, '/spirit/relay/faceAllowed'
const ADDRESS = '/spirit/relay/faceAllowed';
function answer(relay, url, res) {
  const asked = relay && typeof relay.faceAt === 'function' ? relay.faceAt(String((url && url.searchParams && url.searchParams.get('domain')) || '')) : { ok: false };
  res.writeHead(asked && asked.ok ? 200 : 404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(asked && asked.ok ? 'ok' : 'no');
}
module.exports = { ADDRESS: ADDRESS, answer: answer };
