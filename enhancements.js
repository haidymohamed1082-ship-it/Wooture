/* WOOTURE storefront enhancements. Intentionally separate from admin.js/admin.html. */
(()=>{
  'use strict';
  const PHONE='201067016962', DISPLAY_PHONE='+20 106 701 6962';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const ar=()=>document.documentElement.lang!=='en';
  const copy=(a,e)=>ar()?a:e;
  const wa=(message='')=>`https://wa.me/${PHONE}${message?'?text='+encodeURIComponent(message):''}`;
  const slugify=s=>String(s||'piece').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'piece';
  const page=document.body.dataset.page;
  const favKey='wooture_favourites_v1';
  const getFav=()=>{try{return JSON.parse(localStorage.getItem(favKey)||'[]')}catch{return[]}};
  const setFav=a=>{try{localStorage.setItem(favKey,JSON.stringify(a))}catch{}};
  function translate(){
    $$('[data-ar][data-en]').forEach(el=>{const val=ar()?el.dataset.ar:el.dataset.en;if(val!==undefined){if(el.tagName==='INPUT'||el.tagName==='TEXTAREA')el.placeholder=val;else if(el.dataset.html==='true')el.innerHTML=val;else el.textContent=val;}});$$('[data-ar-alt][data-en-alt]').forEach(img=>img.alt=ar()?img.dataset.arAlt:img.dataset.enAlt);const strip=$('#categoryStrip');if(strip)strip.setAttribute('aria-label',copy('المجموعات','Collections'));const menu=$('#menuToggle');if(menu)menu.setAttribute('aria-label',copy('فتح القائمة','Open menu'));
    const phone=$('#footerPhone');if(phone){phone.href='tel:+201067016962';phone.innerHTML='<span aria-hidden="true">☎</span> <bdi dir="ltr">'+DISPLAY_PHONE+'</bdi>'; }const updatePhone=$('#updatesPhone');if(updatePhone)updatePhone.placeholder=copy('رقم واتساب','WhatsApp number');
    const waLink=$('#floatingWhatsApp');if(waLink){waLink.href=wa(copy('مرحبًا، أود الاستفسار عن منتجات WOOTURE.','Hello, I would like to enquire about WOOTURE products.'));waLink.target='_blank';waLink.rel='noopener noreferrer';}
    const heroWa=$('#heroWhatsApp');if(heroWa)heroWa.href=wa(copy('مرحبًا، أود معرفة المزيد عن منتجات WOOTURE.','Hello, I would like to know more about WOOTURE.'));
    const fb=$('.facebook-icon');if(fb)fb.href='https://www.facebook.com/share/1bsx5kJ7fm/';
    const ig=$('.instagram-icon');if(ig)ig.href='https://www.instagram.com/_wooture/';
    const ws=$('.whatsapp-social');if(ws)ws.href=wa();[['.instagram-icon','Instagram','إنستجرام'],['.facebook-icon','Facebook','فيسبوك'],['.whatsapp-social','WhatsApp','واتساب']].forEach(([sel,en,arText])=>{const el=$(sel);if(el){el.setAttribute('aria-label',copy(arText,en));el.title=copy(arText,en)}});
    document.title=page==='home'?copy('WOOTURE | أثاث فاخر - غرف نوم وصالونات وسفرة وديكورات','WOOTURE | Luxury Furniture, Bedrooms, Dining & Décor'):document.title;
    const desc=$('meta[name="description"]');if(desc&&page==='home')desc.content=copy('WOOTURE | أثاث فاخر - غرف نوم وصالونات وسفرة وديكورات بتفاصيل راقية.','WOOTURE | Luxury furniture, bedrooms, dining rooms, living spaces and décor.');
    const html=document.documentElement;const nextLang=ar()?'ar':'en',nextDir=ar()?'rtl':'ltr';if(html.lang!==nextLang)html.lang=nextLang;if(html.dir!==nextDir)html.dir=nextDir;
    const canonical=$('link[rel=canonical]');if(canonical)canonical.href=location.origin+location.pathname;$$('link[rel=alternate][hreflang]').forEach(l=>l.href=location.origin+location.pathname+(l.hreflang==='en'?'?lang=en':''));
    const og=$('meta[property=og:title]');if(og)og.content=document.title;const ogd=$('meta[property=og:description]');if(ogd&&desc)ogd.content=desc.content;const tw=$('meta[name=twitter:title]');if(tw)tw.content=document.title;const twd=$('meta[name=twitter:description]');if(twd&&desc)twd.content=desc.content;const ogi=$('meta[property=og:image]');if(ogi)ogi.content=new URL('assets/site/default-hero.jpg',location.origin).href;
  }
  function addAnalytics(){
    if(!document.querySelector('script[data-vercel-insights]')){const v=document.createElement('script');v.src='/_vercel/insights/script.js';v.defer=true;v.dataset.vercelInsights='1';document.head.append(v);}
    if(!document.querySelector('script[data-vercel-speed]')){const v=document.createElement('script');v.src='/_vercel/speed-insights/script.js';v.defer=true;v.dataset.vercelSpeed='1';document.head.append(v);}
    const GA='[GA4_ID]', PIXEL='[PIXEL_ID]';
    if(GA && GA!=='[GA4_ID]' && !window.__wootureGA){window.__wootureGA=true;const s=document.createElement('script');s.async=true;s.src=`https://www.googletagmanager.com/gtag/js?id=${GA}`;document.head.append(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA);}
    if(PIXEL && PIXEL!=='[PIXEL_ID]' && !window.__wooturePixel){window.__wooturePixel=true;!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',PIXEL);fbq('track','PageView');}
  }
  function consent(){
    let choice='';try{choice=localStorage.getItem('wooture_cookie_choice')||''}catch{}if(choice){if(choice==='accepted')addAnalytics();return;}
    const box=document.createElement('aside');box.className='cookie-consent';box.setAttribute('aria-label','Cookie consent');box.innerHTML=`<p data-ar="نستخدم ملفات تعريف الارتباط لتحسين تجربتكم وقياس أداء الموقع." data-en="We use cookies to improve your experience and measure site performance.">${copy('نستخدم ملفات تعريف الارتباط لتحسين تجربتكم وقياس أداء الموقع.','We use cookies to improve your experience and measure site performance.')}</p><div><button type="button" data-choice="accepted" data-ar="موافقة" data-en="Accept">${copy('موافقة','Accept')}</button><button type="button" data-choice="rejected" data-ar="رفض" data-en="Decline">${copy('رفض','Decline')}</button></div>`;document.body.append(box);new MutationObserver(()=>box.querySelectorAll('[data-ar][data-en]').forEach(el=>el.textContent=copy(el.dataset.ar,el.dataset.en))).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    box.addEventListener('click',e=>{const b=e.target.closest('button[data-choice]');if(!b)return;try{localStorage.setItem('wooture_cookie_choice',b.dataset.choice)}catch{}box.remove();if(b.dataset.choice==='accepted')addAnalytics();});
  }
  function setupReveals(){const els=$$('.premium-section .premium-heading,.premium-section article,.faq-list details,.visit-section > *');if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(e=>e.classList.add('in'));return;}if(!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('in'));return;}const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});els.forEach(e=>{e.classList.add('reveal');io.observe(e)});}
  function setupHeader(){
    const header=$('.header');if(!header)return;
    const onScroll=()=>header.classList.toggle('is-compact',window.scrollY>28);window.addEventListener('scroll',onScroll,{passive:true});onScroll();
    const sections=$$('main section[id]');if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$('.nav a').forEach(a=>a.classList.toggle('is-active',a.getAttribute('href')==='#'+e.target.id));}}),{rootMargin:'-35% 0px -55% 0px'});sections.forEach(s=>io.observe(s));}
    document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('menu-open')});
  }
  function setupUpdates(){const form=$('#updatesSignup');if(!form||form.dataset.ready)return;form.dataset.ready='1';form.addEventListener('submit',e=>{e.preventDefault();const phone=$('#updatesPhone')?.value.trim()||'';if(phone&&!/^[+0-9()\s-]{7,20}$/.test(phone))return;const msg=copy('أرغب في متابعة جديد WOOTURE على واتساب. رقم التواصل: '+(phone||'غير مذكور'),'I would like to receive WOOTURE updates on WhatsApp. Contact: '+(phone||'not provided'));window.open(wa(msg),'_blank','noopener,noreferrer');track('whatsapp_click',{source:'updates_signup'});});}
  function setupTestimonials(){const track=$('#testimonialTrack');if(!track||track.dataset.ready)return;track.dataset.ready='1';$('#testimonialPrev')?.addEventListener('click',()=>track.scrollBy({left:ar()?240:-240,behavior:'smooth'}));$('#testimonialNext')?.addEventListener('click',()=>track.scrollBy({left:ar()?-240:240,behavior:'smooth'}));}
  function setupContact(){
    const form=$('#contactForm');if(!form||form.dataset.ready)return;form.dataset.ready='1';
    form.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(form),name=String(d.get('name')||'').trim(),phone=String(d.get('phone')||'').trim(),email=String(d.get('email')||'').trim(),interest=String(d.get('interest')||''),message=String(d.get('message')||'').trim();const feedback=$('#formFeedback');
      if(!name||!phone||!message||!/^[+0-9()\s-]{7,20}$/.test(phone)){feedback.textContent=copy('يرجى مراجعة الاسم ورقم الهاتف والرسالة.','Please check your name, phone number and message.');feedback.className='form-feedback error';return;}
      const body=copy(`طلب تواصل جديد من موقع WOOTURE\nالاسم: ${name}\nالهاتف: ${phone}\nالبريد: ${email||'غير مذكور'}\nالقسم: ${interest}\nالرسالة: ${message}`,`New enquiry from WOOTURE website\nName: ${name}\nPhone: ${phone}\nEmail: ${email||'Not provided'}\nInterest: ${interest}\nMessage: ${message}`);
      feedback.textContent=copy('سيتم فتح واتساب لإرسال طلبكم.','WhatsApp will open so you can send your enquiry.');feedback.className='form-feedback success';window.open(wa(body),'_blank','noopener,noreferrer');track('form_submit');track('whatsapp_click',{source:'contact_form'});
    });
  }
  function track(event,detail={}){try{if(window.gtag)gtag('event',event,detail);if(window.fbq)fbq('trackCustom',event,detail)}catch{}}
  function addCategoryTools(){
    const grid=$('#productGrid');if(!grid)return;
    if(!$('#collectionTools')){const toolbar=document.createElement('div');toolbar.id='collectionTools';toolbar.className='collection-tools';toolbar.innerHTML=`<label class="search-field"><span class="sr-only">${copy('بحث في المنتجات','Search products')}</span><input id="productSearch" type="search" placeholder="${copy('ابحثوا عن قطعة...','Search pieces...')}" autocomplete="off"></label><button id="showFavourites" type="button" class="favourites-filter">♡ <span>${copy('المفضلة','Favourites')}</span></button>`;$('.catalog-toolbar')?.after(toolbar);$('#productSearch')?.addEventListener('input',filter);$('#showFavourites')?.addEventListener('click',e=>{e.currentTarget.classList.toggle('active');filter()});}
    $$('.product-card:not(.empty-slot)',grid).forEach(card=>{if(card.querySelector('.favorite-toggle'))return;const link=card.querySelector('a.product-card-link')?.getAttribute('href')||'',id=link.split('/').pop();card.dataset.search=(card.innerText+' '+(card.querySelector('img')?.alt||'')).toLowerCase();card.dataset.productId=id;const fav=document.createElement('button');fav.type='button';fav.className='favorite-toggle';fav.setAttribute('aria-label',copy('إضافة للمفضلة','Add to favourites'));fav.textContent='♡';fav.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const a=getFav(),has=a.includes(id);setFav(has?a.filter(x=>x!==id):[...a,id]);fav.classList.toggle('active',!has);fav.textContent=has?'♡':'♥';fav.setAttribute('aria-pressed',String(!has));track('add_to_favorites',{product_id:id});});if(getFav().includes(id)){fav.classList.add('active');fav.textContent='♥';fav.setAttribute('aria-pressed','true')}card.append(fav);});filter();
  }
  function filter(){const q=($('#productSearch')?.value||'').toLowerCase(),only=$('#showFavourites')?.classList.contains('active');$$('.product-card:not(.empty-slot)',$('#productGrid')||document).forEach(c=>{c.hidden=(!q||(c.dataset.search||'').includes(q))&&(!only||getFav().includes(c.dataset.productId))?false:true;});}
  function enhanceProduct(){
    const detail=$('#productDetail');if(!detail||!detail.querySelector('.detail-copy')||detail.dataset.enhanced)return;detail.dataset.enhanced='1';
    const id=new URLSearchParams(location.search).get('id')||location.pathname.split('/').pop();
    const copyButton=document.createElement('button');copyButton.type='button';copyButton.className='favorite-toggle product-favorite';copyButton.textContent=getFav().includes(id)?'♥':'♡';copyButton.setAttribute('aria-label',copy('إضافة للمفضلة','Add to favourites'));copyButton.setAttribute('aria-pressed',String(getFav().includes(id)));if(getFav().includes(id))copyButton.classList.add('active');
    copyButton.addEventListener('click',()=>{const a=getFav(),has=a.includes(id);setFav(has?a.filter(x=>x!==id):[...a,id]);copyButton.classList.toggle('active',!has);copyButton.textContent=has?'♡':'♥';copyButton.setAttribute('aria-pressed',String(!has));track('add_to_favorites',{product_id:id});});
    detail.querySelector('.detail-copy h1')?.after(copyButton);
    track('product_view',{product_id:id});
  }
  function addStructuredData(){if($('script[data-wooture-schema]'))return;const s=document.createElement('script');s.type='application/ld+json';s.dataset.wootureSchema='1';s.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FurnitureStore','name':'WOOTURE','url':location.origin,'image':new URL('assets/site/default-hero.jpg',location.href).href,'telephone':'+201067016962','address':{'@type':'PostalAddress','streetAddress':'[PLACEHOLDER]','addressLocality':'Damietta','addressCountry':'EG'}});document.head.append(s);}
  function init(){translate();setupHeader();setupReveals();setupContact();setupUpdates();setupTestimonials();consent();addStructuredData();
    if(page==='category')addCategoryTools();if(page==='product')enhanceProduct();
    document.addEventListener('click',e=>{if(e.target.closest('a[href*="wa.me"]'))track('whatsapp_click');if(e.target.closest('a[href^="tel:"]'))track('phone_call_click');});
    const langButton=$('#languageToggle');langButton?.addEventListener('click',()=>setTimeout(()=>{translate();setupContact();},0));new MutationObserver(()=>translate()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    const observer=new MutationObserver(()=>{if(page==='category')addCategoryTools();if(page==='product')enhanceProduct();});const target=page==='category'?$('#productGrid'):page==='product'?$('#productDetail'):$('#homeCollections');if(target)observer.observe(target,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
