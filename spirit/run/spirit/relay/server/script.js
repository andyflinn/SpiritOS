'use strict';
(function () {

const OWN = ['card', 'claim', 'join', 'join.confirm', 'face', 'search', 'rename', 'remove.peer', 'invite', 'revoke', 'config', 'debug', 'monitor', 'relay.label'];
const MEMBER = ['card', 'face', 'remove.peer', 'rename', 'search', 'post', 'reply', 'stream', 'face.answer', 'face.feed'];

function verbs(node) {
  if (!spirit.IS_RELAY) return {};
  const relay = node.relay;
  const readJsonBody = node.readJsonBody;
  const spiritErrors = node.spiritErrors;
  function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  }
  function badBody(res) { res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Invalid JSON body'); }

  function picked(result, names) {
    const out = {};
    names.forEach(function (k) { if (result[k] !== undefined) out[k] = result[k]; });
    return out;
  }
  function writePosted(res, result) {
    json(res, result.status, result.ok ? picked(result, ['status', 'hash', 'grantedMs', 'from', 'text', 'sig']) : {
      error: result.error,
      inFlight: !!result.inFlight,
      busy: !!result.busy,
      retryAfterMs: typeof result.retryAfterMs === 'number' ? result.retryAfterMs : 0,
      tooLittleTime: !!result.tooLittleTime,
      code: spiritErrors.classify(result.status, result.error, result).code,
    });
  }
  function posted(req, res, named) {
    readJsonBody(req).then(function (b) {
      const body = b || {};
      const budgetMs = typeof body.budgetMs === 'number' && isFinite(body.budgetMs) ? Math.max(0, body.budgetMs) : undefined;
      const result = relay.routePost(body.from, body.to, body.text, body.sig, budgetMs, node.clientKeyFor(req), named);
      if (result && result.held && typeof result.held.then === 'function') { result.held.then(function (r) { writePosted(res, r); }); return; }
      writePosted(res, result);
    }).catch(function () { badBody(res); });
  }

  function faceCookie(req) {
    const m = /(?:^|;\s*)spirit_face=([A-Za-z0-9_-]+)/.exec(String(req.headers.cookie || ''));
    return m ? m[1] : '';
  }
  function faceSetCookie(res, sid) {
    res.setHeader('Set-Cookie', 'spirit_face=' + sid + '; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=' + (7 * 24 * 60 * 60));
  }
  function hostOf(req) { return String(req.headers.host || '').toLowerCase(); }
  function facePostProblem(req, host) {
    let origin = '';
    try { origin = new URL(String(req.headers.origin || '')).host.toLowerCase(); } catch (e) { origin = ''; }
    if (!origin || origin !== host) return 'this post did not come from the page of this face';
    if (String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') return 'a post here is application/json';
    return '';
  }
  function faceOf(req, res) {
    const at = relay.faceAt(req.headers.host || '');
    if (!at.face) { json(res, 404, { ok: false, error: 'No such face.' }); return null; }
    if (!at.ok) { json(res, at.status || 404, { ok: false, error: at.status === 503 ? 'This face is offline: its home node is not connected.' : 'No such face.' }); return null; }
    const problem = facePostProblem(req, hostOf(req));
    if (problem) { json(res, 403, { ok: false, error: problem }); return null; }
    return at;
  }
  function faceAsk(req, res, ask) {
    const at = faceOf(req, res);
    if (!at) return;
    const sid = faceCookie(req);
    const session = relay.faceSession(sid);
    if (session.ok && session.name !== at.name) { json(res, 403, { ok: false, error: 'this login is not this face\'s' }); return; }
    readJsonBody(req).then(function (args) {
      const said = relay.faceCall(sid, ask(args || {}), res);
      if (!said.ok && !res.headersSent) json(res, said.status || 502, { ok: false, error: said.error });
    }, function () { json(res, 400, { ok: false, error: 'the body is not json' }); });
  }
  function upload(answer) {
    return function (req, res) {
      const from = String(req.headers['x-spirit-from'] || '');
      const sig = String(req.headers['x-spirit-sig'] || '');
      const said = answer
        ? relay.faceAnswer(from, String(req.headers['x-spirit-id'] || ''), sig, req, { status: req.headers['x-spirit-status'], type: req.headers['x-spirit-type'] })
        : relay.faceFeed(from, sig, req);
      if (!said.ok) {
        json(res, said.status, { error: said.error, code: spiritErrors.classify(said.status, said.error, said).code });
        req.resume();
        return;
      }
      req.on('end', function () { json(res, 200, {}); });
    };
  }

  const out = {
    'post': { handler: function (req, res) { posted(req, res); } },
    'reply': { handler: function (req, res) {
      readJsonBody(req).then(function (b) {
        const body = b || {};
        const result = relay.routeReply(body.from, body.hash, body.text, body.sig);
        json(res, result.status, result.ok ? picked(result, ['status', 'delivered']) : { error: result.error, code: spiritErrors.classify(result.status, result.error, result).code });
      }).catch(function () { badBody(res); });
    } },
    'stream': { handler: function (req, res) {
      readJsonBody(req).then(function (b) {
        const body = b || {};
        let torndown = false;
        let heartbeat = null;
        let live = false;
        const sink = node.streamSink.createStreamSink(res, { onStall: function () { if (live) teardown(); } });
        const opened = relay.streamOpen(String(body.key || ''), String(body.sig || ''), sink);
        if (!opened || !opened.ok) {
          if (opened && opened.status === 429) { try { res.setHeader('Retry-After', String(Math.ceil(60 / relay.presence.perMin) + 5)); } catch (e) {  } }
          if (opened && opened.status === 503) { try { res.setHeader('Retry-After', String(node.FULL_RETRY_S)); } catch (e) {  } }
          if (opened && opened.status === 403 && spiritErrors.classify(403, opened.error).code === 'not-a-sender') {
            json(res, 403, { error: opened.error, code: spiritErrors.classify(403, opened.error).code });
            return;
          }
          node.nodeRefusal(res, opened && opened.status);
          return;
        }
        live = true;
        heartbeat = setInterval(function () { try { sink.write(':\n\n'); } catch (e) {  } }, 20000);
        function teardown() {
          if (torndown) return;
          torndown = true;
          clearInterval(heartbeat);
          relay.streamClose(String(body.key || ''), sink, sink.stalled() ? 'stalled' : undefined);
        }
        req.on('close', teardown);
        req.on('error', teardown);
      }).catch(function () { badBody(res); });
    } },
    'face.answer': { handler: upload(true) },
    'face.feed': { handler: upload(false) },
    'face.call': { handler: function (req, res) { faceAsk(req, res, function (a) { return typeof a.request === 'string' ? a.request : ''; }); } },
    'face.events': { handler: function (req, res) {
      const at = faceOf(req, res);
      if (!at) return;
      readJsonBody(req).then(function (b) {
        const body = b || {};
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' });
        const said = relay.faceOpen(faceCookie(req), res, { here: body.here === true, key: String(body.key || '') });
        if (!said.ok) res.end(JSON.stringify({ type: 'refused', status: said.status, code: said.code || '', error: said.error }) + '\n');
      }).catch(function () { badBody(res); });
    } },
    'face.state': { handler: function (req, res) {
      const at = faceOf(req, res);
      if (!at) return;
      const s = relay.faceSession(faceCookie(req));
      json(res, 200, { face: at.name, loggedIn: !!(s.ok && s.name === at.name) });
    } },
    'face.login': { handler: function (req, res) {
      const at = faceOf(req, res);
      if (!at) return;
      readJsonBody(req).then(function (b) {
        const said = relay.faceLogin(at.name, String((b && b.text) || ''));
        if (said.loggedIn) faceSetCookie(res, said.session);
        json(res, 200, { loggedIn: !!said.loggedIn });
      }).catch(function () { json(res, 400, { ok: false, error: 'the body is not json' }); });
    } },
    'face.logout': { handler: function (req, res) {
      const at = faceOf(req, res);
      if (!at) return;
      relay.faceLogout(faceCookie(req));
      res.setHeader('Set-Cookie', 'spirit_face=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
      json(res, 200, { loggedIn: false });
    } },
  };
  OWN.forEach(function (v) { out[v] = { handler: function (req, res) { posted(req, res, 'spirit.relay.' + v); } }; });
  return out;
}

if (typeof module !== 'undefined' && module) module.exports = { verbs: verbs, OWN: OWN, MEMBER: MEMBER };
}());
