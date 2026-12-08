'use strict';
// spirit/run/spirit/type/object/agentReply/script.js
// THE TYPE spirit.type.object.agentReply (goal/G49.58; Andy, 2026-12-08 10:19: "the callback argument must be defined as type, and it
// includes meta info about with provider and model took how long to execute the job"): the one argument a job's callback is made
// with. The head says the run: the job, the model, its provider, how it ended (answered, cut short or not answered), why when it was
// not answered, when it began, how long it took in milliseconds, the tokens where the provider counted them; the reply is the answer
// text. A member is a name and a type path (a nested object holds its own members), judged by the one argument check (spirit.checkArgs).
// The same file on the node and on a page.
(function (root) {
  var T = {
    members: { "head": { "job": "spirit/type/string/fileContent/script.js", "model": "spirit/type/string/fileContent/script.js", "provider": "spirit/type/string/fileContent/script.js", "mode": "spirit/type/string/fileContent/script.js", "why": "spirit/type/string/fileContent/script.js?", "startTime": "spirit/type/string/fileContent/script.js", "executionTime": "spirit/type/number/count/script.js", "tokensIn": "spirit/type/number/count/script.js?", "tokensOut": "spirit/type/number/count/script.js?" }, "reply": "spirit/type/string/fileContent/script.js" },
    defaultValue: function () { return { "head": { "job": "", "model": "", "provider": "", "mode": "not answered", "startTime": "", "executionTime": 0 }, "reply": "" }; },
    ruleDescription: function () { return 'an agentReply: a head saying the run and a reply, the answer text'; },
    // WHAT IT HOLDS IS JUDGED BY THE ONE ARGUMENT CHECK, spirit.checkArgs, member by member; this says an object of its members' names, nothing more.
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
