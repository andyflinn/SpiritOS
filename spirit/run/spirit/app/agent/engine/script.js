'use strict';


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

const DB_FILE = path.join(STATE, 'agent.db');
const db = new DatabaseSync(DB_FILE);
const tables = {};
const ctx = { db: db, dbFile: DB_FILE, tables: tables, publish: function (x) { appServer.publish(x); } };
tables.model = spirit.requireScript('spirit/app/agent/model/script.js').table(ctx);
tables.persona = spirit.requireScript('spirit/app/agent/persona/script.js').table(ctx);
const running = spirit.requireScript('spirit/app/agent/run/script.js').runs(ctx);

const verbs = {};
verbs['job.run'] = { accepts: function (a) { return !!a && typeof a === 'object' && !Array.isArray(a); }, handler: function (a) { return running.run(a, running.jobFile(a.job)); } };
Object.keys(tables).forEach(function (name) { Object.keys(tables[name].verbs).forEach(function (action) { verbs[name + '.' + action] = tables[name].verbs[action]; }); });

appServer.serve(module.exports = verbs, {
  codes: { 'no-such-row': { status: 404, text: 'no such row' }, 'provider-failed': { status: 502, text: 'the provider gave no model list' } },
  publisher: { bootstrap: function () { return []; } },
});
