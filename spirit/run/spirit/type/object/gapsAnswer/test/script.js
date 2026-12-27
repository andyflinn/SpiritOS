'use strict';
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/gapsAnswer/script.js';
const fault = function (v) { return spirit.checkArgs('t', { v: SUBJECT }, { v: v }); };
const gap = function () { return { sentence: 'the test never checks the empty list', severity: 0.5, confidence: 0.8, quote: 'return list.length' }; };
let T = null;

test.run('spirit/type/object/gapsAnswer/script.js loads, with members, defaultValue and ruleDescription', 0.2, function () {
  try { T = spirit.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
});
test.run('a list of gaps, each a sentence, a severity, a confidence and a quote, passes; so do no gaps, a gap with no quote, and its defaultValue', 0.4, function () {
  if (!T) return false;
  const noQuote = gap();
  delete noQuote.quote;
  return (fault({ gaps: [gap(), gap()] }) === null && fault({ gaps: [] }) === null && fault({ gaps: [noQuote] }) === null && fault(T.defaultValue()) === null) || false;
});
test.run('a severity or a confidence outside 0 to 1, or missing, is refused', 0.6, function () {
  if (!T) return false;
  return ['severity', 'confidence'].every(function (k) {
    const high = gap(); high[k] = 1.5;
    const low = gap(); low[k] = -0.1;
    const gone = gap(); delete gone[k];
    return !!fault({ gaps: [high] }) && !!fault({ gaps: [low] }) && !!fault({ gaps: [gone] });
  }) || false;
});
test.run('a gap with no sentence, an empty one, or a member it does not name is refused', 0.6, function () {
  if (!T) return false;
  const none = gap(); delete none.sentence;
  const empty = gap(); empty.sentence = '';
  const extra = gap(); extra.why = 'x';
  return (!!fault({ gaps: [none] }) && !!fault({ gaps: [empty] }) && !!fault({ gaps: [extra] })) || false;
});
test.run('an answer with no gaps list, or a gaps that is no list, is refused', 0.5, function () {
  if (!T) return false;
  return (!!fault({}) && !!fault({ gaps: 'none' })) || false;
});
