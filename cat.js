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
    if (!pf.name.value.trim()) miss.push('имя');
    if (pf.phone.value.replace(/\D/g, '').length < 10) miss.push('телефон');
    if (!pf.studio.value.trim()) miss.push('студия или компания');
    if (!pf.portfolio.value.trim()) miss.push('портфолио или сайт');
    if (!pf.diploma.files.length) miss.push('диплом');
    if (!pf.requisites.files.length) miss.push('реквизиты');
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
