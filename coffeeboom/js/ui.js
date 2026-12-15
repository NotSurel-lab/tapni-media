/* Coffee Boom — кнопки страницы: форматы → карта, «рядом со мной», заявка на франшизу */
(function () {
  // карточки форматов открывают карту с этим форматом
  document.querySelectorAll('[data-fmt]').forEach(function (a) {
    a.addEventListener('click', function () { if (window.CBMap) window.CBMap.showFormat(a.getAttribute('data-fmt')); });
  });
  // «Найти кофейню рядом» — геолокация
  document.querySelectorAll('[data-near]').forEach(function (a) {
    a.addEventListener('click', function () { if (window.CBMap) window.CBMap.locate(); });
  });

  /* ---------- заявка на франшизу ---------- */
  var dlg = document.getElementById('lead'), form = document.getElementById('leadForm'), ok = document.getElementById('leadOk');
  if (!dlg || !form) return;
  var phone = form.elements.phone;
  function open(e) {
    if (e) e.preventDefault();
    form.hidden = false; ok.hidden = true; dlg.classList.remove('sent');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('modal-open');
    setTimeout(function () { form.elements.name.focus(); }, 60);
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('modal-open'); });
  document.querySelectorAll('[data-lead]').forEach(function (a) { a.addEventListener('click', open); });
  dlg.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); }); // клик по фону
  if (location.hash === '#lead') open();

  // маска телефона: «+7 (» стоит сразу, человек вводит только номер; вставка 8701…/+7701… тоже понимается
  function digits(v) {
    var r = v.replace(/\D/g, '');
    if (/^\s*\+7/.test(v)) r = r.slice(1);
    if (r.length > 10 && /^[78]/.test(r)) r = r.slice(1);
    return r.slice(0, 10);
  }
  function fmtPhone(r) {
    var f = '+7 (' + r.slice(0, 3);
    if (r.length >= 3) f += ') ' + r.slice(3, 6);
    if (r.length >= 6) f += '-' + r.slice(6, 8);
    if (r.length >= 8) f += '-' + r.slice(8, 10);
    return f;
  }
  phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+7 ('; });
  phone.addEventListener('blur', function () { if (!digits(phone.value)) phone.value = ''; });
  phone.addEventListener('input', function (e) {
    var r = digits(phone.value);
    // стирание скобки/дефиса не должно «застревать»
    if (e.inputType === 'deleteContentBackward' && phone.value.length < fmtPhone(r).length) r = r.slice(0, -1);
    phone.value = fmtPhone(r);
  });

  function bad(el, on) { el.closest('label').classList.toggle('err', on); return on; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var E = form.elements, errs = 0;
    errs += bad(E.name, E.name.value.trim().length < 2);
    errs += bad(E.phone, digits(E.phone.value).length !== 10);
    errs += bad(E.city, E.city.value.trim().length < 2);
    errs += bad(E.ok, !E.ok.checked);
    if (errs) { var first = form.querySelector('.err input, .err select'); if (first) first.focus(); return; }
    var T = CB_I18N.t;
    var body = T('Здравствуйте! Хочу получить расчёт по франшизе Coffee Boom.') + '\n\n' +
      T('Имя') + ': ' + E.name.value.trim() + '\n' + T('Телефон') + ': ' + E.phone.value + '\n' + T('Город') + ': ' + E.city.value.trim() +
      '\n' + T('Помещение') + ': ' + E.place.value + (E.msg.value.trim() ? '\n' + T('Комментарий') + ': ' + E.msg.value.trim() : '');
    location.href = 'mailto:hello@coffeeboom.kz?subject=' + encodeURIComponent(T('Франшиза Coffee Boom') + ' — ' + E.city.value.trim()) + '&body=' + encodeURIComponent(body);
    form.hidden = true; ok.hidden = false; dlg.classList.add('sent');
  });
  form.querySelectorAll('input,select').forEach(function (el) {
    el.addEventListener('input', function () { var l = el.closest('label'); if (l) l.classList.remove('err'); });
  });
})();
// подсказки городов в форме
(function () {
  var dl = document.getElementById('leadCities');
  if (dl && window.CB_SHOPS) {
    var seen = {};
    window.CB_SHOPS.forEach(function (s) { if (!seen[s[0]]) { seen[s[0]] = 1; var o = document.createElement('option'); o.value = CB_I18N.t(s[0]); dl.appendChild(o); } });
  }
})();

/* нижняя панель на телефоне: появляется, когда кнопки первого экрана ушли из виду,
   и прячется у подвала, в открытом меню и в форме заявки */
(function () {
  var bar = document.getElementById('mbar'); if (!bar || !window.IntersectionObserver) return;
  var heroCta = document.querySelector('.hero .cta'), foot = document.querySelector('footer'), nav = document.getElementById('nav');
  var ctaSeen = true, footSeen = false;
  function upd() {
    var hide = ctaSeen || footSeen || document.documentElement.classList.contains('is-loading') ||
      document.documentElement.classList.contains('modal-open') || (nav && nav.classList.contains('open'));
    bar.classList.toggle('show', !hide);
    bar.inert = hide;
  }
  new IntersectionObserver(function (e) { ctaSeen = e[0].isIntersecting || e[0].boundingClientRect.top > innerHeight; upd(); }).observe(heroCta);
  new IntersectionObserver(function (e) { footSeen = e[0].isIntersecting; upd(); }).observe(foot);
  new MutationObserver(upd).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (nav) new MutationObserver(upd).observe(nav, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('cb-ready', upd);
})();
