'use strict';
(function () {
  var EXTENSION = { js: 'js', javascript: 'js', json: 'json', css: 'css', html: 'html', xml: 'xml', md: 'md', markdown: 'md' };
  var parser = null;
  function markdown() {
    if (parser) return parser;
    var make = window.markdownit;
    if (typeof make !== 'function') return null;
    parser = make({ html: false, linkify: true, typographer: false });
    return parser;
  }
  function plain(text) {
    var pre = document.createElement('pre');
    pre.textContent = String(text);
    return pre;
  }

  function create(container, options) {
    var o = options || {};
    var box = document.createElement('div');
    box.className = 'md-view';
    box.style.overflow = 'auto';
    box.style.height = '100%';
    box.style.width = '100%';
    box.style.flex = '1 1 auto';
    box.style.minWidth = '0';
    box.style.minHeight = '0';
    box.style.maxWidth = '100%';
    box.style.boxSizing = 'border-box';
    container.appendChild(box);
    var gone = false;

    function colour() {
      var blocks = box.querySelectorAll('pre > code[class*="language-"]');
      if (!blocks.length || !window.spirit || typeof window.spirit.requireScript !== 'function') return;
      Promise.resolve(window.spirit.requireScript('spirit/element/codeEditor/script.js')).then(function (cm) {
        if (gone || !cm || typeof cm.create !== 'function') return;
        Array.prototype.forEach.call(blocks, function (code) {
          var language = /language-([\w-]+)/.exec(code.className);
          var ext = language ? EXTENSION[language[1].toLowerCase()] : '';
          var pre = code.parentNode;
          if (!ext || !pre || !pre.parentNode || !box.contains(pre)) return;
          var holder = document.createElement('div');
          holder.className = 'md-code';
          pre.parentNode.replaceChild(holder, pre);
          var made = cm.create(holder, { mode: 'read', text: code.textContent.replace(/\n$/, ''), path: 'x.' + ext });
          Promise.resolve(made).then(null, function () { if (holder.parentNode) holder.parentNode.replaceChild(pre, holder); });
        });
      }, function () {  });
    }

    function setText(text) {
      var source = String(text == null ? '' : text);
      box.innerHTML = '';
      var md = markdown();
      if (!md) { box.appendChild(plain(source)); return; }
      box.innerHTML = md.render(source);
      Array.prototype.forEach.call(box.querySelectorAll('a'), function (a) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); });
      colour();
    }
    setText(o.text);

    return {
      setText: setText,
      destroy: function () {
        gone = true;
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  }

  module.exports = { create: create };
}());
