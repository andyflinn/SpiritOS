'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var MIN_WIDTH = 120;
  var START_WIDTH = 240;
  var made = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var iconReady = window.spirit && typeof window.spirit.requireScript === 'function'
    ? Promise.resolve(keepAnswer('spirit/element/icon/script.js')).then(null, function () {  })
    : Promise.resolve();

  function create(container, opts) {
    var o = opts || {};
    var pre = 'wb' + (++made) + '-';
    var sides = { left: Array.isArray(o.left) ? o.left : [], right: Array.isArray(o.right) ? o.right : [] };
    var shownTool = { left: '', right: '' };
    var boxes = { left: {}, right: {} };
    var widths = { left: START_WIDTH, right: START_WIDTH };
    var gone = false;
    var drag = null;

    function strip(side) {
      return '<div id="' + pre + 'strip-' + side + '" class="fill wb-strip" style="flex:none;width:' + STRIP_WIDTH + 'px;box-sizing:border-box;overflow-x:hidden;overflow-y:auto;scrollbar-gutter:stable;align-items:center">' +
        sides[side].map(function (t) {
          return '<button type="button" data-side="' + side + '" data-tool="' + esc(t.name) + '" title="' + esc(t.title) + '" class="wb-tool" style="flex:none;font-size:20px;box-sizing:border-box;width:1.6em;height:1.6em;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;line-height:1">' + esc(t.icon) + '</button>';
        }).join('') + '</div>';
    }
    function paintIcons() {
      var I = ANSWER['spirit/element/icon/script.js'];
      ['left', 'right'].forEach(function (side) {
        var s = part('strip-' + side);
        if (!s) return;
        Array.prototype.forEach.call(s.children || [], function (b, i) {
          var t = sides[side][i];
          if (!t || !b || (typeof b.querySelector === 'function' && b.querySelector('.shell-icon'))) return;
          if (I && typeof I.create === 'function') { b.textContent = ''; I.create(b, { glyph: t.icon }); } else if (!b.textContent) b.textContent = String(t.icon == null ? '' : t.icon);
        });
      });
    }
    var PAD = 'box-sizing:border-box';
    var STRIP_WIDTH = 64;
    function pane(side) { return '<div id="' + pre + 'pane-' + side + '" class="fill wb-pad" style="flex:none;width:' + widths[side] + 'px;overflow:auto;' + PAD + '"></div>'; }
    function border(side) { return '<div id="' + pre + 'border-' + side + '" data-border="' + side + '" style="flex:none;width:5px;cursor:col-resize;background:var(--line, #ccc)"></div>'; }
    container.innerHTML = '<div class="fill" style="flex-direction:row;min-width:0;height:100%;max-height:100%;box-sizing:border-box;overflow:hidden">' +
      (sides.left.length ? strip('left') + pane('left') + border('left') : '') +
      '<div id="' + pre + 'center" class="fill wb-pad" style="overflow:auto;min-width:0;' + PAD + '"></div>' +
      (sides.right.length ? border('right') + pane('right') + strip('right') : '') + '</div>';
    function part(name) { return container.querySelector('#' + pre + name); }

    function toolOf(side, name) { return (sides[side] || []).filter(function (t) { return t.name === name; })[0] || null; }
    var CURRENT = 'var(--spirit-current, rgba(255,255,255,0.4))';
    var CURRENT_BORDER = '2px solid var(--spirit-current-border, rgba(0,0,0,0.75))';
    function now(side, name) {
      var was = shownTool[side];
      shownTool[side] = name;
      var s = part('strip-' + side);
      if (s) Array.prototype.forEach.call(s.children || [], function (b) {
        if (!b || typeof b.getAttribute !== 'function' || b.getAttribute('data-tool') == null) return;
        var on = b.getAttribute('data-tool') === name;
        if (on) b.setAttribute('data-current', 'true'); else b.removeAttribute('data-current');
        b.style.background = on ? CURRENT : '';
        b.style.border = on ? CURRENT_BORDER : '';
      });
      if (was !== name && typeof o.changed === 'function') { try { o.changed(side, name); } catch (e) {  } }
    }
    function show(side, name) {
      var t = toolOf(side, name);
      var p = part('pane-' + side);
      if (!t || !p) return;
      now(side, name);
      p.hidden = false;
      p.style.width = widths[side] + 'px';
      if (!boxes[side][name]) {
        var box = document.createElement('div');
        box.className = 'fill';
        boxes[side][name] = box;
        p.appendChild(box);
        try { t.mount(box); } catch (e) {  }
      }
      Object.keys(boxes[side]).forEach(function (k) { boxes[side][k].hidden = k !== name; });
    }
    function press(side, name) {
      if (gone || !toolOf(side, name)) return;
      if (shownTool[side] === name) { now(side, ''); var p = part('pane-' + side); if (p) p.hidden = true; return; }
      show(side, name);
    }

    function onClick(e) {
      var b = e && e.target && e.target.closest ? e.target.closest('[data-tool]') : null;
      if (b) press(b.getAttribute('data-side'), b.getAttribute('data-tool'));
    }
    function onMove(e) {
      if (!drag || gone) return;
      var moved = Number(e.clientX) - drag.x;
      widths[drag.side] = Math.max(MIN_WIDTH, drag.width + (drag.side === 'left' ? moved : -moved));
      var p = part('pane-' + drag.side);
      if (p) p.style.width = widths[drag.side] + 'px';
      if (e.preventDefault) e.preventDefault();
    }
    function onUp() {
      drag = null;
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
    }
    function onDown(e) {
      var b = e && e.target && e.target.closest ? e.target.closest('[data-border]') : null;
      if (!b || gone) return;
      var side = b.getAttribute('data-border');
      drag = { side: side, x: Number(e.clientX), width: widths[side] };
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      if (e.preventDefault) e.preventDefault();
    }
    container.addEventListener('click', onClick);
    container.addEventListener('pointerdown', onDown);

    paintIcons();
    iconReady.then(function () { if (!gone) paintIcons(); });
    ['left', 'right'].forEach(function (side) { if (sides[side][0]) show(side, sides[side][0].name); });

    return {
      center: part('center'),
      press: press,
      shown: function (side) { return shownTool[side] || ''; },
      width: function (side) { return widths[side]; },
      destroy: function () {
        gone = true;
        onUp();
        container.removeEventListener('click', onClick);
        container.removeEventListener('pointerdown', onDown);
        container.innerHTML = '';
      },
    };
  }

  var root = typeof window !== 'undefined' ? window : globalThis;
  root.spirit = root.spirit || {};
  module.exports = { create: create };
}());
