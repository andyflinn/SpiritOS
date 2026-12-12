'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function range(n, what) { if (typeof n !== 'number' || !(n >= 0 && n <= 1)) no(what + ' is from 0 to 1'); }
  var JUDGED = ['job', 'hash', 'head', 'gaps'];
  var T = {
    members: { job: 'spirit/type/string/ID/script.js', hash: 'spirit/type/string/fileContent/script.js', head: 'spirit/type/object/agentReply/script.js', gaps: 'a list of gaps', attempt: 'the note of a failed try, optional' },
    defaultValue: function () { return { job: 'spirit.app.testicle.cognitive.job.gaps', hash: '', head: { job: '', model: '', provider: '', mode: 'not answered', startTime: 0, executionTime: 0 }, gaps: [] }; },
    ruleDescription: function () { return 'the judgement of a cognitive job: job (its id), hash (of what it judged), head (what the model answered with) and gaps, a list of sentence, severity, confidence and quote; a failed try is noted beside it as attempt, alone when nothing was judged yet'; },
    isValid: function (v) {
      if (!plain(v)) no('a judgement is an object');
      Object.keys(v).forEach(function (k) { if (JUDGED.indexOf(k) === -1 && k !== 'attempt') no('a judgement holds no member ' + k); });
      if ('attempt' in v && !plain(v.attempt)) no('an attempt is an object');
      var held = JUDGED.filter(function (k) { return k in v; });
      if (held.length === 0 && 'attempt' in v) return true;
      JUDGED.forEach(function (k) { if (!(k in v)) no('a judgement lacks ' + k); });
      if (typeof v.job !== 'string' || !v.job) no('job is the id of the job');
      if (typeof v.hash !== 'string') no('hash is a string');
      if (!plain(v.head)) no('head is an object');
      if (!Array.isArray(v.gaps)) no('gaps is a list');
      v.gaps.forEach(function (g) {
        if (!plain(g)) no('a gap is an object');
        Object.keys(g).forEach(function (k) { if (['sentence', 'severity', 'confidence', 'quote'].indexOf(k) === -1) no('a gap holds no member ' + k); });
        if (typeof g.sentence !== 'string' || !g.sentence) no('a gap has a sentence');
        range(g.severity, 'severity'); range(g.confidence, 'confidence');
        if (typeof g.quote !== 'string') no('a gap has a quote, empty if none');
      });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
