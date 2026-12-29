/*! © 2026 Ismueil Osman (إسماعيل عثمان) — ismueilosman.com. All rights reserved. */
/* تطبيق إسماعيل عثمان: الشريط السفلي + زر التثبيت + التشغيل بدون نت. خاص بصفحات /app/ فقط. */
(function () {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', function () { navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }).catch(function () {}); });
  }
  try { if (/^ISM10$/i.test(localStorage.getItem('promo') || '')) localStorage.setItem('promo', 'ISM20'); } catch (e) {}
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) document.documentElement.classList.add('is-app');
  var en = document.documentElement.lang === 'en', P = location.pathname, H = location.hash;
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };

  /* الشريط السفلي: أيقونات خطية بأسلوب تطبيقات المتاجر */
  var IC = {
    store: '<path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
    orders: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8h5M9.5 12h5"/>',
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    work: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="m3.5 16 5-4.5 4 3.5 3-2.5 5 4"/><circle cx="15.5" cy="9" r="1.4"/>',
    shop: '<path d="M4 9.5 5.6 4.5h12.8L20 9.5"/><path d="M4.5 9.5c0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5c0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5c0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5"/><path d="M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/>',
    cats: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    me: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.9-3.6 3.8-5.6 7.5-5.6s6.6 2 7.5 5.6"/>',
    chat: '<path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-3.9A8 8 0 1 1 20 11.5z"/><path d="M9 9.5c.3 1.9 1.6 3.6 3.6 4.6l1.3-1.2 1.9.9-.4 1.6c-3.4-.2-6.6-3.3-6.9-6.7l1.6-.4.9 1.9z" stroke-width="1.3"/>'
  };
  var items = [
    ['/app/store/', 'shop', en ? 'Store' : 'المتجر', function (h) { return /^\/app\/store/.test(P) || (/^\/app\/order/.test(P) && h !== '#my'); }],
    ['/app/store/#cats', 'cats', en ? 'Categories' : 'الأقسام', function () { return false; }],
    ['/app/store/#cart', 'store', en ? 'Cart' : 'السلة', function () { return false; }],
    ['/app/order/#my', 'me', en ? 'Account' : 'حسابي', function (h) { return /^\/app\/order/.test(P) && h === '#my'; }]
  ];
  var st = document.createElement('style');
  st.textContent = '.tbar{position:fixed;left:0;right:0;bottom:0;z-index:8000;display:grid;grid-template-columns:repeat(4,1fr);align-items:end;padding:.4rem .35rem calc(.45rem + env(safe-area-inset-bottom,0px));background:rgba(var(--t0a0b10),.92);-webkit-backdrop-filter:saturate(1.4) blur(18px);backdrop-filter:saturate(1.4) blur(18px);border-top:1px solid rgba(255,255,255,.07);box-shadow:0 -10px 30px rgba(0,0,0,.35)}'
    + '.tbar a{position:relative;display:flex;flex-direction:column;align-items:center;gap:.22rem;text-decoration:none;color:rgb(var(--t8a90a0));font:700 .66rem/1 thmanyahsans,system-ui,sans-serif;letter-spacing:.1px;padding:.35rem 0 .15rem;-webkit-tap-highlight-color:transparent;transition:color .2s}'
    + '.tbar a svg{width:1.42rem;height:1.42rem;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s cubic-bezier(.2,1.4,.4,1)}'
    + '.tbar a:active svg{transform:scale(.88)}'
    + '.tbar a.on{color:rgb(var(--al))}.tbar a.on svg{stroke-width:2}'
    + '.tbar a.on::before{content:"";position:absolute;top:-.42rem;left:50%;width:1.4rem;height:3px;margin-left:-.7rem;border-radius:0 0 4px 4px;background:linear-gradient(90deg,rgb(var(--ac)),rgb(var(--al)),rgb(var(--ac)));box-shadow:0 2px 10px rgba(var(--ac),.6)}'
    + '.tbar a.mid{color:rgb(var(--al))}.tbar a.mid::before{display:none}'
    + '.tbar a.mid .c{width:3.35rem;height:3.35rem;margin-top:-1.75rem;border-radius:50%;display:grid;place-items:center;background:var(--btn);color:rgb(var(--on));box-shadow:0 10px 24px -6px rgba(var(--ac),.6),0 0 0 4px rgb(var(--t0a0b10));transition:transform .25s}'
    + '.tbar a.mid .c svg{width:1.5rem;height:1.5rem;stroke-width:2}'
    + '.tbar a.mid:active .c{transform:scale(.92)}'
    + '.tbar a .bd{position:absolute;top:.05rem;left:50%;margin-left:.35rem;min-width:1.05rem;height:1.05rem;padding:0 .25rem;border-radius:999px;background:var(--btn);color:rgb(var(--on));font:800 .62rem/1.05rem system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px rgb(var(--t0a0b10))}'
    + 'body{padding-bottom:calc(4.8rem + env(safe-area-inset-bottom,0px))}'
    + '.appx{position:fixed;left:50%;bottom:calc(5.2rem + env(safe-area-inset-bottom,0px));z-index:8500;display:flex;align-items:center;gap:.55rem;transform:translate(-50%,40px);opacity:0;pointer-events:none;transition:transform .5s cubic-bezier(.2,1.2,.3,1),opacity .3s;background:rgba(var(--t0a0b10),.95);border:1px solid rgba(var(--ac),.5);border-radius:999px;padding:.4rem .45rem .4rem .9rem;box-shadow:0 10px 30px rgba(0,0,0,.45);font:700 .88rem thmanyahsans,system-ui,sans-serif;color:rgb(var(--teceef4));white-space:nowrap}.appx.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}.appx img{width:28px;height:28px;border-radius:8px}.appx b{background:var(--btn);color:rgb(var(--on));border-radius:999px;padding:.45rem .9rem;cursor:pointer;font-weight:800}.appx i{font-style:normal;cursor:pointer;opacity:.6;padding:0 .35rem;font-size:1.1rem}.appsh{position:fixed;inset:0;z-index:9001;background:rgba(0,0,0,.55);display:grid;align-items:end}.appsh>div{background:rgb(var(--t10121a));border-top:1px solid rgba(var(--ac),.35);border-radius:22px 22px 0 0;padding:1.4rem 1.3rem calc(1.4rem + env(safe-area-inset-bottom,0px));color:rgb(var(--teceef4));font:500 1rem/1.9 thmanyahsans,system-ui,sans-serif}.appsh h3{font:900 1.2rem thmanyahsans,system-ui,sans-serif;margin:0 0 .6rem}.appsh ol{margin:0 0 1rem;padding-inline-start:1.2rem}.appsh button{width:100%;background:var(--btn);color:rgb(var(--on));border:0;border-radius:999px;padding:.8rem;font:800 1rem thmanyahsans,system-ui,sans-serif}';
  document.head.appendChild(st);
  var nav = document.createElement('nav'); nav.className = 'tbar'; nav.setAttribute('aria-label', en ? 'App navigation' : 'تنقل التطبيق');
  items.forEach(function (it) {
    var a = document.createElement('a'); a.href = it[0];
    if (it[1] === 'chat') { a.target = '_blank'; a.rel = 'noopener'; }
    var svg = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[it[1]] + '</svg>';
    if (it[4]) { a.classList.add('mid'); a.innerHTML = '<span class="c">' + svg + '</span>'; } else a.innerHTML = svg;
    var t = document.createElement('span'); t.textContent = it[2]; a.appendChild(t); nav.appendChild(a);
    if (it[0].indexOf('#') > -1) a.addEventListener('click', function () { setTimeout(mark, 30); });
  });
  document.body.appendChild(nav);
  function mark() { var h = location.hash; [].forEach.call(nav.children, function (a, i) { var on = items[i][3](h); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  mark();
  /* لو تبدّلت اللغة داخل الصفحة (زر EN في المتجر) نحدّث نصوص الشريط والتذييل */
  var LB = [['المتجر', 'Store'], ['الأقسام', 'Categories'], ['السلة', 'Cart'], ['حسابي', 'Account']];
  function relabel() {
    var e = document.documentElement.lang === 'en';
    [].forEach.call(nav.children, function (a, i) { var t = a.querySelector('span'); if (t && LB[i]) t.textContent = LB[i][e ? 1 : 0]; });
    var d = document.querySelector('.devc'); if (d) d.innerHTML = (e ? 'Designed &amp; developed by ' : 'تصميم وتطوير ') + '<b style="color:rgb(var(--ac));font-weight:800">' + (e ? 'Ismueil Osman' : 'إسماعيل عثمان') + '</b> © ' + new Date().getFullYear();
  }
  try { new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (x) {}
  /* عدد الطلبات الجارية على أيقونة «طلباتي» */
  function bdg(a, n) { var b = a.querySelector('.bd'); if (n) { if (!b) { b = document.createElement('i'); b.className = 'bd'; a.appendChild(b); } b.textContent = n > 9 ? '9+' : n; } else if (b) b.remove(); }
  function badge() { try { bdg(nav.children[2], Object.keys(JSON.parse(ls('cart') || '{}')).length); bdg(nav.children[3], JSON.parse(ls('myOrders') || '[]').filter(function (o) { return o.st === 'جديد' || o.st === 'قيد التنفيذ'; }).length); } catch (e) {} }
  badge(); addEventListener('io-orders', badge); addEventListener('io-cart', badge); addEventListener('storage', badge);
  addEventListener('hashchange', mark);

  /* زر «ثبّت التطبيق» */
  if (standalone) return;
  if (Date.now() - (+ls('appNo') || 0) < 7 * 864e5) return;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  var deferred = null, shown = false;
  function close() { ls('appNo', Date.now()); var e = document.querySelector('.appx'); if (e) { e.classList.remove('on'); setTimeout(function () { e.remove(); }, 600); } }
  function sheet() {
    var d = document.createElement('div'); d.className = 'appsh'; d.setAttribute('role', 'dialog');
    d.innerHTML = en
      ? '<div dir="ltr"><h3>Install the app</h3><ol><li>Tap the <b>Share</b> button in Safari.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol><button type="button">Got it</button></div>'
      : '<div><h3>ثبّت التطبيق على جوالك</h3><ol><li>اضغط زر <b>المشاركة</b> في سفاري (المربع والسهم).</li><li>اختر <b>إضافة إلى الشاشة الرئيسية</b>.</li><li>اضغط <b>إضافة</b>.</li></ol><button type="button">تمام</button></div>';
    d.addEventListener('click', function (ev) { if (ev.target === d || ev.target.tagName === 'BUTTON') { d.remove(); close(); } });
    document.body.appendChild(d);
  }
  function show() {
    if (shown) return; shown = true;
    var b = document.createElement('div'); b.className = 'appx';
    b.innerHTML = '<img src="/assets/img/app-192.png" alt=""><span>' + (en ? 'Get the app' : 'ثبّت التطبيق على جوالك') + '</span><b role="button" tabindex="0">' + (en ? 'Install' : 'ثبّت') + '</b><i role="button" tabindex="0" aria-label="' + (en ? 'Close' : 'إغلاق') + '">×</i>';
    b.querySelector('b').addEventListener('click', function () { if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; close(); }); } else sheet(); });
    b.querySelector('i').addEventListener('click', close);
    document.body.appendChild(b); setTimeout(function () { b.classList.add('on'); }, 50);
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; setTimeout(show, 5000); });
  addEventListener('appinstalled', function () { close(); try { window.clarity && clarity('event', 'app_installed'); } catch (e) {} });
  if (ios) setTimeout(show, 5000);
})();

/* تنبيهات حالة الطلب: التطبيق يشيك على طلبات العميل كل ما يفتح، ولو تغيّرت الحالة ينبهه.
   وعلى أندرويد (التطبيق مثبّت) يشيك بالخلفية بين فترة وفترة. */
(function () {
  var GS = 'https://script.google.com/macros/s/AKfycbw0Nvt6rPQ2l_KJ5o8XXgzud4ehrnEEkDOWRf7wEuUlxS8MWmKbkWCyTJPrkJMRrzbjmw/exec';
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };
  var en = function () { return document.documentElement.lang === 'en'; };
  var MSG = {
    'قيد التنفيذ': ['🔵 بدأت أشتغل على طلبك', '🔵 I have started on your order'],
    'تم التسليم': ['🟢 طلبك جاهز! افتح «طلباتي» واستلم ملفاتك', '🟢 Your order is ready! Open My requests to get your files'],
    'ملغي': ['طلبك انلغى، كلمني واتساب لو تبغى نرتب موعد ثاني', 'Your order was cancelled. WhatsApp me to rearrange'],
    'جديد': ['🟡 طلبك وصلني', '🟡 I received your order']
  };
  function orders() { try { return JSON.parse(ls('myOrders') || '[]'); } catch (e) { return []; } }
  function can() { return 'Notification' in window && 'serviceWorker' in navigator && Notification.permission === 'default'; }
  function saveForSW(list) {
    if (!('caches' in window)) return;
    var data = list.filter(function (o) { return o.id; }).map(function (o) { return { id: o.id, s: o.s, st: o.st || '' }; });
    caches.open('io-app-data').then(function (c) { c.put('/app/__orders.json', new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })); }).catch(function () {});
  }
  function toast(t) {
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;top:calc(.8rem + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9000;max-width:92vw;background:rgb(var(--t14161f));color:rgb(var(--teceef4));border:1px solid rgba(var(--ac),.5);border-radius:14px;padding:.8rem 1rem;font:700 .92rem thmanyahsans,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5);cursor:pointer;text-align:center';
    d.textContent = t; d.addEventListener('click', function () { location.href = '/app/order/#my'; });
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 7000);
  }
  function notify(title, body) {
    if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
      navigator.serviceWorker.ready.then(function (r) { return r.showNotification(title, { body: body, icon: '/assets/img/app-192.png', badge: '/assets/img/app-192.png', tag: 'io-order', data: { url: '/app/order/#my' } }); }).catch(function () { toast(body); });
    }
    toast(body);
  }
  function sync() {
    var list = orders(), ids = list.map(function (o) { return o.id; }).filter(Boolean);
    if (!ids.length) return;
    fetch(GS + '?ids=' + ids.join(',')).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.status) return;
      var changes = [];
      list.forEach(function (o) {
        if (!o.id) return;
        var ns = j.status[o.id];
        if (ns && o.st && ns !== o.st && MSG[ns]) changes.push(MSG[ns][en() ? 1 : 0] + ' — ' + o.s);
        if (ns) o.st = ns;
        if (j.links && j.links[o.id]) o.ln = j.links[o.id];
        if (j.refs && j.refs[o.id]) o.r = j.refs[o.id];
        if (j.dates && j.dates[o.id]) o.dt = j.dates[o.id];
      });
      ls('myOrders', JSON.stringify(list)); saveForSW(list);
      dispatchEvent(new Event('io-orders'));
      changes.slice(0, 2).forEach(function (c) { notify(en() ? 'Ismueil Osman' : 'إسماعيل عثمان', c); });
    }).catch(function () {});
  }
  window.ioAlerts = {
    can: can,
    enable: function () {
      if (!('Notification' in window)) return Promise.resolve(false);
      return Notification.requestPermission().then(function (p) {
        if (p !== 'granted') return false;
        saveForSW(orders());
        navigator.serviceWorker.ready.then(function (r) {
          if (r.periodicSync) r.periodicSync.register('io-orders', { minInterval: 6 * 3600 * 1000 }).catch(function () {});
        });
        return true;
      });
    }
  };
  addEventListener('load', function () { setTimeout(sync, 800); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
})();

/* توقيع المطوّر في آخر كل صفحة من التطبيق */
(function () {
  function add() {
    if (document.querySelector('.devc')) return;
    var en = document.documentElement.lang === 'en';
    var p = document.createElement('p');
    p.className = 'devc';
    p.style.cssText = 'text-align:center;font:600 .78rem thmanyahsans,sans-serif;color:rgb(var(--t7d8292));margin:1.6rem auto 0;padding:0 1rem 1rem;max-width:44rem';
    p.innerHTML = (en ? 'Designed &amp; developed by ' : 'تصميم وتطوير ') + '<b style="color:rgb(var(--ac));font-weight:800">' + (en ? 'Ismueil Osman' : 'إسماعيل عثمان') + '</b> © ' + new Date().getFullYear();
    var m = document.querySelector('main') || document.body;
    m.appendChild(p);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();

/* مشاركة التطبيق ومكافأة 30%: كل رقم جوال له كود مشاركة ثابت.
   اللي يطلب عن طريق رابطك يتسجل باسمك، وأنت تاخذ كود خصم 30% (حتى 300 ريال) على طلبك الجاي. */
(function () {
  var GS = 'https://script.google.com/macros/s/AKfycbw0Nvt6rPQ2l_KJ5o8XXgzud4ehrnEEkDOWRf7wEuUlxS8MWmKbkWCyTJPrkJMRrzbjmw/exec';
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };
  var en = function () { return document.documentElement.lang === 'en'; };
  function me() { try { return JSON.parse(ls('me') || '{}'); } catch (e) { return {}; } }
  function refOf(phone) { var h = 2166136261, t = 'io:' + phone; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } var c = h.toString(36).toUpperCase(); while (c.length < 6) c = '0' + c; return 'IS' + c.slice(-6); }
  window.ioRefOf = refOf;
  /* اللي دخل من رابط مشاركة */
  try { var q = new URLSearchParams(location.search).get('ref'); if (q && /^IS[0-9A-Z]{6}$/i.test(q)) { q = q.toUpperCase(); var m0 = me(); if (!(m0.phone && refOf(m0.phone) === q)) ls('refBy', q); } } catch (e) {}
  window.ioRefBy = function () { var r = ls('refBy') || '', m = me(); return m.phone && refOf(m.phone) === r ? '' : r; };
  function doShare(phone) {
    var code = refOf(phone), u = 'https://ismueilosman.com/app/?ref=' + code;
    var t = en() ? 'Ismueil Osman: photography, design, marketing and quick services from 9 SAR. Order from here:' : 'تطبيق إسماعيل عثمان: تصوير وتصميم وتسويق وخدمات تبدأ من 9 ريال. اطلب من هنا:';
    try { window.clarity && clarity('event', 'share_app'); } catch (e) {}
    if (navigator.share) navigator.share({ title: en() ? 'Ismueil Osman' : 'إسماعيل عثمان', text: t, url: u }).catch(function () {});
    else open('https://wa.me/?text=' + encodeURIComponent(t + ' ' + u), '_blank');
  }
  window.ioShare = function () {
    var m = me(); if (m.phone && /^05\d{8}$/.test(m.phone)) return doShare(m.phone);
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:9600;background:rgba(0,0,0,.65);display:flex;align-items:flex-end;justify-content:center';
    d.innerHTML = '<div style="width:100%;max-width:30rem;background:rgb(var(--t0e1017));border:1px solid rgba(255,255,255,.1);border-radius:24px 24px 0 0;padding:1.3rem 1.2rem calc(1.4rem + env(safe-area-inset-bottom,0px));color:rgb(var(--teceef4));font-family:thmanyahsans,sans-serif" dir="' + (en() ? 'ltr' : 'rtl') + '">' +
      '<h3 style="font:900 1.15rem thmanyahsans,sans-serif;margin-bottom:.4rem">' + (en() ? '🎁 Your share link' : '🎁 رابط المشاركة حقك') + '</h3>' +
      '<p style="color:rgb(var(--ta9afbf));font-size:.9rem;margin-bottom:1rem">' + (en() ? 'Enter your mobile once so your friends\' orders are counted for you.' : 'اكتب جوالك مرة وحدة، عشان طلبات أصدقائك تنحسب لك وتاخذ خصم 30%.') + '</p>' +
      '<input id="shPh" type="tel" inputmode="tel" placeholder="05xxxxxxxx" maxlength="16" style="width:100%;background:rgb(var(--t0b0c12));border:1px solid rgba(255,255,255,.12);border-radius:14px;color:rgb(var(--teceef4));font:500 1rem thmanyahsans,sans-serif;padding:.85rem 1rem;direction:ltr;text-align:right;margin-bottom:.4rem">' +
      '<small id="shEr" style="display:block;color:#ff8a8f;font-size:.8rem;min-height:1.1em;margin-bottom:.6rem"></small>' +
      '<button type="button" id="shGo" style="width:100%;border:0;border-radius:999px;background:var(--btn);color:rgb(var(--on));font:800 1rem thmanyahsans,sans-serif;padding:.95rem;cursor:pointer">' + (en() ? 'Share now' : 'شارك الحين') + '</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d) d.remove(); });
    d.querySelector('#shGo').addEventListener('click', function () {
      var v = (d.querySelector('#shPh').value || '').replace(/[٠-٩]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(x); }).replace(/[^\d+]/g, '');
      if (/^\+?966/.test(v)) v = '0' + v.replace(/^\+?966/, '');
      if (!/^05\d{8}$/.test(v)) { d.querySelector('#shEr').textContent = en() ? 'Saudi mobile: 10 digits starting with 05' : 'رقم جوال سعودي من 10 أرقام يبدأ بـ 05'; return; }
      var mm = me(); mm.phone = v; ls('me', JSON.stringify(mm)); d.remove(); doShare(v);
    });
  };
  /* إذا عندك مكافأة جاهزة نعرضها */
  function showReward(code) {
    if (document.querySelector('.rwd')) return;
    var mn = document.querySelector('main');
    if (!mn || !/^\/app\/(store\/|order\/)?$/.test(location.pathname)) return;
    var b = document.createElement('div'); b.className = 'rwd';
    b.style.cssText = 'display:flex;align-items:center;gap:.7rem;background:linear-gradient(120deg,rgba(126,226,168,.16),rgba(126,226,168,.04));border:1px solid rgba(126,226,168,.45);border-radius:16px;padding:.8rem 1rem;margin:.6rem 0 1rem;font:700 .9rem thmanyahsans,sans-serif;color:rgb(var(--teceef4))';
    b.innerHTML = '<span style="font-size:1.5rem">🎉</span><span style="flex:1">' + (en() ? 'A friend ordered through you! Your reward: 30% off (up to 300 SAR) with code ' : 'أحد طلب عن طريقك! مكافأتك خصم 30% (حتى 300 ريال) بالكود ') + '<b style="color:#7ee2a8;font-family:thmanyahsans,sans-serif;letter-spacing:.05em">' + code + '</b></span>';
    mn.insertBefore(b, mn.firstChild);
  }
  addEventListener('load', function () {
    var m = me(); if (!m.phone || !/^05\d{8}$/.test(m.phone)) return;
    fetch(GS + '?reward=1&phone=' + m.phone).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.available > 0) { ls('reward', j.code); showReward(j.code); } else { try { localStorage.removeItem('reward'); } catch (e) {} }
    }).catch(function () {});
  });
})();
