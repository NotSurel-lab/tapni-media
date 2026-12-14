/* Coffee Boom — 3D-зёрна в первом экране + эффекты страницы */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. WebGL: плавающие кофейные зёрна ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sstep(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  // Микрорельеф поверхности: мягкие пятна + мелкое зерно
  function surfaceTexture(T) {
    var S = 256, small = document.createElement('canvas'); small.width = small.height = 48;
    var sx = small.getContext('2d'), si = sx.createImageData(48, 48);
    for (var i = 0; i < si.data.length; i += 4) { var v = 110 + Math.random() * 120; si.data[i] = si.data[i + 1] = si.data[i + 2] = v; si.data[i + 3] = 255; }
    sx.putImageData(si, 0, 0);
    var c = document.createElement('canvas'); c.width = c.height = S;
    var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(small, 0, 0, S, S);
    var im = x.getImageData(0, 0, S, S), d = im.data;
    for (var j = 0; j < d.length; j += 4) {
      var n = (Math.random() - 0.5) * 70 + (Math.random() < 0.012 ? -90 : 0); // мелкие поры
      d[j] = d[j + 1] = d[j + 2] = Math.max(0, Math.min(255, d[j] + n));
    }
    x.putImageData(im, 0, 0);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2);
    return t;
  }

  // Геометрия зерна: неровный овал, плоская сторона с S-образной бороздкой, выпуклая спинка
  function makeBean(T, seed) {
    var R = rng(seed);
    var g = new T.SphereGeometry(1, 112, 84);
    g.rotateY(-Math.PI / 2); // шов сферы — на спинку
    var p = g.attributes.position, n = p.count, col = new Float32Array(n * 3);
    var ph1 = R() * 6.3, ph2 = R() * 6.3, ph3 = R() * 6.3;
    var wid = 0.64 + R() * 0.08, thick = 0.5 + R() * 0.06, taper = (R() - 0.5) * 0.16, bend = (R() - 0.5) * 0.12;
    var c = new T.Color(), skin = new T.Color(0xa87650), dark = new T.Color(0x1c0d06);
    for (var i = 0; i < n; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      var wob = 1 + 0.035 * Math.sin(x * 3 + ph1) * Math.cos(y * 2.5 + ph2) + 0.02 * Math.sin(z * 4 + y * 3 + ph3);
      var X = x * wid * (1 + taper * y) * wob;
      var Y = y * wob;
      var Z = (z > 0 ? thick * 0.6 * Math.pow(z, 0.72) : z * thick) * wob;
      var cx = 0.09 * Math.sin(y * 2.6 + ph1 * 0.3), dx = x - cx, w = 0.085;
      var front = sstep(0.2, 0.7, z), ends = 1 - sstep(0.72, 0.97, Math.abs(y));
      var gr = Math.exp(-(dx * dx) / (w * w)) * front * ends;
      var lip = Math.exp(-Math.pow((Math.abs(dx) - w * 1.9) / (w * 0.9), 2)) * front * ends;
      Z += -0.27 * gr + 0.028 * lip;
      X += bend * y * y;
      p.setXYZ(i, X, Y, Z);
      // цвет: пятнистая обжарка, тёмные кончики и края, светлая плёнка в бороздке
      var m = 0.5 + 0.5 * Math.sin(x * 7 + ph2) * Math.sin(y * 5 + ph3);
      c.setHSL(0.055 + 0.014 * m, 0.52, 0.12 + 0.05 * m);
      c.lerp(dark, 0.45 * sstep(0.55, 1, Math.abs(y)) + 0.25 * (1 - front) * sstep(0.3, 1, Math.abs(x)));
      c.lerp(skin, 0.8 * sstep(0.4, 0.92, gr));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }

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
    r.toneMappingExposure = 1.0;

    var scene = new T.Scene();
    scene.fog = new T.Fog(0xe9d2b8, 18, 33);
    var pm = new T.PMREMGenerator(r);
    scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.14;
    pm.dispose();
    var cam = new T.PerspectiveCamera(35, 1, 0.1, 100);
    cam.position.set(0, 0, 14);

    scene.add(new T.AmbientLight(0xffeedd, 0.12));
    var key = new T.DirectionalLight(0xffe2c2, 1.8); key.position.set(6, 8, 10); scene.add(key);
    var rim = new T.DirectionalLight(0xffa860, 2.6); rim.position.set(-8, -3, -6); scene.add(rim);
    var glow = new T.PointLight(0xffc48a, 22, 22, 2); glow.position.set(0, 0, 6); scene.add(glow);

    var geos = [makeBean(T, 11), makeBean(T, 27), makeBean(T, 53)];
    var tex = surfaceTexture(T);
    var tints = [0xffffff, 0xf2e2d4, 0xffeadc, 0xe6d6cc, 0xfff4ea];
    var mats = tints.map(function (c, i) {
      return new T.MeshPhysicalMaterial({
        vertexColors: true, color: c,
        roughness: 0.62 + (i % 3) * 0.06, roughnessMap: tex,
        bumpMap: tex, bumpScale: 1.2,
        clearcoat: 0.35, clearcoatRoughness: 0.12,
        sheen: 0.25, sheenRoughness: 0.5, sheenColor: new T.Color(0x5a2e16)
      });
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
      var m = new T.Mesh(geos[k % geos.length], mats[k % mats.length]);
      m.rotation.set(rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3));
      m.scale.setScalar(0.0001);
      group.add(m);
      list.push({
        m: m, sx: sx, sy: sy, z: z,
        s: mobile ? rnd(0.3, 0.52) : rnd(0.4, 0.78),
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


  /* ---------- 6. Бонусная карта: крутится мышкой / пальцем ---------- */
  function card() {
    var box = document.querySelector('.card3d'), inner = box && box.querySelector('.c3-in');
    if (!box || !inner) return;
    var rx = 10, ry = -22, vx = 0, vy = 0, drag = false, lx = 0, ly = 0, lt = 0, idle = 3, last = performance.now(), t = 0;
    var running = false, visible = false;
    function norm(a) { return ((a + 180) % 360 + 360) % 360 - 180; }
    function apply() {
      inner.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      var a = ry * Math.PI / 180, b = rx * Math.PI / 180;
      box.style.setProperty('--sh', (Math.sin(a) * 55 - Math.sin(b) * 20).toFixed(1));
      box.style.setProperty('--sw', Math.max(0.25, Math.abs(Math.cos(a))).toFixed(3));
    }
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (!drag) {
        if (Math.abs(vx) + Math.abs(vy) > 0.05) { rx += vx; ry += vy; vx *= 0.94; vy *= 0.94; idle = 0; }
        else {
          vx = vy = 0; idle += dt;
          if (idle > 2.2 && !reduce) {              // сама плавно вращается, пока её не трогают
            rx = norm(rx); ry += 22 * dt;
            rx += (8 * Math.sin(t * 0.7) - rx) * Math.min(1, dt * 1.5);
          }
        }
        apply();
      }
      if (visible && (!reduce || drag || vx || vy)) requestAnimationFrame(tick); else running = false;
    }
    function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
    box.addEventListener('pointerdown', function (e) {
      drag = true; lx = e.clientX; ly = e.clientY; lt = performance.now(); vx = vy = 0;
      box.setPointerCapture(e.pointerId); box.classList.add('drag', 'used'); start();
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; lt = performance.now();
      vy = dx * 0.45; vx = -dy * 0.45; ry += vy; rx += vx; apply();
    });
    function up() {
      if (!drag) return;
      drag = false; idle = 0; box.classList.remove('drag');
      if (performance.now() - lt > 90) vx = vy = 0;  // отпустили без броска — без инерции
      start();
    }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [0, -20], ArrowRight: [0, 20], ArrowUp: [20, 0], ArrowDown: [-20, 0] }[e.key];
      if (!k) return; e.preventDefault(); vx = k[0] * 0.12; vy = k[1] * 0.12; idle = 0; box.classList.add('used'); start();
    });
    apply();
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(box);
  }

  beans(); heroTilt(); cardTilt(); reveal(); card();
})();
