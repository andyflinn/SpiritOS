'use strict';
// spirit/run/spirit/element/mdViewer/script.js
// THE MARKDOWN VIEWER (goal/G49.62, the box "Vendor markdown-it and the mdViewer element"; Andy, 2026-12-09: "a standard element spirit.element.mdViewer to wrap
// it", "how hard is it to get md viewer code that makes md files look as pretty as the VSCode Preview md file feature?"). A box that gets markdown text and shows it as a
// page, as VSCode's preview does: headings, lists, tables, quotes, links and code blocks, in the sheet of its own, ./mdViewer.css.
//
//   spirit.element.mdViewer.create(container, { text }) -> { setText(text), destroy() }
//     text   the markdown shown ('' when none); setText shows other text in the same box
//
// THE PAGE HOLDS THE LIBRARY (goal/G49.15 as for codeMirror): face.html loads markdown-it (spirit/element/markdownIt/) and this element's sheet by their own tags, so
// this element loads none of it and draws with window.markdownit. RAW HTML IN THE TEXT IS SHOWN AS TEXT, NEVER RUN (markdown-it's html option, off), and a link that
// is no web link is not made one (markdown-it's own check); a page of a model's writing may hold both. A CODE BLOCK IS COLOURED BY THE CODEMIRROR ELEMENT, the only door
// to that library (goal/G43.5): each fenced block with a language it knows is drawn by spirit/element/codeMirror.js in read mode, once the text is shown.
(function () {
  // The languages of a fenced block that CodeMirror colours, as the file extension codeMirror.js takes its mode from.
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
    // Its box keeps what it holds inside (the general rule: an element's box declares a constraint, overflow not visible, and keeps the size it is given however much it holds); the sheet's own look is mdViewer.css.
    box.style.overflow = 'auto';
    box.style.height = '100%';
    box.style.maxWidth = '100%';
    box.style.boxSizing = 'border-box';
    container.appendChild(box);
    var gone = false;

    // The fenced blocks the library drew, each one swapped for a read-only CodeMirror box once the text stands.
    function colour() {
      var blocks = box.querySelectorAll('pre > code[class*="language-"]');
      if (!blocks.length || !window.spirit || typeof window.spirit.requireScript !== 'function') return;
      Promise.resolve(window.spirit.requireScript('spirit/element/codeMirror.js')).then(function (cm) {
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
          // A box that could not be made leaves the block as it was.
          Promise.resolve(made).then(null, function () { if (holder.parentNode) holder.parentNode.replaceChild(pre, holder); });
        });
      }, function () { /* no CodeMirror element: the blocks stay plain */ });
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

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
