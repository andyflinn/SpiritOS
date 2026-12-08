'use strict';

// spirit/run/spirit/app/agent/engine/script.js
// THE AGENT SERVER (goal/G41.1): the server process behind the agent face app. It keeps all of the app's state, in
// agent.db, an SQLite database in the folder the node hands it as --state (spirit/state/agent/data/ on a node, goal/G43.10,
// never in git), and streams that state to its clients. Its contract and its test: ./server/test/server.md and ./server/test/server.js.
//
// NO AGENTS TALK TO EACH OTHER THROUGH IT (goal/G41.1, Q1, Andy: "the rules of this app will have no agents talking to
// each other either, each agent will see itself as the only agent/user of the node"; the ruling of 2026-10-02, goal/G3.1,
// stands). Nothing here carries one agent's words to another.
//
// NO DEBUG OF ITS OWN (goal/G43.15; Andy: "it belongs to the node, and should work like any other servers debug switch."):
// appServer's DEBUG switches it, the node keeps it across restarts, and its config.json and debug verb are gone.

// The spirit object first, as the global spirit (goal/G40.1).
require('../../../script.js');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const appServer = spirit.requireScript('spirit/server/app/script.js');

const argv = process.argv;
const at = argv.indexOf('--state');
const STATE = at !== -1 ? argv[at + 1] : '';
if (!STATE) { console.error('agent: no --state; the node that starts a server names its state folder'); process.exit(2); }
fs.mkdirSync(STATE, { recursive: true });

// THE APP'S DATABASE, AND ITS DATA SET (goal/G41.4): the model and persona tables, each with its own folder,
// ../<name>/, whose script.js makes the table and serves its one verb. NO PROVIDER TABLE: its providers are the node's
// (goal/G49.48, box v7: "spirit.app.agent.provider goes"). NO GRANT TABLE (goal/G41.21, box v17: "agent.grant is removed altogether"; a job's grant is its
// bundle). No table made before is mended or dropped (Andy, goal/G47.1: "old files or tables should not be mended, THE
// SHOULD BE FUCKING KILLED AND ELIMINATED FOREVER!"); an old agent.db is deleted by hand, on his word.
const DB_FILE = path.join(STATE, 'agent.db');
const db = new DatabaseSync(DB_FILE);
// Each table's server by its full path, written out (goal/G49.13; Andy: "YOU FUCKING FIX THE CALLERS AND REMOVE THE MOTHERFUCKING SHIM").
const tables = {};
const ctx = { db: db, dbFile: DB_FILE, tables: tables, publish: function (x) { appServer.publish(x); } };
tables.model = spirit.requireScript('spirit/app/agent/model/script.js').table(ctx);
tables.persona = spirit.requireScript('spirit/app/agent/persona/script.js').table(ctx);
// job.run, the one verb left of the jobs (goal/G49.58, step 4: a job is a file, <branch>/cognitive/job/<name>.json; no job table): its argument check is job.run.json's.
const running = spirit.requireScript('spirit/app/agent/run/script.js').runs(ctx);

const verbs = {};
verbs['job.run'] = { accepts: function (a) { return !!a && typeof a === 'object' && !Array.isArray(a); }, handler: function (a) { return running.run(a, running.jobFile(a.job)); } };
// One verb per action (goal/G49.50), <table>.<action>.
Object.keys(tables).forEach(function (name) { Object.keys(tables[name].verbs).forEach(function (action) { verbs[name + '.' + action] = tables[name].verbs[action]; }); });

appServer.serve(verbs, {
  // provider-failed: a fill that got no model list (goal/G41.18, goal/G49.48); its extra.why says what happened. A
  // code the server does not declare reaches the page as "the handler failed", the reason lost (found live).
  codes: { 'no-such-row': { status: 404, text: 'no such row' }, 'provider-failed': { status: 502, text: 'the provider gave no model list' } },
  // A PUBLISHER, ITS subscribe AND unsubscribe DECLARED IN ../script.js (goal/G43.32; Andy: "for now, it needs to declare them in
  // api.js"): agent moves toward being a client or a server, and a peer's agent subscribes here. Its rows also reach its own
  // pages on the node's job stream, appServer.publish's.
  // No branch named (goal/G47.5): each subscriber names its own, and appServer keeps it (clientListeners.json).
  publisher: { bootstrap: function () { return []; } },
});
