// Страницы разделов каталога: шапка, меню на телефоне, появление карточек, cookie
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var top = $('#top'), lastY = 0;
  function onScroll() {
    var y = scrollY;
    top.classList.add('solid');
    top.classList.toggle('hide', y > lastY && y > 400 && !$('#nav').classList.contains('open'));
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () { burger.classList.toggle('open'); nav.classList.toggle('open'); });

  var la = $('#logoAnim'), lg = $('.logo');
  if (la && lg) lg.addEventListener('mouseenter', function () { try { la.contentWindow.postMessage('replay', '*'); } catch (e) {} });

  // Анкета дизайнера. Пока это показ: никуда не отправляется.
  var pf = $('#partnerForm');
  if (pf) pf.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var st = $('#status'); st.className = ''; st.textContent = '';
    if (pf.website.value) return;
    var miss = [];
    if (pf.name.value.trim().split(/\s+/).filter(Boolean).length < 2) miss.push('имя и фамилия');
    if (pf.phone.value.replace(/\D/g, '').length < 10) miss.push('телефон');
    if (!pf.email.value.trim() || !pf.email.checkValidity()) miss.push('электронная почта');
    if (pf.portfolio.value.trim() && !pf.portfolio.checkValidity()) miss.push('корректная ссылка на портфолио');
    if (miss.length) { st.className = 'err'; st.textContent = 'Заполните: ' + miss.join(', ') + '.'; return; }
    if (!pf.agree.checked) { st.className = 'err'; st.textContent = 'Нужно согласие на обработку данных.'; return; }
    st.className = 'ok'; st.textContent = 'Демо-режим: анкета проверена, пока никуда не отправляется.';
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .1 });
    $$('.reveal').forEach(function (e) { io.observe(e); });
  } else { $$('.reveal').forEach(function (e) { e.classList.add('in'); }); }

  // Кухни: сначала три стиля, по нажатию модели выбранного стиля (#modern / #neo / #classic)
  var fb = $$('.cp-filter a'), styles = $('#styles'), models = $('#models'), filt = $('.cp-filter');
  function showStyle() {
    var f = location.hash.slice(1);
    if (!fb.some(function (x) { return x.dataset.f === f; })) f = '';
    styles.hidden = !!f; filt.hidden = !f; models.hidden = !f;
    fb.forEach(function (x) { x.classList.toggle('on', x.dataset.f === f); });
    $$('.cp-card[data-style]').forEach(function (c) {
      var show = c.dataset.style.split(' ').indexOf(f) > -1;
      c.classList.toggle('off', !show); if (show) c.classList.add('in');
    });
  }
  if (styles && models) {
    addEventListener('hashchange', function () { showStyle(); scrollTo({ top: 0, behavior: 'instant' }); });
    showStyle();
  }

  var ck = $('#cookie');
  document.querySelectorAll('[data-cookie-settings]').forEach(function (a) { a.addEventListener('click', function (e) { if (!ck) return; e.preventDefault(); ck.hidden = false; var b = $('#cookieOk'); if (b) b.focus(); }); });
  try {
    if (ck && !localStorage.getItem('gs_cookie')) ck.hidden = false;
    var setCk = function (v) { localStorage.setItem('gs_cookie', v); ck.hidden = true; };
    $('#cookieOk').addEventListener('click', function () { setCk('all'); });
    $('#cookieNo').addEventListener('click', function () { setCk('necessary'); });
  } catch (e) {}
})();

// Кнопки на странице дизайнерам: свет следует за курсором, кнопка слегка тянется к нему
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover:hover)').matches) return;
  document.querySelectorAll('.btn').forEach(function (a) {
    if (a.dataset.glow) return; a.dataset.glow = '1';
    a.addEventListener('mousemove', function (e) {
      var r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      a.style.setProperty('--mx', x + 'px'); a.style.setProperty('--my', y + 'px');
      a.style.setProperty('--tx', ((x - r.width / 2) * .22) + 'px'); a.style.setProperty('--ty', ((y - r.height / 2) * .22) + 'px');
    });
    a.addEventListener('mouseleave', function () {
      a.style.setProperty('--tx', '0px'); a.style.setProperty('--ty', '0px'); a.style.setProperty('--mx', '50%'); a.style.setProperty('--my', '50%');
    });
  });
})();

// Анкета партнёра: скрыта, открывается по кнопке «Стать партнёром»
(function () {
  var sec = document.getElementById('partner');
  if (!sec) return;
  function open(scroll) {
    if (sec.classList.contains('pf-closed')) {
      sec.classList.remove('pf-closed'); sec.classList.add('pf-opening');
      sec.querySelectorAll('.reveal').forEach(function (e) { e.classList.add('in'); });
    }
    if (scroll) {
      var top = sec.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }
  document.querySelectorAll('a[href="#partner"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(true); });
  });
  if (location.hash === '#partner') setTimeout(function () { open(true); }, 50);
})();

/* Меню на телефоне: открывается сразу под шапкой, не заходит под ряд значков */
(function () {
  var burger = document.getElementById('burger'), nav = document.getElementById('nav'), top = document.querySelector('header.top');
  if (!burger || !nav || !top) return;
  function place() { nav.style.top = Math.round(top.getBoundingClientRect().bottom) + 'px'; }
  burger.addEventListener('click', function () { place(); var t0 = Date.now(); (function loop() { place(); if (Date.now() - t0 < 700) requestAnimationFrame(loop); })(); });
  top.addEventListener('transitionend', place);
  window.addEventListener('resize', place);
  window.addEventListener('scroll', function () { if (nav.classList.contains('open')) place(); }, { passive: true });
  place();
})();

// Просмотр фото модели: нажатие на карточку с data-gal
(function () {
  var cards = document.querySelectorAll('.cp-card[data-gal]');
  if (!cards.length) return;
  var box = document.createElement('div');
  box.className = 'slb';
  box.innerHTML = '<div class="slb-top"><span class="slb-t"></span><span class="slb-c"></span><button class="slb-x" aria-label="Закрыть">&times;</button></div><img class="slb-img" alt=""><div class="slb-bot"><a class="slb-want" href="index.html#request">Узнать цену</a></div><div class="slb-th"></div><button class="slb-p" aria-label="Предыдущее фото">&#8249;</button><button class="slb-n" aria-label="Следующее фото">&#8250;</button>';
  document.body.appendChild(box);
  var img = box.querySelector('.slb-img'), cnt = box.querySelector('.slb-c'), ttl = box.querySelector('.slb-t'), want = box.querySelector('.slb-want'), th = box.querySelector('.slb-th');
  var list = [], k = 0;
  function show(n) {
    k = (n + list.length) % list.length;
    img.src = list[k].full; img.alt = ttl.textContent; cnt.textContent = (k + 1) + ' / ' + list.length;
    [].forEach.call(th.children, function (t, j) { t.classList.toggle('on', j === k); if (j === k) t.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  }
  function close() { box.classList.remove('on'); document.body.style.overflow = ''; }
  function open(card) {
    var base = card.dataset.gal, n = +card.dataset.n, a = card.querySelector('a.btn');
    list = []; for (var i = 1; i <= n; i++) list.push({ thumb: base + i + '.jpg', full: base + i + '-full.jpg' });
    ttl.textContent = card.querySelector('h2').textContent;
    want.href = a ? a.getAttribute('href') : 'index.html#request';
    th.innerHTML = '';
    list.forEach(function (it, j) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Фото ' + (j + 1)); b.innerHTML = '<img src="' + it.thumb + '" alt="">'; b.onclick = function () { show(j); }; th.appendChild(b); });
    box.classList.add('on'); document.body.style.overflow = 'hidden'; show(0);
  }
  [].forEach.call(cards, function (c) {
    var ph = c.querySelector('.cp-ph');
    ph.addEventListener('click', function () { open(c); });
    ph.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(c); });
  });
  box.querySelector('.slb-x').onclick = close;
  box.querySelector('.slb-p').onclick = function () { show(k - 1); };
  box.querySelector('.slb-n').onclick = function () { show(k + 1); };
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) { if (!box.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(k - 1); if (e.key === 'ArrowRight') show(k + 1); });
  var x0 = null;
  img.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  img.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) show(k + (d < 0 ? 1 : -1)); x0 = null; });
})();
