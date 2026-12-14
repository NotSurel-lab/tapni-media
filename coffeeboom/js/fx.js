/* Coffee Boom — 3D-зёрна в первом экране + эффекты страницы */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. WebGL: плавающие кофейные зёрна ---------- */
  function beans() {
    var cv = document.getElementById('beans');
    if (!cv || !window.THREE) return;
    var T = window.THREE, r;
    try {
      r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (e) { cv.remove(); return; }

    var mobile = matchMedia('(max-width: 960px)').matches;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;

    var scene = new T.Scene();
    scene.fog = new T.Fog(0xe9d2b8, 14, 28);
    var cam = new T.PerspectiveCamera(35, 1, 0.1, 100);
    cam.position.set(0, 0, 14);

    scene.add(new T.AmbientLight(0xffeedd, 0.75));
    var key = new T.DirectionalLight(0xffe2c2, 2.6); key.position.set(6, 8, 10); scene.add(key);
    var rim = new T.DirectionalLight(0xe0955a, 2.2); rim.position.set(-8, -3, -6); scene.add(rim);
    var glow = new T.PointLight(0xffc48a, 40, 22, 2); glow.position.set(0, 0, 6); scene.add(glow);

    // Геометрия зерна: эллипсоид, приплюснутый спереди, с S-образной бороздкой
    var g = new T.SphereGeometry(1, 64, 48), p = g.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      var X = x * 0.68, Y = y, Z = z * 0.52;
      if (z > 0) Z *= 0.78;
      var d = (x - 0.08 * Math.sin(y * 3.2)) / 0.12;
      var groove = Math.exp(-d * d) * Math.min(1, Math.max(0, z * 3)) * (1 - 0.75 * y * y);
      p.setXYZ(i, X, Y, Z - 0.3 * groove);
    }
    g.computeVertexNormals();

    var palette = [0x5b3320, 0x4a2716, 0x6e3f22, 0x3e2113, 0x7a4a2a];
    var mats = palette.map(function (c) {
      return new T.MeshPhysicalMaterial({ color: c, roughness: 0.4, clearcoat: 0.65, clearcoatRoughness: 0.28 });
    });

    function rnd(a, b) { return a + Math.random() * (b - a); }
    var group = new T.Group(); scene.add(group);
    var N = mobile ? 12 : 24, list = [];
    for (var k = 0; k < N; k++) {
      var sx = Math.random() < (mobile ? 0.5 : 0.62) ? rnd(0.05, 1.1) : rnd(-1.1, 0.05);
      var sy = rnd(-1.05, 1.05), z = rnd(-4, 3.5);
      // Не закрываем текст: зёрна в зоне заголовка уводим вглубь (в туман)
      var inText = mobile ? sy > -0.35 : (sx < 0.08 && sy > -0.85 && sy < 0.9);
      if (inText && !mobile && Math.random() < 0.6) { sx = rnd(0.1, 1.1); inText = false; }
      if (inText) z = rnd(-13, -7);
      var m = new T.Mesh(g, mats[k % mats.length]);
      m.rotation.set(rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3));
      m.scale.setScalar(0.0001);
      group.add(m);
      list.push({
        m: m, sx: sx, sy: sy, z: z,
        s: mobile ? rnd(0.3, 0.5) : rnd(0.38, 0.72),
        rx: rnd(-0.5, 0.5), ry: rnd(-0.6, 0.6),
        fs: rnd(0.35, 0.8), ph: rnd(0, 6.3), delay: k * 0.06
      });
    }

    var W = 1, H = 1, tanHalf = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
    function resize() {
      W = cv.clientWidth || 1; H = cv.clientHeight || 1;
      r.setSize(W, H, false);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      if (reduce) draw(3);
    }

    var mx = 0, my = 0, tx = 0, ty = 0, last = 0, time = 0;
    if (finePointer) addEventListener('pointermove', function (e) {
      tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
    }, { passive: true });

    function easeBack(t) { var c = 1.7; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; }

    function draw(t) {
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      var sc = window.scrollY;
      for (var i = 0; i < list.length; i++) {
        var b = list[i], fh = 2 * tanHalf * (cam.position.z - b.z), fw = fh * cam.aspect;
        var near = (b.z + 13) / 16.5;
        var lift = sc * (fh / H) * (0.15 + 0.7 * near);
        b.m.position.set(
          b.sx * fw / 2 + Math.sin(t * b.fs + b.ph) * 0.25,
          b.sy * fh / 2 + Math.cos(t * b.fs * 0.8 + b.ph) * 0.32 + lift,
          b.z
        );
        var intro = Math.min(1, Math.max(0, (t - b.delay) / 1.1));
        b.m.scale.setScalar(b.s * (intro < 1 ? Math.max(0.0001, easeBack(intro)) : 1));
      }
      group.rotation.y = mx * 0.14; group.rotation.x = my * 0.08;
      glow.position.set(mx * 7, -my * 4.5, 5.5);
      cam.position.x = mx * 0.5; cam.lookAt(0, 0, 0);
      r.render(scene, cam);
    }

    var visible = true, running = false;
    function loop(now) {
      if (!visible || document.hidden) { running = false; return; }
      var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
      for (var i = 0; i < list.length; i++) {
        list[i].m.rotation.x += list[i].rx * dt; list[i].m.rotation.y += list[i].ry * dt;
      }
      draw(time);
      requestAnimationFrame(loop);
    }
    function start() { if (!running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(loop); } }

    new ResizeObserver(resize).observe(cv);
    resize();
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(cv);
    document.addEventListener('visibilitychange', start);
    if (reduce) draw(3); else start();
  }

  /* ---------- 2. Наклон коллажа в первом экране ---------- */
  function heroTilt() {
    var hero = document.getElementById('hero'), mo = document.querySelector('.mosaic');
    if (!hero || !mo || !finePointer || reduce) return;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mo.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      mo.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
    hero.addEventListener('pointerleave', function () { mo.style.setProperty('--mx', 0); mo.style.setProperty('--my', 0); });
  }

  /* ---------- 3. 3D-наклон карточек с бликом ---------- */
  function cardTilt() {
    var els = document.querySelectorAll('.fmt, .tile, .lvl, .post, .kpi > div');
    els.forEach(function (el) { el.setAttribute('data-tilt', ''); });
    if (!finePointer || reduce) return;
    els.forEach(function (el) {
      var max = el.classList.contains('tile') || el.classList.contains('fmt') ? 7 : 10;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = 'rotateX(' + ((0.5 - py) * max).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * max * 1.2).toFixed(2) + 'deg) translateZ(10px)';
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- 4. Появление блоков с 3D-поворотом ---------- */
  function reveal() {
    var sel = '.head, .fmt, .tile, .lvl, .how li, .kpi > div, .ticks li, .post, .fr-photos img, .find > div, .loy-grid > div:first-child > *, .stats > div';
    var els = document.querySelectorAll(sel);
    els.forEach(function (el) {
      var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('rv');
      el.style.setProperty('--dl', Math.min(sib, 6) * 90 + 'ms');
    });
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); countUp(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 5. Счётчики в цифрах ---------- */
  function countUp(el) {
    var b = el.querySelector && el.querySelector('.stats b, b[data-n]');
    if (!el.parentNode.classList.contains('stats') || !b || reduce) return;
    var txt = b.textContent, n = parseInt(txt.replace(/\D/g, ''), 10), suf = txt.replace(/[\d\s]/g, '');
    if (!n) return;
    var t0 = performance.now(), dur = 1400;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), v = Math.round(n * (1 - Math.pow(1 - k, 3)));
      b.textContent = v.toLocaleString('ru-RU').replace(/ /g, ' ') + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  beans(); heroTilt(); cardTilt(); reveal();
})();
