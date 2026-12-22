'use strict';
(function () {


const limits = spirit.requireScript('spirit/limits/script.js');

function createStreamSink(res, opts) {
  opts = opts || {};
  const backlogMax = opts.backlogMax || limits.STREAM_BACKLOG_MAX;
  const onStall = typeof opts.onStall === 'function' ? opts.onStall : function () {};

  let headed = false;
  let stalled = false;

  return {
    write: function (chunk) {
      if (stalled) throw new Error('stream cut: the reader stopped reading');
      if (!headed) {
        headed = true;
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        });
      }
      res.write(chunk);
      const backlog = res.writableLength || 0;
      if (backlog > backlogMax) {
        stalled = true;
        try { res.destroy(); } catch (e) {  }
        setImmediate(function () { onStall(backlog); });
        throw new Error('stream cut: the reader stopped reading');
      }
    },
    close: function () { try { res.end(); } catch (e) {  } },
    stalled: function () { return stalled; },
  };
}

function sayGoingAway(sinkList, backInMs) {
  var ms = Math.max(0, Math.min(3600000, Math.round(backInMs || 0)));
  var told = 0;
  (sinkList || []).forEach(function (sink) {
    if (!sink || typeof sink.write !== 'function') return;
    try {
      sink.write('retry: ' + ms + '\n\n');
      told += 1;
    } catch (e) {  }
  });
  (sinkList || []).forEach(function (sink) {
    if (!sink || typeof sink.close !== 'function') return;
    try { sink.close(); } catch (e) {  }
  });
  return told;
}

if (typeof module !== 'undefined' && module) module.exports = { createStreamSink, sayGoingAway };
}());
