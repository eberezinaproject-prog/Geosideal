(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Заголовок: слова выезжают по очереди
  $$('.split').forEach(function (h) {
    h.innerHTML = h.dataset.text.split(' ').map(function (w, i) {
      return '<span class="w"><span style="--i:' + i + '">' + w + '</span></span>';
    }).join(' ');
  });

  // Видео: если файла нет, остаётся анимированный фон
  var v = $('#heroVideo'), hero = $('#hero');
  if (v && hero) {
    v.addEventListener('error', function () { v.style.display = 'none'; }, true);
    v.addEventListener('loadeddata', function () { hero.classList.add('has-video'); });
    if (reduce || (navigator.connection && navigator.connection.saveData)) { v.pause(); v.removeAttribute('autoplay'); }
  }

  // Видео модели: если файла нет, остаётся заглушка
  var mv = $('#modelVideo');
  if (mv) {
    mv.querySelector('source').addEventListener('error', function () { mv.remove(); });
    mv.addEventListener('loadeddata', function () { mv.parentNode.classList.add('has-video'); });
    if (reduce || (navigator.connection && navigator.connection.saveData)) { mv.pause(); mv.removeAttribute('autoplay'); }
  }

  // Иконки в шапке: свет следует за курсором, кнопка слегка тянется к нему
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.ico').forEach(function (a) {
      a.addEventListener('mousemove', function (e) {
        var r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        a.style.setProperty('--mx', x + 'px'); a.style.setProperty('--my', y + 'px');
        a.style.setProperty('--tx', ((x - r.width / 2) * .22) + 'px'); a.style.setProperty('--ty', ((y - r.height / 2) * .22) + 'px');
      });
      a.addEventListener('mouseleave', function () {
        a.style.setProperty('--tx', '0px'); a.style.setProperty('--ty', '0px'); a.style.setProperty('--mx', '50%'); a.style.setProperty('--my', '50%');
      });
    });
  }
  // Ёлка в углу шапки играет один раз; при наведении на логотип проигрывается снова
  var la = $('#logoAnim'), lg = $('.logo');
  if (la && lg) lg.addEventListener('mouseenter', function () { try { la.contentWindow.postMessage('replay', '*'); } catch (e) {} });
  // Логотип на главной: плавно наверх, к первому экрану (шапка закреплена, поэтому обычная ссылка #top не работала)
  if (lg) lg.addEventListener('click', function (ev) {
    if (lg.getAttribute('href') !== '#top') return;
    ev.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' });
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });

  // Сообщение о cookie: выбор запоминается; счётчик посещений подключим только после «Принять»
  var ck = $('#cookie');
  document.querySelectorAll('[data-cookie-settings]').forEach(function (a) { a.addEventListener('click', function (e) { if (!ck) return; e.preventDefault(); ck.hidden = false; var b = $('#cookieOk'); if (b) b.focus(); }); });
  try {
    if (ck && !localStorage.getItem('gs_cookie')) ck.hidden = false;
    var setCk = function (v) { localStorage.setItem('gs_cookie', v); ck.hidden = true; };
    $('#cookieOk').addEventListener('click', function () { setCk('all'); });
    $('#cookieNo').addEventListener('click', function () { setCk('necessary'); });
  } catch (e) { if (ck) ck.hidden = false; }

  // Появление блоков при прокрутке
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15 });
  $$('.reveal').forEach(function (e) { io.observe(e); });

  // Счётчики цифр
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var end = +e.target.dataset.count, plus = e.target.dataset.plus, t0 = performance.now();
      (function tick(t) {
        var p = Math.min(1, (t - t0) / 1400), k = 1 - Math.pow(1 - p, 3);
        e.target.textContent = Math.round(end * k) + (p === 1 && plus ? '+' : '');
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
      setTimeout(function () { e.target.textContent = end + (plus ? '+' : ''); }, 1600);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(function (e) { cio.observe(e); });

  // Шапка: тёмная после прокрутки, прячется при движении вниз; кнопка внизу на телефоне
  var top = $('#top'), mbar = $('.mbar'), lastY = 0, steps = $('#steps');
  function onScroll() {
    var y = scrollY;
    top.classList.toggle('solid', y > 60);
    top.classList.toggle('hide', y > lastY && y > 400 && !$('#nav').classList.contains('open'));
    lastY = y;
    mbar.classList.toggle('show', y > innerHeight * .8 && !isNear('#request'));
    // линия прогресса шагов
    var r = steps.getBoundingClientRect(), p = (innerHeight * .6 - r.top) / r.height;
    steps.style.setProperty('--p', Math.max(0, Math.min(1, p)));
  }
  function isNear(sel) { var r = $(sel).getBoundingClientRect(); return r.top < innerHeight * .8 && r.bottom > 0; }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Меню на телефоне
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () { burger.classList.toggle('open'); nav.classList.toggle('open'); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { burger.classList.remove('open'); nav.classList.remove('open'); }); });

  // Наклон карточек и «магнитные» кнопки (только мышь)
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.tilt').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(900px) rotateY(' + x * 7 + 'deg) rotateX(' + -y * 7 + 'deg)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });

  }

  // Лента проектов: перетаскивание мышью
  var rail = $('#rail'), down = false, sx = 0, sl = 0;
  rail.addEventListener('mousedown', function (e) { down = true; sx = e.pageX; sl = rail.scrollLeft; rail.classList.add('drag'); });
  addEventListener('mouseup', function () { down = false; rail.classList.remove('drag'); });
  rail.addEventListener('mousemove', function (e) { if (down) { e.preventDefault(); rail.scrollLeft = sl - (e.pageX - sx); } });

  // Отзывы: листаются сами, можно нажать на точки
  var qs = $$('#quotes blockquote'), dots = $$('#dots i'), cur = 0, timer;
  function show(i) {
    cur = (i + qs.length) % qs.length;
    qs.forEach(function (q, n) { q.classList.toggle('on', n === cur); });
    dots.forEach(function (d, n) { d.classList.toggle('on', n === cur); });
  }
  function auto() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(cur + 1); }, 6000); }
  dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); auto(); }); });
  if (qs.length) auto();

  // Кнопки «Хочу такую же» и «Записаться в салон» подставляют данные в форму
  var form = $('#lead');
  $$('[data-topic]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!form) return; var t = a.dataset.topic, sel = form.topic;
      if (![].some.call(sel.options, function (o) { return o.text === t; })) sel.add(new Option(t, t));
      sel.value = t;
    });
  });
  // Переход со страницы каталога: index.html?topic=Кухня Юста#request
  var qt = new URLSearchParams(location.search).get('topic');
  if (qt && form) { var sl = form.topic; if (![].some.call(sl.options, function (o) { return o.text === qt; })) sl.add(new Option(qt, qt)); sl.value = qt; }
  // Модель, выбранная на странице каталога, отмечается среди «понравившихся»; можно добавить ещё
  if (qt && form) { var mm = qt.replace(/^Кухня\s+/, ''); [].forEach.call(form.querySelectorAll('input[name="models"]'), function (c) { if (c.value === mm) c.checked = true; }); }
  // Скидка на первом экране крутится барабаном до нужной цифры
  $$('.offer.first .deal-num b').forEach(function (el) {
    var txt = el.textContent.trim(); if (!/^\d+$/.test(txt)) return;
    el.setAttribute('aria-label', txt); el.textContent = '';
    txt.split('').forEach(function (d, k) {
      var n = +d, laps = 2 + k, col = document.createElement('span'), box = document.createElement('span');
      box.className = 'dg'; col.className = 'dg-col'; col.setAttribute('aria-hidden', 'true');
      var h = ''; for (var i = 0; i <= laps * 10 + n; i++) h += '<i>' + (i % 10) + '</i>';
      col.innerHTML = h; box.appendChild(col); el.appendChild(box);
      setTimeout(function () { col.style.transform = 'translateY(-' + (laps * 10 + n) + 'em)'; }, 500 + k * 150);
    });
  });

  $$('[data-salon]').forEach(function (a) { a.addEventListener('click', function () { if (form) form.salon.value = a.dataset.salon; }); });

  // В тестовом режиме не собираются рекламные идентификаторы или источники.
  try { sessionStorage.removeItem('gs_src'); } catch (e) {}
  function getSrc() { return {}; }

  // Заявка. Пока это показ: никуда не отправляется.
  var status = $('#status');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    status.className = ''; status.textContent = '';
    if (form.website.value) return;
    var digits = form.phone.value.replace(/\D/g, '');
    if (!form.name.value.trim() || digits.length < 10) { status.className = 'err'; status.textContent = 'Укажите имя и телефон.'; return; }
    if (!form.agree.checked) { status.className = 'err'; status.textContent = 'Нужно согласие на обработку данных.'; return; }
    var data = new FormData(form); data.delete('website');
    data.append('source', JSON.stringify(getSrc())); data.append('page', location.href); data.append('time', new Date().toISOString());

    status.className = 'ok';
    status.textContent = 'Демо-режим: заявка проверена, пока никуда не отправляется.';
  });
})();

/* Запись на замер: имя, телефон, адрес, желаемая дата и время. Пока демо: никуда не отправляется. */
(function () {
  var f = document.getElementById('measureForm'); if (!f) return;
  var st = document.getElementById('mstatus');
  var t = new Date(); t.setDate(t.getDate() + 1);
  f.date.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  function bad(m) { st.className = 'err'; st.textContent = m; }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault(); st.className = ''; st.textContent = '';
    if (f.website.value) return;
    if (!f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 10) return bad('Укажите имя и телефон.');
    if (f.address.value.trim().length < 5) return bad('Укажите адрес, куда приехать на замер.');
    if (!f.date.value || f.date.value < f.date.min) return bad('Выберите желаемую дату, начиная с завтрашнего дня.');
    if (!f.agree.checked) return bad('Нужно согласие на обработку данных.');
    var d = new FormData(f); d.delete('website'); d.append('kind', 'замер'); d.append('page', location.href); d.append('time', new Date().toISOString());

    st.className = 'ok'; st.textContent = 'Демо-режим: запись проверена, пока никуда не отправляется.';
  });
})();

/* Просмотр фото: салоны (нажатие на карточку) и папка реализованных проектов */
(function () {
  var box = document.createElement('div');
  box.className = 'slb';
  box.innerHTML = '<div class="slb-top"><span class="slb-t"></span><span class="slb-c"></span><button class="slb-x" aria-label="Закрыть">&times;</button></div><img class="slb-img" alt=""><div class="slb-bot"><p class="slb-cap"></p><a class="slb-want" href="#request">Хочу такую же</a></div><div class="slb-th"></div><button class="slb-p" aria-label="Предыдущее фото">&#8249;</button><button class="slb-n" aria-label="Следующее фото">&#8250;</button>';
  document.body.appendChild(box);
  var img = box.querySelector('.slb-img'), cap = box.querySelector('.slb-cap'), cnt = box.querySelector('.slb-c'), ttl = box.querySelector('.slb-t'), want = box.querySelector('.slb-want'), th = box.querySelector('.slb-th');
  var list = [], k = 0;
  function show(n) {
    k = (n + list.length) % list.length; var it = list[k];
    img.src = it.full; img.alt = it.cap; cap.textContent = it.cap; cnt.textContent = (k + 1) + ' / ' + list.length;
    want.style.display = it.topic ? '' : 'none'; want.dataset.topic = it.topic || '';
    [].forEach.call(th.children, function (t, j) { t.classList.toggle('on', j === k); if (j === k) t.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  }
  function openList(items, title) {
    list = items; if (!list.length) return; ttl.textContent = title;
    th.innerHTML = ''; list.forEach(function (it, j) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Фото ' + (j + 1)); b.innerHTML = '<img src="' + it.thumb + '" alt="">'; b.onclick = function () { show(j); }; th.appendChild(b); });
    box.classList.add('on'); document.body.style.overflow = 'hidden'; show(0);
  }
  function close() { box.classList.remove('on'); document.body.style.overflow = ''; }
  function fromImgs(imgs, strip) { return [].map.call(imgs, function (im) { return { full: im.dataset.full || im.getAttribute('src'), thumb: im.getAttribute('src'), cap: strip ? im.alt.replace(strip, '') : im.alt }; }); }

  // Салоны
  document.querySelectorAll('.flagships .fl').forEach(function (c) {
    var ph = c.querySelector('.fl-ph'), h = c.querySelector('h3');
    if (!ph || !ph.querySelector('img')) return;
    c.classList.add('fl-open');
    c.setAttribute('role', 'button'); c.tabIndex = 0; c.setAttribute('aria-label', 'Смотреть фото салона ' + h.textContent);
    function go() { openList(fromImgs(ph.querySelectorAll('img'), / в салоне$/), h.textContent); }
    c.addEventListener('click', function (e) { if (e.target.closest('a')) return; go(); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === c) go(); });
  });

  // Папка реализованных проектов
  var fold = document.getElementById('pfold');
  if (fold) fold.addEventListener('click', function () {
    var items = [].map.call(document.querySelectorAll('#rail .proj'), function (p) {
      var im = p.querySelector('img'), a = p.querySelector('[data-topic]');
      return { full: im.dataset.full || im.getAttribute('src'), thumb: im.getAttribute('src'), cap: p.querySelector('h3').textContent, topic: '' };
    });
    openList(items, 'Реализованные проекты');
  });

  // «Хочу такую же» внутри просмотра: подставить тему в форму и перейти к ней
  want.addEventListener('click', function () {
    var form = document.getElementById('lead'), t = want.dataset.topic;
    if (form && form.topic && t) { var sel = form.topic; if (![].some.call(sel.options, function (o) { return o.text === t; })) sel.add(new Option(t, t)); sel.value = t; }
    close();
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

/* Ролики грузятся, только когда до них долистали; вне экрана стоят на паузе */
(function () {
  var vids = document.querySelectorAll('video[data-lazy]');
  if (!vids.length) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  function load(v) {
    if (v.dataset.loaded) return; v.dataset.loaded = '1';
    v.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.dataset.src; });
    v.preload = 'auto'; v.load();
  }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!('IntersectionObserver' in window)) { vids.forEach(function (v) { load(v); if (!calm) play(v); }); return; }
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { load(e.target); near.unobserve(e.target); } });
  }, { rootMargin: '600px 0px' });
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (calm) return; if (e.isIntersecting) { load(e.target); play(e.target); } else e.target.pause(); });
  }, { threshold: 0.15 });
  vids.forEach(function (v) { near.observe(v); seen.observe(v); });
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

/* Вопросы: смена фото в галереях */
(function(){document.querySelectorAll('[data-faq-gal]').forEach(function(g){var im=g.querySelectorAll('img');if(im.length<2)return;var i=0;setInterval(function(){if(!g.closest('details[open]'))return;im[i].classList.remove('on');i=(i+1)%im.length;im[i].classList.add('on');},3000);});})();


/* Measure form is presented only on request, never in the main page flow. */
(function(){
 var dialog=document.getElementById('measure-dialog');if(!dialog)return;var form=dialog.querySelector('form'),prior=null,overflow='';
 function open(trigger){if(dialog.open)return;prior=trigger;overflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';form.elements.namedItem('name').focus();}
 document.querySelectorAll('[data-measure-open],a.gs-hero-measure').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();open(a);});});
 dialog.querySelector('.consult-close').addEventListener('click',function(){dialog.close();});
 dialog.addEventListener('close',function(){document.body.style.overflow=overflow;if(prior&&prior.isConnected)prior.focus();prior=null;});
 dialog.addEventListener('click',function(e){if(e.target!==dialog)return;var r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
})();
