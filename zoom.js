/* Увеличение фото в просмотре: два пальца, двойное касание, перетаскивание. Работает с окном .slb */
(function () {
  function init(box) {
    var img = box.querySelector('.slb-img');
    if (!img || box.dataset.zoom) return;
    box.dataset.zoom = '1';
    var s = 1, tx = 0, ty = 0;
    // Предел увеличения по размеру самого фото: дальше изображение расплывается
    function getMax() { var w = img.offsetWidth || 1, n = img.naturalWidth || 0; return Math.max(1.5, Math.min(3, n / (w * 2))); }
    var g = null, lastTap = 0, lastX = 0, lastY = 0;
    img.style.touchAction = 'none';
    img.style.willChange = 'transform';
    img.style.cursor = 'zoom-in';

    function apply() {
      img.style.transform = (s === 1 && !tx && !ty) ? '' : 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      img.style.cursor = s > 1 ? 'grab' : 'zoom-in';
      box.classList.toggle('slb-zoomed', s > 1);
    }
    function clamp() {
      if (s <= 1) { s = 1; tx = 0; ty = 0; return; }
      if (s > getMax()) s = getMax();
      var mx = Math.max(0, (img.offsetWidth * s - window.innerWidth) / 2 + img.offsetWidth * 0.15);
      var my = Math.max(0, (img.offsetHeight * s - window.innerHeight) / 2 + img.offsetHeight * 0.15);
      tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
    }
    function reset() { s = 1; tx = 0; ty = 0; apply(); }
    function center() { var r = img.getBoundingClientRect(); return { x: r.left + r.width / 2 - tx, y: r.top + r.height / 2 - ty }; }
    function dist(a, b) { return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
    function mid(a, b) { return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; }

    function zoomAt(px, py, ns) {
      var c = center(), pt = { x: (px - c.x - tx) / s, y: (py - c.y - ty) / s };
      s = ns; tx = px - c.x - pt.x * s; ty = py - c.y - pt.y * s; clamp(); apply();
    }

    // Перехват в начале цепочки: пока фото увеличено или идёт щипок, перелистывание не срабатывает
    box.addEventListener('touchstart', function (e) {
      if (e.target !== img) return;
      if (e.touches.length === 2) {
        var m = mid(e.touches[0], e.touches[1]), c = center();
        g = { type: 'pinch', d0: dist(e.touches[0], e.touches[1]), s0: s, pt: { x: (m.x - c.x - tx) / s, y: (m.y - c.y - ty) / s }, c: c };
        e.stopPropagation();
      } else if (e.touches.length === 1 && s > 1) {
        g = { type: 'pan', x0: e.touches[0].clientX, y0: e.touches[0].clientY, tx0: tx, ty0: ty, moved: false };
        e.stopPropagation();
      } else { g = null; }
    }, true);

    box.addEventListener('touchmove', function (e) {
      if (!g || e.target !== img) return;
      if (g.type === 'pinch' && e.touches.length === 2) {
        var m = mid(e.touches[0], e.touches[1]);
        s = Math.max(1, Math.min(getMax(), g.s0 * dist(e.touches[0], e.touches[1]) / g.d0));
        tx = m.x - g.c.x - g.pt.x * s; ty = m.y - g.c.y - g.pt.y * s; clamp(); apply();
        e.preventDefault(); e.stopPropagation();
      } else if (g.type === 'pan' && e.touches.length === 1) {
        var dx = e.touches[0].clientX - g.x0, dy = e.touches[0].clientY - g.y0;
        if (Math.abs(dx) + Math.abs(dy) > 4) g.moved = true;
        tx = g.tx0 + dx; ty = g.ty0 + dy; clamp(); apply();
        e.preventDefault(); e.stopPropagation();
      }
    }, { capture: true, passive: false });

    box.addEventListener('touchend', function (e) {
      if (e.target !== img) return;
      var wasZoomed = s > 1;
      if (g && (g.type === 'pinch' || (g.type === 'pan' && g.moved))) { if (s < 1.05) reset(); g = null; e.stopPropagation(); return; }
      // Двойное касание: приблизить или вернуть
      var t = e.changedTouches[0], now = Date.now();
      if (now - lastTap < 320 && Math.hypot(t.clientX - lastX, t.clientY - lastY) < 30) {
        if (wasZoomed) reset(); else zoomAt(t.clientX, t.clientY, Math.min(2.5, getMax()));
        lastTap = 0; e.stopPropagation(); e.preventDefault(); g = null; return;
      }
      lastTap = now; lastX = t.clientX; lastY = t.clientY;
      if (wasZoomed) e.stopPropagation();
      g = null;
    }, true);

    // Компьютер: двойной щелчок и колесо
    img.addEventListener('dblclick', function (e) { if (s > 1) reset(); else zoomAt(e.clientX, e.clientY, Math.min(2.5, getMax())); });
    img.addEventListener('wheel', function (e) {
      e.preventDefault();
      var ns = Math.max(1, Math.min(getMax(), s * (e.deltaY < 0 ? 1.2 : 1 / 1.2)));
      if (ns === 1) reset(); else zoomAt(e.clientX, e.clientY, ns);
    }, { passive: false });
    var drag = null;
    img.addEventListener('mousedown', function (e) { if (s > 1) { drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty }; e.preventDefault(); } });
    window.addEventListener('mousemove', function (e) { if (!drag) return; tx = drag.tx + e.clientX - drag.x; ty = drag.ty + e.clientY - drag.y; clamp(); apply(); });
    window.addEventListener('mouseup', function () { drag = null; });

    // Сброс при смене фото и при закрытии
    new MutationObserver(reset).observe(img, { attributes: true, attributeFilter: ['src'] });
    new MutationObserver(function () { if (!box.classList.contains('on')) reset(); }).observe(box, { attributes: true, attributeFilter: ['class'] });
  }

  function start() {
    var box = document.querySelector('.slb');
    if (box) { init(box); return; }
    var mo = new MutationObserver(function () { var b = document.querySelector('.slb'); if (b) { mo.disconnect(); init(b); } });
    mo.observe(document.body, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
