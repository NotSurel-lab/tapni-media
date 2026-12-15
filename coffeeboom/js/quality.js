/* Coffee Boom — автонастройка графики под устройство.
   Уровни: 0 — экономный, 1 — средний, 2 — максимальный.
   1) Стартовый уровень угадываем по железу (ядра, память, тип экрана) — до первой отрисовки.
   2) Пока идут 3D-анимации, меряем реальную частоту кадров и двигаем уровень:
      тормозит — снижаем, идёт с запасом — повышаем.
   3) Найденный уровень запоминаем, следующий визит сразу начинается с него.
   Для проверки: ?q=0|1|2 — зафиксировать уровень, ?debug — показать плашку с уровнем и FPS. */
(function (d) {
  var n = navigator, qs = location.search, m, tier, auto = true;
  var coarse = matchMedia('(pointer: coarse)').matches;
  var cores = n.hardwareConcurrency || 4, mem = n.deviceMemory || 0; // deviceMemory нет в Safari — 0 = «неизвестно»

  if ((m = qs.match(/[?&]q=([012])\b/))) { tier = +m[1]; auto = false; }
  else if (/[?&]lite\b/.test(qs)) { tier = 0; auto = false; }
  else if (/[?&]full\b/.test(qs)) { tier = 2; auto = false; }
  else {
    var saved = null;
    try { saved = localStorage.getItem('cbTier'); } catch (e) {}
    if (saved === '0' || saved === '1' || saved === '2') tier = +saved;
    else if (!coarse) tier = (cores <= 2 || (mem && mem <= 2)) ? 0 : (cores <= 4 || (mem && mem < 4)) ? 1 : 2;
    else if (cores <= 4 || (mem && mem <= 3)) tier = 0;              // бюджетные телефоны
    else if (cores >= 8 && mem >= 6) tier = 2;                       // флагманы Android
    else tier = 1;                                                   // середина и iPhone — дальше решит замер
  }

  var Q = window.CBQ = { tier: tier, auto: auto, max: 2, fps: 0, coarse: coarse };
  function classes() {
    d.classList.remove('q0', 'q1', 'q2');
    d.classList.add('q' + Q.tier);
    d.classList.toggle('lite', Q.tier < 2);
  }
  classes();

  // плотность пикселей для WebGL на каждом уровне
  Q.dpr = function (cap) {
    var dpr = window.devicePixelRatio || 1;
    return Math.min(dpr, [1, 1.5, cap || 2][Q.tier]);
  };

  var listeners = [];
  Q.on = function (f) { listeners.push(f); };
  Q.set = function (t, why) {
    t = Math.max(0, Math.min(2, t));
    if (t === Q.tier) return;
    Q.tier = t; classes();
    try { if (Q.auto) localStorage.setItem('cbTier', String(t)); } catch (e) {}
    skipUntil = performance.now() + 700; buf.length = 0; sum = 0; good = 0;
    listeners.forEach(function (f) { f(t, why); });
    badge();
  };

  // замер: 3D-сцены сообщают длительность каждого отрисованного кадра
  // окно замера: 60 кадров или 1,5 секунды (на слабом телефоне решение принимается быстро)
  var buf = [], sum = 0, skipUntil = 0, good = 0;
  Q.frame = function (ms) {
    if (ms <= 0 || ms > 1000) return;
    if (performance.now() < skipUntil) return;      // сразу после смены уровня — компиляция шейдеров, не считаем
    buf.push(ms); sum += ms;
    if (buf.length < 60 && !(sum > 1500 && buf.length >= 8)) return;
    sum = 0;
    var s = buf.slice().sort(function (a, b) { return a - b; });
    var med = s[s.length >> 1], p90 = s[(s.length * 0.9) | 0];
    buf.length = 0;
    Q.fps = Math.round(1000 / med);
    badge();
    if (!Q.auto) return;
    if ((med > 26 || p90 > 50) && Q.tier > 0) {      // меньше ~38 кадров/с или частые рывки
      Q.max = Q.tier - 1;                            // обратно не поднимаемся — без «качелей»
      Q.set(Q.tier - 1, 'slow');
    } else if (med < 18.5 && p90 < 25 && Q.tier < Q.max) {
      if (++good >= 2) Q.set(Q.tier + 1, 'fast');    // два окна подряд с запасом — можно больше
    } else good = 0;
  };

  // плашка для демонстрации (?debug)
  var dbg = /[?&]debug\b/.test(qs), el = null, NAMES = ['экономная', 'средняя', 'максимальная'];
  function badge() {
    if (!dbg) return;
    if (!el) {
      if (!document.body) return;
      el = document.createElement('div');
      el.style.cssText = 'position:fixed;left:10px;top:74px;z-index:99;padding:6px 10px;border-radius:999px;background:rgba(23,18,15,.85);color:#f3e6d8;font:500 12px/1.2 system-ui,sans-serif;pointer-events:none';
      document.body.appendChild(el);
    }
    el.textContent = 'Графика: ' + NAMES[Q.tier] + (Q.fps ? ' · ' + Q.fps + ' FPS' : '') + (Q.auto ? ' · авто' : ' · вручную');
  }
  if (dbg) document.addEventListener('DOMContentLoaded', badge);
})(document.documentElement);
