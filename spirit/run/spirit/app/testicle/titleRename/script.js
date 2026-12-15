'use strict';
require('../../../script.js');
const fs = require('fs');
const path = require('path');

function refused(code) { return Object.assign(new Error(code), { refusal: code }); }

function literalsOf(title) {
  const t = String(title).replace(/\\/g, '\\\\');
  return ["'" + t.replace(/'/g, "\\'") + "'", '"' + t.replace(/"/g, '\\"') + '"'];
}

function countOf(text, piece) {
  let n = 0;
  let i = text.indexOf(piece);
  while (i !== -1) { n += 1; i = text.indexOf(piece, i + piece.length); }
  return n;
}

function open(repo, git) {
  function rename(suiteRel, old, title) {
    return new Promise(function (resolve, reject) {
      const suiteFile = path.join(repo, suiteRel);
      const specFile = suiteFile.replace(/\.js$/, '.md');
      const rel = function (f) { return path.relative(repo, f).split(path.sep).join('/'); };
      const text = fs.readFileSync(suiteFile, 'utf8');
      const olds = literalsOf(old);
      const found = olds.map(function (l) { return countOf(text, l); });
      if (found[0] + found[1] !== 1) throw refused('not-found-once');
      if (literalsOf(title).some(function (l) { return text.indexOf(l) !== -1; })) throw refused('duplicate-title');
      const form = found[0] === 1 ? 0 : 1;
      const spec = fs.existsSync(specFile) ? fs.readFileSync(specFile, 'utf8') : null;
      const files = [rel(suiteFile)].concat(spec !== null ? [rel(specFile)] : []);
      let committed = '';
      const putBack = function () {
        fs.writeFileSync(suiteFile, text);
        if (spec !== null) fs.writeFileSync(specFile, spec);
      };
      resolve(git(['status', '--porcelain', '--'].concat(files)).then(function (dirty) {
        if (String(dirty).trim()) throw refused('suite-has-edits');
        fs.writeFileSync(suiteFile, text.replace(olds[form], literalsOf(title)[form]));
        if (spec !== null && spec.indexOf(old) !== -1) fs.writeFileSync(specFile, spec.split(old).join(title));
        return git(['add', '--'].concat(files))
          .then(function () { return git(['commit', '-q', '-m', 'testicle.title, ' + suiteRel + ': "' + old + '" is now "' + title + '"', '--'].concat(files)); })
          .then(function () { return git(['rev-parse', 'HEAD']); })
          .then(function (sha) { committed = String(sha).trim(); return git(['rev-parse', '--abbrev-ref', 'HEAD']); })
          .then(function (b) {
            const target = String(b).trim() === 'HEAD' ? 'master' : String(b).trim();
            return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]).catch(function () {
              return git(['fetch', '-q', 'origin']).then(function () { return git(['rebase', '-q', 'origin/' + target]); })
                .then(function () { return git(['rev-parse', 'HEAD']); })
                .then(function (sha) { committed = String(sha).trim(); return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]); });
            });
          })
          .then(function () { return { files: files, commit: committed }; }, function () {
            return git(['rebase', '--abort']).catch(function () { })
              .then(function () { return committed ? git(['rev-parse', 'HEAD']) : ''; })
              .then(function (head) { return committed && String(head).trim() === committed ? git(['reset', '-q', '--soft', 'HEAD~1']) : null; })
              .then(function () { return git(['reset', '-q', '--'].concat(files)).catch(function () { }); })
              .then(function () { putBack(); throw refused('push-failed'); });
          });
      }));
    });
  }
  return { rename: rename };
}

module.exports = { open };
