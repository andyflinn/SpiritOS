'use strict';
(function () {


function create(settings, fetchImpl) {
  const v = settings || {};
  const url = String(v.url || '').trim().replace(/\/+$/, '');
  const domain = String(v.domain || '').trim().toLowerCase();
  const key = String(v.key || '').trim();
  if (!/^https:\/\//.test(url) || !domain || !key) return null;
  const doFetch = typeof fetchImpl === 'function' ? fetchImpl : fetch;
  const auth = 'Basic ' + Buffer.from('api:' + key).toString('base64');
  function send(m) {
    const form = new URLSearchParams();
    form.set('from', 'postmaster@' + domain);
    form.set('to', String((m && m.to) || ''));
    form.set('subject', String((m && m.subject) || ''));
    form.set('text', String((m && m.text) || ''));
    return Promise.resolve(doFetch(url + '/v3/' + domain + '/messages', {
      method: 'POST',
      headers: { Authorization: auth, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    })).then(function (r) {
      return r && r.ok ? { ok: true } : { ok: false, status: (r && r.status) || 502, error: 'the mail service refused the mail' };
    }, function () {
      return { ok: false, status: 502, error: 'the mail service did not answer' };
    });
  }
  return { send: send };
}

if (typeof module !== 'undefined' && module) module.exports = { create: create };
}());
