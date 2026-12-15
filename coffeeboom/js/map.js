/* Coffee Boom — 3D-карта кофеен (Казахстан) + панель со списком адресов */
(function () {
  var shops = window.CB_SHOPS, border = window.CB_KZ;
  if (!shops || !border) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FMT = { CB: 'Since 2010', CBRB: 'Roasters & Bakery', CBE: 'Express' };

  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c); }
  var tr = CB_I18N.t, LANG = CB_I18N.lang;
  function shopsWord(n) {
    return n + ' ' + (LANG === 'kk' ? 'кофехана' : LANG === 'en' ? (n === 1 ? 'coffee shop' : 'coffee shops') : plural(n, 'кофейня', 'кофейни', 'кофеен'));
  }
  function hours(s) { return s.replace(/Пн|Вт|Ср|Чт|Пт|Сб|Вс/g, tr); }

  // города: число кофеен и центр
  var cities = {}, order = [];
  shops.forEach(function (s) {
    var c = cities[s[0]];
    if (!c) { c = cities[s[0]] = { name: s[0], n: 0, lat: 0, lon: 0, list: [] }; order.push(s[0]); }
    c.n++; c.lat += s[1]; c.lon += s[2]; c.list.push(s);
  });
  order.forEach(function (k) { var c = cities[k]; c.lat /= c.n; c.lon /= c.n; });
  order.sort(function (a, b) { return cities[b].n - cities[a].n; });

  var title = document.getElementById('mapTitle');
  var total = (Math.floor(shops.length / 10) * 10) + '+', nc = order.length;
  if (title) title.textContent = LANG === 'kk' ? nc + ' қаладағы ' + total + ' кофехана' : LANG === 'en' ? total + ' coffee shops in ' + nc + ' cities' :
    total + ' кофеен в ' + nc + ' ' + plural(nc, 'городе', 'городах', 'городах');

  /* ---------- панель ---------- */
  var sel = document.getElementById('citySel'), cnt = document.getElementById('mpCount'), fmtBox = document.getElementById('mpFmt'),
      list = document.getElementById('mpList'), btn = document.getElementById('mapBtn'), moscow = document.getElementById('mapMoscow');
  var current = order[0], fmt = '', onSelect = [], me = null, note = '';
  var near = document.getElementById('mpNear');
  function dist(lat1, lon1, lat2, lon2) {
    var R = 6371, r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2), b = Math.sin((lon2 - lon1) * r / 2);
    return 2 * R * Math.asin(Math.sqrt(a * a + Math.cos(lat1 * r) * Math.cos(lat2 * r) * b * b));
  }
  function km(d) { return d < 1 ? Math.round(d * 1000 / 10) * 10 + ' ' + tr('м') : (d < 10 ? d.toFixed(1).replace('.', LANG === 'en' ? '.' : ',') : Math.round(d)) + ' ' + tr('км'); }
  order.forEach(function (k) {
    var o = document.createElement('option'); o.value = k; o.textContent = tr(k); sel.appendChild(o);
  });
  function gis(q) { return 'https://2gis.kz/search/' + encodeURIComponent(q); }
  function renderPanel() {
    var c = cities[current];
    sel.value = current;
    cnt.textContent = note || shopsWord(c.n); note = '';
    var byF = {};
    c.list.forEach(function (s) { byF[s[3]] = (byF[s[3]] || 0) + 1; });
    if (fmt && !byF[fmt]) fmt = '';
    fmtBox.innerHTML = '';
    var keys = Object.keys(byF);
    if (keys.length > 1) {
      [['', tr('Все') + ' · ' + c.n]].concat(keys.map(function (k) { return [k, FMT[k] + ' · ' + byF[k]]; })).forEach(function (f) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = f[1];
        b.className = fmt === f[0] ? 'on' : '';
        b.onclick = function () { fmt = f[0]; renderPanel(); };
        fmtBox.appendChild(b);
      });
    }
    list.innerHTML = '';
    var items = c.list.filter(function (s) { return !fmt || s[3] === fmt; });
    if (me) items = items.map(function (s) { return [dist(me[0], me[1], s[1], s[2]), s]; }).sort(function (a, b) { return a[0] - b[0]; })
                         .map(function (x) { x[1].d = x[0]; return x[1]; });
    items.forEach(function (s) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = gis('Coffee Boom ' + s[5]); a.target = '_blank'; a.rel = 'noopener';
      var addr = s[5].replace(new RegExp('^' + s[0] + ',\\s*'), '');
      a.innerHTML = '<b></b><span></span>' + (s[3] !== 'CB' ? '<em></em>' : '');
      a.querySelector('b').textContent = s[4] || addr;
      // shortcut: названия мест и адреса остаются на русском (122 строки данных), переводятся только дни недели
      a.querySelector('span').textContent = (me && s.d != null ? km(s.d) + ' · ' : '') + (s[4] ? addr + ' · ' : '') + hours(s[6] || '');
      if (s[3] !== 'CB') a.querySelector('em').textContent = FMT[s[3]].toUpperCase();
      li.appendChild(a); list.appendChild(li);
    });
    list.scrollTop = 0;
    btn.href = gis('Coffee Boom ' + current);
    btn.textContent = tr('Все кофейни города в 2ГИС →');
    if (moscow) moscow.classList.toggle('on', current === 'Москва');
    onSelect.forEach(function (f) { f(current); });
  }
  function select(k) { if (cities[k]) { current = k; renderPanel(); } }
  // карточки форматов: город, где этого формата больше всего
  function showFormat(code) {
    var best = null, bn = 0;
    order.forEach(function (k) { var n = cities[k].list.filter(function (s) { return s[3] === code; }).length; if (n > bn) { bn = n; best = k; } });
    if (best) { fmt = code; current = best; renderPanel(); }
  }
  // «рядом со мной»: геолокация → ближайшая кофейня и список по расстоянию
  function locate() {
    if (!navigator.geolocation) { cnt.textContent = tr('Геолокация недоступна — выберите город'); return; }
    cnt.textContent = tr('Определяем, где вы…');
    if (near) near.disabled = true;
    navigator.geolocation.getCurrentPosition(function (pos) {
      me = [pos.coords.latitude, pos.coords.longitude];
      var best = null;
      shops.forEach(function (s) { var d = dist(me[0], me[1], s[1], s[2]); if (!best || d < best[0]) best = [d, s]; });
      fmt = ''; current = best[1][0];
      note = tr('Ближайшая к вам:') + ' ' + (best[1][4] || best[1][5]) + ' · ' + km(best[0]);
      if (near) { near.disabled = false; near.textContent = tr('📍 Обновить местоположение'); }
      renderPanel();
    }, function () {
      if (near) near.disabled = false;
      cnt.textContent = tr('Не удалось определить местоположение — выберите город из списка');
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  }
  if (near) near.addEventListener('click', locate);
  window.CBMap = { select: select, showFormat: showFormat, locate: locate };
  sel.addEventListener('change', function () { select(sel.value); });
  if (moscow) {
    if (cities['Москва']) { moscow.textContent = '← ' + tr('Москва') + ' · ' + cities['Москва'].n; moscow.onclick = function () { select('Москва'); }; }
    else moscow.remove();
  }

  /* ---------- 3D-сцена ---------- */
  var box = document.getElementById('map3d'), cv = document.getElementById('mapCanvas'), labels = document.getElementById('mapLabels');
  function startScene() {
    if (!box || !cv || !window.THREE) return;
    var T = window.THREE, r;
    var Q = window.CBQ || { tier: 2, dpr: function () { return Math.min(window.devicePixelRatio || 1, 2); }, on: function () {}, frame: function () {} };
    var lite = Q.tier < 2;
    try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    var mobile = matchMedia('(max-width: 960px)').matches;
    r.setPixelRatio(Q.dpr());
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping;

    var scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
    scene.add(new T.HemisphereLight(0xfff0e0, 0x2a1a10, 0.9));
    var sun = new T.DirectionalLight(0xffe0c0, 2.2); sun.position.set(-6, 8, 12); scene.add(sun);
    var warm = new T.PointLight(0xffa860, 30, 30, 2); warm.position.set(0, 0, 6); scene.add(warm);

    // проекция: долгота/широта → плоскость
    var LON0 = 67, LAT0 = 48, K = 0.5, CS = Math.cos(LAT0 * Math.PI / 180);
    function proj(lat, lon) { return [(lon - LON0) * CS * K * 1.25, (lat - LAT0) * K * 1.25]; }

    var world = new T.Group(); scene.add(world);
    var map = new T.Group(); world.add(map);

    // рельеф страны
    var pts = border.map(function (p) { return proj(p[1], p[0]); });
    var shape = new T.Shape();
    pts.forEach(function (p, i) { if (i) shape.lineTo(p[0], p[1]); else shape.moveTo(p[0], p[1]); });
    var DEPTH = 0.32;
    var land = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 1 }),
      [new T.MeshStandardMaterial({ color: 0x3a2b22, roughness: 0.85 }), new T.MeshStandardMaterial({ color: 0x1f1612, roughness: 0.7 })]);
    map.add(land);
    var TOP = DEPTH + 0.05;

    // светящийся контур
    var lg = new T.BufferGeometry(), la = [];
    pts.forEach(function (p) { la.push(p[0], p[1], TOP + 0.01); });
    lg.setAttribute('position', new T.Float32BufferAttribute(la, 3));
    map.add(new T.LineLoop(lg, new T.LineBasicMaterial({ color: 0xe0a46c, transparent: true, opacity: 0.85 })));

    // точечная сетка внутри страны
    function inside(x, y) {
      var c = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
      }
      return c;
    }
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    pts.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    var dots = [], STEP = mobile ? 0.26 : 0.2;
    for (var y = minY; y < maxY; y += STEP) for (var x = minX; x < maxX; x += STEP) if (inside(x, y)) dots.push(x, y, TOP + 0.005);
    var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(dots, 3));
    var dotMat = new T.PointsMaterial({ color: 0xe9c9a6, size: 0.045, transparent: true, opacity: 0 });
    map.add(new T.Points(dg, dotMat));

    // кофейни — яркие точки
    var sp = [];
    shops.forEach(function (s) { if (s[0] !== 'Москва') { var p = proj(s[1], s[2]); sp.push(p[0], p[1], TOP + 0.03); } });
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    var shopMat = new T.PointsMaterial({ color: 0xffc58a, size: 0.12, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
    map.add(new T.Points(sg, shopMat));

    // мягкое свечение (текстура)
    var gc = document.createElement('canvas'); gc.width = gc.height = 64;
    var gx = gc.getContext('2d'), grd = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,190,120,1)'); grd.addColorStop(0.35, 'rgba(255,150,70,.45)'); grd.addColorStop(1, 'rgba(255,140,60,0)');
    gx.fillStyle = grd; gx.fillRect(0, 0, 64, 64);
    var glowTex = new T.CanvasTexture(gc);

    // столбики городов
    var colGeo = new T.CylinderGeometry(0.085, 0.085, 1, 24); colGeo.translate(0, 0.5, 0); colGeo.rotateX(Math.PI / 2);
    var haloGeo = new T.CircleGeometry(1, 32);
    var cols = [];
    order.forEach(function (k, i) {
      var c = cities[k]; if (k === 'Москва') return;
      var p = proj(c.lat, c.lon);
      var mat = new T.MeshStandardMaterial({ color: 0xd59a62, emissive: 0xb0784a, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.1 });
      var m = new T.Mesh(colGeo, mat); m.position.set(p[0], p[1], TOP); m.scale.set(1, 1, 0.0001);
      var halo = new T.Mesh(haloGeo, new T.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false }));
      halo.position.set(p[0], p[1], TOP + 0.02);
      map.add(m); map.add(halo);
      var h = 0.3 + Math.log2(c.n) * 0.55;
      var el = document.createElement('button');
      el.type = 'button'; el.className = 'pin' + (c.n >= 5 ? ' big' : '') + (c.n < 2 ? ' tiny' : '');
      el.innerHTML = '<b>' + c.n + '</b><span class="nm"></span>';
      el.querySelector('.nm').textContent = tr(k);
      el.setAttribute('aria-label', tr(k) + ': ' + shopsWord(c.n));
      el.addEventListener('click', function (e) { e.stopPropagation(); select(k); });
      el.addEventListener('pointerenter', function () { hover = k; });
      el.addEventListener('pointerleave', function () { if (hover === k) hover = null; });
      labels.appendChild(el);
      cols.push({ k: k, n: c.n, m: m, halo: halo, h: h, cur: 0, el: el, delay: 0.25 + i * 0.07, glow: 0, top: new T.Vector3() });
    });

    // на узком экране подписи городов с одной кофейней скрыты — их столбики тоже прячем, чтобы не было «лучей» без подписи
    var narrowMQ = matchMedia('(max-width: 960px)'), narrow = narrowMQ.matches;
    if (narrowMQ.addEventListener) narrowMQ.addEventListener('change', function (e) { narrow = e.matches; });
    var hover = null, active = current;
    onSelect.push(function (k) { active = k; });

    // размер и камера
    var W = 1, H = 1, mapW = maxX - minX, mapH = maxY - minY;
    function resize() {
      W = box.clientWidth; H = box.clientHeight;
      r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
      var t = Math.tan(cam.fov * Math.PI / 360);
      var dW = mapW * (mobile ? 1.08 : 1.12) / (2 * t * cam.aspect), dH = (mapH * 0.72 + 3) / (2 * t);
      dist = Math.max(dW, dH);
    }
    var dist = 20;

    // вращение мышью / пальцем
    var rotZ = 0, tilt = mobile ? -0.72 : -0.95, vz = 0, dragging = false, lx = 0, ly = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    box.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.pin,.map-moscow')) return;
      dragging = true; lx = e.clientX; ly = e.clientY; box.classList.add('drag');
      if (e.pointerType !== 'touch') box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', function (e) {
      var b = box.getBoundingClientRect(); tmx = (e.clientX - b.left) / b.width * 2 - 1; tmy = (e.clientY - b.top) / b.height * 2 - 1;
      if (!dragging) return;
      var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      vz = dx * 0.006; rotZ = Math.max(-0.8, Math.min(0.8, rotZ + vz));
      if (e.pointerType !== 'touch') tilt = Math.max(-1.25, Math.min(-0.45, tilt + dy * 0.004));
    });
    function up() { dragging = false; box.classList.remove('drag'); }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('pointerleave', function () { tmx = tmy = 0; });

    var focus = new T.Vector3(), v = new T.Vector3(), started = -1, time = 0, last = 0, visible = false, running = false;
    function frame(dt) {
      time += dt;
      if (started < 0) started = time;
      var t = time - started, intro = Math.min(1, t / 1.2);
      if (!dragging) { rotZ += vz; vz *= 0.92; rotZ *= 0.995; }
      mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
      world.rotation.set(tilt + my * 0.05, 0, rotZ + mx * 0.06);
      // плавный фокус на выбранном городе
      var tgt = cols.filter(function (c) { return c.k === active; })[0];
      var fk = mobile ? 0.12 : 0.3;
      if (tgt) v.set(tgt.m.position.x * fk, tgt.m.position.y * fk, 0); else v.set(0, 0, 0);
      focus.lerp(v, 0.06);
      map.position.set(-focus.x, -focus.y, 0);
      cam.position.set(0, -1.2, dist * (1.15 - 0.15 * intro)); cam.lookAt(0, -0.2, 0);
      scene.updateMatrixWorld(); cam.updateMatrixWorld();
      dotMat.opacity = 0.32 * intro; shopMat.opacity = Math.min(1, Math.max(0, (t - 0.8) / 0.8));

      var moving = Math.abs(vz) * 50 + Math.abs(tmx - mx) + Math.abs(tmy - my) + v.distanceTo(focus) + (dragging ? 1 : 0) + (t < 1.6 ? 1 : 0);
      cols.forEach(function (c) {
        var on = c.k === active, hv = c.k === hover;
        var g = Math.min(1, Math.max(0, (t - c.delay) / 0.9)); g = 1 - Math.pow(1 - g, 3);
        var want = narrow && c.n < 2 && !on ? 0 : 1;
        if (c.vis == null) c.vis = want;
        c.vis += (want - c.vis) * 0.15;
        if (Math.abs(want - c.vis) < 0.01) c.vis = want;
        moving += Math.abs(want - c.vis);
        c.m.visible = c.halo.visible = c.vis > 0.01;
        g *= c.vis;
        c.cur = c.h * g * (on ? 1.12 : 1);
        c.m.scale.z = Math.max(0.0001, c.cur);
        c.glow += ((on ? 1 : hv ? 0.6 : 0) - c.glow) * 0.12;
        c.m.material.emissiveIntensity = 0.55 + c.glow * 1.6;
        var pulse = on && !lite ? 1 + 0.25 * Math.sin(time * 4) : 1;
        moving += Math.abs((on ? 1 : hv ? 0.6 : 0) - c.glow) + (g < 1 ? 1 : 0);
        c.halo.scale.setScalar((0.35 + c.glow * 0.45) * pulse * (0.4 + 0.6 * g));
        c.halo.material.opacity = 0.45 + c.glow * 0.5;
        // подпись над столбиком
        c.top.set(c.m.position.x, c.m.position.y, TOP + c.cur + 0.08);
        c.m.parent.localToWorld(c.top); c.top.project(cam);
        c.el.style.transform = 'translate(' + ((c.top.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - c.top.y) / 2 * H).toFixed(1) + 'px) translate(-50%,-115%)';
        c.el.classList.toggle('show', g > 0.6);
        c.el.classList.toggle('on', on);
      });
      warm.position.set(mx * 6, -my * 3, 6);
      r.render(scene, cam);
      return moving;
    }
    var calm = 0;
    function loop(now) {
      if (!visible || document.hidden) { running = false; return; }
      if (now > last) Q.frame(now - last);
      var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      var m = frame(reduce ? 5 : dt);
      // облегчённый режим: карта успокоилась — не перерисовываем, пока её не тронут
      if (lite && m < 0.004) { if (++calm > 15) { running = false; return; } } else calm = 0;
      requestAnimationFrame(loop);
    }
    function wake() { calm = 0; if (visible) start(); }
    ['pointerdown', 'pointermove', 'click'].forEach(function (ev) { box.addEventListener(ev, wake, { passive: true }); });
    onSelect.push(wake);
    Q.on(function (t) { lite = t < 2; r.setPixelRatio(Q.dpr()); resize(); calm = 0; if (!running) frame(0); wake(); });
    document.addEventListener('visibilitychange', wake);
    function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
    new ResizeObserver(function () { resize(); if (!running) frame(0); }).observe(box);
    resize();
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }, { threshold: 0.15 }).observe(box);
  }

  renderPanel();
  startScene();
})();
