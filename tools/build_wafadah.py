"""يبني صفحة /wafadah/ : python3 tools/build_wafadah.py (يحتاج fonttools و brotli وخط Cairo المتغيّر)"""
import json, os, re, subprocess, sys
from html import escape as E
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT=os.environ.get('CAIRO','/root/.fonts/Cairo[slnt,wght].ttf')
W='https://wafadah.com/'; U='https://ismueilosman.com/wafadah/'
def t(tag,ar,en,attr=''): return f'<{tag}{" "+attr if attr else ""} data-en="{E(en)}">{ar}</{tag}>'
ARCH='<svg viewBox="0 0 120 140" aria-hidden="true"><path d="M20 132V62a40 40 0 0 1 80 0v70" fill="none" stroke="#e3c995" stroke-width="9"/><path d="M38 132V70a22 22 0 0 1 44 0v62z" fill="#c9a66b"/></svg>'
SECT=[('مطاعم','Restaurants','menu-electronic/'),('كافيهات','Cafés','cafe-menu/'),('عيادات','Clinics','appointment-booking/'),('فنادق وشقق','Hotels & apartments','hotel-system/'),('صالونات','Salons','appointment-booking/'),('متاجر','Stores','online-store/'),('معارض سيارات','Car showrooms','car-dealer-website/'),('أثاث ومطابخ','Furniture & kitchens','furniture-website/'),('مكاتب عقارية','Real estate offices','real-estate-website/')]
FEAT=[('موقع فخم لنشاطك','A premium website for your business','موقع كامل بتصميم راقٍ يناسب القطاع، من المطعم إلى الفندق والمعرض والمكتب العقاري. جاهز بالقوالب، وصاحبه يعدّل صوره وأسعاره بنفسه.','A complete, refined website designed for the sector, from restaurants to hotels, showrooms and real estate offices. Templates are ready, and owners edit their own photos and prices.'),
('منيو وخدمات برابط وباركود','Menu and services by link and QR','يفتحها الضيف من جواله بدون تحميل تطبيق، ويشوف الصور والأسعار والتفاصيل.','Guests open it on their phone with no app to install, and see photos, prices and details.'),
('طلبات وحجوزات بدون عمولة','Orders and bookings with no commission','الطلب يوصل صاحب النشاط مباشرة، مرتّب على واتساب وفي لوحته.','Orders reach the owner directly, organised on WhatsApp and in the dashboard.'),
('كاشير وشاشة مطبخ','Cashier and kitchen screen','من لحظة الطلب إلى التجهيز، والفريق كله يشوف نفس الشي.','From order to preparation, with the whole team seeing the same thing.'),
('مخزون وفروع وموظفين','Inventory, branches and staff','وصفات ومشتريات وفروع، وصلاحية لكل موظف.','Recipes, purchases and branches, with permissions for each team member.'),
('ولاء وعروض','Loyalty and offers','بطاقة ولاء رقمية، وأكواد خصم، وعروض تشتغل بالوقت.','A digital loyalty card, discount codes and timed offers.'),
('دومين خاص بالنشاط','A domain of their own','كل نشاط يقدر يربط اسمه الخاص، فتكون الواجهة باسمه هو.','Every business can connect its own domain, so the storefront carries its own name.')]
FAQ=[('من هو مؤسس منصة وِفادة؟','Who is the founder of Wafadah?','إسماعيل عثمان، مسوّق ومصمّم ومطوّر مواقع ومنصات من مكة المكرمة، وكاتب رأي في صحيفة الوطن. وهو من صمّم المنصة وطوّرها.','Ismueil Osman, a marketer, designer and website and platform developer from Makkah, and an opinion writer for Al-Watan newspaper. He designed and developed the platform.'),
('وش هي منصة وِفادة؟','What is Wafadah?','منصة سعودية تعطي الأنشطة التجارية مواقع فخمة برابط وباركود، فيها المنيو أو الخدمات، والطلبات والحجوزات، والكاشير والمخزون والولاء.','A Saudi platform that gives businesses premium websites by link and QR code, with menus or services, orders and bookings, cashier, inventory and loyalty.'),
('هل وِفادة تسوي مواقع للأنشطة التجارية؟','Does Wafadah make websites for businesses?','نعم. وِفادة تعطي كل نشاط موقعًا فخمًا جاهزًا بتصميم يناسب قطاعه، ويقدر يربطه بدومين خاص باسمه، ويعدّل محتواه بنفسه من لوحة التحكم.','Yes. Wafadah gives every business a ready, premium website designed for its sector. Owners can connect their own domain and edit the content themselves from the dashboard.'),
('لمين تناسب وِفادة؟','Who is Wafadah for?','لتسعة قطاعات: المطاعم، والكافيهات، والعيادات، والفنادق والشقق، والصالونات، والمتاجر، ومعارض السيارات، ومعارض الأثاث والمطابخ، والمكاتب العقارية.','Nine sectors: restaurants, cafés, clinics, hotels and apartments, salons, stores, car showrooms, furniture and kitchen showrooms, and real estate offices.'),
('كيف أجرّب المنصة؟','How can I try it?','ادخل wafadah.com وأنشئ واجهتك، والتجربة المجانية 14 يوم بدون بطاقة بنكية.','Go to wafadah.com and create your storefront. The free trial is 14 days with no bank card.')]
P='https://ismueilosman.com/#person'
LD={"@context":"https://schema.org","@graph":[
 {"@type":"WebPage","@id":U+"#page","url":U,"name":"إسماعيل عثمان مؤسس منصة وِفادة","description":"قصة منصة وِفادة السعودية ومؤسسها إسماعيل عثمان.","inLanguage":"ar","isPartOf":{"@id":"https://ismueilosman.com/#website"},"about":[{"@id":W+"#org"},{"@id":P}],"author":{"@id":P},"primaryImageOfPage":{"@type":"ImageObject","url":"https://ismueilosman.com/assets/img/wafadah-og.jpg","width":1200,"height":630},"datePublished":"2026-12-23","dateModified":"2026-12-23"},
 {"@type":"Organization","@id":W+"#org","name":"وِفادة","alternateName":["وفادة","منصة وفادة","Wafadah"],"url":W,"description":"منصة سعودية للمواقع والواجهات الفخمة للأنشطة التجارية: منيو وخدمات وطلبات وحجوزات وكاشير برابط وباركود.","foundingDate":"2026-12","foundingLocation":{"@type":"Place","name":"مكة المكرمة، المملكة العربية السعودية"},"areaServed":{"@type":"Country","name":"المملكة العربية السعودية"},"founder":{"@id":P}},
 {"@type":"Person","@id":P,"name":"إسماعيل عثمان","alternateName":"Ismueil Osman","url":"https://ismueilosman.com/","image":"https://ismueilosman.com/assets/press/ismueil-osman-portrait.jpg","jobTitle":["مؤسس منصة وِفادة","مسوّق رقمي","مصمّم","مطوّر مواقع وتطبيقات ومنصات"],"sameAs":["https://www.wikidata.org/wiki/Q141726559","https://www.linkedin.com/in/ismueil","https://x.com/ismueil","https://www.instagram.com/ismueil"]},
 {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"إسماعيل عثمان","item":"https://ismueilosman.com/"},{"@type":"ListItem","position":2,"name":"تطوير المواقع والمنصات","item":"https://ismueilosman.com/web-development/"},{"@type":"ListItem","position":3,"name":"منصة وِفادة","item":U}]},
 {"@type":"FAQPage","@id":U+"#faq","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,_,a,_ in FAQ]}]}
CSS='''@font-face{font-family:CairoW;src:url(/assets/fonts/cairo-wafadah.woff2?v=2) format("woff2");font-weight:400 900;font-display:swap}
:root{--e0:#061a14;--e1:#0a271e;--e2:#0f3d30;--g:#c9a66b;--g2:#ecd6a6;--iv:#f7f1e4;--tx:#eef3ef;--mu:#b4c6bd;--ln:rgba(227,201,149,.2)}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font:400 1.05rem/1.9 CairoW,Tahoma,Arial,sans-serif;background:var(--e0);color:var(--tx);overflow-x:hidden;-webkit-font-smoothing:antialiased}
a{color:inherit}img{display:block;max-width:100%;height:auto}h1,h2,h3{line-height:1.35;font-weight:900;text-wrap:balance}p{text-wrap:pretty}
.w{width:min(70rem,100% - 2.5rem);margin-inline:auto}
:focus-visible{outline:3px solid var(--g2);outline-offset:3px;border-radius:6px}
.hd{position:sticky;top:0;z-index:9;background:rgba(6,26,20,.94);border-bottom:1px solid var(--ln)}
.hd .w{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:4rem}
.br{font-weight:900;font-size:1.1rem;text-decoration:none;white-space:nowrap}.br b{color:var(--g2)}
.nv{display:flex;align-items:center;gap:.4rem}.nv a,.nv button{font:700 .9rem CairoW,Tahoma,sans-serif;color:var(--mu);background:none;border:1px solid transparent;border-radius:99px;padding:.5rem .9rem;min-height:2.75rem;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer;white-space:nowrap}
.nv a:hover,.nv button:hover{color:var(--tx)}.nv button{border-color:var(--ln);color:var(--g2)}
.hr{position:relative;background:radial-gradient(60rem 34rem at 78% 0,#17594a 0,transparent 70%),linear-gradient(180deg,var(--e2),var(--e0));padding:4.5rem 0 5rem;overflow:hidden}
.hr:before{content:"";position:absolute;inset:0;opacity:.5;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' fill='none' stroke='%23c9a66b' stroke-opacity='.22'%3E%3Cpath d='M48 12l10.5 25.5L84 48 58.5 58.5 48 84 37.5 58.5 12 48l25.5-10.5zM22.5 22.5h51v51h-51z'/%3E%3C/svg%3E");-webkit-mask-image:linear-gradient(180deg,#000,transparent 85%);mask-image:linear-gradient(180deg,#000,transparent 85%)}
.hr .w{position:relative;display:grid;grid-template-columns:1fr 1.08fr;gap:3.5rem;align-items:center}
.lg{display:inline-flex;align-items:center;gap:.7rem;font-weight:800;color:var(--g2)}.lg svg{width:1.9rem;height:2.2rem}
h1{font-size:clamp(2.3rem,5vw,3.9rem);margin:1rem 0 1.1rem}h1 span{display:block;color:var(--g2)}
.ld{font-size:1.15rem;color:#d5e2db;max-width:34rem}
.bt{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:1.9rem}
.b{display:inline-flex;align-items:center;justify-content:center;min-height:3.2rem;padding:.6rem 1.6rem;border-radius:.9rem;font-weight:800;text-decoration:none;border:1px solid var(--ln);transition:transform .2s}
.b:hover{transform:translateY(-2px)}.b.p{background:linear-gradient(135deg,#f0dcae,#b98f4d);color:#1d1405;border-color:transparent}
.sh{position:relative;padding-bottom:2.5rem}
.fr{border-radius:1rem;overflow:hidden;border:1px solid rgba(227,201,149,.35);box-shadow:0 40px 80px -30px #000;background:#0b2a21}
.fr i{display:flex;gap:.4rem;align-items:center;height:2.1rem;padding-inline:.9rem;direction:ltr;font:600 .75rem Consolas,monospace;color:var(--mu)}.fr i:before{content:"";width:2.6rem;height:.55rem;background:radial-gradient(circle at .28rem 50%,#c9a66b .26rem,transparent .3rem),radial-gradient(circle at 1.28rem 50%,#3d6557 .26rem,transparent .3rem),radial-gradient(circle at 2.28rem 50%,#3d6557 .26rem,transparent .3rem)}
.ph{position:absolute;bottom:-.8rem;inset-inline-end:-1.6rem;width:25%;filter:drop-shadow(0 24px 30px rgba(0,0,0,.6))}
.nm{border-block:1px solid var(--ln);background:var(--e1)}.nm dl{display:grid;grid-template-columns:repeat(4,1fr)}
.nm div{padding:1.8rem 1rem;text-align:center;border-inline-start:1px solid var(--ln)}.nm div:first-child{border:0}
.nm dt{color:var(--mu);font-size:.98rem}.nm dd{font-weight:900;font-size:2.6rem;line-height:1.3;color:var(--g2)}.nm div{display:flex;flex-direction:column-reverse}
.st{background:var(--iv);color:#1b2a24;padding:5.5rem 0}
.st .w{max-width:46rem}.st h2{font-size:clamp(1.9rem,4vw,2.9rem);color:#0f3d30;margin-bottom:1.6rem}
.st p{font-size:1.2rem;line-height:2.05;margin-bottom:1.3rem}.st .fst{font-size:1.42rem;font-weight:700;color:#0f3d30;line-height:1.9}
.st blockquote{margin:2.2rem 0;padding:1.6rem 0;border-block:2px solid #c9a66b;font-weight:900;font-size:clamp(1.5rem,3.4vw,2.1rem);line-height:1.6;color:#0f3d30;text-wrap:balance}
.sg{font-weight:800;color:#0f3d30}.sg small{display:block;font-weight:600;font-size:1rem;color:#5d5030}
.sc{padding:5rem 0}.sc h2{font-size:clamp(1.8rem,3.8vw,2.7rem);margin-bottom:.6rem}.sc>.w>p{color:var(--mu);max-width:40rem;margin-bottom:2.4rem}
.ft{display:grid;grid-template-columns:repeat(2,1fr);column-gap:3.5rem}.ft li{list-style:none;padding:1.5rem 0;border-top:1px solid var(--ln)}.ft h3{font-size:1.25rem;color:var(--g2);margin-bottom:.3rem}.ft p{color:#cfddd5}
.se{display:flex;flex-wrap:wrap;gap:.7rem}.se a{min-height:3rem;display:inline-flex;align-items:center;padding:.4rem 1.3rem;border-radius:99px;border:1px solid var(--ln);background:var(--e1);text-decoration:none;font-weight:700}.se a:hover{background:var(--e2);border-color:var(--g)}
.fo{background:var(--e1);border-block:1px solid var(--ln)}.fo .w{display:grid;grid-template-columns:19rem 1fr;gap:3.5rem;align-items:center}
.fo img{border-radius:9.5rem 9.5rem 1rem 1rem;border:5px solid var(--g);width:100%}.fo .rl{color:var(--g2);font-weight:800;font-size:1.15rem;margin-bottom:1rem}.fo p+p{margin-top:.9rem}
.fq details{border-top:1px solid var(--ln)}.fq details:last-child{border-bottom:1px solid var(--ln)}.fq summary{cursor:pointer;padding:1.2rem 0;font-weight:800;font-size:1.12rem;min-height:3rem}.fq details p{padding:0 0 1.4rem;color:#cfddd5;max-width:46rem}
.en{text-align:center;padding:5rem 0;background:linear-gradient(180deg,var(--e0),var(--e2))}.en svg{width:3.4rem;height:4rem;margin:0 auto 1rem;display:block}.en h2{font-size:clamp(1.8rem,4vw,2.8rem)}.en .bt{justify-content:center}
.bt2{border-top:1px solid var(--ln);padding:1.6rem 0;color:var(--mu);font-size:.95rem}.bt2 .w{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.4rem 1.6rem}.bt2 a{display:inline-block;padding:.5rem .3rem}
@media(max-width:860px){.hr{padding:2.6rem 0 3.6rem}.hr .w{grid-template-columns:1fr;gap:2.4rem}.nm dl{grid-template-columns:repeat(2,1fr)}.nm div{padding:1.3rem .6rem}.nm div:nth-child(3){border-inline-start:0}.nm div:nth-child(n+3){border-top:1px solid var(--ln)}.ft{grid-template-columns:1fr}.fo .w{grid-template-columns:1fr;gap:2rem}.fo img{max-width:16rem}.st{padding:3.8rem 0}.sc{padding:3.8rem 0}.ph{inset-inline-end:0}.nv .hm{display:none}}
@media(max-width:480px){.st p{font-size:1.1rem}.st .fst{font-size:1.25rem}.bt .b{flex:1 1 100%}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}'''
JS='''(function(){var d=document,h=d.documentElement,b=d.getElementById("lg"),n=[].slice.call(d.querySelectorAll("[data-en]")),T=d.title;n.forEach(function(e){e._a=e.innerHTML});
b.addEventListener("click",function(){var en=h.lang!=="en";h.lang=en?"en":"ar";h.dir=en?"ltr":"rtl";n.forEach(function(e){if(en)e.textContent=e.getAttribute("data-en");else e.innerHTML=e._a});b.textContent=en?"العربية":"English";b.lang=en?"ar":"en";d.title=en?"Ismueil Osman, founder of Wafadah":T})})();'''
CL=re.search(r'<script>\(function\(c,l,a,r,i,t,y\).*?</script>',open(ROOT+'/media/index.html',encoding='utf8').read(),re.S).group(0)
desc='إسماعيل عثمان مؤسس منصة وِفادة السعودية: مواقع فخمة ومنيو إلكتروني للأنشطة التجارية في تسعة قطاعات، بطلبات وحجوزات بدون عمولة. اقرأ قصة المنصة من مكة.'
body=f'''<header class="hd"><div class="w"><a class="br" href="/">إسماعيل <b>عثمان</b></a><nav class="nv" aria-label="التنقل">{t('a','تطوير المواقع','Web development','class="hm" href="/web-development/"')}{t('a','أعمالي','My work','class="hm" href="/work/"')}<button type="button" id="lg" lang="en">English</button></nav></div></header>
<main>
<section class="hr"><div class="w"><div>
<div class="lg">{ARCH}{t('span','منصة وِفادة','Wafadah platform')}</div>
<h1>{t('b','إسماعيل عثمان','Ismueil Osman')}{t('span','مؤسس منصة وِفادة','Founder of Wafadah')}</h1>
{t('p','منصة سعودية وُلدت في مكة المكرمة، تعطي كل نشاط تجاري موقعًا فخمًا يليق بضيوفه: جاهز برابط وباركود ودومين باسمه، وبدون عمولة على الطلبات.','A Saudi platform born in Makkah. It gives every business a premium website worthy of its guests: ready with a link, a QR code and its own domain, and no commission on orders.','class="ld"')}
<div class="bt">{t('a','زُر منصة وِفادة','Visit Wafadah',f'class="b p" href="{W}" target="_blank" rel="noopener"')}{t('a','اقرأ القصة','Read the story','class="b" href="#story"')}</div>
</div><div class="sh"><div class="fr"><i>wafadah.com</i><img src="/assets/img/wafadah-home.webp" srcset="/assets/img/wafadah-home-800.webp 800w, /assets/img/wafadah-home.webp 1200w" sizes="(max-width:860px) 92vw, 560px" width="1200" height="750" alt="الصفحة الرئيسية لمنصة وِفادة: واجهة نشاطك بفخامة تليق بضيوفك" fetchpriority="high"></div><img class="ph" src="/assets/img/wafadah-phone.webp" width="330" height="679" alt="مثال لمنيو مطعم على الجوال من منصة وِفادة"></div></div></section>
<section class="nm" aria-label="وِفادة بالأرقام"><div class="w"><dl><div>{t('dt','قطاعات تجارية','business sectors')}<dd>9</dd></div><div>{t('dt','نوع نشاط بقالب جاهز','activity types with templates')}<dd>34</dd></div><div>{t('dt','لغات للواجهة','storefront languages')}<dd>7</dd></div><div>{t('dt','عمولة على الطلبات','commission on orders')}<dd>0%</dd></div></dl></div></section>
<section class="st" id="story"><div class="w">
{t('h2','حكاية وِفادة','The story of Wafadah')}
{t('p','في مكة، يُستقبل الضيف قبل أن يُسأل عن حاجته.','In Makkah, a guest is welcomed before being asked what they need.','class="fst"')}
{t('p','ومن هذا المعنى جاء الاسم. نقول في العربية «أحسنَ وِفادته» إذا أكرم الرجل ضيفه وأنزله منزلته. كلمة قديمة، لكنها تصف بالضبط ما يحتاجه كل نشاط اليوم.','That is where the name comes from. In Arabic we say someone “did well by his wifadah” when he honoured his guest. It is an old word, and it describes exactly what every business needs today.')}
{t('p','فالضيف تغيّر طريقه. صار يصل من شاشة جواله قبل أن يصل إلى الباب: يفتح رابطًا، أو يمسح باركودًا، ثم يقرّر في لحظات هل يكمل أم يمضي.','Guests now take a different road. They arrive through a phone screen before they reach the door: they open a link or scan a code, then decide in moments whether to stay.')}
{t('blockquote','الواجهة الأولى لم تعد من زجاج. صارت في جيب ضيفك.','The first storefront is no longer glass. It is in your guest’s pocket.')}
{t('p','عملتُ مع المطاعم والعلامات التجارية مسوّقًا ومصوّرًا ومصمّمًا، ورأيت المنيو في مكان، والطلبات في مكان، والحجوزات بين الرسائل. فأردت لها بيتًا واحدًا، يليق بصاحبه وبضيفه معًا.','I have worked with restaurants and brands as a marketer, photographer and designer. I saw menus in one place, orders in another and bookings lost between messages. I wanted one home for all of it, worthy of both the owner and the guest.')}
{t('p','بدأت الفكرة بمنيو للمطاعم، ثم اتسعت. فالعيادة لها ضيوف، والفندق والصالون والمعرض والمكتب العقاري كذلك. واليوم صُمّمت وِفادة لتسعة قطاعات، لكل قطاع أدواته ولغته وتفاصيله.','It began as a menu for restaurants, then it grew. A clinic has guests too, and so do hotels, salons, showrooms and real estate offices. Today Wafadah is designed for nine sectors, each with its own tools and details.')}
{t('p','وُلدت في مكة المكرمة، وتحمل شيئًا من طبعها: أن يشعر كل قادم أنه مُرحَّب به.','It was born in Makkah and carries something of its character: everyone who arrives should feel welcome.')}
<p class="sg">{t('span','إسماعيل عثمان','Ismueil Osman')}{t('small','مؤسس منصة وِفادة','Founder of Wafadah')}</p>
</div></section>
<section class="sc"><div class="w">{t('h2','وش تقدّم وِفادة؟','What Wafadah offers')}{t('p','كل اللي يحتاجه النشاط ليستقبل ضيوفه ويدير يومه، في مكان واحد.','Everything a business needs to welcome guests and run its day, in one place.')}
<ul class="ft">{''.join(f"<li>{t('h3',a,b)}{t('p',c,d)}</li>" for a,b,c,d in FEAT)}</ul></div></section>
<section class="sc" style="padding-top:0"><div class="w">{t('h2','تسعة قطاعات','Nine sectors')}{t('p','اختر القطاع وشوف صفحته في وِفادة.','Choose a sector to see its page on Wafadah.')}
<div class="se">{''.join(t('a',a,b,f'href="{W}{u}" target="_blank" rel="noopener"') for a,b,u in SECT)}</div></div></section>
<section class="sc fo"><div class="w"><img src="/assets/img/wafadah-founder.webp" width="560" height="700" loading="lazy" decoding="async" alt="إسماعيل عثمان مؤسس منصة وِفادة"><div>{t('h2','عن المؤسس','About the founder')}{t('p','إسماعيل عثمان، مؤسس منصة وِفادة','Ismueil Osman, founder of Wafadah','class="rl"')}
{t('p','مسوّق ومصوّر ومصمّم ومطوّر مواقع ومنصات من مكة المكرمة. صمّم وِفادة وطوّرها، من هويتها وواجهاتها إلى لوحة التحكم.','A marketer, photographer, designer and website and platform developer from Makkah. He designed and developed Wafadah, from its identity and storefronts to its dashboard.')}
{t('p','يكتب مقالات رأي في صحيفة الوطن عن التسويق والمحتوى المرئي، وله فيها سبع مقالات منشورة.','He writes opinion articles for Al-Watan newspaper on marketing and visual content, with seven published so far.')}
<div class="bt">{t('a','تعرّف عليّ أكثر','More about me','class="b" href="/"')}{t('a','مقالاتي في الوطن','My Al-Watan articles','class="b" href="/media/"')}</div></div></div></section>
<section class="sc fq"><div class="w">{t('h2','أسئلة عن وِفادة ومؤسسها','Questions about Wafadah and its founder')}<div style="margin-top:1.6rem">{''.join(f"<details{' open' if i==0 else ''}>{t('summary',a,b)}{t('p',c,d)}</details>" for i,(a,b,c,d) in enumerate(FAQ))}</div></div></section>
<section class="en"><div class="w">{ARCH}{t('h2','افتح بابك لضيوفك','Open your door to your guests')}<div class="bt">{t('a','جرّب وِفادة 14 يوم مجانًا','Try Wafadah free for 14 days',f'class="b p" href="{W}" target="_blank" rel="noopener"')}{t('a','أبي منصة خاصة لمشروعي','I want a platform for my project','class="b" href="/consultation/?svc=dev"')}</div></div></section>
</main>
<footer class="bt2"><div class="w">{t('span','© 2026 إسماعيل عثمان، مؤسس منصة وِفادة','© 2026 Ismueil Osman, founder of Wafadah')}<span>{t('a','الرئيسية','Home','href="/"')}{t('a','تطوير المواقع','Web development','href="/web-development/"')}{t('a','الخصوصية','Privacy','href="/privacy/"')}</span></div></footer>'''
html=f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>إسماعيل عثمان مؤسس منصة وِفادة | مواقع فخمة للأنشطة التجارية</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{U}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="author" content="إسماعيل عثمان">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_SA"><meta property="og:site_name" content="إسماعيل عثمان">
<meta property="og:title" content="إسماعيل عثمان مؤسس منصة وِفادة"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{U}"><meta property="og:image" content="https://ismueilosman.com/assets/img/wafadah-og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f3d30">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png?v=2">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/cairo-wafadah.woff2?v=2" crossorigin>
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(LD,ensure_ascii=False,separators=(',',':'))}</script>
</head>
<body>
{body}
<script>{JS}</script>
{CL}
</body>
</html>
'''
open(ROOT+'/wafadah/index.html','w',encoding='utf8').write(html)
chars=''.join(sorted(set(html)|set('0123456789%،؛؟«»“”’…')))
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
f=instantiateVariableFont(TTFont(FONT),{'slnt':0,'wght':(400,900)})
o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; o.hinting=False
s=subset.Subsetter(o); s.populate(text=chars); s.subset(f); f.flavor='woff2'
f.save(ROOT+'/assets/fonts/cairo-wafadah.woff2')
print('html',len(html.encode()),'font',os.path.getsize(ROOT+'/assets/fonts/cairo-wafadah.woff2'))
