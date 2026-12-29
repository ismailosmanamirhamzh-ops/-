/*! © 2026 Ismueil Osman (إسماعيل عثمان) — ismueilosman.com. All rights reserved. Unauthorized copying or reuse is prohibited. */
/* كاميرا ميرورلس ثلاثية الأبعاد (Three.js) — تدور 360° مع السحب وتنتهي والعدسة مواجهة للزائر.
   إذا تعذّر WebGL أو تحميل المكتبة تبقى صورة الكاميرا القديمة كما هي. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const stage = document.getElementById('cam3d');
const oldCam = document.getElementById('cam');
/* يعمل حتى مع «تقليل الحركة» في الآيفون: يظهر المجسّم ثابتاً بلا دوران. وإذا فشل أي شيء تبقى صورة الكاميرا الثابتة. */
if (stage) { try { init(); } catch (e) { fail(); } }
function fail() {
  const d = document.documentElement; d.classList.add('c3p'); d.classList.remove('cam3d-on'); if (window.__c3fail) window.__c3fail(); else d.classList.remove('c3p');
  const c = stage && stage.querySelector('canvas'); if (c) c.remove();
}

function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { if (window.__c3fail) window.__c3fail(); else document.documentElement.classList.remove('c3p'); return; }
  const coarse = matchMedia('(pointer:coarse)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const cv = renderer.domElement;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  cv.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studioEnv(), 0.02).texture;

  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 500);

  /* ---------- إضاءة ---------- */
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x1a1208, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(-14, 18, 22); scene.add(key);
  const rim = new THREE.DirectionalLight(0xf2b45a, 2.4); rim.position.set(18, 6, -16); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0x8fb4ff, 1.4); rim2.position.set(-18, -4, -12); scene.add(rim2);

  /* ---------- المجسم (الوحدة = سم، الواجهة باتجاه +Z): كاميرا احترافية بدون أي شعار ---------- */
  const { model, lens, M, add, LX, LY, FRONT, LENS_R } = buildCamera(renderer);
  const LENS_FRONT_Z = 2.4 + FRONT;

  /* ---------- الشاشة الخلفية ---------- */
  try {
    const GOLD = '#f2b45a';
    const canvasTex = (w, h, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
    };
    // الشاشة الخلفية تعرض صورة من أعمالي مع واجهة الكاميرا
    const scr = model.children.find(m => m.userData.scr);
    const img = new Image();
    img.onload = () => {
      const t = canvasTex(1024, 630, (g, w, h) => {
        const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
        g.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, w, 54); g.fillRect(0, h - 54, w, 54);
        g.fillStyle = '#fff'; g.font = '600 30px "Helvetica Neue",Arial,sans-serif'; g.textBaseline = 'middle';
        g.fillText('1/250   F1.4   ISO 100', 28, h - 27);
        g.textAlign = 'right'; g.fillStyle = GOLD; g.fillText('● REC 4K', w - 28, 27);
        g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('ISMUEIL OSMAN', 28, 27);
        g.strokeStyle = GOLD; g.lineWidth = 4; const bx = w / 2, by = h / 2, bs = 70, bl = 22;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { g.beginPath(); g.moveTo(bx + sx * bs, by + sy * (bs - bl)); g.lineTo(bx + sx * bs, by + sy * bs); g.lineTo(bx + sx * (bs - bl), by + sy * bs); g.stroke(); });
      });
      if (scr) { scr.material = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xd8d8d8 }); dirty = true; }
    };
    img.src = 'assets/img/studio-lighting.webp';
  } catch (e) { console.error(e); }

  /* ---------- قطع الكاميرا لقسم «من الداخل»: كل قطعة = خدمة ---------- */
  const parts = {};
  ['lens', 'sensor', 'top', 'screen', 'card', 'battery', 'body'].forEach(k => { parts[k] = new THREE.Group(); });
  [...model.children].forEach(o => {
    let k = 'body';
    const p = o.position;
    if (o.userData.k) k = o.userData.k;
    else if (o === lens || (Math.abs(p.x - LX) < 0.01 && Math.abs(p.y - LY) < 0.01 && p.z > 1.5 && p.z < 2.5)) k = 'lens';
    else if (p.y >= 3.2) k = 'top';
    else if (p.z <= -1.9 && p.y < 2.2) k = 'screen';
    parts[k].add(o);
  });
  // قطع داخلية مخفية داخل الجسم، تظهر فقط لما تتفكك الكاميرا
  const sensorM = new THREE.MeshPhysicalMaterial({ color: 0x0b3328, roughness: 0.12, metalness: 0.75, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [200, 750], emissive: 0x0b4a36, emissiveIntensity: 0.55 });
  add(new RoundedBoxGeometry(4.8, 3.6, 0.35, 2, 0.1), M.shell, LX, LY, 1.05, parts.sensor);
  add(new THREE.PlaneGeometry(3.7, 2.5), sensorM, LX, LY, 1.24, parts.sensor);
  add(new RoundedBoxGeometry(4.0, 2.8, 0.06, 1, 0.02), M.gold, LX, LY, 1.22, parts.sensor);
  const cardM = new THREE.MeshStandardMaterial({ color: 0x15161b, roughness: 0.35, metalness: 0.3 });
  add(new RoundedBoxGeometry(2.4, 3.2, 0.24, 2, 0.08), cardM, 4.2, -1.3, -0.3, parts.card);
  add(new THREE.PlaneGeometry(2.1, 0.9), M.gold, 4.2, -0.2, -0.17, parts.card);
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.22, 0.55, 0.05), M.gold, 3.3 + i * 0.36, -2.55, -0.17, parts.card);
  add(new RoundedBoxGeometry(2.1, 5.2, 2.3, 3, 0.3), M.dark, -4.6, -0.7, 0.7, parts.battery);
  add(new RoundedBoxGeometry(2.16, 0.5, 2.36, 2, 0.15), M.gold, -4.6, 1.2, 0.7, parts.battery);
  add(new RoundedBoxGeometry(0.9, 0.35, 0.9, 2, 0.1), M.metal, -4.6, 2.05, 0.7, parts.battery);
  Object.values(parts).forEach(g => { mergeStatic(g); model.add(g); });
  // زوايا كل قطعة، نحسب منها الإطار عشان ما ينقص شيء وهي مفككة
  model.updateMatrixWorld(true);
  const CORN = {}; for (const k in parts) { const b = new THREE.Box3().setFromObject(parts[k]), c = CORN[k] = []; for (let i = 0; i < 8; i++) c.push(model.worldToLocal(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z))); }
  const PART_C = { lens: [LX, LY, 2.4 + FRONT * 0.55], sensor: [LX, LY, 1.2], top: [0.9, 4.4, 0], screen: [1.3, -0.6, -2.2], card: [4.2, -1.3, -0.3], battery: [-4.6, -0.6, 0.7] };

  // توسيط المجسم حول مركزه
  model.position.set(-0.3, 0, -4.0);
  const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);

  /* ---------- الحالة والرسم ---------- */
  let W = 1, H = 1, E = 0, SW = 0, dirty = true, visible = true;
  let docked = false, shotT = -1;   // الكاميرا المرافقة في زاوية الشاشة
  let mode = 'hero', insP = 0, exNow = -1;   // hero | ins | dock
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => t * t * (3 - 2 * t);
  const lensWorld = new THREE.Vector3();

  function size() {
    const r = (mode === 'dock' ? dock : mode === 'ins' ? insStage : stage).getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === W && h === H) return;   // ما نعيد بناء اللوحة إذا المقاس ما تغيّر (يمنع الوميض مع شريط عنوان الجوال)
    W = w; H = h; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = true;
  }

  function frame() {
    if (!dirty || !visible) return;
    dirty = false;
    if (mode === 'ins') { insFrame(); return; }
    explode(0);
    if (docked) { dockFrame(); return; }
    const e = E, k = 1 - e;
    // دوران كامل 360° + زاوية بداية ثلاثة أرباع، وينتهي والعدسة مواجهة
    pivot.rotation.y = -(Math.PI + 0.6) * k + SW * 0.012 * k;   // نص لفة هادئة بدل لفة كاملة سريعة
    pivot.rotation.x = 0.32 * k - Math.abs(SW) * 0.002 * k;
    pivot.rotation.z = -0.06 * k;
    pivot.updateMatrixWorld(true);

    // موقع مركز واجهة العدسة في العالم
    lensWorld.set(LX, LY, LENS_FRONT_Z); model.localToWorld(lensWorld);

    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const fitW = 13.5 / (2 * tanH * cam.aspect) * 1.9, fitH = 11 / (2 * tanH) * 1.9;
    const dStart = Math.max(fitW, fitH, 34);
    const targetPx = Math.min(W, H) * 0.215;                       // نصف قطر العدسة النهائي على الشاشة
    const dEnd = LENS_R * (H / 2) / (targetPx * tanH);
    const t = sm(Math.min(1, Math.max(0, (e - 0.35) / 0.65)));
    const tx = lerp(0, lensWorld.x, t), ty = lerp(0.4, lensWorld.y, t), tz = lerp(0, lensWorld.z, t);
    cam.position.set(tx, ty + lerp(2.2, 0, t), tz + lerp(dStart, dEnd, t));
    cam.lookAt(tx, ty, tz);
    renderer.render(scene, cam);
  }

  let dead = false;
  /* حارس الأداء: إذا الجهاز ضعيف والرسم بطيء فعلًا، نتحول للصورة الثابتة بدل التقطيع */
  let pfLast = 0, pfN = 0, pfSlow = 0;
  function perfGuard(t) {
    if (pfN > 120 || mode !== 'hero' || !dirty) { pfLast = 0; return; }
    if (pfLast) { const d = t - pfLast; if (d < 400) { pfN++; if (d > 45) pfSlow++; } }
    pfLast = t;
    if (pfN === 120 && pfSlow > 70) { dead = true; fail(); }
  }
  function loop(t) { if (dead) return; try { perfGuard(t); flashLight(); frame(); } catch (e) { dead = true; fail(); return; } if (!dead) requestAnimationFrame(loop); }
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); dead = true; fail(); });

  stage.appendChild(cv);
  if (oldCam) oldCam.style.display = 'none';
  document.documentElement.classList.add('cam3d-on');
  document.documentElement.classList.remove('c3p');
  size();
  /* ---------- الكاميرا المرافقة: بعد المقدمة تنتقل نفس الكاميرا لزاوية الشاشة وترافق الزائر ---------- */
  const reduceM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const dock = document.createElement('button');
  dock.type = 'button'; dock.className = 'c3dock';
  const dockLabel = () => document.documentElement.lang === 'en' ? 'Back to top' : 'العودة للأعلى';
  dock.setAttribute('aria-label', dockLabel()); dock.title = dockLabel();
  dock.addEventListener('pointerenter', () => { dock.setAttribute('aria-label', dockLabel()); dock.title = dockLabel(); });
  dock.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: reduceM ? 'auto' : 'smooth' }); });
  document.body.appendChild(dock);
  const insSec = document.getElementById('inside'), insStage = document.getElementById('insStage');
  const insLb = insSec ? [...insSec.querySelectorAll('.ins-list li')] : [];
  let heroVis = true, insVis = false;
  function setMode(m) {
    if (m === mode) return;
    mode = m; docked = m === 'dock';
    (m === 'dock' ? dock : m === 'ins' ? insStage : stage).appendChild(cv);
    document.documentElement.classList.toggle('c3-docked', docked);
    if (insSec) insSec.classList.toggle('ins-live', m === 'ins');
    size();
  }
  function pickMode() { const was = mode; setMode(heroVis ? 'hero' : (insVis && insStage ? 'ins' : 'dock')); if (mode === 'ins') { insProg(); if (reduceM && was !== 'ins') shutter(0.9, true); } visible = true; dirty = true; }
  /* تفكيك: كل قطعة تبتعد باتجاهها، وتلف شوي */
  const OFF_L = { lens: [0, 0.4, 11], sensor: [0, 0.2, 5.2], top: [0, 6.8, -0.5], screen: [0, -0.4, -9], card: [2.6, -6.6, 2.6], battery: [-7.5, -4.6, 1.5] };
  const OFF_P = { lens: [0, -4.6, 6.6], sensor: [0, 2.8, 4.6], top: [0, 9.2, 0], screen: [0, -1.6, -7.5], card: [-4.6, -7.4, -3.2], battery: [-3, 5.2, -2] };
  const SPIN = { lens: [0, 0, 0.9], sensor: [0.35, 0.5, 0], top: [0.3, 0, 0.2], screen: [-0.25, 0.4, 0], card: [0.6, -0.8, 0.5], battery: [-0.4, 0.7, -0.3] };
  function explode(a) {
    if (a === exNow) return; exNow = a;
    const O = cam.aspect < 0.85 ? OFF_P : OFF_L;
    for (const k in O) { const g = parts[k], o = O[k], r = SPIN[k]; g.position.set(o[0] * a, o[1] * a, o[2] * a); g.rotation.set(r[0] * a, r[1] * a, r[2] * a); }
  }
  const tmpV = new THREE.Vector3();
  let insFlashed = false, lastAct = -2, capLang = '';
  const insCap = insSec && insSec.querySelector('.ins-cap');
  let insFl = null;
  if (insStage) { insFl = document.createElement('div'); insFl.setAttribute('aria-hidden', 'true');
    insFl.style.cssText = 'position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.95) 0,rgba(255,244,225,.6) 25%,rgba(255,220,170,0) 65%)';
    insStage.parentElement.appendChild(insFl); }
  function insFrame() {
    const p = reduceM ? 0.6 : insP;
    const cl = v => Math.min(1, Math.max(0, v));
    const a = sm(cl((p - 0.06) / 0.3)) * (1 - sm(cl((p - 0.84) / 0.12)));
    exNow = -1; explode(a);
    const portrait = cam.aspect < 0.85;
    pivot.rotation.y = lerp(-0.35, portrait ? 0.62 : 0.95, sm(cl(p / 0.5))) - (portrait ? 0 : 0.25) * sm(cl((p - 0.5) / 0.4));
    pivot.rotation.x = lerp(0.12, 0.3, a);
    pivot.rotation.z = 0;
    pivot.updateMatrixWorld(true);
    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const mx = tanH * cam.aspect * (portrait ? 0.93 : lerp(0.8, 0.7, a)), my = tanH * lerp(0.8, portrait ? 0.9 : 0.93, a), pts = [];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const k in CORN) for (const c of CORN[k]) { const v = c.clone().applyMatrix4(parts[k].matrixWorld); pts.push(v); if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y; }
    let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = 0;
    for (let n = 0; n < 4; n++) {   // نوازن المركز مع المنظور ثم نأخذ المسافة اللي تكفي كل القطع
      d = 0; for (const v of pts) d = Math.max(d, v.z + Math.abs(v.x - cx) / mx, v.z + Math.abs(v.y - cy) / my);
      let l = 1e9, r = -1e9, b = 1e9, t = -1e9; for (const v of pts) { const q = d - v.z, X = (v.x - cx) / q, Y = (v.y - cy) / q; if (X < l) l = X; if (X > r) r = X; if (Y < b) b = Y; if (Y > t) t = Y; }
      cx += (l + r) / 2 * d; cy += (b + t) / 2 * d;
    }
    d = 0; for (const v of pts) d = Math.max(d, v.z + Math.abs(v.x - cx) / mx, v.z + Math.abs(v.y - cy) / my);
    cam.position.set(cx, cy, d); cam.lookAt(cx, cy, 0);
    renderer.render(scene, cam);
    // تسميات القطع: تتبع كل قطعة على الشاشة، والنشطة تتغير مع التمرير
    const act = a > 0.85 ? Math.min(4, Math.floor(cl((p - 0.36) / 0.48) * 5)) : -1;
    const lws = insLb.map(li => li.offsetWidth);
    insLb.forEach((li, i) => {
      const k = li.dataset.p, c = PART_C[k]; if (!c) return;
      tmpV.set(c[0], c[1], c[2]).applyMatrix4(parts[k].matrixWorld);
      tmpV.project(cam);
      let x = (tmpV.x * 0.5 + 0.5) * W, y = (-tmpV.y * 0.5 + 0.5) * H;
      const right = x > W * 0.5, lw = lws[i] + 10;
      x = right ? Math.min(x, W - lw) : Math.max(x, lw);   // التسمية ما تطلع برا الشاشة
      y = Math.min(H - 28, Math.max(28, y));
      li.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      li.classList.toggle('flip', right);
      li.classList.toggle('show', a > 0.8);
      li.classList.toggle('act', i === act);
    });
    const lang = document.documentElement.lang;
    if (act !== lastAct || lang !== capLang) {
      if (act !== lastAct && act >= 0) shutter(0.9, true);   // لقطة لكل قطعة/خدمة (الصوت يشتغل حتى مع «تقليل الحركة»)
      lastAct = act; capLang = lang;
      if (insCap) { const sp = act >= 0 && insLb[act].querySelector('span'); insCap.innerHTML = sp ? '<b dir="ltr">0' + (act + 1) + '</b>' + sp.innerHTML : ''; insCap.classList.toggle('on', !!sp); }
    }
    // لما تتركب من جديد: فلاش وصوت غالق
    if (p > 0.94 && !insFlashed) {
      insFlashed = true; shutter(1);
      if (!reduceM) flashT = performance.now();
      if (insFl && !reduceM) insFl.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.08 }, { opacity: 0.3, offset: 0.35 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
    }
    if (p < 0.85) insFlashed = false;
  }
  function dockFrame() {
    const st = window.scrollY || 0;
    let kick = 0;
    if (shotT >= 0) { const t = (performance.now() - shotT) / 520; if (t >= 1) shotT = -1; else { kick = Math.sin(t * Math.PI); dirty = true; } }
    pivot.rotation.y = reduceM ? -0.55 : -0.55 + Math.sin(st * 0.0011) * 0.5;
    pivot.rotation.x = 0.16 + kick * 0.12;
    pivot.rotation.z = -0.03;
    pivot.updateMatrixWorld(true);
    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const d = Math.max(13.5 / (2 * tanH * cam.aspect), 11 / (2 * tanH)) * 1.5 * (1 + kick * 0.05);
    cam.position.set(0, 0.6, d); cam.lookAt(0, 0.2, 0);
    renderer.render(scene, cam);
  }
  new IntersectionObserver(es => { heroVis = es[0].isIntersecting; pickMode(); }).observe(stage);
  if (insStage) new IntersectionObserver(es => { insVis = es[0].isIntersecting; pickMode(); }).observe(insStage);
  function insProg() { if (!insSec) return; const r = insSec.getBoundingClientRect(); insP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); }
  addEventListener('scroll', () => { if (mode === 'ins') { insProg(); dirty = true; } else if (docked && !reduceM) dirty = true; }, { passive: true });
  insProg();
  addEventListener('resize', size);
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => size()); [stage, dock, insStage].forEach(el => el && ro.observe(el)); }
  /* ---------- فلاش التصوير: مرة واحدة لما تكتمل اللفة والعدسة مواجهة للزائر ---------- */
  const host = stage.parentElement;
  const fl = document.createElement('div');
  fl.setAttribute('aria-hidden', 'true');
  fl.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 46%,rgba(255,255,255,1) 0,rgba(255,250,235,.92) 18%,rgba(255,236,200,.55) 42%,rgba(255,220,170,0) 72%)';
  host.appendChild(fl);
  const pop = new THREE.PointLight(0xffffff, 0, 60, 1.5); pop.position.set(0, 2, 30); scene.add(pop);
  let fired = false, flashT = -1;
  function flash() {
    fired = true; flashT = performance.now();
    fl.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.08 }, { opacity: 0.35, offset: 0.35 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
    if (navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)) try { navigator.vibrate(18); } catch (_) {}
    shutter();
  }
  /* صوت غالق الكاميرا: تكتين قصيرتين مولّدتين بالصوت الرقمي، بلا ملفات.
     المتصفح يسمح بالصوت فقط بعد أن يضغط الزائر على شيء في الصفحة؛ غير ذلك نسكت بهدوء. */
  let actx = null;
  /* ---------- صوت محرّك الزوم: يشتغل مع سرعة التمرير، ويسكت لما يوقف الزائر ---------- */
  function audio() {
    if (window.SND && !window.SND.on()) return null;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    // نحاول دائماً: بعض المتصفحات تسمح بالصوت تلقائياً (زائر متكرر، أو الموقع مضاف للشاشة الرئيسية)
    try { actx = actx || new AC(); if (actx.state === 'suspended') actx.resume(); } catch (_) { return null; }
    const ua = navigator.userActivation;
    return actx.state === 'running' || (ua && ua.hasBeenActive) ? actx : null;
  }
  let zs = null, zT = 0, zAcc = 0;
  function zoomSound(v, pitch) {
    try {
      const ctx = audio(); if (!ctx) return;
      if (!zs) {
        const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
        let b = 0; for (let i = 0; i < n; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 6; }   // ضجيج ناعم مثل محرّك صغير
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.5; bp.frequency.value = 900;
        const g = ctx.createGain(); g.gain.value = 0;
        src.connect(bp).connect(g).connect(ctx.destination); src.start();
        const osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 80;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
        const og = ctx.createGain(); og.gain.value = 0;
        osc.connect(lp).connect(og).connect(ctx.destination); osc.start();
        zs = { g, og, bp, osc };
      }
      const now = ctx.currentTime, amp = Math.min(1, Math.abs(v) * 2.4);
      zs.g.gain.setTargetAtTime(0.11 * amp, now, 0.03);
      zs.og.gain.setTargetAtTime(0.022 * amp, now, 0.03);
      zs.bp.frequency.setTargetAtTime(650 + pitch * 1700 + amp * 300, now, 0.06);
      zs.osc.frequency.setTargetAtTime(62 + pitch * 70 + amp * 35, now, 0.06);
      // تكّات خفيفة مثل حلقة الزوم وهي تلف
      zAcc += Math.abs(v) * 0.016;
      if (zAcc > 0.06) { zAcc = 0; const t = now + 0.005, o = ctx.createOscillator(), tg = ctx.createGain(); o.type = 'square'; o.frequency.value = 2600 + pitch * 900;
        tg.gain.setValueAtTime(0.0001, t); tg.gain.exponentialRampToValueAtTime(0.012, t + 0.002); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
        o.connect(tg).connect(ctx.destination); o.start(t); o.stop(t + 0.02); }
      clearTimeout(zT); zT = setTimeout(zoomStop, 70);   // يسكت فور ما توقف العدسة
    } catch (_) {}
  }
  function zoomStop() { clearTimeout(zT); if (!zs || !actx) return; const t = actx.currentTime; zs.g.gain.setTargetAtTime(0, t, 0.025); zs.og.gain.setTargetAtTime(0, t, 0.025); }
  let zPrev = 0, zPrevT = 0;
  function zoomFrom(x, pitch) {   // x: قيمة تتغير مع التمرير (0..1)
    const t = performance.now(), dt = Math.max(16, t - zPrevT), v = (x - zPrev) / dt * 1000;
    zPrev = x; zPrevT = t;
    if (Math.abs(v) > 0.02 && dt < 400) zoomSound(v, pitch); else if (dt >= 400) zoomStop();
  }
  function shutter(vol = 1, beep = false) {
    try {
      if (!audio()) return;
      const t0 = actx.currentTime + 0.01;
      const click = (t, dur, freq, vol) => {
        const n = Math.floor(actx.sampleRate * dur), buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
        const src = actx.createBufferSource(); src.buffer = buf;
        const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 0.9;
        const g = actx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(bp).connect(g).connect(actx.destination); src.start(t);
      };
      if (beep) {   // صفّارة تأكيد التركيز قبل اللقطة، مثل الكاميرات الحقيقية
        [0, 0.07].forEach(dt => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = 2400;
          g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.05 * vol, t0 + dt + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.05);
          o.connect(g).connect(actx.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.06); });
      }
      const s0 = t0 + (beep ? 0.2 : 0);
      click(s0, 0.045, 3200, 0.35 * vol);          // فتح الغالق
      click(s0 + 0.075, 0.06, 2200, 0.28 * vol);   // إغلاقه
    } catch (_) {}
  }
  function flashLight() {
    if (flashT < 0) return;
    const t = (performance.now() - flashT) / 420;
    pop.intensity = t < 1 ? 900 * Math.pow(1 - t, 2) : 0;
    if (t >= 1) flashT = -1;
    dirty = true;
  }

  window.CAM3D = { set(e, sway) {
    if (e !== E && mode === 'hero' && !reduceM) { const z = Math.min(1, Math.max(0, (e - 0.35) / 0.65)), z0 = Math.min(1, Math.max(0, (E - 0.35) / 0.65)); if (z !== z0) zoomFrom(z, z); else zoomStop(); }
    if (e !== E || sway !== SW) { E = e; SW = sway; dirty = true; }
  }, flash, shutter, unlock() { audio(); },
    /* لقطة لكل قسم جديد: الكاميرا المرافقة تومض وتطلق الغالق */
    shot() {
      if (!docked) return;
      if (!reduceM) { shotT = performance.now(); flashT = shotT; dock.classList.remove('shot'); void dock.offsetWidth; dock.classList.add('shot'); }
      shutter(0.55, true); dirty = true;
    } };   /* الفلاش يطلقه app.js بعد ما يقفل التركيز على الاسم */
  requestAnimationFrame(loop);
  document.documentElement.classList.add('cam3d-on');
}

/* استوديو إضاءة: لوحات ناعمة تعطي لمعات طويلة مثل تصوير المنتجات */
function studioEnv() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x07070a);
  const p = (x, y, z, w, h, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(0, 9, 1, 11, 5, 0xffffff, 7); p(-10, 3, 5, 2.2, 11, 0xfff2e2, 9); p(9, 2, 6, 1.3, 10, 0xffffff, 7); p(10, 1, -6, 5, 8, 0xffb45a, 4.5); p(-9, 0, -7, 5, 8, 0x7fa4ff, 4);
  p(0, -9, 0, 14, 14, 0x2a2440, .8); p(0, 3, 12, 9, 2, 0xffffff, 1.6);
  return s;
}
function buildCamera(renderer) {
  const AN = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const cvs = (w, h, draw, srgb) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = AN; return t; };
  const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // حبيبات الجلد: خلايا صغيرة متلاصقة قابلة للتكرار
  const S = 256, seeds = [], G = 20; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) seeds.push([(i + .15 + rnd() * .7) / G * S, (j + .15 + rnd() * .7) / G * S]);
  const leather = rep(cvs(S, S, g => { const im = g.createImageData(S, S), cs = S / G;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let a = 1e9, b = 1e9; const ci = x / cs | 0, cj = y / cs | 0;
      for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const q = seeds[((ci + u + G) % G) * G + (cj + v + G) % G]; let dx = Math.abs(x - q[0]), dy = Math.abs(y - q[1]); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const v = Math.min(255, 40 + (Math.sqrt(b) - Math.sqrt(a)) * 34), k = (y * S + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0); }), .85, .85);
  const grain = rep(cvs(256, 256, g => { const im = g.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = 105 + rnd() * 70; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }), .55, .55);
  const grainL = grain.clone(); grainL.repeat.set(10, 2); grainL.needsUpdate = true;
  const P = o => new THREE.MeshPhysicalMaterial(o), D = o => new THREE.MeshStandardMaterial(o);
  const M = {
    body: P({ color: 0x121214, roughness: .66, metalness: 0, bumpMap: leather, bumpScale: .9, clearcoat: .12, clearcoatRoughness: .55 }),
    shell: P({ color: 0x1e1f23, roughness: .46, metalness: .45, bumpMap: grain, bumpScale: .45, clearcoat: .15, clearcoatRoughness: .5 }),
    barrel: P({ color: 0x121316, roughness: .44, metalness: .55, bumpMap: grainL, bumpScale: .35, clearcoat: .12, clearcoatRoughness: .45 }),
    rubber: D({ color: 0x0b0b0c, roughness: .82, metalness: 0 }),
    metal: D({ color: 0xc6c9ce, roughness: .24, metalness: 1 }),
    steel: D({ color: 0x55585e, roughness: .34, metalness: 1 }),
    dark: D({ color: 0x050506, roughness: .6, metalness: .2 }),
    gold: D({ color: 0xf2b45a, roughness: .22, metalness: 1 }),
    screen: P({ color: 0x050608, roughness: .06, metalness: 0, clearcoat: 1 }),
    red: D({ color: 0xc02a20, roughness: .4, emissive: 0x2a0503 }),
    orange: D({ color: 0xe07a1e, roughness: .45 }),
    lamp: P({ color: 0x3a1206, roughness: .08, clearcoat: 1 })
  };
  const model = new THREE.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = model) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const cylZ = (r1, r2, len, seg = 64, open = false) => { const g = new THREE.CylinderGeometry(r1, r2, len, seg, 1, open); g.rotateX(Math.PI / 2); return g; };
  const rr = (x0, y0, x1, y1, r) => { const s = new THREE.Shape(); s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return s; };
  const ext = (s, d, b, seg = 5) => { const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 14 }); g.translate(0, 0, b - d / 2); return g; };
  // حلقة بحواف مشطوفة على محور العدسة
  const ring = (r1, r2, z0, z1, ch = .05, seg = 128) => { const e = .006, g = new THREE.LatheGeometry([[r1 - ch, z0], [r1 - e, z0 + ch - e], [r1, z0 + ch + e], [r2, z1 - ch - e], [r2 - e, z1 - ch + e], [r2 - ch, z1]].map(p => new THREE.Vector2(...p)), seg); g.rotateX(Math.PI / 2); return g; };
  const teeth = (r, h, n, d) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = r - ((i % 4) < 2 ? 0 : d); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q, 0); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h - .08, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelOffset: -.04, bevelSegments: 2 }); g.translate(0, 0, .04); g.rotateX(-Math.PI / 2); return g; };
  const cylY = (r1, r2, h, seg = 56) => new THREE.CylinderGeometry(r1, r2, h, seg);
  const label = (w, h, px, draw, x, y, z, rot, parent = model) => { const t = cvs(Math.round(w * px), Math.round(h * px), draw, true); const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), x, y, z, parent); if (rot) m.rotation.set(...rot); return m; };
  const F = (g, s, w = 600) => { g.font = `${w} ${s}px "Helvetica Neue",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d9dade'; };

const aperture = (g, cx, cy, s, col) => {
    const t = 0.6, r = (4 + 26 * t) * s, ph = (1 - t) * 35 * Math.PI / 180, R = 41 * s, V = [];
    for (let i = 0; i < 6; i++) { const a = ph + i * Math.PI / 3 - Math.PI / 2; V.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    g.save();
    g.strokeStyle = col; g.lineWidth = 5 * s; g.beginPath(); g.arc(cx, cy, 46 * s, 0, 7); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); V.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
    g.lineWidth = 3 * s; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const [x, y] = V[i], n = V[(i + 1) % 6]; let dx = x - n[0], dy = y - n[1]; const L = Math.hypot(dx, dy); dx /= L; dy /= L;
      const px = x - cx, py = y - cy, b = 2 * (px * dx + py * dy), c = px * px + py * py - R * R, k = (-b + Math.sqrt(b * b - 4 * c)) / 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * k, y + dy * k); g.stroke();
    }
    g.restore();
  };
  /* ---------- الجسم ---------- */
  const sil = new THREE.Shape(); sil.moveTo(-5.7, -3.75); sil.lineTo(6.2, -3.75); sil.quadraticCurveTo(6.75, -3.75, 6.75, -3.2); sil.lineTo(6.75, 2.5); sil.quadraticCurveTo(6.75, 3.3, 5.9, 3.42); sil.lineTo(3.4, 3.55); sil.lineTo(-2.4, 3.55); sil.lineTo(-5.6, 3.2); sil.quadraticCurveTo(-6.3, 3.1, -6.3, 2.4); sil.lineTo(-6.3, -3.2); sil.quadraticCurveTo(-6.3, -3.75, -5.7, -3.75);
  add(ext(sil, 3.7, .32, 7), M.shell, 0, 0, 0);
  add(ext(rr(-6.34, -3.05, 6.79, 2.05, .3), 3.8, .3, 6), M.body, 0, 0, 0);
  // المقبض: مقطع مريح لليد
  const gs = new THREE.Shape(); gs.moveTo(-6.32, -.6); gs.bezierCurveTo(-6.5, -1.7, -6.75, -2.6, -6.4, -3.35); gs.bezierCurveTo(-6.05, -4.05, -5.2, -4.2, -4.55, -4.0); gs.bezierCurveTo(-3.7, -3.75, -3.75, -3.0, -3.5, -2.45); gs.bezierCurveTo(-3.3, -2.0, -2.95, -1.9, -2.75, -1.6); gs.lineTo(-2.75, -.6); gs.closePath();
  const gg = ext(gs, 6.35, .3, 7); gg.rotateX(-Math.PI / 2); add(gg, M.body, 0, -.62, 0);
  const gt = ext(gs, .95, .3, 7); gt.rotateX(-Math.PI / 2); add(gt, M.shell, 0, 2.86, 0);
  const gb = ext(gs, .5, .2, 5); gb.rotateX(-Math.PI / 2); add(gb, M.shell, 0, -3.5, 0);
  // حدبة محدد الرؤية
  const hs = new THREE.Shape(); hs.moveTo(-2.55, 0); hs.bezierCurveTo(-2.1, .25, -1.95, .9, -1.7, 1.45); hs.quadraticCurveTo(-1.55, 1.75, -1.15, 1.78); hs.lineTo(1.15, 1.78); hs.quadraticCurveTo(1.55, 1.75, 1.7, 1.45); hs.bezierCurveTo(1.95, .9, 2.1, .25, 2.55, 0); hs.closePath();
  add(ext(hs, 4.5, .3, 7), M.shell, .9, 3.38, -.15);
  add(ext(rr(-1.25, -.42, 1.25, .42, .2), .12, .05, 3), M.dark, .9, 4.12, 2.08);
  // شعار إسماعيل: العدسة الذهبية والاسم
  label(2.3, .6, 420, (g, w, h) => { aperture(g, h * .5, h / 2, h / 2 / 52, '#f2b45a'); F(g, 150, 700); g.fillStyle = '#eceded'; g.textAlign = 'left'; if ('letterSpacing' in g) g.letterSpacing = '12px'; g.fillText('ISMUEIL', h * 1.12, h / 2 + 8); }, .92, 4.12, 2.155).material.metalness = .35;
  // منزلق الفلاش
  add(new RoundedBoxGeometry(2.1, .1, 2.0, 2, .04), M.dark, .9, 5.17, -.5);
  [-1, 1].forEach(s => { add(new RoundedBoxGeometry(.16, .26, 1.9, 2, .04), M.steel, .9 + s * .98, 5.27, -.5); add(new RoundedBoxGeometry(.34, .07, 1.9, 2, .03), M.steel, .9 + s * .86, 5.4, -.5); });
  [[0, -.2], [-.3, -1], [0, -1], [.3, -1]].forEach(([x, z]) => add(cylY(.07, .07, .04, 16), M.gold, .9 + x, 5.24, z));
  // فتحات المايك
  [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) add(cylY(.045, .045, .03, 10), M.dark, .9 + s * 1.27 + (i % 3 - 1) * .13 * .9, 5.15, .95 + (i / 3 | 0) * .14); });
  // كأس العين
  add(ext(rr(-1.75, -1.0, 1.75, 1.0, .5), 1.1, .35, 7), M.rubber, .9, 4.42, -2.65); add(ext(rr(-1.2, -.62, 1.2, .62, .28), .1, .03, 2), M.screen, .9, 4.42, -3.2);
  // الأقراص العلوية
  const TOP = 3.5;
  add(cylY(.98, 1.02, .16), M.shell, -2.95, TOP + .08, -.65); add(teeth(.88, .62, 44, .05), M.steel, -2.95, TOP + .14, -.65);
  label(1.66, 1.66, 154, (g, w) => { g.fillStyle = '#0b0b0d'; g.beginPath(); g.arc(w / 2, w / 2, w * .47, 0, 7); g.fill(); F(g, 34, 700); ['M', 'S', 'A', 'P', 'AUTO', '1', '2', '3', 'S&Q', '▶▶'].forEach((t, i) => { g.save(); g.translate(w / 2, w / 2); g.rotate(i / 10 * Math.PI * 2); g.fillStyle = t === 'AUTO' ? '#7fc77a' : i > 4 && i < 8 ? '#f2b45a' : '#e3e4e8'; g.font = `700 ${t.length > 2 ? 21 : 34}px "Helvetica Neue",Arial,sans-serif`; g.fillText(t, 0, -w * .36); g.restore(); }); g.strokeStyle = '#2b2c31'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, w / 2, w * .2, 0, 7); g.stroke(); }, -2.95, TOP + .775, -.65, [-Math.PI / 2, 0, 0]);
  add(teeth(.7, .5, 40, .045), M.steel, 4.75, TOP - .12, -.75); add(cylY(.52, .55, .05), M.shell, 4.75, TOP + .4, -.75);
  add(teeth(.62, .4, 36, .045), M.steel, -5.15, TOP - .25, -1.15); add(cylY(.46, .5, .05), M.shell, -5.15, TOP + .17, -1.15);
  [[-3.95, .55, 'C1'], [-3.2, .75, 'C2']].forEach(([x, z, t]) => { add(cylY(.24, .26, .14, 32), M.steel, x, TOP - .02, z); label(.4, .2, 200, (g, w, h) => { F(g, 26); g.fillText(t, w / 2, h / 2); }, x, TOP + .02, z - .44, [-Math.PI / 2, 0, 0]); });
  add(cylY(.19, .21, .12, 32), M.red, 3.55, TOP + .04, -.2);
  // زر الالتقاط على منصة مائلة
  const sh = new THREE.Group(); sh.position.set(-5.05, 3.34, 2.65); sh.rotation.x = .2; model.add(sh); sh.userData.k = 'top';
  add(cylY(.72, .78, .16), M.shell, 0, .04, 0, sh); add(teeth(.64, .2, 34, .04), M.steel, 0, .1, 0, sh); add(new RoundedBoxGeometry(.2, .16, .5, 2, .06), M.steel, 0, .2, .74, sh); add(cylY(.37, .4, .22), M.metal, 0, .33, 0, sh); add(new THREE.SphereGeometry(.9, 32, 8, 0, 7, 0, .4).translate(0, -.44, 0), M.metal, 0, 0.02, 0, sh);
  label(.7, .2, 200, (g, w, h) => { F(g, 24); g.fillText('OFF  ON', w / 2, h / 2); }, .0, .13, -.92, [-Math.PI / 2, 0, 0], sh);
  // قرص أمامي داخل المقبض
  add(teeth(.56, .3, 34, .045), M.steel, -4.9, 2.2, 3.55);
  // لمبة التركيز
  add(cylZ(.24, .24, .1, 32), M.steel, -2.6, 2.75, 1.86); add(cylZ(.18, .18, .1, 32), M.lamp, -2.6, 2.75, 1.89);
  /* الجهة الجانبية: أغطية المنافذ */
  [[1.05, 1.35, 'MIC'], [-.45, 1.35, 'USB-C'], [-2.0, 1.45, 'HDMI']].forEach(([y, h, t]) => { add(new RoundedBoxGeometry(.05, h + .1, 2.35, 2, .02), M.dark, 6.785, y, -.15); add(new RoundedBoxGeometry(.13, h, 2.24, 4, .06), M.rubber, 6.8, y, -.15); add(new RoundedBoxGeometry(.1, .1, .7, 2, .04), M.rubber, 6.88, y - h / 2 + .16, -.15);
    label(1.3, .3, 170, (g, w, hh) => { F(g, 30); g.fillStyle = 'rgba(205,207,213,.8)'; g.fillText(t, w / 2, hh / 2); }, 6.872, y + .12, -.15, [0, Math.PI / 2, 0]); });
  // باب البطاقة جهة المقبض
  add(new RoundedBoxGeometry(.08, 4.2, 1.7, 3, .035), M.shell, -6.36, -.5, -.75); for (let i = 0; i < 6; i++) add(new RoundedBoxGeometry(.06, .05, .6, 1, .02), M.steel, -6.41, -1.6 - i * .11, -.8);
  // عروات الحزام: مسمار وحلقة مثلثة
  [[-6.3, 2.55, -1], [6.75, 2.62, 1]].forEach(([x, y, s]) => { const p = cylY(.2, .24, .3, 24); p.rotateZ(Math.PI / 2); add(p, M.steel, x + s * .12, y, .45); const c = new THREE.CatmullRomCurve3([[0, .16, 0], [.12, -.35, .42], [.12, -.52, 0], [.12, -.35, -.42]].map(v => new THREE.Vector3(v[0] * s, v[1], v[2])), true, 'catmullrom', .25); add(new THREE.TubeGeometry(c, 60, .055, 10, true), M.metal, x + s * .24, y, .45); });
  /* الظهر */
  add(ext(rr(-3.75, -2.5, 3.75, 2.5, .25), .4, .1, 4), M.shell, 2.35, -.62, -1.98);
  add(new THREE.PlaneGeometry(6.9, 4.45).rotateY(Math.PI), M.screen, 2.35, -.62, -2.19); model.children[model.children.length - 1].userData.scr = 1;
  const th = ext(rr(-.8, -1.0, .8, 1.0, .5), .7, .3, 6); const tm = add(th, M.body, -5.1, 1.35, -2.0); tm.rotation.z = -.12;
  [[-2.55, 2.4], [-3.4, 2.4], [-2.5, 1.3], [-2.3, -2.6], [-4.75, -2.6]].forEach(([x, y]) => add(ring(.25, .23, 0, .16, .04, 36).rotateY(Math.PI), M.steel, x, y, -1.88));
  add(ring(.3, .3, 0, .34, .07, 36).rotateY(Math.PI), M.rubber, -3.45, 1.3, -1.86);
  const wh = teeth(.98, .22, 60, .035); wh.rotateX(-Math.PI / 2); add(wh, M.steel, -3.55, -.75, -1.9); add(cylZ(.72, .72, .06, 48), M.shell, -3.55, -.75, -2.13); add(cylZ(.32, .32, .1, 36), M.steel, -3.55, -.75, -2.16);
  // القاعدة
  add(cylY(1.15, 1.15, .08), M.steel, .9, -3.78, 0); add(cylY(.32, .32, .1, 32), M.dark, .9, -3.79, 0);

  /* ---------- قاعدة التركيب ---------- */
  const LX = .9, LY = -.25;
  add(ring(3.62, 3.5, 0, .55, .14), M.shell, LX, LY, 1.62); add(ring(3.2, 3.2, 0, .36, .05), M.metal, LX, LY, 2.06);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(2.75, 72), M.dark); hole.position.set(LX, LY, 1.935); hole.userData.k = 'body'; model.add(hole);
  const mr = add(ring(3.15, 3.15, 0, .1, .03), M.metal, LX, LY, 1.86); mr.userData.k = 'body';
  add(new THREE.RingGeometry(2.7, 3.12, 72), M.metal, LX, LY, 1.95).userData.k = 'body';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; add(cylZ(.09, .09, .03, 16), M.dark, LX + Math.cos(a) * 2.92, LY + Math.sin(a) * 2.92, 1.96).userData.k = 'body'; }
  const rb = ring(.42, .4, 0, .5, .08, 40); add(rb, M.steel, 4.75, -1.75, 1.85);
  add(cylZ(.1, .1, .04, 20), M.gold, LX - 2.4, LY + 2.55, 2.18);

  /* ---------- العدسة ---------- */
  const lens = new THREE.Group(); lens.position.set(LX, LY, 2.4); model.add(lens);
  const L = (r1, r2, a, b, m, ch) => add(ring(r1, r2, a, b, ch), m, 0, 0, 0, lens), FRONT = 8.87;
  L(2.98, 2.98, -.05, .2, M.metal); L(3.1, 3.26, .15, .95, M.barrel, .06); L(3.18, 3.18, .9, 1.0, M.dark, .01);
  L(3.33, 3.33, .98, 2.2, M.barrel, .07); L(3.18, 3.18, 2.15, 2.28, M.dark, .01);
  L(3.28, 3.28, 2.25, 4.35, M.barrel, .06); L(3.18, 3.18, 4.3, 4.44, M.dark, .01);
  L(3.36, 3.36, 4.42, 7.05, M.rubber, .08); L(3.2, 3.2, 7.0, 7.12, M.dark, .01);
  L(3.36, 3.36, 7.1, 7.42, M.barrel, .04); L(3.385, 3.385, 7.42, 7.54, M.gold, .02); L(3.36, 3.6, 7.54, FRONT, M.barrel, .07);
  const ribs = (n, w, h, len, r, z, mat) => { const im = new THREE.InstancedMesh(new RoundedBoxGeometry(w, h, len, 2, Math.min(w, h) * .4), mat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = new THREE.Vector3(0, 0, 1), o = new THREE.Vector3(1, 1, 1); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; q.setFromAxisAngle(ax, a - Math.PI / 2); m.compose(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z), q, o); im.setMatrixAt(i, m); } im.computeBoundingSphere(); lens.add(im); };
  ribs(104, .125, .13, 2.32, 3.4, 5.735, M.rubber); ribs(120, .09, .07, .3, 3.345, 2.0, M.barrel);
  // كتابات محفورة حول العدسة (أعلى العدسة عند منتصف الصورة)
  const wrap = (r, z0, z1, draw) => { const t = cvs(4096, Math.round(4096 * (z1 - z0) / (2 * Math.PI * r)), draw, true); const g = new THREE.CylinderGeometry(r, r, z1 - z0, 128, 1, true); g.rotateX(Math.PI / 2); add(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0, (z0 + z1) / 2, lens); };
  wrap(3.338, 1.02, 1.85, (g, w, h) => { F(g, 74, 700); ['16', '11', '8', '5.6', '4', '2.8', '2', '1.4', 'A'].forEach((t, i) => { const x = w / 2 + (i - 4) * 178; g.fillStyle = t === 'A' ? '#f2b45a' : '#e6e7ea'; g.fillText(t, x, h * .55); g.fillRect(x - 3, h * .02, 6, 22); if (i < 8) { g.fillStyle = '#8c8e95'; g.fillRect(x + 57, h * .02, 4, 14); g.fillRect(x + 116, h * .02, 4, 14); } }); });
  wrap(3.288, 2.4, 4.2, (g, w, h) => { F(g, 62, 600); g.fillText('35mm   F1.4', w / 2, h * .62); g.fillStyle = '#e6e7ea'; g.fillRect(w / 2 - 3, h - 46, 6, 46); F(g, 40); g.fillStyle = '#aeb0b7'; g.fillText('0.27m / 0.89ft – ∞', w * .5, h * .3); F(g, 44, 700); g.fillText('AF', w * .25 + 150, h * .34); g.fillText('MF', w * .25 + 150, h * .68); g.fillText('FOCUS', w * .25, h * .08 + 14); });
  // مفتاح AF/MF وزر تثبيت التركيز على الجنب
  add(new RoundedBoxGeometry(.12, .62, 1.05, 3, .05), M.dark, 3.27, 0, 3.3, lens); add(new RoundedBoxGeometry(.2, .42, .42, 3, .07), M.steel, 3.33, 0, 3.52, lens);
  const fb = cylY(.34, .38, .16, 40); add(fb, M.steel, 0, 3.32, 3.3, lens).rotation.z = 0; lens.children[lens.children.length - 1].position.set(-2.33, 2.33, 3.3); lens.children[lens.children.length - 1].rotation.z = Math.PI / 4;
  /* واجهة العدسة */
  add(new THREE.TorusGeometry(3.47, .13, 20, 128), M.barrel, 0, 0, FRONT, lens);
  const thr = []; for (let i = 0; i < 9; i++) { thr.push([3.34 - (i % 2) * .05, FRONT - .04 - i * .06]); } const tg = new THREE.LatheGeometry(thr.map(p => new THREE.Vector2(...p)), 128); tg.rotateX(Math.PI / 2); add(tg, D({ color: 0x0a0a0c, roughness: .45, metalness: .5, side: THREE.DoubleSide }), 0, 0, 0, lens);
  const rt = cvs(1024, 1024, (g, w) => { const c = w / 2, R3 = 3.32, k = c / R3; g.fillStyle = '#08080a'; g.beginPath(); g.arc(c, c, c, 0, 7); g.arc(c, c, 2.62 * k, 0, 7, true); g.fill(); const r = 2.95 * k; const wr = (t, a0, col, s) => { F(g, s); g.fillStyle = col; let a = a0; for (const ch of t) { const d = (g.measureText(ch).width + s * .2) / 2 / r; a += d; g.save(); g.translate(c, c); g.rotate(a); g.fillText(ch, 0, -r); g.restore(); a += d; } }; wr('ISMUEIL', -.86, '#f2b45a', 46); wr('35mm  F1.4', .02, '#e6e7ea', 46); wr('Ø67  ·  0.27m / 0.89ft', 2.55, '#a9abb2', 34); }, true);
  add(new THREE.RingGeometry(2.62, 3.32, 128), new THREE.MeshStandardMaterial({ map: rt, roughness: .5, metalness: .25 }), 0, 0, FRONT - .5, lens);
  const uvF = lens.children[lens.children.length - 1].geometry; { const p = uvF.attributes.position, u = uvF.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 6.64 + .5, p.getY(i) / 6.64 + .5); }
  // مخروط داخلي بحلقات مانعة للانعكاس
  const cn = [[2.64, FRONT - .5], [2.6, FRONT - .75]]; for (let i = 0; i < 8; i++) { const r = 2.5 - i * .13, z = FRONT - .95 - i * .2; cn.push([r, z], [r - .09, z]); } const cg = new THREE.LatheGeometry(cn.map(p => new THREE.Vector2(...p)), 96); cg.rotateX(Math.PI / 2); add(cg, D({ color: 0x0b0b10, roughness: .55, metalness: .3, side: THREE.DoubleSide }), 0, 0, 0, lens);
  // عناصر زجاجية بطلاء متعدد الطبقات
  const el = (r, bulge, z, o) => { const R = (r * r + bulge * bulge) / (2 * bulge), g = new THREE.SphereGeometry(R, 64, 20, 0, Math.PI * 2, 0, Math.asin(Math.min(1, r / R))); g.translate(0, -R, 0); g.rotateX(Math.PI / 2); const m = add(g, P(Object.assign({ color: 0x000000, roughness: 0, metalness: 0, clearcoat: 1, clearcoatRoughness: 0, iridescence: 1, iridescenceIOR: 1.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, envMapIntensity: 1 }, o)), 0, 0, z, lens); return m; };
  el(1.5, .3, FRONT - 1.95, { iridescenceThicknessRange: [420, 420], specularColor: new THREE.Color(.35, 1, .75), opacity: 1 }).renderOrder = 1;
  el(2.05, .42, FRONT - 1.35, { iridescenceThicknessRange: [300, 300], specularColor: new THREE.Color(.95, .5, 1), opacity: 1 }).renderOrder = 2;
  el(2.6, .5, FRONT - .42, { iridescenceThicknessRange: [520, 520], specularColor: new THREE.Color(.55, .65, 1), opacity: 1 }).renderOrder = 3;
  // فتحة العدسة: تسع شفرات
  const bN = 9, bR = 1.55, br = .8, bm = D({ color: 0x1b1b20, roughness: .4, metalness: .85, side: THREE.DoubleSide });
  for (let i = 0; i < bN; i++) { const a = i / bN * Math.PI * 2, b = (i + 1) / bN * Math.PI * 2, s = new THREE.Shape(); s.moveTo(Math.cos(a) * br, Math.sin(a) * br); s.lineTo(Math.cos(b) * br, Math.sin(b) * br); s.lineTo(Math.cos(b + .9) * bR, Math.sin(b + .9) * bR); s.absarc(0, 0, bR, b + .9, a + .9, true); s.closePath(); add(new THREE.ShapeGeometry(s), bm, 0, 0, FRONT - 2.5, lens).rotation.set(.05 * Math.sin(a), .05 * Math.cos(a), 0); }
  add(new THREE.CircleGeometry(1.6, 48), new THREE.MeshBasicMaterial({ color: 0x020206 }), 0, 0, FRONT - 2.62, lens);
  return { model, lens, M, add, LX, LY, FRONT, LENS_R: 3.6 };
}
/* دمج القطع الساكنة حسب الخامة لتقليل أوامر الرسم */
function mergeStatic(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), rm = [];
  group.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.userData.scr || o.material.transparent) return; const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.clearGroups(); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); rm.push(o); });
  rm.forEach(o => o.parent.remove(o)); by.forEach((l, m) => group.add(new THREE.Mesh(mergeGeometries(l), m)));
}
