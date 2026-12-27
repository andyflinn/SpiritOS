'use strict';
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/plainText/script.js';
const fault = function (v) { return spirit.checkArgs('t', { v: SUBJECT }, { v: v }); };
let T = null;

test.run('spirit/type/object/plainText/script.js loads, with members, defaultValue and ruleDescription', 0.2, function () {
  try { T = spirit.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
});
test.run('its one member is text', 0.4, function () {
  if (!T) return false;
  return JSON.stringify(T.members) === JSON.stringify({ text: 'spirit/type/string/fileContent/script.js' }) || false;
});
test.run('a text passes, an empty one too, and its defaultValue', 0.4, function () {
  if (!T) return false;
  return (fault({ text: 'the answer' }) === null && fault({ text: '' }) === null && fault(T.defaultValue()) === null) || false;
});
test.run('no text, a text that is no string, or a member it does not name is refused', 0.5, function () {
  if (!T) return false;
  return (!!fault({}) && !!fault({ text: 5 }) && !!fault({ text: 'x', gaps: [] })) || false;
});
