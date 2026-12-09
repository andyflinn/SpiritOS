'use strict';
require('../../script.js');
const FS = spirit.requireScript('spirit/fs/fileSystem/script.js');

function path(args) { return String((args && args.path) || ''); }
function written(r) {
  if (r && r.ok) return { status: 204, body: {} };
  const why = r && r.reason;
  if (why === 'forbidden') return { status: 403, body: { code: 'forbidden' } };
  if (why === 'file-not-found') return { status: 404, body: { code: 'not-found' } };
  if (why === 'bad-path') return { status: 400, body: { code: 'bad-path' } };
  return { status: 500, body: { code: 'failed' } };
}

function answer(verb, args, caller) {
  const owner = !caller || caller.owner === true;
  if (verb === 'stat') {
    const s = FS.statFile(path(args), owner);
    return { status: 200, body: s || { ok: false, code: 'not-found', error: 'no such file' } };
  }
  if (verb === 'load') {
    const p = path(args);
    const text = FS.loadFile(p, owner);
    return text === null ? { status: 404, body: { code: 'not-found' } } : { status: 200, body: { path: p, text: text } };
  }
  if (verb === 'save') return written(FS.saveFile(args && args.path, args && args.content, owner));
  if (verb === 'delete') return written(FS.deleteFile(args && args.path, owner));
  return undefined;
}

module.exports = { answer: answer };
