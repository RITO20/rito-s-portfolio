(() => {
  const T = window.THREE, BOOTHS = window.BOOTHS;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), canvas = $('scene');
  const state = { intro: true, visited: new Set() };
  const keys = {};
  let yaw = 0, pitch = 0, drag = null;

  // ---------- scene ----------
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new T.Scene();
  scene.background = new T.Color('#0b0f1c');
  scene.fog = new T.Fog('#0b0f1c', 18, 60);
  const cam = new T.PerspectiveCamera(70, 1, 0.1, 100);
  cam.position.set(0, 1.65, 6);
  scene.add(new T.HemisphereLight('#c8d4ff', '#1a1f33', 0.75));
  const sun = new T.DirectionalLight('#ffffff', 0.5); sun.position.set(4, 10, 6); scene.add(sun);

  const mat = (c, e) => new T.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.1, emissive: e || '#000000' });
  const box = (w, h, d, m, x, y, z, parent) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (parent || scene).add(o); return o; };
  const tex = (lines, color, w, h, big) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = '#0d1222'; g.fillRect(0, 0, w, h); g.strokeStyle = color; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((t, i) => { g.fillStyle = i === 0 ? color : '#e8ecf6'; g.font = (i === 0 ? 'bold ' + big : Math.round(big * 0.5)) + 'px monospace'; g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * big * 1.2); });
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  };

  const L = 44;
  box(16, 0.1, L + 12, mat('#151a2c'), 0, -0.05, -L / 2 + 4);
  for (let z = 8; z > -L; z -= 4) box(4, 0.012, 0.06, mat('#ffb340', '#4a3305'), 0, 0.01, z);
  box(0.3, 6, L + 12, mat('#11162a'), -8, 3, -L / 2 + 4);
  box(0.3, 6, L + 12, mat('#11162a'), 8, 3, -L / 2 + 4);
  box(16, 6, 0.3, mat('#11162a'), 0, 3, -L + 2);
  const welcome = new T.Mesh(new T.PlaneGeometry(9, 2.4), new T.MeshBasicMaterial({ map: tex(['DIPTADIP BARAI', 'EMBEDDED FIRMWARE & HARDWARE · 3 YEARS'], '#ffb340', 1536, 410, 120) }));
  welcome.position.set(0, 4.2, -L + 2.2); scene.add(welcome);

  const signs = [];
  BOOTHS.forEach((b, i) => {
    const left = i % 2 === 0, z = -4 - Math.floor(i / 2) * 9.5, g = new T.Group();
    g.position.set(left ? -5.4 : 5.4, 0, z); g.rotation.y = left ? Math.PI / 2 : -Math.PI / 2; scene.add(g);
    const accent = new T.Color(b.color);
    box(5.2, 0.25, 4, mat('#1c2340'), 0, 0.125, 0, g);
    box(5.2, 3.6, 0.2, mat('#141a30'), 0, 1.8, -2, g);
    box(5.2, 0.08, 0.22, mat(b.color, accent.clone().multiplyScalar(0.8)), 0, 3.62, -2, g);
    const title = new T.Mesh(new T.PlaneGeometry(4.6, 1.15), new T.MeshBasicMaterial({ map: tex([b.sign, 'BOOTH ' + b.no], b.color, 1024, 256, 84) }));
    title.position.set(0, 2.9, -1.88); g.add(title);
    const light = new T.PointLight(b.color, 0.9, 7); light.position.set(0, 3, 0.5); g.add(light);
    box(1.4, 0.9, 1.0, mat('#262e4d'), -1.1, 0.7, -0.6, g);
    const pm = mat('#2b3356', accent.clone().multiplyScalar(0.35));
    if (b.prop === 'device') { box(0.9, 0.12, 0.6, mat('#123d2c', accent.clone().multiplyScalar(0.3)), -1.1, 1.21, -0.6, g); box(0.18, 0.06, 0.18, mat('#0b0e1a'), -1.1, 1.3, -0.6, g); }
    if (b.prop === 'camera') { box(0.5, 0.5, 0.5, pm, -1.1, 1.4, -0.6, g); const l = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.25, 24), mat('#0b0e1a')); l.rotation.x = Math.PI / 2; l.position.set(-1.1, 1.4, -0.28); g.add(l); }
    if (b.prop === 'board') { box(1.1, 0.06, 0.8, mat('#0f4a32'), -1.1, 1.18, -0.6, g); box(0.35, 0.08, 0.35, mat('#222222'), -1.1, 1.25, -0.6, g); }
    if (b.prop === 'cabinet') box(0.9, 1.6, 0.6, pm, -1.1, 1.95, -0.6, g);
    if (b.prop === 'antenna') { const a = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.6, 8), mat('#cfd6e6')); a.position.set(-1.1, 1.95, -0.6); g.add(a); box(0.5, 0.3, 0.4, pm, -1.1, 1.3, -0.6, g); }
    if (b.prop === 'screen') box(1.0, 0.65, 0.08, mat('#0d1222', accent.clone().multiplyScalar(0.5)), -1.1, 1.55, -0.6, g);
    if (b.prop === 'engine') { const e = new T.Mesh(new T.CylinderGeometry(0.45, 0.35, 1.2, 24), pm); e.rotation.z = Math.PI / 2; e.position.set(-1.1, 1.6, -0.6); g.add(e); }
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.1, 8), mat('#3a4266')); pole.position.set(1.4, 0.8, 1.4); g.add(pole);
    const sign = new T.Mesh(new T.PlaneGeometry(1.5, 1.0), new T.MeshBasicMaterial({ map: tex(['READ ME', b.sign, 'click to open'], b.color, 600, 400, 64) }));
    sign.position.set(1.4, 1.55, 1.45); sign.rotation.x = -0.25; sign.userData.booth = i; g.add(sign); signs.push(sign);
  });

  // ---------- movement ----------
  const walk = (f, s) => {
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    cam.position.x = Math.max(-3.4, Math.min(3.4, cam.position.x - sin * f + cos * s));
    cam.position.z = Math.max(-40, Math.min(7, cam.position.z - cos * f - sin * s));
    cam.rotation.set(pitch, yaw, 0, 'YXZ');
  };
  const step = (dt) => {
    const sp = 4.2 * dt; let f = 0, s = 0;
    if (keys.w || keys.arrowup) f += 1; if (keys.s || keys.arrowdown) f -= 1;
    if (keys.a) s -= 1; if (keys.d) s += 1;
    if (keys.arrowleft) yaw += 1.8 * dt; if (keys.arrowright) yaw -= 1.8 * dt;
    walk(f * sp, s * sp);
  };

  // ---------- signboard card ----------
  const openCard = (i) => {
    const b = BOOTHS[i];
    state.visited.add(i); $('visited').textContent = 'Booths read ' + state.visited.size + ' / 8';
    const card = $('card'); card.style.setProperty('--c', b.color);
    $('cardMeta').textContent = 'BOOTH ' + b.no + ' · ' + b.kind;
    $('cardTitle').textContent = b.title; $('cardBody').textContent = b.body;
    $('cardDid').replaceChildren(...b.did.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    $('cardTags').replaceChildren(...b.tags.map(t => Object.assign(document.createElement('span'), { textContent: t })));
    card.hidden = false;
  };
  const closeCard = () => { $('card').hidden = true; stage.focus(); };
  const ray = new T.Raycaster();
  const pick = (e) => {
    const rc = canvas.getBoundingClientRect();
    const v = new T.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(v, cam);
    const hit = ray.intersectObjects(signs)[0];
    if (hit && hit.distance < 9) openCard(hit.object.userData.booth);
  };

  // ---------- input (scoped to the stage) ----------
  const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
  stage.addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (MOVE_KEYS.includes(k)) { e.preventDefault(); keys[k] = true; } if (k === 'escape') closeCard(); });
  stage.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  stage.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    yaw -= dx * 0.005; pitch = Math.max(-0.6, Math.min(0.6, pitch - dy * 0.004)); walk(0, 0);
  });
  canvas.addEventListener('pointerup', (e) => { const d = drag; drag = null; if (d && d.moved < 6 && !state.intro) pick(e); });
  $('stepF').onclick = () => walk(1.2, 0);
  $('stepB').onclick = () => walk(-1.2, 0);
  $('turnL').onclick = () => { yaw += 0.35; walk(0, 0); };
  $('turnR').onclick = () => { yaw -= 0.35; walk(0, 0); };
  $('enter').onclick = () => { state.intro = false; $('intro').hidden = true; stage.focus(); };
  $('close').onclick = closeCard;

  // ---------- render loop ----------
  const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(fit).observe(stage); fit();
  const clock = new T.Clock();
  const loop = () => { requestAnimationFrame(loop); step(Math.min(clock.getDelta(), 0.05)); renderer.render(scene, cam); };
  loop();
})();
