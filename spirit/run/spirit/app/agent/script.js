'use strict';
// spirit/run/spirit/app/agent/script.js: the agent server's family interface. An app of spirit/app/ has it at its top, as a
// family of spirit/<family>/ does (goal/G43.27), where the node's branchDir, appServer's withAgents and every caller, by this path,
// find it.
// THE agent SERVER'S INTERFACE (goal/G41.1): every verb it serves, each argument with its rule (spirit.js's standard).
// A verb added to the server is added here, in the same commit. DEBUG is appServer's, not listed here.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page
// (spirit.js runs this file there, with no require of its own, and waits for what it asks) and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/agent/client/script.js'); else window.spirit.requireScript('spirit/app/agent/client/script.js');
module.exports = {
  verbs: {
    // THE DATA SET OF agent.db (goal/G41.4): one flat verb per table, op one of add, set, delete, get and search
    // (table/rowTable.js). Which arguments an op takes the server checks per op: id for set,
    // delete and get, text for search, the fields for add and set. A secret (apiKey) goes in and never comes out. Every
    // row has an icon, a glyph.
    // The provider verb also takes op ask, with id (goal/G41.18; Andy, box v17: "the provider table gets a new verb:
    // \"ask\", which does the model-list fetching and model-table updating"): it answers { models, updated }. Its
    // unusable flag is the server's to set when a provider fails, so the page sends no such argument.
    provider: { op: 'spirit/app/agent/type/string/providerOp/script.js', id: 'spirit/type/string/IDNew/script.js?', icon: 'spirit/type/string/glyph/script.js?', label: 'spirit/type/string/label/script.js?', url: 'spirit/type/string/URL/script.js?', apiKey: 'spirit/app/agent/type/string/secret/script.js?', model: 'spirit/type/string/IDNew/script.js?', text: 'spirit/type/string/descriptionSelect/script.js?' },
    model: { op: 'spirit/type/string/tableOp/script.js', id: 'spirit/type/string/IDNew/script.js?', icon: 'spirit/type/string/glyph/script.js?', label: 'spirit/type/string/label/script.js?', providerId: 'spirit/type/string/IDNew/script.js?', capabilities: 'spirit/type/string/json/script.js?', text: 'spirit/type/string/descriptionSelect/script.js?' },
    persona: { op: 'spirit/type/string/tableOp/script.js', id: 'spirit/type/string/IDNew/script.js?', icon: 'spirit/type/string/glyph/script.js?', label: 'spirit/type/string/label/script.js?', persona: 'spirit/type/string/fileContent/script.js?', bundle: 'spirit/type/string/word/script.js?', provider: 'spirit/type/string/IDNew/script.js?', text: 'spirit/type/string/descriptionSelect/script.js?' },
    job: { op: 'spirit/type/string/tableOp/script.js', id: 'spirit/type/string/IDNew/script.js?', icon: 'spirit/type/string/glyph/script.js?', label: 'spirit/type/string/label/script.js?', loop: 'spirit/type/boolean/script.js?', job: 'spirit/type/string/fileContent/script.js?', bundle: 'spirit/type/string/word/script.js?', provider: 'spirit/type/string/IDNew/script.js?', persona: 'spirit/type/string/IDNew/script.js?', text: 'spirit/type/string/descriptionSelect/script.js?' },
    // A search may name one of the table's fields, narrowed to the rows holding it (goal/G41.21: providerId above).
    // No grant verb since goal/G41.21 (box v17: "agent.grant is removed altogether").
    // appServer's streamPublisher (spirit/server/app/script.js), as desk's: the caller's key subscribes to agent's rows, sent to its
    // family of that name from its position (run, since); unsubscribe stops it. Who may is the node's grant. Declared here
    // for now (Andy, goal/G43.32: "for now, it needs to declare them in api.js", for agent as a client or a server; "later
    // they'll move into appServer.js, as auto-verbs for appServers ... oos for now.").
    subscribe: { branch: 'spirit/type/string/word/script.js', run: 'spirit/type/string/word/script.js?', since: 'spirit/type/number/integer/script.js?' },
    unsubscribe: {},
  },
};
