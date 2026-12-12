'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function range(n, what) { if (typeof n !== 'number' || !(n >= 0 && n <= 1)) no(what + ' is from 0 to 1'); }
  function lib() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  function headOk(h) {
    if (!plain(h)) no('head is an object');
    var sp = lib();
    var fault = sp.checkArgs('head', sp.requireScript('spirit/type/object/agentReply/script.js').members.head, h);
    if (fault) no(fault.message);
  }
  function attemptOk(a) {
    if (!plain(a)) no('an attempt is an object');
    Object.keys(a).forEach(function (k) { if (['script', 'at', 'state', 'by', 'why'].indexOf(k) === -1) no('an attempt holds no member ' + k); });
    if (typeof a.script !== 'string' || !a.script) no('an attempt names its script');
    if (typeof a.at !== 'number' || !isFinite(a.at)) no('an attempt has its time');
    if (typeof a.state !== 'string' || !a.state) no('an attempt has its state');
    if (typeof a.by !== 'string' || !a.by) no('an attempt says who refused');
    if ('why' in a && typeof a.why !== 'string') no('the why of an attempt is text');
  }
  var JUDGED = ['job', 'hash', 'head', 'gaps'];
  var T = {
    members: { job: 'spirit/type/string/ID/script.js', hash: 'spirit/type/string/fileContent/script.js', head: 'the head of an agentReply', gaps: 'a list of gaps', attempt: 'the note of a failed try, optional' },
    defaultValue: function () { return { job: 'spirit.app.testicle.cognitive.job.gaps', hash: '', head: { job: '', model: '', provider: '', mode: 'not answered', startTime: 0, executionTime: 0 }, gaps: [] }; },
    ruleDescription: function () { return 'the judgement of a cognitive job: job (its id), hash (of what it judged), head (what the model answered with) and gaps, a list of sentence, severity, confidence and quote; a failed try is noted beside it as attempt, alone when nothing was judged yet'; },
    isValid: function (v) {
      if (!plain(v)) no('a judgement is an object');
      Object.keys(v).forEach(function (k) { if (JUDGED.indexOf(k) === -1 && k !== 'attempt') no('a judgement holds no member ' + k); });
      if ('attempt' in v) attemptOk(v.attempt);
      var held = JUDGED.filter(function (k) { return k in v; });
      if (held.length === 0 && 'attempt' in v) return true;
      JUDGED.forEach(function (k) { if (!(k in v)) no('a judgement lacks ' + k); });
      if (typeof v.job !== 'string' || !v.job) no('job is the id of the job');
      if (typeof v.hash !== 'string') no('hash is a string');
      headOk(v.head);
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
