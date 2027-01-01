/*! © 2026 Ismueil Osman (إسماعيل عثمان) — ismueilosman.com. All rights reserved. */
/* ===== Google Analytics + نافذة «اترك رقمك» ===== */
(function(){
  if(window.__ioV)return;window.__ioV=1;
  var ID='G-4Y258LVJP7',WA='966574395924',L=localStorage,S=sessionStorage,path=location.pathname;
  function g(s,k){try{return s.getItem(k)}catch(e){return null}}
  function p(s,k,v){try{s.setItem(k,v)}catch(e){}}
  // زيارات صاحب الموقع ما تنحسب: يفتح الموقع مرة بـ ?me=1 (ويرجعها بـ ?me=0)
  var me=(location.search.match(/[?&]me=([01])/)||[])[1];if(me)p(L,'io_me',me);
  var owner=g(L,'io_me')==='1',live=/(^|\.)ismueilosman\.com$/.test(location.hostname);
  /* ---------- التتبّع: يتحمّل بعد الصفحة عشان السرعة، وبدون أي ميزات إعلانية ---------- */
  window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
  // نرسل مسار الصفحة ووسوم الحملات فقط، بدون أي بيانات ثانية في الرابط
  function cleanUrl(){var q=[];location.search.slice(1).split('&').forEach(function(x){if(/^(utm_[a-z]+|gclid|gbraid|wbraid|ttclid|ScCid|fbclid|lang)=/.test(x))q.push(x)});return location.origin+path+(q.length?'?'+q.join('&'):'')}
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('js',new Date());
  gtag('config',ID,{page_location:cleanUrl(),allow_google_signals:false,allow_ad_personalization_signals:false});
  function load(){if(load.d||owner||!live)return;load.d=1;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s)}
  function ready(){setTimeout(load,2000)}
  if(document.readyState==='complete')ready();else addEventListener('load',ready);
  var track=window.ioTrack=function(n,o){if(owner)return;o=o||{};o.page_path=path;gtag('event',n,o)};
  // الضغطات المهمة. روابط واتساب المعبأة ببيانات الزائر تنفتح بدون ما يشوفها التتبّع
  addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.href;
    if(/wa\.me\/|api\.whatsapp\.com/.test(h)){track('contact_whatsapp',{place:a.closest('.adv')?'advisor':a.closest('.ldx')?'lead_window':a.closest('footer')?'footer':'page'});
      var t='';try{t=decodeURIComponent(h)}catch(x){}
      if(/\+?\d{9,}/.test(t.split('text=')[1]||'')){e.preventDefault();e.stopImmediatePropagation();open(h,'_blank','noopener')}}
    else if(/^tel:/.test(h))track('contact_call');
    else if(/^mailto:/.test(h))track('contact_email');
    else if(/\/consultation\/?([?#]|$)/.test(h)&&path.indexOf('/consultation')!==0)track('consultation_open');
    else if(/ismueil-osman-profile/.test(h))track('profile_open');
  },true);

  /* ---------- النافذة ---------- */
  if(/^\/(consultation|privacy|press|app|preview)\b/.test(path)||owner)return;
  var DAY=864e5,last=+g(L,'io_ld')||0,sent=+g(L,'io_lds')||0,now=Date.now();
  if(now-last<14*DAY||now-sent<180*DAY)return;
  var WAIT=(location.search.match(/[?&]lead=now/)?0:40),sec=+g(S,'io_sec')||0,box;
  var en=function(){return document.documentElement.lang==='en'},T=function(a,b){return en()?b:a};
  function busy(){var v=document.getElementById('flm'),ad=document.getElementById('advPanel'),f=document.activeElement;
    return (v&&!v.paused&&!v.muted)||(ad&&!ad.hidden)||(f&&/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName))||document.querySelector('dialog[open]')}
  var tm=setInterval(function(){if(document.hidden)return;sec++;p(S,'io_sec',sec);if(sec>=WAIT&&!busy()){clearInterval(tm);show()}},1000);
  var SV=[['تصوير','Photography'],['مونتاج وموشن','Editing & motion'],['تصميم وهوية','Design & identity'],['حملات إعلانية','Ad campaigns'],['تسويق وإدارة حسابات','Marketing & social'],['موقع أو متجر','Website or store'],['محتاج رأيك','Not sure yet']];
  var PRE={'/photographer':0,'/restaurant-photography':0,'/video-editing':1,'/motion-graphics':1,'/marketing-motion':1,'/logo-design':2,'/graphic-design':2,'/ad-campaigns':3,'/digital-marketing':4,'/social-media-management':4,'/google-maps':4,'/web-development':5,'/wafadah':5};
  var css='.ldx{position:fixed;z-index:72;inset-inline:0;bottom:0;max-height:88vh;overflow:auto;padding:1.5rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom,0px));border-radius:28px 28px 0 0;direction:rtl;text-align:right;font-family:thmanyahsans,system-ui,sans-serif;color:#fff;background:radial-gradient(120% 90% at 100% 0,rgba(242,180,90,.2),transparent 55%),radial-gradient(110% 90% at 0 100%,rgba(122,76,255,.32),transparent 60%),#120d26;border:1px solid rgba(255,226,168,.26);box-shadow:0 -24px 80px rgba(0,0,0,.6);transform:translateY(105%);transition:transform .55s cubic-bezier(.2,.9,.25,1)}.ldx.on{transform:none}.ldx[dir=ltr]{direction:ltr;text-align:left}'
  +'.ldx *{box-sizing:border-box}.ldx h2::before,.ldx h2::after{display:none!important}.ldx h2{margin:0;font-size:1.5rem;line-height:1.4;font-weight:900;padding-inline-end:3rem;color:#fff}.ldx p{margin:.25rem 0 1rem;color:#d5cfe6;font-size:1rem;line-height:1.7}.ldx-x{position:absolute;top:1rem;inset-inline-end:1rem;width:2.75rem;height:2.75rem;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-size:1.35rem;line-height:1;cursor:pointer}'
  +'.ldx-s{display:flex;flex-wrap:wrap;gap:.5rem;border:0;padding:0;margin:0 0 1rem}.ldx-s legend{font-weight:700;font-size:1rem;margin-bottom:.55rem;padding:0}.ldx-s button{min-height:2.75rem;padding:.3rem 1rem;border-radius:99px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.06);color:#fff;font:500 1rem thmanyahsans,system-ui,sans-serif;cursor:pointer;transition:background .2s,color .2s}.ldx-s button[aria-pressed=true]{background:#f2b45a;border-color:#ffe2a8;color:#1a1004;font-weight:700}'
  +'.ldx-r{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}.ldx label{display:block;font-weight:700;font-size:1rem;margin-bottom:.35rem}.ldx input{width:100%;height:3.1rem;border-radius:14px;border:1px solid rgba(255,255,255,.26);background:rgba(8,5,20,.55);color:#fff;padding:0 .9rem;font:500 1.06rem thmanyahsans,system-ui,sans-serif}.ldx input::placeholder{color:#9d95b5}.ldx input:focus-visible,.ldx button:focus-visible,.ldx a:focus-visible{outline:3px solid #ffd58c;outline-offset:2px}.ldx input.bad{border-color:#ff9d8a}.ldx small{display:block;min-height:1.35rem;color:#ffb8a8;font-size:.9rem;line-height:1.5}.ldx .hp{position:absolute;left:-9999px;opacity:0}'
  +'.ldx-go{width:100%;min-height:3.4rem;border:0;border-radius:99px;background:linear-gradient(100deg,#ffe3a6,#f0b95c 35%,#d9942f 60%,#ffe0a0);color:#1a1004;font:900 1.15rem thmanyahsans,system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 36px -12px rgba(245,176,72,.8)}.ldx-go[disabled]{opacity:.7}.ldx-n{margin:.75rem 0 0!important;font-size:.9rem!important;text-align:center}.ldx-n a{color:#ffd58c}.ldx-ok{text-align:center;padding:1rem 0}.ldx-ok h2{padding:0}.ldx-ok svg{width:4rem;height:4rem;margin-bottom:.5rem}.ldx-ok a{display:inline-flex;align-items:center;min-height:3rem;padding:0 1.5rem;border-radius:99px;background:#f2b45a;color:#1a1004;font-weight:900;text-decoration:none}'
  +'@media(min-width:760px){.ldx{inset-inline:auto;left:50%;bottom:auto;top:50%;width:min(35rem,92vw);padding:2rem;border-radius:28px;opacity:0;transform:translate(-50%,-44%);transition:transform .45s cubic-bezier(.2,.9,.25,1),opacity .3s}.ldx.on{opacity:1;transform:translate(-50%,-50%)}}@media(prefers-reduced-motion:reduce){.ldx{transition:none}}';
  function show(){
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    box=document.createElement('div');box.className='ldx';box.dir=en()?'ltr':'rtl';box.setAttribute('role','dialog');box.setAttribute('aria-labelledby','ldxT');
    box.innerHTML='<button type="button" class="ldx-x" aria-label="'+T('إغلاق','Close')+'">✕</button><h2 id="ldxT">'+T('وش تحتاج لمشروعك؟','What does your project need?')+'</h2><p>'+T('اختر الخدمة واترك رقمك، وأتواصل معك خلال 24 ساعة.','Pick a service and leave your number. I will contact you within 24 hours.')+'</p>'
    +'<form novalidate><fieldset class="ldx-s"><legend>'+T('الخدمة','Service')+'</legend>'+SV.map(function(s,i){return '<button type="button" aria-pressed="false" data-i="'+i+'">'+T(s[0],s[1])+'</button>'}).join('')+'</fieldset><small data-e="s"></small>'
    +'<div class="ldx-r"><div><label for="ldN">'+T('الاسم','Name')+'</label><input id="ldN" autocomplete="name" maxlength="80"><small data-e="n"></small></div><div><label for="ldP">'+T('رقم الجوال','Mobile')+'</label><input id="ldP" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" maxlength="20" placeholder="05xxxxxxxx"><small data-e="p"></small></div></div><input class="hp" id="ldH" tabindex="-1" autocomplete="off" aria-hidden="true">'
    +'<button class="ldx-go" type="submit">'+T('تواصل معي','Contact me')+'</button><p class="ldx-n">'+T('نستخدم رقمك للتواصل بخصوص طلبك فقط. ','Your number is used only to contact you about your request. ')+'<a href="/privacy/">'+T('الخصوصية','Privacy')+'</a></p></form>';
    document.body.appendChild(box);p(L,'io_ld',Date.now());
    var pre;for(var k in PRE)if(path.indexOf(k)===0)pre=PRE[k];
    var bs=[].slice.call(box.querySelectorAll('[data-i]'));if(pre!=null)bs[pre].setAttribute('aria-pressed','true');
    bs.forEach(function(b){b.onclick=function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');err('s','')}});
    box.querySelector('.ldx-x').onclick=function(){close(1)};addEventListener('keydown',esc);
    box.querySelector('form').addEventListener('submit',send);
    requestAnimationFrame(function(){requestAnimationFrame(function(){box.classList.add('on')})});track('lead_form_view');
  }
  function esc(e){if(e.key==='Escape')close(1)}
  function close(x){removeEventListener('keydown',esc);box.classList.remove('on');setTimeout(function(){box.remove()},600);if(x&&!sent)track('lead_form_close')}
  function $(i){return document.getElementById(i)}
  function err(k,m){box.querySelector('[data-e='+k+']').textContent=m;var f={n:'ldN',p:'ldP'}[k];if(f)$(f).classList.toggle('bad',!!m);return !m}
  function digits(v){v=(v||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[^\d+]/g,'').replace(/^00/,'+');if(/^\+?966/.test(v))v='0'+v.replace(/^\+?9660?/,'');return /^5\d{8}$/.test(v)?'0'+v:v}
  function send(e){
    e.preventDefault();
    var pick=[].filter.call(box.querySelectorAll('[data-i]'),function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return +b.dataset.i}),n=$('ldN').value.trim(),ph=digits($('ldP').value);
    var a=err('s',pick.length?'':T('اختر خدمة وحدة على الأقل','Pick at least one service')),b=err('n',n.length>1?'':T('اكتب اسمك','Enter your name')),c=err('p',/^05\d{8}$/.test(ph)?'':T('10 أرقام تبدأ بـ 05','10 digits starting with 05'));
    if(!(a&&b&&c))return;if($('ldH').value){done();return}
    var svc=pick.map(function(i){return SV[i][0]}).join('، '),go=box.querySelector('.ldx-go');go.disabled=true;go.textContent=T('جارٍ الإرسال…','Sending…');
    var src=(location.search.match(/utm_source=([^&]+)/)||[])[1]||(document.referrer&&document.referrer.indexOf(location.hostname)<0?document.referrer.split('/')[2]:'مباشر');
    var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},15000);
    fetch('https://script.google.com/macros/s/AKfycbw0Nvt6rPQ2l_KJ5o8XXgzud4ehrnEEkDOWRf7wEuUlxS8MWmKbkWCyTJPrkJMRrzbjmw/exec',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({name:n,phone:ph,activity:'نافذة الموقع',service:svc,city:'—',notes:'ترك رقمه من النافذة. المصدر: '+src,page:location.origin+path})})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok||j.ok===false)throw 0})})
      .then(function(){clearTimeout(to);sent=Date.now();p(L,'io_lds',sent);track('generate_lead',{form:'lead_window',service:pick.map(function(i){return SV[i][1]}).join(', ')});done()},
      function(){clearTimeout(to);done('https://wa.me/'+WA+'?text='+encodeURIComponent('السلام عليكم، أبغى: '+svc+'\nالاسم: '+n+'\nالجوال: '+ph))});
  }
  function done(wa){box.innerHTML='<button type="button" class="ldx-x" aria-label="'+T('إغلاق','Close')+'">✕</button><div class="ldx-ok" role="status">'+(wa?'<h2>'+T('باقي خطوة وحدة','One more step')+'</h2><p>'+T('ما وصل طلبك من الموقع، أرسله لي على واتساب بضغطة.','Your request did not go through. Send it on WhatsApp with one tap.')+'</p><a target="_blank" rel="noopener" href="'+wa+'">'+T('أرسل على واتساب','Send on WhatsApp')+'</a>':'<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="29" stroke="#f2b45a" stroke-width="4"/><path d="M19 33l9 9 18-19" stroke="#ffe2a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>'+T('وصلني طلبك','I got your request')+'</h2><p>'+T('أتواصل معك خلال 24 ساعة إن شاء الله.','I will contact you within 24 hours.')+'</p>')+'</div>';
    box.querySelector('.ldx-x').onclick=function(){close(0)};if(!wa)setTimeout(function(){if(box.isConnected)close(0)},7000)}
})();
