/* Подбор мебели: окно с вопросами. Демо-режим: заявка никуда не уходит. */
(function () {
  var MODELS = [['Лианга','lianga',65],['Юста','usta',90],['Фьюджи','fuji',60],['Котра','kotra',65],['Петра','petra',56],['Эйва','eyva',50],['Калипсо','kalipso',65],['Джаспер','jasper',55],['Пикарди','pikardi',55],['Фреда','freda',60],['Шаде','shade',58],['Маринара','marinara',55],['Астра','astra',65],['Симона','simona',65],['Натали','natali',55],['Эри','eri',58]].map(function (m) { return { t: m[0], img: 'media/cat/kuhni/' + m[1] + '/' + m[1] + '-2.jpg' }; });
  function plan(d) { return '<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="4" y="4" width="112" height="72" rx="6" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="2"/>' + d + '</svg>'; }
  var L = 'fill="currentColor"';
  var LAY = [
    { t: 'Прямая', svg: plan('<rect x="14" y="16" width="92" height="16" rx="3" ' + L + '/>') },
    { t: 'Угловая (слева)', svg: plan('<rect x="14" y="16" width="92" height="16" rx="3" ' + L + '/><rect x="14" y="16" width="16" height="52" rx="3" ' + L + '/>') },
    { t: 'Угловая (справа)', svg: plan('<rect x="14" y="16" width="92" height="16" rx="3" ' + L + '/><rect x="90" y="16" width="16" height="52" rx="3" ' + L + '/>') },
    { t: 'П-образная', svg: plan('<rect x="14" y="16" width="92" height="16" rx="3" ' + L + '/><rect x="14" y="16" width="16" height="52" rx="3" ' + L + '/><rect x="90" y="16" width="16" height="52" rx="3" ' + L + '/>') },
    { t: 'Двухлинейная', svg: plan('<rect x="14" y="14" width="92" height="14" rx="3" ' + L + '/><rect x="14" y="52" width="92" height="14" rx="3" ' + L + '/>') },
    { t: 'С островом', svg: plan('<rect x="14" y="12" width="92" height="14" rx="3" ' + L + '/><rect x="38" y="44" width="44" height="16" rx="4" ' + L + '/>') }
  ];
  var BASE_STEPS = [
    { k: 'style', q: 'Какой дизайн мебели вам нравится?', o: [{ t: 'Модерн', img: 'media/cat/kuhni/eyva/eyva-2.jpg', sub: 'Минимализм, чистые линии' }, { t: 'Неоклассика', img: 'media/cat/kuhni/lianga/lianga-2.jpg', sub: 'Современная классика' }, { t: 'Классика', img: 'media/cat/kuhni/astra/astra-2.jpg', sub: 'Массив дерева, резьба' }, 'Пока не знаю'], grid: true },
    { k: 'layout', q: 'Какая планировка вам подходит?', o: LAY, grid: true, plan: true },
    { k: 'size', q: 'Для расчёта нужны размеры помещения. Они у вас есть?', note: 'Достаточно примерных: длина стены, у которой будет размещена мебель, и высота потолков.', o: ['Есть проект, пришлю','Знаю размеры, скажу','Нужно вызвать замерщика'] },
    { k: 'facade', q: 'Из какого материала будет фасад?', note: 'Массив: долгий срок службы и натуральное дерево. Шпон: фактура дерева, бюджетнее массива. Пластик: прочность и простый уход. Эмаль: много цветов и влагостойкость.', o: ['Массив дерева','Шпон','Пластик','Эмаль','Не знаю, подскажет дизайнер'] },
    { k: 'top', q: 'Какую столешницу хотите?', o: ['Искусственный камень','Акрил','Кварцевый агломерат','Ламинированная ЛДСП (типа Egger)','Обсужу с дизайнером'] },
    { k: 'when', q: 'Когда планируется установка мебели?', o: ['Заканчиваем ремонт в этом месяце','Через 3 месяца','Через полгода','Хочу заменить старую мебель, чем быстрее, тем лучше','Пока сравниваю варианты'] },
    { k: 'salon', q: 'Какой салон к вам ближе всего?', o: ['Мебельный Континент (Варшавская)','Гранд Каньон (Шостаковича)','Василеостровский (Уральская)','Любой'] },
    { k: 'models', q: 'Какие модели вам понравились?', note: 'Можно выбрать несколько или пропустить.', multi: true, o: MODELS, skip: true, grid: true },
    { k: 'chat', q: 'Как удобнее общаться?', o: ['Telegram','WhatsApp','MAX','Электронная почта','Только звонки'] }
  ];
  var CATEGORY_MODELS = {
    'Кухня': MODELS,
    'Гардеробная': [{t:'Эйва',img:'media/cat/garderobnye/eyva-kyuray.jpg'},{t:'Котра',img:'media/cat/garderobnye/kotra-karameru.jpg'},{t:'Петра',img:'media/cat/garderobnye/petra-siena.jpg'}],
    'Гостиная': [['Модо','modo'],['Симона','simona'],['Джаспер','jasper'],['Фреда','freda'],['Пикарди','pikardi']].map(function(m){return {t:m[0],img:'media/cat/gostinye/'+m[1]+'.jpg'};})
  };
  var CAT_STEP = {k:'category',q:'Какую мебель хотите рассчитать?',o:['Кухня','Гардеробная','Гостиная']};
  var STEPS = [CAT_STEP], needsCategory = true;
  function stepsFor(category) {
    var list = BASE_STEPS.map(function(step){
      if(category!=='Кухня' && step.k==='style') return {k:'style',q:'Какой дизайн мебели вам нравится?',o:['Модерн','Неоклассика','Классика','Пока не знаю']};
      if(category==='Гардеробная' && step.k==='layout') return {k:'layout',q:'Какой вариант хранения вам подходит?',o:['Встроенная гардеробная','Отдельная гардеробная комната','Шкаф вдоль стены','Пока не знаю']};
      if(category==='Гостиная' && step.k==='layout') return {k:'layout',q:'Какая мебель вам нужна?',o:['ТВ-зона','Буфет или витрина','Система хранения','Комплект мебели','Обсужу с дизайнером']};
      if(step.k==='models') return Object.assign({},step,{o:CATEGORY_MODELS[category]||MODELS});
      return step;
    }).filter(function(step){return category==='Кухня'||step.k!=='top';});
    return needsCategory?[CAT_STEP].concat(list):list;
  }
  var ans = {}, i = 0, box, body, bar, pre, priorFocus = null, priorInert = [];
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function focusStep() {
    var title = $('h3', body);
    if (title) { title.tabIndex = -1; title.focus({preventScroll:true}); }
    else { var first = $('button:not([disabled]), input:not([disabled])', body); if (first) first.focus(); }
  }
  function dialogControls() {
    return Array.from(box.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(el) {
      return el.tabIndex >= 0 && el.getClientRects().length > 0 && !el.closest('[hidden]') && el.name !== 'website';
    });
  }
  function trapKey(e) {
    if (box.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var list = dialogControls();
    if (!list.length) { e.preventDefault(); focusStep(); return; }
    var a = document.activeElement, first = list[0], last = list[list.length-1];
    if (e.shiftKey && (a === first || !list.includes(a))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !list.includes(a))) { e.preventDefault(); first.focus(); }
  }
  function build() {
    box = document.createElement('div');
    box.className = 'qz'; box.hidden = true;
    box.innerHTML = '<div class="qz-box" role="dialog" aria-modal="true" aria-label="Подбор мебели">' +
      '<button class="qz-x" type="button" aria-label="Закрыть">&times;</button>' +
      '<div class="qz-top"><span class="qz-t">Рассчитать стоимость мебели</span><span class="qz-bar"><i></i></span></div>' +
      '<div class="qz-body"></div></div>';
    document.body.appendChild(box);
    body = $('.qz-body', box); bar = $('.qz-bar i', box);
    $('.qz-x', box).onclick = close;
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', trapKey);
  }
  var SALONS = { '1': 'Мебельный Континент (Варшавская)', '2': 'Гранд Каньон (Шостаковича)', '3': 'Василеостровский (Уральская)' };
  function open(pre, trigger) {
    if (!box) build();
    if (box.hidden) { priorFocus = trigger || document.activeElement; priorInert = Array.from(document.body.children).filter(function(el){return el!==box;}).map(function(el){var old=el.inert;el.inert=true;return [el,old];}); }
    ans = {}; i = 0; pre = pre || {};
    needsCategory = !pre.category;
    if (pre.category) {ans.category=pre.category; STEPS=stepsFor(pre.category);} else {STEPS=[CAT_STEP];}
    if (pre.model && (CATEGORY_MODELS[pre.category]||MODELS).some(function (m) { return m.t === pre.model; })) ans.models = [pre.model];
    if (pre.salon && SALONS[pre.salon]) ans.salon = SALONS[pre.salon]; box.hidden = false; document.documentElement.style.overflow = 'hidden'; start();
  }
  function close() { box.hidden = true; document.documentElement.style.overflow = ''; priorInert.forEach(function(pair){pair[0].inert=pair[1];}); priorInert=[]; if(priorFocus && priorFocus.isConnected && priorFocus.getClientRects().length){priorFocus.focus({preventScroll:true});} priorFocus=null; }
  function start() {
    bar.style.width = '0%';
    body.innerHTML = '<h3>Рассчитать стоимость мебели</h3><p>Ответьте на несколько вопросов, и дизайнер позвонит с расчётом и бесплатным дизайн-проектом.</p><button class="btn qz-go" type="button">Начать</button>';
    $('.qz-go', body).onclick = function () { i = 0; step(); };
    focusStep();
  }
  function step() {
    var s = STEPS[i]; bar.style.width = Math.round(i / (STEPS.length + 1) * 100) + '%';
    var h = '<p class="qz-n">' + (s.k==='category'?'Выбор категории':'Вопрос ' + (i + 1) + ' из ' + STEPS.length) + '</p><h3>' + esc(s.q) + '</h3>' + (s.note ? '<p class="qz-note">' + esc(s.note) + '</p>' : '') + '<div class="qz-opts' + (s.grid ? ' qz-grid' : '') + (s.plan ? ' qz-plans' : '') + '">';
    s.o.forEach(function (o) {
      var t = typeof o === 'string' ? o : o.t;
      h += '<button type="button" class="qz-o' + (o.img || o.svg ? ' qz-card' : '') + '" data-v="' + esc(t) + '">' +
        (o.img ? '<span class="qz-ph"><img src="' + o.img + '" alt="" decoding="async"></span>' : '') +
        (o.svg ? '<span class="qz-pl">' + o.svg + '</span>' : '') +
        '<span class="qz-tt">' + esc(t) + '</span>' + (o.sub && typeof o === 'object' ? '<span class="qz-sub">' + esc(o.sub) + '</span>' : '') + (o.img ? '<i class="qz-ck" aria-hidden="true"></i>' : '') + '</button>';
    });
    h += '</div><div class="qz-nav">' + (i ? '<button type="button" class="qz-back">Назад</button>' : '<span></span>') + (s.multi ? '<button type="button" class="btn qz-next">' + (s.skip ? 'Далее' : 'Далее') + '</button>' : '') + '</div>';
    body.innerHTML = h;
    focusStep();
    var sel = ans[s.k] || (s.multi ? [] : null);
    [].forEach.call(body.querySelectorAll('.qz-o'), function (b) {
      if (s.multi ? sel.indexOf(b.dataset.v) > -1 : sel === b.dataset.v) b.classList.add('on');
      b.onclick = function () {
        if (s.multi) { b.classList.toggle('on'); ans[s.k] = [].map.call(body.querySelectorAll('.qz-o.on'), function (x) { return x.dataset.v; }); }
        else { if(s.k==='category'){var retain=ans.salon; ans={category:b.dataset.v}; if(retain)ans.salon=retain; STEPS=stepsFor(b.dataset.v);} else {ans[s.k] = b.dataset.v;} next(); }
      };
    });
    var bk = $('.qz-back', body); if (bk) bk.onclick = function () { i--; step(); };
    var nx = $('.qz-next', body); if (nx) nx.onclick = next;
  }
  function go() { i++; if (i < STEPS.length) step(); else contact(); }
  function next() {
    var s = STEPS[i];
    if (s.k === 'size' && ans.size === 'Нужно вызвать замерщика') return measure();
    if (s.k === 'size' && (ans.size === 'Знаю размеры, скажу' || ans.size === 'Есть проект, пришлю')) return sizeDetail(ans.size === 'Знаю размеры, скажу');
    go();
  }
  function measure() {
    var t = new Date(); t.setDate(t.getDate() + 1);
    var min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    bar.style.width = '70%';
    body.innerHTML = '<h3>Запишем вас на замер</h3><p>Мастер приедет по вашему адресу и снимет размеры. День и время ориентировочные: администратор позвонит и подтвердит.</p>' +
      '<form class="qz-f" method="post" novalidate><p role="note" class="test-note">Тестовый режим. Введите только вымышленные сведения. Заявка не отправляется.</p><label>Имя<input name="name" autocomplete="name"></label><label>Телефон<input name="phone" type="tel" autocomplete="tel" placeholder="+7"></label>' +
      '<label>Адрес, куда приехать<input name="address" autocomplete="street-address" placeholder="Улица, дом, квартира"></label>' +
      '<label>Желаемая дата<input name="date" type="date" min="' + min + '"></label>' +
      '<label>Желаемое время<select name="time"><option value="">Любое время</option><option>10:00 - 13:00</option><option>13:00 - 16:00</option><option>16:00 - 19:00</option><option>После 19:00</option></select></label>' +
      '<input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
      '<label class="check"><input type="checkbox" name="agree"><span>Даю <a href="soglasie.html" target="_blank">согласие на обработку персональных данных</a></span></label><p class="test-policy">Подробнее: <a href="politika.html" target="_blank" rel="noopener">политика обработки персональных данных</a>.</p>' +
      '<p class="qz-st" aria-live="polite"></p><div class="qz-nav"><button type="button" class="qz-back">Назад</button><button class="btn" type="submit">Записаться на замер</button></div></form>';
    focusStep();
    var f = $('.qz-f', body), st = $('.qz-st', body);
    $('.qz-back', body).onclick = function () { step(); };
    f.addEventListener('submit', function (e) {
      e.preventDefault(); st.className = 'qz-st err';
      if (f.website.value) return;
      if (!f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 10) { st.textContent = 'Укажите имя и телефон.'; return; }
      if (f.address.value.trim().length < 5) { st.textContent = 'Укажите адрес, куда приехать на замер.'; return; }
      if (!f.date.value || f.date.value < min) { st.textContent = 'Выберите желаемую дату, начиная с завтрашнего дня.'; return; }
      if (!f.agree.checked) { st.textContent = 'Нужно согласие на обработку данных.'; return; }

      bar.style.width = '100%';
      body.innerHTML = '<h3>Спасибо!</h3><p>Демо-режим: запись на замер проверена, пока никуда не отправляется. В рабочей версии замерщик позвонит, чтобы подтвердить день и время.</p><button class="btn qz-go" type="button">Закрыть</button>';
      $('.qz-go', body).onclick = close;
      focusStep();
    });
  }
  function sizeDetail(withText) {
    bar.style.width = Math.round((i + .5) / (STEPS.length + 1) * 100) + '%';
    body.innerHTML = '<p class="qz-n">Вопрос ' + (i + 1) + ' из ' + STEPS.length + '</p><h3>' + (withText ? 'Укажите размеры помещения' : 'Приложите проект') + '</h3>' +
      '<p class="qz-note">' + (withText ? 'Длина стен, у которых будет размещена мебель, и высота потолков. Можно приблизительно.' : 'Эскиз, чертёж или проект дизайнера: фото, PDF или документ.') + '</p>' +
      '<form class="qz-f qz-sz" method="post" novalidate>' + (withText ? '<label>Размеры<textarea name="dims" rows="4" placeholder="Например: левая стена 3,2 м, правая 2,4 м, потолок 2,6 м"></textarea></label>' : '') +
      '<label>Файл (по желанию)<input type="file" disabled name="file" accept="image/*,.pdf,.doc,.docx,.dwg"></label>' +
      '<div class="qz-nav"><button type="button" class="qz-back">Назад</button><button type="submit" class="btn">Далее</button></div></form>';
    focusStep();
    var f = $('.qz-sz', body);
    $('.qz-back', body).onclick = function () { step(); };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.dims) ans.dims = f.dims.value.trim();
      if (f.file && f.file.files[0]) ans.file = f.file.files[0].name;
      go();
    });
  }
  function contact() {
    bar.style.width = '92%';
    body.innerHTML = '<h3>Все данные собраны. Как с вами связаться?</h3><p>Дизайнер позвонит, уточнит детали и пришлёт расчёт и дизайн-проект бесплатно.</p>' +
      '<form class="qz-f" method="post" novalidate><p role="note" class="test-note">Тестовый режим. Введите только вымышленные сведения. Заявка не отправляется.</p><label>Имя<input name="name" autocomplete="name"></label><label>Телефон<input name="phone" type="tel" autocomplete="tel" placeholder="+7"></label>' +
      '<input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
      '<label class="check"><input type="checkbox" name="agree"><span>Даю <a href="soglasie.html" target="_blank">согласие на обработку персональных данных</a></span></label><p class="test-policy">Подробнее: <a href="politika.html" target="_blank" rel="noopener">политика обработки персональных данных</a>.</p>' +
      '<p class="qz-st" aria-live="polite"></p><div class="qz-nav"><button type="button" class="qz-back">Назад</button><button class="btn" type="submit">Получить расчёт</button></div></form>';
    $('.qz-back', body).onclick = function () { i = STEPS.length - 1; step(); };
    focusStep();
    var f = $('.qz-f', body), st = $('.qz-st', body);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); st.className = 'qz-st err';
      if (f.website.value) return;
      if (!f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 10) { st.textContent = 'Укажите имя и телефон.'; return; }
      if (!f.agree.checked) { st.textContent = 'Нужно согласие на обработку данных.'; return; }
      var data = { name: f.name.value.trim(), phone: f.phone.value.trim(), answers: ans };

      bar.style.width = '100%';
      body.innerHTML = '<h3>Спасибо!</h3><p>Демо-режим: ответы проверены, пока никуда не отправляются. В рабочей версии дизайнер салона позвонит и пришлёт расчёт.</p><button class="btn qz-go" type="button">Закрыть</button>';
      $('.qz-go', body).onclick = close;
      focusStep();
    });
  }
  window.openQuiz = open;
  function fromTopic(t) { var m = /^(Кухня|Гардеробная|Гостиная)\s+(.+)$/.exec(t||''); return m?{category:m[1],model:m[2]}:{}; }
  var qt = new URLSearchParams(location.search).get('topic');
  if (qt || location.hash === '#request') window.addEventListener('load', function () { open(fromTopic(qt)); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-quiz], a.mbar, a[href="#request"], a[href="index.html#request"], [data-topic], [data-salon]');
    if (!a || /^(mailto:|tel:)/i.test(a.getAttribute('href') || '')) return;
    e.preventDefault();
    open(Object.assign(fromTopic(a.dataset && a.dataset.topic),{salon:a.dataset && a.dataset.salon}), a);
  });
})();
