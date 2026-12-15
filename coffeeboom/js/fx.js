/* Coffee Boom — 3D-зёрна в первом экране + эффекты страницы */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var Q = window.CBQ || { tier: 2, dpr: function () { return Math.min(window.devicePixelRatio || 1, 2); }, on: function () {}, frame: function () {} };
  var lite = Q.tier < 2; // уровень графики меняется на лету (js/quality.js)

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
  function makeBean(T, seed, ws, hs) {
    var R = rng(seed);
    var g = new T.SphereGeometry(1, ws || 112, hs || 84);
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

  // Точки логотипа: квадратная рамка + буквы CB, нарисованные на невидимом холсте
  function logoPoints(mobile) {
    var S = 220, c = document.createElement('canvas'); c.width = c.height = S;
    var x = c.getContext('2d');
    x.strokeStyle = x.fillStyle = '#000';
    x.lineWidth = 14; x.strokeRect(14, 14, S - 28, S - 28);
    x.font = '500 134px Literata, Georgia, "Times New Roman", serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 9; x.fillText('CB', S / 2, S / 2 + 9); x.strokeText('CB', S / 2, S / 2 + 9);
    var d = x.getImageData(0, 0, S, S).data, step = mobile ? 7.6 : 6.2, pts = [];
    for (var yy = step / 2, row = 0; yy < S; yy += step * 0.87, row++) {
      for (var xx = step / 2 + (row % 2) * step / 2; xx < S; xx += step) {
        var jx = xx + (Math.random() - 0.5) * step * 0.35, jy = yy + (Math.random() - 0.5) * step * 0.35;
        if (d[(((jy | 0) * S) + (jx | 0)) * 4 + 3] > 120) pts.push([jx / S - 0.5, 0.5 - jy / S]);
      }
    }
    return { pts: pts, step: step / S };
  }

  function beans() {
    var cv = document.getElementById('beans'), stage = document.getElementById('logoStage');
    if (!cv || !window.THREE) return;
    var T = window.THREE, r;
    try {
      r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: Q.tier === 0 ? 'default' : 'high-performance' });
    } catch (e) { cv.remove(); return; }

    var mobile = matchMedia('(max-width: 960px)').matches;
    r.setPixelRatio(Q.dpr());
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

    var tex = surfaceTexture(T);
    function beanMat(tint, rough, simple) {
      // экономный/средний уровень — обычный PBR без лака и бархата: шейдер в 2–3 раза легче
      if (simple) return new T.MeshStandardMaterial({ vertexColors: true, color: tint, roughness: rough * 0.85, roughnessMap: tex, bumpMap: tex, bumpScale: 1.2 });
      return new T.MeshPhysicalMaterial({
        vertexColors: true, color: tint, roughness: rough, roughnessMap: tex,
        bumpMap: tex, bumpScale: 1.2, clearcoat: 0.35, clearcoatRoughness: 0.12,
        sheen: 0.25, sheenRoughness: 0.5, sheenColor: new T.Color(0x5a2e16)
      });
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    /* --- фоновые зёрна: крупные, вдалеке, в дымке --- */
    // сколько фоновых зёрен на каждом уровне (телефон / компьютер)
    function ambCount(t) { return t === 2 ? (mobile ? 5 : 10) : t === 1 && !mobile ? 5 : 0; }
    var amb = [], NA = 0;
    function makeAmbient() {
    var geos = [makeBean(T, 11), makeBean(T, 27), makeBean(T, 53)];
    var mats = [0xffffff, 0xf2e2d4, 0xffeadc, 0xe6d6cc].map(function (c, i) { return beanMat(c, 0.62 + (i % 3) * 0.06, false); });
    for (var k = 0; k < 10; k++) {
      var m = new T.Mesh(geos[k % 3], mats[k % 4]);
      m.rotation.set(rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3));
      scene.add(m);
      var asx = rnd(-1.1, 1.1), asy = rnd(-1.05, 1.05);
      if (!mobile) asx = rnd(0.92, 1.15) * (Math.random() < 0.5 ? 1 : -1); // только по краям экрана
      // на телефоне текст прижат к левому краю — в верхней части экрана зёрна только справа, наполовину за краем
      if (mobile) asx = asy > -0.3 ? rnd(0.98, 1.15) : (Math.random() < 0.5 ? -1 : 1) * rnd(0.95, 1.12);
      amb.push({ m: m, sx: asx, sy: asy, z: rnd(-13, -5), s: rnd(0.4, 0.7),
        rx: rnd(-0.4, 0.4), ry: rnd(-0.5, 0.5), fs: rnd(0.3, 0.7), ph: rnd(0, 6.3) });
    }
    }

    /* --- логотип из зёрен (один InstancedMesh) --- */
    // зёрен создаём с запасом: точки пересчитываются, когда загрузится фирменный шрифт знака
    var lp = logoPoints(mobile), P = lp.pts, CAP = Math.max(P.length * 1.5 | 0, mobile ? 500 : 800), n = 0;
    // геометрия и материал зерна логотипа по уровням — создаются по требованию
    var SEG = [[12, 9], [18, 12], [30, 22]], lgeos = [], lmats = [];
    function lgeo(t) { return lgeos[t] || (lgeos[t] = makeBean(T, 7, SEG[t][0], SEG[t][1])); }
    function lmat(t) { var k = t === 2 ? 1 : 0; return lmats[k] || (lmats[k] = beanMat(0xffffff, 0.6, k === 0)); }
    var inst = new T.InstancedMesh(lgeo(Q.tier), lmat(Q.tier), CAP);
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
    var logo = new T.Group(); logo.add(inst); scene.add(logo);
    var tint = new T.Color();
    var px = new Float32Array(CAP), py = new Float32Array(CAP), pz = new Float32Array(CAP),
        vx = new Float32Array(CAP), vy = new Float32Array(CAP), vz = new Float32Array(CAP),
        ax = new Float32Array(CAP), ay = new Float32Array(CAP), az = new Float32Array(CAP),
        dx = new Float32Array(CAP), dy = new Float32Array(CAP), dz = new Float32Array(CAP),
        delay = new Float32Array(CAP), bsz = new Float32Array(CAP);
    var L = 5; // размер логотипа в мировых единицах (пересчитывается под экран)
    for (var i = 0; i < CAP; i++) {
      var a = rnd(-1.9, 1.9), rad = rnd(0.9, 2.2);
      px[i] = Math.cos(a) * rad * L * 0.8 + L * 0.3; py[i] = Math.sin(a) * rad * L * 0.75; pz[i] = rnd(-12, 6);
      vx[i] = rnd(-0.6, 0.6); vy[i] = rnd(-0.6, 0.6);
      ax[i] = rnd(-0.6, 0.6); ay[i] = rnd(-0.6, 0.6); az[i] = rnd(0, 6.283); // повороты
      var u = rnd(0, 6.283), w = rnd(-0.4, 1);
      dx[i] = Math.cos(u); dy[i] = Math.sin(u); dz[i] = w * 1.6;
      bsz[i] = rnd(0.86, 1.14);
      var v = rnd(0.78, 1.15); tint.setRGB(v, v * rnd(0.93, 1), v * rnd(0.88, 1));
      inst.setColorAt(i, tint);
    }
    function setLogo(l) {
      lp = l; P = l.pts; n = Math.min(P.length, CAP); inst.count = n;
      for (var i = 0; i < n; i++) delay[i] = 0.35 + (P[i][0] + 0.5) * 1.1 + rnd(0, 0.35);
      maxDelay = 0; for (i = 0; i < n; i++) if (delay[i] > maxDelay) maxDelay = delay[i];
    }
    setLogo(lp);
    if (document.fonts && document.fonts.load) {
      Promise.race([document.fonts.load('500 134px Literata', 'CB'), new Promise(function (ok) { setTimeout(ok, 1500); })]).then(function () {
        if (document.fonts.check('500 134px Literata', 'CB')) { setLogo(logoPoints(mobile)); if (reduce) layout(); }
      });
    }

    var W = 1, H = 1, tanHalf = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
    function layout() {
      W = cv.clientWidth || 1; H = cv.clientHeight || 1;
      r.setSize(W, H, false);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      if (!stage) return;
      var cr = cv.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      var fh = 2 * tanHalf * cam.position.z, fw = fh * cam.aspect;
      logo.position.set(((sr.left + sr.width / 2 - cr.left) / W * 2 - 1) * fw / 2,
                        -((sr.top + sr.height / 2 - cr.top) / H * 2 - 1) * fh / 2, 0);
      L = Math.min(sr.width, sr.height * 0.92) / H * fh * 0.86;
      if (reduce) { for (var i = 0; i < n; i++) { px[i] = P[i][0] * L; py[i] = P[i][1] * L; pz[i] = 0; ax[i] = ay[i] = 0; } draw(0, 0); }
    }

    // курсор
    var mx = 0, my = 0, tx = 0, ty = 0, over = false, mlx = 1e9, mly = 1e9, ndc = new T.Vector3(), tmp = new T.Vector3();
    function toLocal(cx, cy) {
      var cr = cv.getBoundingClientRect();
      ndc.set((cx - cr.left) / W * 2 - 1, -((cy - cr.top) / H * 2 - 1), 0.5).unproject(cam);
      ndc.sub(cam.position).normalize();
      var t = (logo.position.z - cam.position.z) / ndc.z;
      tmp.copy(cam.position).addScaledVector(ndc, t);
      logo.worldToLocal(tmp);
      return tmp;
    }
    addEventListener('pointermove', function (e) {
      tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
      var cr = cv.getBoundingClientRect();
      over = e.clientY > cr.top && e.clientY < cr.bottom && e.pointerType !== 'touch';
      if (over) { var p = toLocal(e.clientX, e.clientY); mlx = p.x; mly = p.y; }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { over = false; });

    // взрыв по клику / тапу
    var hold = 0, time = 0, introAt = reduce ? 0 : -1;
    function burst(cx, cy) {
      var p = toLocal(cx, cy), bx = p.x, by = p.y;
      hold = time + 0.7;
      for (var i = 0; i < n; i++) {
        var ex = px[i] - bx, ey = py[i] - by, d = Math.sqrt(ex * ex + ey * ey) + 0.05, f = rnd(1.8, 4.2) * L / (0.35 + d / L);
        vx[i] += ex / d * f + rnd(-1, 1) * L * 0.2; vy[i] += ey / d * f + rnd(-1, 1) * L * 0.2; vz[i] += rnd(-0.4, 1.6) * L;
        ax[i] += rnd(-6, 6); ay[i] += rnd(-6, 6);
      }
      if (!running) start();
    }
    if (stage) stage.addEventListener('click', function (e) { if (!reduce) burst(e.clientX, e.clientY); });

    var dummy = new T.Object3D(), heroEl = document.getElementById('hero');
    function draw(t, dt, skipRender) {
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      var sc = window.scrollY, hh = heroEl ? heroEl.offsetHeight : H;

      // фон
      for (var j = 0; j < NA; j++) {
        var b = amb[j], fh = 2 * tanHalf * (cam.position.z - b.z), fw = fh * cam.aspect;
        b.m.position.set(b.sx * fw / 2 + Math.sin(t * b.fs + b.ph) * 0.3,
                         b.sy * fh / 2 + Math.cos(t * b.fs * 0.8 + b.ph) * 0.35 + sc * (fh / H) * 0.25, b.z);
        b.m.rotation.x += b.rx * dt; b.m.rotation.y += b.ry * dt;
        b.m.scale.setScalar(b.s * Math.min(1, t / 0.8 + 0.001));
      }

      // логотип: пружины + отталкивание от курсора + разлёт при прокрутке
      // слёт начинается, когда логотип виден; разлёт — когда он уходит за верх экрана
      var ti = introAt < 0 ? -1 : t - introAt, sr = stage ? stage.getBoundingClientRect() : null;
      var prog = sr ? (40 - sr.top) / (sr.height * 0.8) : sc / (hh * 0.75);
      var scat = Math.pow(Math.min(1, Math.max(0, prog)), 1.3) * L * 1.7;
      var K = 30, damp = Math.exp((t < hold ? -1.3 : -4.6) * dt), settle = Math.exp(-2.4 * dt);
      var R = L * 0.17, R2 = R * R, REP = 70 * L / 5, held = t < hold;
      var bs = lp.step * L * 0.86, grow = reduce ? 1 : ti < 0 ? 0 : Math.min(1, ti / 0.6);
      for (var i = 0; i < n; i++) {
        var on = !held && ti > delay[i] ? K : 0;
        var gx = P[i][0] * L + dx[i] * scat, gy = P[i][1] * L + dy[i] * scat, gz = dz[i] * scat;
        var fx = (gx - px[i]) * on, fy = (gy - py[i]) * on, fz = (gz - pz[i]) * on;
        if (over) {
          var ex = px[i] - mlx, ey = py[i] - mly, d2 = ex * ex + ey * ey;
          if (d2 < R2) { var d = Math.sqrt(d2) + 1e-4, f = 1 - d / R; f = f * f * REP; fx += ex / d * f; fy += ey / d * f; fz += f * 0.7; }
        }
        vx[i] = (vx[i] + fx * dt) * damp; vy[i] = (vy[i] + fy * dt) * damp; vz[i] = (vz[i] + fz * dt) * damp;
        px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt;
        ax[i] = (ax[i] + vy[i] * dt * 1.5) * settle; ay[i] = (ay[i] - vx[i] * dt * 1.5) * settle;
        dummy.position.set(px[i], py[i], pz[i]);
        dummy.rotation.set(ax[i], ay[i], az[i]);
        dummy.scale.setScalar(bs * bsz[i] * grow);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (lite) {
        var e = 0; for (var q = 0; q < n; q++) e += vx[q] * vx[q] + vy[q] * vy[q] + vz[q] * vz[q];
        energy = e / Math.max(1, n) / (L * L);
      }
      introDone = ti > 0 && ti > maxDelay + 0.8 && !held;
      var sway = lite ? 0 : 1;
      logo.rotation.y = mx * 0.32 + Math.sin(t * 0.45) * 0.06 * sway;
      logo.rotation.x = my * 0.18 + Math.cos(t * 0.38) * 0.04 * sway;

      glow.position.set(mx * 7, -my * 4.5, 5.5);
      cam.position.x = mx * 0.4; cam.lookAt(0, 0, 0);
      if (!skipRender) r.render(scene, cam);
    }

    var visible = true, running = false, last = 0, energy = 1, introDone = false, maxDelay = 2, calm = 0, lastScat = -1;
    function loop(now) {
      if (!visible || document.hidden) { running = false; return; }
      // облегчённый режим: когда зёрна собрались и ничего не двигается — перестаём рисовать (батарея и плавный скролл)
      if (lite && window.CB_READY && introDone && energy < 2e-5 && Math.abs(tx - mx) + Math.abs(ty - my) < 2e-3) {
        if (++calm > 20) { running = false; return; }
      } else calm = 0;
      if (!window.CB_READY) { last = now; requestAnimationFrame(loop); return; } // пока идёт заставка — не рисуем
      // физика подшагами: на слабых устройствах анимация идёт с той же скоростью
      if (now > last) Q.frame(now - last); // замер для автонастройки графики
      var real = Math.min(0.25, (now - last) / 1000 || 0), steps = Math.max(1, Math.ceil(real * 40)), dt = real / steps; last = now;
      for (var s = 0; s < steps; s++) { time += dt; draw(time, dt, s < steps - 1); }
      requestAnimationFrame(loop);
    }
    function start() { if (!running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(loop); } }

    // слёт зёрен — когда логотип на экране и заставка уже ушла
    var stageSeen = false;
    function tryIntro() { if (stageSeen && window.CB_READY && introAt < 0) { introAt = time; start(); } }
    document.addEventListener('cb-ready', tryIntro);
    if (stage && !reduce) new IntersectionObserver(function (es) {
      stageSeen = es[0].isIntersecting; tryIntro();
    }, { threshold: 0.35 }).observe(stage); else introAt = 0;
    new ResizeObserver(function () { layout(); if (!reduce) { calm = 0; start(); } }).observe(cv);
    // смена уровня графики на лету
    function applyTier(t) {
      lite = t < 2;
      r.setPixelRatio(Q.dpr());
      inst.geometry = lgeo(t); inst.material = lmat(t);
      var na = ambCount(t);
      if (na && !amb.length) makeAmbient();
      for (var j = 0; j < amb.length; j++) amb[j].m.visible = j < na;
      NA = Math.min(na, amb.length);
      layout(); calm = 0; if (reduce) draw(time, 0); else start();
    }
    applyTier(Q.tier);
    Q.on(applyTier);
    layout();
    // на экономном и среднем уровне цикл засыпает — будим его прокруткой и касаниями
    {
      var wake = function () { calm = 0; if (visible) start(); };
      addEventListener('scroll', wake, { passive: true });
      addEventListener('pointermove', wake, { passive: true });
      addEventListener('pointerdown', wake, { passive: true });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(cv);
    document.addEventListener('visibilitychange', start);
    if (!reduce) start();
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
    var sel = '.head, .fmt, .tile, .lvl, .how li, .kpi > div, .ticks li, .post, .fr-photos img, .map3d, .map-panel, .loy-grid > div:first-child > *, .stats > div, .photo-strip img';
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
      var k = Math.max(0, Math.min(1, (now - t0) / dur)), v = Math.round(n * (1 - Math.pow(1 - k, 3)));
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
    box.addEventListener('cb-spin', function () { if (reduce) return; vy = 21.6; vx = 0; idle = 0; start(); });
    apply();
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(box);
  }

  /* ---------- 7. Калькулятор кешбэка ---------- */
  function calc() {
    var V = document.getElementById('cVisits'), C = document.getElementById('cCheck');
    if (!V || !C) return;
    var oV = document.getElementById('oVisits'), oC = document.getElementById('oCheck'),
        rY = document.getElementById('rYear'), rM = document.getElementById('rMonth'), rL = document.getElementById('rLevel'),
        note = document.getElementById('cNote'), card = document.querySelector('.card3d'),
        pct = document.getElementById('cardPct'), cl = document.getElementById('cardLvl'),
        lvls = document.querySelectorAll('.lvl[data-l]');
    var T = CB_I18N.t, LANG = CB_I18N.lang;
    var NAMES = ['', 'Постоянный гость', 'Друг Coffee Boom', 'Завсегдатай'].map(T), RATE = [0, 5, 7, 10];
    var SHORT = ['', 'Постоянный', 'Друг', 'Завсегдатай'].map(T);
    var MIN = 2500, prevLevel = 0, shown = { y: 0, m: 0 }, anim = null;
    function fmt(n) { return Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₸'; }
    function quote(s) { return LANG === 'en' ? '“' + s + '”' : '«' + s + '»'; }
    function after(n) {   // «через 3 недели»
      if (LANG === 'kk') return n + ' аптадан кейін';
      if (LANG === 'en') return 'in ' + n + (n === 1 ? ' week' : ' weeks');
      var m = n % 10, h = n % 100; return 'через ' + n + ' ' + (m === 1 && h !== 11 ? 'неделю' : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? 'недели' : 'недель');
    }
    function times(n) {
      if (LANG === 'kk') return n + ' рет';
      if (LANG === 'en') return n + (n === 1 ? ' time' : ' times');
      var m = n % 10, h = n % 100; return n + ' ' + (m >= 2 && m <= 4 && (h < 10 || h >= 20) ? 'раза' : 'раз');
    }
    function fill(el) { el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%'); }
    function tween(y, m) {
      var fy = shown.y, fm = shown.m, t0 = performance.now(), d = reduce ? 1 : 450;
      if (anim) cancelAnimationFrame(anim);
      (function step(now) {
        var k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3);
        shown.y = fy + (y - fy) * e; shown.m = fm + (m - fm) * e;
        rY.textContent = '≈ ' + fmt(shown.y); rM.textContent = fmt(shown.m);
        if (k < 1) anim = requestAnimationFrame(step);
      })(t0);
    }
    function update() {
      var w = +V.value, chk = +C.value, visits = w * 52, total = 0;
      fill(V); fill(C);
      oV.textContent = times(w); oC.textContent = fmt(chk);
      // уровень растёт после 50 и 70 визитов за год; баллы — с заказа от 2 500 ₸
      for (var i = 1; i <= visits; i++) total += chk * (i <= 50 ? 0.05 : i <= 70 ? 0.07 : 0.10);
      var level = visits > 70 ? 3 : visits > 50 ? 2 : 1;
      if (chk < MIN) total = 0;
      tween(total, total / 12);
      rL.textContent = chk < MIN ? '—' : RATE[level] + '% · ' + SHORT[level];
      lvls.forEach(function (el) { el.classList.toggle('cur', +el.dataset.l === level); });
      if (chk < MIN) {
        note.className = 'calc-note warn';
        note.textContent = T('Баллы начисляются с заказа от 2 500 ₸ — добавьте десерт к кофе 🙂');
      } else {
        var parts = [];
        if (visits > 50) parts.push(quote(SHORT[2]) + ' — ' + after(Math.ceil(51 / w)));
        if (visits > 70) parts.push(quote(SHORT[3]) + ' — ' + after(Math.ceil(71 / w)));
        note.className = 'calc-note';
        note.textContent = (parts.length ? T('Новый уровень:') + ' ' + parts.join(', ') + '. ' : T('До уровня «Друг» нужно больше 50 визитов в год.') + ' ') +
          T('Расчёт примерный, по условиям программы.');
      }
      if (card && level !== prevLevel) {
        card.classList.remove('l1', 'l2', 'l3'); card.classList.add('l' + level);
        if (pct) pct.textContent = RATE[level];
        if (cl) cl.textContent = NAMES[level];
        if (prevLevel) card.dispatchEvent(new Event('cb-spin'));
        prevLevel = level;
      }
    }
    V.addEventListener('input', update); C.addEventListener('input', update);
    update();
  }

  beans(); cardTilt(); reveal(); card(); calc();
})();
