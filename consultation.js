/* Consultation: one accessible dialog for all consultation buttons. Demo only. */
(function(){
  var dialog=document.createElement('dialog');
  dialog.id='consultation';dialog.className='consult-dialog form-block';dialog.setAttribute('aria-labelledby','consult-heading');
  dialog.innerHTML="<div class=\"consult-inner\"><button type=\"button\" class=\"consult-close\" aria-label=\"Закрыть\">&times;</button>\n    <h2 id=\"consult-heading\">Запись на консультацию</h2>\n    <p>Выберите удобный салон, и с вами свяжется консультант.</p>\n    <form id=\"consultationForm\" method=\"post\" novalidate>\n      <p role=\"note\" class=\"test-note\">Тестовый режим. Используйте только вымышленные сведения. Заявка не отправляется.</p>\n      <label>Имя<input name=\"name\" required autocomplete=\"name\"></label>\n      <label>Телефон<input name=\"phone\" type=\"tel\" required autocomplete=\"tel\" placeholder=\"+7\"></label>\n      <label>В какой салон вам удобно подъехать?\n        <select name=\"salon\" required>\n          <option value=\"\">Выберите салон</option>\n          <option value=\"mk\">Мебельный Континент</option>\n          <option value=\"gk\">Гранд Каньон</option>\n          <option value=\"vo\">Василеостровский</option>\n        </select>\n      </label>\n      <label class=\"check\"><input type=\"checkbox\" name=\"agree\" required><span>Даю <a href=\"soglasie.html\" target=\"_blank\" rel=\"noopener\">согласие на обработку персональных данных</a></span></label>\n      <p class=\"test-policy\">Подробнее: <a href=\"politika.html\" target=\"_blank\" rel=\"noopener\">политика обработки персональных данных</a>.</p>\n      <input type=\"text\" name=\"website\" class=\"hp\" tabindex=\"-1\" autocomplete=\"off\" aria-hidden=\"true\">\n      <button class=\"btn magnetic\" type=\"submit\">Записаться на консультацию</button>\n      <p id=\"cstatus\" role=\"status\" aria-live=\"polite\"></p>\n    </form>\n  </div>";
  document.body.appendChild(dialog);
  var f=dialog.querySelector('form'),st=dialog.querySelector('#cstatus'),prior=null,priorOverflow='';
  var description=dialog.querySelector('.consult-inner > p');
  var heading=dialog.querySelector('#consult-heading'),normalTitle=heading.textContent,normalDescription=description.textContent,submit=f.querySelector('button[type=submit]'),normalSubmit=submit.textContent;
  function nightCall(now){var hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',hourCycle:'h23'}).format(now));return hour>=21||hour<10;}
  function open(trigger,night){if(dialog.open)return;prior=trigger;f.reset();st.textContent='';st.className='';heading.textContent=night?'Заказать обратный звонок':normalTitle;submit.textContent=night?'Оставить заявку':normalSubmit;description.textContent=night?'Сейчас мы не принимаем звонки. Оставьте заявку, и мы свяжемся с вами утром, с 10:00 по Москве.':normalDescription;if(night){var card=trigger.closest('.fl'),mail=card&&card.querySelector('[data-gs-email]'),salon=mail&&({'geosideal.mk@gmail.com':'mk','geosideal.gk@gmail.com':'gk','geosideal.vo@gmail.com':'vo'})[mail.dataset.gsEmail];if(salon)f.elements.namedItem('salon').value=salon;}priorOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';f.elements.namedItem('name').focus();}
  dialog.querySelector('.consult-close').addEventListener('click',function(){dialog.close();});
  dialog.addEventListener('click',function(e){if(e.target!==dialog)return;var r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener('close',function(){document.body.style.overflow=priorOverflow;if(prior&&prior.isConnected)prior.focus();prior=null;});
  document.addEventListener('click',function(e){var phone=e.target.closest('a[href="tel:+79062677135"]');if(phone&&nightCall(new Date())){e.preventDefault();e.stopImmediatePropagation();open(phone,true);return;}var a=e.target.closest('a[href$="#consultation"]');if(!a)return;e.preventDefault();open(a,false);},true);
  function bad(m){st.className='err';st.textContent=m;}
  f.addEventListener('submit',function(e){e.preventDefault();st.className='';st.textContent='';var v=f.elements;
    if(v.namedItem('website').value)return;
    if(!v.namedItem('name').value.trim()||v.namedItem('phone').value.replace(/\D/g,'').length<10)return bad('Укажите имя и телефон.');
    if(!['mk','gk','vo'].includes(v.namedItem('salon').value))return bad('Выберите удобный салон.');
    if(!v.namedItem('agree').checked)return bad('Нужно согласие на обработку данных.');
    st.className='ok';st.textContent='Демо-режим: запись проверена, пока никуда не отправляется.';
  });
})();

/* Desktop visitors can reveal the callback number; phones keep native dialing. */
(function(){
  var d=document.createElement('dialog');d.className='consult-dialog form-block gs-phone-dialog';d.id='gs-phone-dialog';d.setAttribute('aria-labelledby','gs-phone-title');
  d.innerHTML='<div class="consult-inner"><button type="button" class="consult-close" aria-label="Закрыть">&times;</button><h2 id="gs-phone-title">Единая запись</h2><p>Позвоните нам по номеру:</p><span class="gs-phone-number">+7 (906) 267-71-35</span></div>';
  document.body.appendChild(d); var prior=null,overflow='';
  function desktop(){return matchMedia('(hover: hover) and (pointer: fine)').matches;}
  document.addEventListener('click',function(e){var a=e.target.closest('a[href^="tel:"]');if(!a||a.hasAttribute('data-direct-dial')||a.getAttribute('href')!=='tel:+79062677135'||!desktop())return;e.preventDefault();e.stopImmediatePropagation();if(d.open)return;prior=a;overflow=document.body.style.overflow;d.showModal();document.body.style.overflow='hidden';d.querySelector('.consult-close').focus();},true);
  d.querySelector('.consult-close').onclick=function(){d.close();};
  d.addEventListener('click',function(e){if(e.target!==d)return;var r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});
  d.addEventListener('close',function(){document.body.style.overflow=overflow;if(prior&&prior.isConnected)prior.focus();prior=null;});
})();
/* Ask first before opening Gmail; keep an accessible copy-address option. */
(function(){
  var d=document.createElement('dialog'); d.id='gs-email-dialog';d.className='consult-dialog form-block gs-email-dialog';d.setAttribute('aria-labelledby','gs-email-title');
  d.innerHTML='<div class="consult-inner"><button type="button" class="consult-close" aria-label="Закрыть">&times;</button><h2 id="gs-email-title">Написать в салон</h2><p>Открыть новое письмо в Gmail?</p><p class="gs-email-address"></p><p class="gs-email-copyto">Копия: geosideal.zakaz@gmail.com</p><div class="gs-email-actions"><a class="btn" target="_blank" rel="noopener noreferrer">Открыть Gmail</a><button type="button" class="btn ghost-dark gs-email-copy">Скопировать адрес</button></div><p role="status" class="gs-email-status" aria-live="polite"></p></div>';
  document.body.appendChild(d); var prior=null,overflow='',address='',st=d.querySelector('.gs-email-status');
  document.addEventListener('click',function(e){var a=e.target.closest('a[data-gs-email]');if(!a)return;e.preventDefault();if(d.open)return;prior=a;overflow=document.body.style.overflow;address=a.dataset.gsEmail;d.querySelector('#gs-email-title').textContent=a.dataset.gsEmailName;d.querySelector('.gs-email-address').textContent=address;d.querySelector('.gs-email-actions a').href=a.href;st.textContent='';d.showModal();document.body.style.overflow='hidden';
  });
  d.querySelector('.consult-close').onclick=function(){d.close();};
  d.addEventListener('click',function(e){if(e.target!==d)return;var r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});
  d.addEventListener('close',function(){document.body.style.overflow=overflow;if(prior&&prior.isConnected)prior.focus();prior=null;});
  d.querySelector('.gs-email-copy').onclick=async function(){try{await navigator.clipboard.writeText(address);st.textContent='Адрес скопирован.';}catch(err){st.textContent='Выделите адрес и скопируйте вручную.';}};
})();