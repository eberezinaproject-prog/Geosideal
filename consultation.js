/* Consultation: one accessible dialog for all consultation buttons. Demo only. */
(function(){
  var dialog=document.createElement('dialog');
  dialog.id='consultation';dialog.className='consult-dialog form-block';dialog.setAttribute('aria-labelledby','consult-heading');
  dialog.innerHTML="<div class=\"consult-inner\"><button type=\"button\" class=\"consult-close\" aria-label=\"Закрыть\">&times;</button>\n    <h2 id=\"consult-heading\">Запись на консультацию</h2>\n    <p>Выберите удобный салон, и с вами свяжется консультант.</p>\n    <form id=\"consultationForm\" method=\"post\" novalidate>\n      <p role=\"note\" class=\"test-note\">Тестовый режим. Используйте только вымышленные сведения. Заявка не отправляется.</p>\n      <label>Имя<input name=\"name\" required autocomplete=\"name\"></label>\n      <label>Телефон<input name=\"phone\" type=\"tel\" required autocomplete=\"tel\" placeholder=\"+7\"></label>\n      <label>В какой салон вам удобно подъехать?\n        <select name=\"salon\" required>\n          <option value=\"\">Выберите салон</option>\n          <option value=\"mk\">Мебельный Континент</option>\n          <option value=\"gk\">Гранд Каньон</option>\n          <option value=\"vo\">Василеостровский</option>\n        </select>\n      </label>\n      <label class=\"check\"><input type=\"checkbox\" name=\"agree\" required><span>Даю <a href=\"soglasie.html\" target=\"_blank\" rel=\"noopener\">согласие на обработку персональных данных</a></span></label>\n      <p class=\"test-policy\">Подробнее: <a href=\"politika.html\" target=\"_blank\" rel=\"noopener\">политика обработки персональных данных</a>.</p>\n      <input type=\"text\" name=\"website\" class=\"hp\" tabindex=\"-1\" autocomplete=\"off\" aria-hidden=\"true\">\n      <button class=\"btn magnetic\" type=\"submit\">Записаться на консультацию</button>\n      <p id=\"cstatus\" role=\"status\" aria-live=\"polite\"></p>\n    </form>\n  </div>";
  document.body.appendChild(dialog);
  var f=dialog.querySelector('form'),st=dialog.querySelector('#cstatus'),prior=null,priorOverflow='';
  function open(trigger){if(dialog.open)return;prior=trigger;f.reset();st.textContent='';st.className='';priorOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';f.elements.namedItem('name').focus();}
  dialog.querySelector('.consult-close').addEventListener('click',function(){dialog.close();});
  dialog.addEventListener('click',function(e){if(e.target!==dialog)return;var r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener('close',function(){document.body.style.overflow=priorOverflow;if(prior&&prior.isConnected)prior.focus();prior=null;});
  document.addEventListener('click',function(e){var a=e.target.closest('a[href$="#consultation"]');if(!a)return;e.preventDefault();open(a);},true);
  function bad(m){st.className='err';st.textContent=m;}
  f.addEventListener('submit',function(e){e.preventDefault();st.className='';st.textContent='';var v=f.elements;
    if(v.namedItem('website').value)return;
    if(!v.namedItem('name').value.trim()||v.namedItem('phone').value.replace(/\D/g,'').length<10)return bad('Укажите имя и телефон.');
    if(!['mk','gk','vo'].includes(v.namedItem('salon').value))return bad('Выберите удобный салон.');
    if(!v.namedItem('agree').checked)return bad('Нужно согласие на обработку данных.');
    st.className='ok';st.textContent='Демо-режим: запись проверена, пока никуда не отправляется.';
  });
})();
