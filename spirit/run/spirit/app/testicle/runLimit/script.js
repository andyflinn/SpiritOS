'use strict';
require('../../../script.js');
const fs = require('fs');

function read(file) {
  try {
    const n = Number(JSON.parse(fs.readFileSync(file, 'utf8')).runLimit);
    return Number.isInteger(n) && n >= 0 ? n : 0;
  } catch (e) { return 0; }
}

function open(file, say) {
  let limit = read(file);
  let armed = 0;
  let told = '';
  let began = 0;
  let timer = null;
  function tell(text) {
    if (text === told) return;
    told = text;
    say(text);
  }
  return {
    get: function () { return limit; },
    set: function (given) {
      limit = Math.floor(Number(given)) || 0;
      fs.writeFileSync(file, JSON.stringify({ runLimit: limit }) + '\n');
      return limit;
    },
    start: function () {
      began = Date.now();
      clearTimeout(timer);
      tell('');
      armed = limit;
      if (armed > 0) timer = setTimeout(function () { tell('running everything took ' + (Date.now() - began) + ' ms and runs on, past its limit ' + armed); }, armed);
    },
    end: function () {
      clearTimeout(timer);
      const took = Date.now() - began;
      tell(armed > 0 && took > armed ? 'running everything took ' + took + ' ms, past its limit ' + armed : '');
    },
    alarm: function () { return told; },
  };
}

module.exports = { open };
