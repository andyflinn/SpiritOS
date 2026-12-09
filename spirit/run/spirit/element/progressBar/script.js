'use strict';

(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function progressBar(done, total, text) {
    var t = Number(total) || 0;
    var d = Math.max(0, Number(done) || 0);
    var tag = t > 0
      ? '<progress max="' + t + '" value="' + Math.min(d, t) + '" style="width:6em"></progress>'
      : '<progress style="width:6em"></progress>';
    var words = t > 0 ? d + '/' + t + (text ? ' ' + text : '') : String(text || '');
    return '<span class="progress-bar">' + tag + (words ? ' <span class="job-manifest-note">' + esc(words) + '</span>' : '') + '</span>';
  }

  module.exports = { progressBar: progressBar };
}());
