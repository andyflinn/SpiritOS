'use strict';
(function () {

const vm = require('vm');

function pageSandbox(pageSpirit, extra) {
  const page = vm.createContext(Object.assign({
    spirit: pageSpirit || {},
    console: console,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    setInterval: setInterval,
    clearInterval: clearInterval,
    setImmediate: setImmediate,
    queueMicrotask: queueMicrotask,
    Error: Error,
    Promise: Promise,
  }, extra || {}));
  page.window = page;
  return page;
}

module.exports = { pageSandbox: pageSandbox };
}());
