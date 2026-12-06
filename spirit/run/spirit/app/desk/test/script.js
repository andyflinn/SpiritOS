'use strict';
require('../../../script.js');

// spirit/run/spirit/app/desk/test/script.js: the test of the desk server's branch interface
// The tests of the desk server's branch interface, spirit/app/desk/script.js (goal/G43.27), and of no other module (spec: ./script.md; goal/G41.11). The interface
// is required as the node reads it, and every verb is checked by spirit.js's own check (spirit.checkArgs, its rules list
// spirit.ruleNames), the one the spirit object runs before a call leaves. The server's source is read as text only, to find
// each verb's handler.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '../../../..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
// The interface where it stands: script.js once desk is in the new format (goal/G49.34: api.js --> script.js), api.js before.
const FILE = fs.existsSync(path.join(__dirname, '..', 'script.js')) ? path.join(__dirname, '..', 'script.js') : path.join(__dirname, '..', 'api.js');
require(path.join(RUN, 'spirit', 'script.js'));
const spirit = globalThis.spirit;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };

// What the world test loads, read by every test after it.
const W = { api: null, verbs: {}, names: [], keys: [] };
// spirit.checkArgs answers null when the call passes, else a refusal carrying its code.
const call = function (verb, args) { return spirit.checkArgs(verb, W.verbs[verb], args); };
const passes = function (verb, args) { return call(verb, args) === null; };
const refusedAs = function (verb, args) { const r = call(verb, args); return r ? r.code : ''; };
const esc = function (s) { return s.replace(/[.$]/g, '\\$&'); };

// THE FILE LISTS ITS VERBS BY NAME, THE LOADER READS THEIR <verb>.json (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS
// REQUEST AND REPLY VALIDATION"): the file required fresh for what it says, its names copied as read (the loader puts the table in
// the list's place on that export); the table every caller checks by, from spirit.requireScript, as the node and a page get it.
test.run('the desk\'s api.js loads', 0.2, async function () {
  try { delete require.cache[require.resolve(FILE)]; W.api = require(FILE); } catch (e) { return false; }
  if (!W.api) return false;
  W.names = Array.isArray(W.api.verbs) ? W.api.verbs.slice() : [];
  W.keys = Object.keys(W.api);
  let b = null;
  try { b = await S.requireScript('spirit/app/desk/script.js'); } catch (e) { return false; }
  W.verbs = (b && b.verbs) || {};
  return true;
}, test.limit.quick);

// its shape: verbs, each argument with its rule, no branch name of its own
test.run('its script.js lists its verbs by name, at least one, and the loader hands a table of each one\'s arguments', 0.2, function () {
  return (!!W.api && isPlain(W.verbs) && W.names.length > 0 && W.names.join() === Object.keys(W.verbs).join()) || false;
}, test.limit.quick);
test.run('api.js exports nothing but verbs: it names no branch of its own', 0.2, function () {
  return (!!W.api && W.keys.join() === 'verbs') || false;
}, test.limit.quick);
test.run('every verb\'s arguments are a plain object', 0.2, function () {
  if (!W.api) return false;
  const badSpec = W.names.filter(function (v) { return !isPlain(W.verbs[v]); });
  return badSpec.length === 0 || false;
}, test.limit.quick);
test.run('every rule is one of spirit.js\'s standard rules, a trailing question mark making it optional', 0.2, function () {
  if (!W.api) return false;
  let badRule = 0;
  // A field holding fields (chat.reply's answer, goal/G49.51) is a plain object of rules: each of those is judged, as one of the standard rules.
  const judge = function (raw) {
    if (isPlain(raw)) { Object.keys(raw).forEach(function (k) { judge(raw[k]); }); return; }
    raw = String(raw);
    const rule = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
    // A rule may also name a type by its path (goal/G48.4, the box: "a type identifier is ALWAYS spirit.type.*"), in spirit/type/ or
    // in an app's own type tree (goal/G49.30, spirit.js's typeRule; Andy: "the new rules implicitly widen where types may (must) live").
    if ((spirit.ruleNames.indexOf(rule) === -1 && !/^spirit\/(?:[A-Za-z0-9]+\/)*type\/[A-Za-z0-9\/]+\/script\.js$/.test(rule))) badRule++;
  };
  W.names.forEach(function (v) {
    Object.keys(W.verbs[v] || {}).forEach(function (arg) { judge(W.verbs[v][arg]); });
  });
  return badRule === 0 || false;
}, test.limit.quick);
test.run('DEBUG is appServer\'s verb and is not listed', 0.2, function () {
  if (!W.api) return false;
  return W.names.indexOf('DEBUG') === -1 || false;
}, test.limit.quick);

// every verb it lists is one the server serves
test.run('each verb listed is a handler of desk.js, or, for subscribe and unsubscribe, of appServer\'s streamPublisher', 0.2, function () {
  if (!W.api) return false;
  // The desk server where it stands (goal/G49.34: server/server.js --> engine/script.js).
  const engine = fs.existsSync(path.join(RUN, 'spirit', 'app', 'desk', 'engine', 'script.js')) ? 'spirit/app/desk/engine/script.js' : 'spirit/app/desk/server/server.js';
  const source = [engine, 'spirit/server/app/script.js']
    .map(function (f) { return fs.readFileSync(path.join(RUN, f), 'utf8'); }).join('\n');
  // A handler is a key of the verb table ('box.write': {, block: {), or appServer's all.<verb> = {.
  const unserved = W.names.filter(function (v) { return !new RegExp('[\'"]' + esc(v) + '[\'"]\\s*:|^\\s*' + esc(v) + '\\s*:|\\ball\\.' + esc(v) + '\\s*=', 'm').test(source); });
  return unserved.length === 0 || false;
}, test.limit.quick);

// a call is checked before it leaves
test.run('an argument the verb does not take is refused as no-such-argument', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('item.get', { id: 'goal/G1.1', extra: 1 }) === 'no-such-argument') ? true : false;
}, test.limit.quick);
test.run('an id left out or empty is refused', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('item.get', {}) === 'bad-request' && refusedAs('item.get', { id: '' }) === 'bad-request') ? true : false;
}, test.limit.quick);
test.run('unsubscribe takes nothing', 0.2, function () {
  if (!W.api) return false;
  return passes('unsubscribe', {}) || false;
}, test.limit.quick);
test.run('unsubscribe refuses anything given', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('unsubscribe', { why: 'x' }) === 'no-such-argument') ? true : false;
}, test.limit.quick);

// where '' is a real value it passes
test.run('an empty box is a box: box.write takes an empty text', 0.2, function () {
  if (!W.api) return false;
  return (passes('box.write', { id: 'goal/G1.1', text: '', version: 3 })) ? true : false;
}, test.limit.quick);
test.run('box.write needs its version, and the version is a number', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('box.write', { id: 'goal/G1.1', text: 'x', version: '3' }) === 'bad-request' && refusedAs('box.write', { id: 'goal/G1.1', text: 'x' }) === 'bad-request') ? true : false;
}, test.limit.quick);
const filters = { id: 'goal/G1', text: '', by: '', since: 0, before: 0, scope: '' };
test.run('in chat.search an empty filter filters nothing', 0.2, function () {
  if (!W.api) return false;
  return (passes('chat.search', filters)) ? true : false;
}, test.limit.quick);
test.run('chat.search needs every filter sent', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('chat.search', { id: 'goal/G1', text: '' }) === 'bad-request') ? true : false;
}, test.limit.quick);
test.run('check.add takes empty words and an empty test', 0.2, function () {
  if (!W.api) return false;
  return (passes('check.add', { id: 'goal/G1.1', kind: 'C', words: '', test: '' })) ? true : false;
}, test.limit.quick);
// ONE VERB PER PRESS (goal/G49.50, box v2: "No verb switches on an argument. Each action is its own verb, its request and
// reply declared field by field in its own verb file"; "The old verbs go, with no alias"; "spirit.app.desk, each {id} ->
// {change}").
const PRESSES = ['press.go', 'press.go-all', 'press.done', 'press.reopen', 'press.close', 'press.bring-back', 'press.abandon',
  'press.start-design', 'press.end-design', 'press.design-complete', 'press.make-current'];
const verbFile = function (v) { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', v + '.json'), 'utf8')); } catch (e) { return null; } };
test.run('the eleven press verbs are listed, each a verb of its own', 0.8, function () {
  if (!W.api) return false;
  return PRESSES.every(function (v) { return W.names.indexOf(v) !== -1; }) || false;
}, test.limit.quick);
test.run('each press verb\'s file declares a request of id alone, described', 0.8, function () {
  return PRESSES.every(function (v) {
    const j = verbFile(v);
    return !!j && typeof j.description === 'string' && j.description.length > 0 && Object.keys(j.request || {}).join() === 'id';
  }) || false;
}, test.limit.quick);
test.run('each press verb\'s file declares a reply of change alone', 0.4, function () {
  return PRESSES.every(function (v) { return Object.keys((verbFile(v) || {}).reply || {}).join() === 'change'; }) || false;
}, test.limit.quick);
test.run('a goal\'s id passes every press verb, and what is no argument of one', 0.4, function () {
  if (!W.api) return false;
  return PRESSES.every(function (v) { return v in W.verbs && passes(v, { id: 'goal/G1' }) && refusedAs(v, { id: 'goal/G1', what: 'go' }) === 'no-such-argument'; }) || false;
}, test.limit.quick);
test.run('press.start-design takes an empty id, as a start with nothing open sends', 0.4, function () {
  if (!W.api) return false;
  return ('press.start-design' in W.verbs && passes('press.start-design', { id: '' })) || false;
}, test.limit.quick);
test.run('the verb press, its file press.json and the type deskPress are gone', 0.8, function () {
  if (!W.api) return false;
  return (W.names.indexOf('press') === -1 && !fs.existsSync(path.join(__dirname, '..', 'press.json')) &&
    !fs.existsSync(path.join(__dirname, '..', 'type', 'string', 'deskPress', 'script.js'))) || false;
}, test.limit.quick);

// THE PLUNGER (goal/G49; Andy: "put the plunger back with one rowForm: ➕ \"Add blocking item\" [title-input]
// [Add-button], which will add an item with <Title> blocking the goal/item it was created from."): item.add names what the new
// item blocks, and may leave it out.
test.run('item.add takes a goal and a title, and blocks, the goal or item the new one blocks, left out or given', 0.2, function () {
  if (!W.api) return false;
  return (passes('item.add', { goal: 'goal/G1', title: 'a title' }) && passes('item.add', { goal: 'goal/G1', title: 'a title', blocks: 'goal/G1.2' })) ? true : false;
}, test.limit.quick);
test.run('the title of item.add passes the label rule: a title too long is refused', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('item.add', { goal: 'goal/G1', title: 'x'.repeat(200) }) === 'bad-request') ? true : false;
}, test.limit.quick);
test.run('item.status takes tone as optional, which the deskClient\'s file report sends', 0.2, function () {
  if (!W.api) return false;
  return (passes('item.status', { id: 'goal/G1.1', word: 'working' }) && passes('item.status', { id: 'goal/G1.1', word: 'w', tone: 'test' })) ? true : false;
}, test.limit.quick);
test.run('items.search needs all three of its flags sent, each true or false', 0.2, function () {
  if (!W.api) return false;
  return (refusedAs('items.search', { text: '', currentGoalOnly: 'true', goalsOnly: false, includeClosed: false }) === 'bad-request' && passes('items.search', { text: '', currentGoalOnly: true, goalsOnly: false, includeClosed: false })) ? true : false;
}, test.limit.quick);
// RULES GO OUT OF DESK (goal/G47.4, box v36: "The seven rule verbs go: rule.add, rule.draft, rule.get, rule.version,
// rules.search, item.rules.add, item.rules.remove."; Andy: "go!").
test.run('none of the seven rule verbs is declared', 0.2, function () {
  if (!W.api) return false;
  return !['rule.add', 'rule.draft', 'rule.get', 'rule.version', 'rules.search', 'item.rules.add', 'item.rules.remove'].some(function (v) { return v in W.verbs; }) || false;
}, test.limit.quick);

// A CHAT LINE IS A PARAGRAPH (goal/G48.4, Q21; Andy, of "should a chat line take emoji joiners (U+200D) and be a paragraph,
// 2048 bytes with line breaks, instead of a line of 1024?": "DAMN FCUKING RIGHT: spirit/type/string/paragraph/script.js").
test.run('chat.add takes its text as spirit/type/string/paragraph/script.js', 0.4, function () {
  if (!W.api) return false;
  return ((W.verbs['chat.add'] || {}).text === 'spirit/type/string/paragraph/script.js') || false;
}, test.limit.quick);
test.run('chat.add takes a pasted block: two lines, a runner emoji with its joiner, 2048 bytes', 0.4, function () {
  if (!W.api) return false;
  const runner = '\u{1F3C3}‍♂️';
  const block = 'red: ' + runner + ' a test\nand its next line';
  return (passes('chat.add', { id: 'goal/G1.1', text: block }) && passes('chat.add', { id: 'goal/G1.1', text: 'a'.repeat(2048) })) || false;
}, test.limit.quick);

// A JOB'S REPLY IS WRAPPED, AND DESK WRITES IT (goal/G49.51, box v15, point 10 and the verbs: "spirit.app.desk: a new verb
// chat.reply {id, answer: {head, reply}} -> {change}, its fields declared in its verb file"; "chat.add itself is unchanged").
const DESK_OF_FILE = path.dirname(FILE);
const jsonOf = function (name) { try { return JSON.parse(fs.readFileSync(path.join(DESK_OF_FILE, name), 'utf8')); } catch (e) { return null; } };
const HEAD = { job: 'Box review', model: 'm-rev', provider: 'local-rev', mode: 'answered', startTime: '2026-12-06T04:00:00.000Z', executionTime: 1200, tokensIn: 40, tokensOut: 7 };
const replyWith = function (over, drop) {
  const head = Object.assign({}, HEAD, over || {});
  (drop || []).forEach(function (k) { delete head[k]; });
  return { id: 'goal/G1.1', answer: { head: head, reply: 'the finding' } };
};
test.run('chat.reply is a verb of the desk, with its own verb file', 0.4, function () {
  if (!W.api) return false;
  return (W.names.indexOf('chat.reply') !== -1 && 'chat.reply' in W.verbs && !!jsonOf('chat.reply.json')) || false;
}, test.limit.quick);
test.run('chat.reply declares id, and answer holding a head of job, model, provider, mode, why, startTime, executionTime, tokensIn and tokensOut and a reply', 0.4, function () {
  const f = jsonOf('chat.reply.json');
  const a = f && f.request && f.request.answer;
  const h = a && a.head;
  return (!!f && !!f.request.id && !!a && !!h && typeof a.reply === 'string' &&
    ['job', 'model', 'provider', 'mode', 'why', 'startTime', 'executionTime', 'tokensIn', 'tokensOut'].every(function (k) { return typeof h[k] === 'string'; })) || false;
}, test.limit.quick);
test.run('chat.reply answers {change}', 0.4, function () {
  const f = jsonOf('chat.reply.json');
  return (!!f && !!f.reply && JSON.stringify(Object.keys(f.reply)) === '["change"]') || false;
}, test.limit.quick);
test.run('chat.reply leaves out why, tokensIn and tokensOut when there are none: each is optional, the rest are not', 0.4, function () {
  const h = (jsonOf('chat.reply.json') || { request: { answer: {} } }).request.answer.head || {};
  const opt = function (k) { return typeof h[k] === 'string' && h[k].charAt(h[k].length - 1) === '?'; };
  return (opt('why') && opt('tokensIn') && opt('tokensOut') && ['job', 'model', 'provider', 'mode', 'startTime', 'executionTime'].every(function (k) { return typeof h[k] === 'string' && !opt(k); })) || false;
}, test.limit.quick);
test.run('chat.reply passes an answered reply with tokens, and one with no why and no tokens', 0.4, function () {
  if (!W.api) return false;
  return (passes('chat.reply', replyWith()) && passes('chat.reply', replyWith({}, ['tokensIn', 'tokensOut']))) || false;
}, test.limit.quick);
test.run('chat.reply passes a not answered reply with its why, and a cut short one', 0.4, function () {
  if (!W.api) return false;
  return (passes('chat.reply', replyWith({ mode: 'not answered', why: 'busy' })) && passes('chat.reply', replyWith({ mode: 'cut short' }))) || false;
}, test.limit.quick);
test.run('chat.reply refuses a mode that is none of answered, cut short and not answered', 0.4, function () {
  if (!W.api || !('chat.reply' in W.verbs)) return false;
  return (!passes('chat.reply', replyWith({ mode: 'finished' })) && !passes('chat.reply', replyWith({ mode: '' }))) || false;
}, test.limit.quick);
test.run('chat.reply refuses a startTime that is no ISO 8601 time, and an executionTime that is no whole number of at least 0', 0.4, function () {
  if (!W.api || !('chat.reply' in W.verbs)) return false;
  return (!passes('chat.reply', replyWith({ startTime: 'yesterday' })) && !passes('chat.reply', replyWith({ executionTime: 1.5 })) &&
    !passes('chat.reply', replyWith({ executionTime: -1 })) && !passes('chat.reply', replyWith({ executionTime: '1200' }))) || false;
}, test.limit.quick);
test.run('chat.reply refuses tokens that are no whole number of at least 0', 0.4, function () {
  if (!W.api || !('chat.reply' in W.verbs)) return false;
  return (!passes('chat.reply', replyWith({ tokensIn: -1 })) && !passes('chat.reply', replyWith({ tokensOut: 2.5 })) && !passes('chat.reply', replyWith({ tokensIn: '40' }))) || false;
}, test.limit.quick);
test.run('chat.reply refuses a call with no answer, one with no head, and one with no reply', 0.4, function () {
  if (!W.api || !('chat.reply' in W.verbs)) return false;
  return (!passes('chat.reply', { id: 'goal/G1.1' }) && !passes('chat.reply', { id: 'goal/G1.1', answer: { reply: 'x' } }) &&
    !passes('chat.reply', { id: 'goal/G1.1', answer: { head: HEAD } })) || false;
}, test.limit.quick);
test.run('chat.add is unchanged: its request is id and text, its reply change', 0.4, function () {
  const f = jsonOf('chat.add.json');
  return (!!f && JSON.stringify(Object.keys(f.request)) === '["id","text"]' && JSON.stringify(Object.keys(f.reply)) === '["change"]') || false;
}, test.limit.quick);

// THE DESK CUT (goal/G48.8; Andy: "get rid of the fucking bubbles", "all signoff logic goes", the profiles: "no, they go",
// "get rid of all item.files logic", "get rid of all item.checks verbs and their logic", "get rid of \"seen\" verbs",
// "get rid of all phase logic", "get rid of block unblock", "get rid of claim", and of the gates, "get rid of all the fake
// regulation in desk"; Q7: check.add and check.set "fine, keep those").
const CUT = ['agent.state', 'agents.search', 'signoff', 'profile.get', 'profile.set', 'box.take', 'box.release', 'item.take',
  'item.release', 'line.take', 'item.files', 'item.files.add', 'item.files.remove', 'item.files.search',
  'item.checks.search', 'seen.get', 'seen.set', 'phase.take', 'phase.may', 'phase.done', 'claim', 'work.open',
  'item.claims.search', 'block', 'block.targets', 'unblock'];
// item.checks stays (Q8 of goal/G48.8, Andy: "whatever you want"): the details dialog's one read of an item's red Qs.
test.run('none of the 26 verbs the desk cut is declared', 0.4, function () {
  if (!W.api) return false;
  return !CUT.some(function (v) { return v in W.verbs; }) || false;
}, test.limit.quick);
test.run('check.add and check.set are still declared, for the red Qs', 0.4, function () {
  if (!W.api) return false;
  return ('check.add' in W.verbs && 'check.set' in W.verbs) || false;
}, test.limit.quick);

// ── DESK IN THE NEW FORMAT (goal/G49.34, box v1: "desk is an app server with a face, as the agent (G49.30) and chat (G49.33) were: it
// moves the same way") ── Read from the run folder, so this suite judges the same wherever it stands: test/api.js moves to test/script.js.
const DESK = path.join(RUN, 'spirit', 'app', 'desk');
const at = function (rel) { try { return fs.statSync(path.join(DESK, rel)).isFile(); } catch (e) { return false; } };
// The box's moves, each from --> to.
const MOVED = [
  ['desk.json', 'manifest.json'],
  ['server/server.js', 'engine/script.js'],
  ['desk.js', 'server/script.js'],
  ['data.js', 'client/script.js'],
  ['cacheRules.js', 'client/cacheRules/script.js'],
  ['api.js', 'script.js'],
  ['element.js', 'element/script.js'],
  ['element/desk/desk.js', 'element/desk/script.js'],
  ['element/deskDetails/deskDetails.js', 'element/deskDetails/script.js'],
  ['server/test/server.js', 'engine/test/script.js'], ['server/test/server.md', 'engine/test/script.md'],
  ['test/desk.js', 'server/test/script.js'], ['test/desk.md', 'server/test/script.md'],
  ['test/data.js', 'client/test/script.js'], ['test/data.md', 'client/test/script.md'],
  ['test/cacheRules.js', 'client/cacheRules/test/script.js'], ['test/cacheRules.md', 'client/cacheRules/test/script.md'],
  ['test/api.js', 'test/script.js'], ['test/api.md', 'test/script.md'],
  ['test/element.js', 'element/test/script.js'], ['test/element.md', 'element/test/script.md'],
  ['element/desk/test/desk.js', 'element/desk/test/script.js'], ['element/desk/test/desk.md', 'element/desk/test/script.md'],
  ['element/deskDetails/test/deskDetails.js', 'element/deskDetails/test/script.js'], ['element/deskDetails/test/deskDetails.md', 'element/deskDetails/test/script.md'],
];
// "element/desk/desk.json and element/deskDetails/deskDetails.json are deleted"
const GONE = ['element/desk/desk.json', 'element/deskDetails/deskDetails.json'];
// "the verb files and AGENTS.md stay where they are"; "DATA_STRUCTURES.md staying beside it"
const STAY = ['box.write.json', 'chat.add.json', 'chat.search.json', 'check.add.json', 'check.set.json', 'goal.add.json', 'item.add.json', 'item.box.json',
  'item.chat.json', 'item.checks.json', 'item.delete.json', 'item.get.json', 'item.rename.json', 'item.status.json', 'items.search.json',
  'subscribe.json', 'unsubscribe.json', 'AGENTS.md', 'element/desk/DATA_STRUCTURES.md'];
// "only desk names them, so they move to <app>/type/string/<name>/, each with its test"
const OWN_TYPES = ['box', 'chatScope', 'checkKind', 'checkState', 'deskId', 'deskIdSelect', 'paragraphSelect', 'statusTone'];
test.run('none of desk\'s old files is left where it stood', 0.4, function () {
  return MOVED.every(function (m) { return !at(m[0]); }) || false;
}, test.limit.quick);
test.run('each of desk\'s files stands where the box moves it', 0.4, function () {
  return MOVED.every(function (m) { return at(m[1]); }) || false;
}, test.limit.quick);
test.run('its two elements hold no manifest of their own: desk.json and deskDetails.json are gone', 0.4, function () {
  return GONE.every(function (g) { return !at(g); }) || false;
}, test.limit.quick);
test.run('desk\'s verb files, its AGENTS.md and the desk element\'s DATA_STRUCTURES.md stay where they are', 0.4, function () {
  return STAY.every(at) || false;
}, test.limit.quick);
test.run('desk\'s manifest.json is the box\'s: icon, label and intrinsic false, and nothing else', 0.4, function () {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(DESK, 'manifest.json'), 'utf8')); } catch (e) { return false; }
  return (JSON.stringify(Object.keys(j).sort()) === '["icon","intrinsic","label"]' && j.icon === '🧵' && j.label === 'Desk' && j.intrinsic === false) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes desk for a new-format app, and spirit.isBranchPath for a branch', 0.4, function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  return (S.isAppPath('spirit/app/desk', has, read) === true && !has('spirit/app/desk/desk.json') && S.isBranchPath('spirit/app/desk', has) === true) || false;
}, test.limit.quick);
test.run('desk\'s elements desk and deskDetails are no apps: spirit.isAppPath takes neither', 0.4, function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  return (S.isAppPath('spirit/app/desk/element/desk', has, read) !== true && S.isAppPath('spirit/app/desk/element/deskDetails', has, read) !== true) || false;
}, test.limit.quick);
// "spirit/element/appHeader/appHeader/script.js --> <app>/element/appHeader/script.js: only desk uses it"
test.run('the app header, desk\'s alone, stands in desk\'s element folder with its test, and not in spirit/element/', 0.4, function () {
  return (at('element/appHeader/script.js') && at('element/appHeader/test/script.js') && !fs.existsSync(path.join(RUN, 'spirit', 'element', 'appHeader'))) || false;
}, test.limit.quick);
test.run('desk\'s eight own types stand in its type tree, each with its test, and not in spirit/type/', 0.4, function () {
  return OWN_TYPES.every(function (t) {
    return at('type/string/' + t + '/script.js') && at('type/string/' + t + '/test/script.js') && !fs.existsSync(path.join(RUN, 'spirit', 'type', 'string', t));
  }) || false;
}, test.limit.quick);
test.run('no production file of the tree names desk\'s old paths, the app header\'s or its types\' old places', 0.4, function () {
  let files = [];
  try { files = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  const olds = ['spirit/app/desk/desk.json', 'spirit/app/desk/desk.js', 'spirit/app/desk/data.js', 'spirit/app/desk/cacheRules.js', 'spirit/app/desk/api.js',
    'spirit/app/desk/element.js', 'spirit/app/desk/server/server.js', 'spirit/app/desk/element/desk/desk.js', 'spirit/app/desk/element/deskDetails/deskDetails.js',
    'spirit/element/appHeader/'].concat(OWN_TYPES.map(function (t) { return 'spirit/type/string/' + t + '/'; }));
  return files.filter(function (f) { return /\.(js|json|html|md)$/.test(f) && !/(^|\/)test\//.test(f) && fs.existsSync(path.join(RUN, f)); }).every(function (f) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, f), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });
