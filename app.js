"use strict";
/* WOOTURE — storefront + studio
   Data model
   - products: [{id, category, slot (1..50), name, nameEn, price, description, descriptionEn, image, updatedAt}]
   - product.image is either a file path ("assets/products/…"), "idb:<id>" (image stored in this browser's IndexedDB) or a data: URL (fallback).
   - Public visitors always read the published catalog.json. Edits made in /admin.html live in this browser until you
     export the update package (ZIP) and upload it to GitHub. */

document.documentElement.classList.add("js");

const SLOTS = 50;
const CATS = [
  {id:"bedrooms",ar:"غرف النوم",en:"Bedrooms",desc:"مساحات هادئة تجمع بين الراحة والأناقة."},
  {id:"kids",ar:"غرف الأطفال",en:"Kids’ Rooms",desc:"تصميمات عملية ومساحات تنمو مع أحلامهم."},
  {id:"dining",ar:"السفرة",en:"Dining",desc:"تفاصيل تجمع العائلة حول لحظات جميلة."},
  {id:"salon",ar:"الصالون",en:"Salon",desc:"أناقة تستقبل ضيوفكم وتعبّر عن ذوقكم."},
  {id:"living",ar:"الأنتريه",en:"Living Rooms",desc:"راحة يومية بتصميم يترك انطباعًا."},
  {id:"decor",ar:"الديكورات",en:"Home Décor",desc:"لمسات أخيرة تمنح المكان شخصيته."}
];
const EN_CATEGORY_DESC = {bedrooms:"Calm, considered spaces that bring comfort and elegance together.",kids:"Practical designs and thoughtful spaces that grow with them.",dining:"Beautiful details that bring family and friends together.",salon:"A welcoming expression of timeless style and your personal taste.",living:"Everyday comfort with a design that makes an impression.",decor:"Finishing touches that give every space its own character."};

const KEY = "wooture_catalog_v4", SETTINGS_KEY = "wooture_site_settings_v2";
const LEGACY_KEY = "wooture_catalog_v3", LEGACY_SETTINGS_KEY = "wooture_site_settings_v1";
const DIRTY_KEY = "wooture_dirty", ADMIN_KEY = "wooture_admin";

const DEFAULTS = {primary:"#1d140f",background:"#f8f4ee",text:"#211915",accent:"#b8956d",
  announcement:"تصميمات مختارة بعناية، لتفاصيل تدوم",heroEyebrow:"مساحات تعبّر عنك",heroTitle:"للبيت حكاية،|ولكل تفصيلة أثر.",
  heroDescription:"اكتشفوا اختيارات WOOTURE من الأثاث والديكورات؛ تصميمات تجمع بين الذوق الرفيع وراحة الاستخدام، لتمنح كل مساحة طابعها الخاص.",
  heroButton:"اكتشفوا المجموعات",storyTitle:"من دمياط،|حيث تبدأ حكاية الخشب.",storyTitleEn:"Rooted in Damietta,|where wood tells a story.",
  storyDescription:"من قلب دمياط، المدينة التي ارتبط اسمها بصناعة الأثاث ومهارة العمل على الخشب، تستلهم WOOTURE تقديرها للحرفة والتفاصيل. هنا تتوارث أجيال من الحرفيين خبرة الصنعة، من اختيار الخامات إلى التشكيل والتشطيب. نحتفي بهذا الإرث بروح معاصرة، ونختار قطعًا تجمع بين جودة التنفيذ وهدوء التصميم لتعيش معكم طويلًا.",
  storyDescriptionEn:"WOOTURE draws inspiration from Damietta, a city widely known for its furniture-making and woodworking heritage. Generations of skilled craftspeople have shaped this tradition, from working with wood to the finishing details. We honour that legacy with a contemporary point of view, selecting pieces that bring together thoughtful design, careful workmanship, and lasting comfort.",
  manifesto:"مساحات أكثر انسجامًا.|وتفاصيل أقرب إليكم.",contactTitle:"هل تبحثون عن|قطعتكم القادمة؟",heroImage:"",logo:"assets/wooture-logo.png",
  whatsapp:"201067016962",phoneDisplay:"+20 106 701 6962",navHome:"الرئيسية",navCollections:"المجموعات",navStory:"حكايتنا",navContact:"تواصل معنا",
  collectionsEyebrow:"اختاروا مساحتكم",collectionsTitle:"المجموعات",collectionsDescription:"تصفّحوا مجموعاتنا واكتشفوا قطعًا صُممت لتنسجم مع أسلوب حياتكم.",
  manifestoMark:"W",showManifestoMark:true,manifestoFooter:"WOOTURE — CRAFTED FOR LIVING",contactEyebrow:"لنتحدث عن مساحتكم",contactButton:"تواصلوا معنا عبر واتساب",
  footerText:"أثاث وديكورات بتفاصيل تصنع الفرق.",footerCopyright:"ALL RIGHTS RESERVED.",whatsappLabel:"تواصل معنا",heroSideLabel:"WOOTURE / EST. FOR LIVING",
  categoryBack:"الرئيسية",categorySectionTitle:"اختيارات المجموعة",sortLabel:"ترتيب حسب",sortNewest:"حسب الترتيب",sortAZ:"الاسم: أ – ي",
  catalogHelp:"هل تحتاجون إلى مساعدة في الاختيار؟",catalogContact:"تواصلوا معنا",productInquiry:"استفسروا عن هذه القطعة",
  showEmptySlots:false,fontScale:100,headingScale:100,iconScale:125,categories:{}};
const EN_COPY = {announcement:"Thoughtfully selected designs, made to last.",heroEyebrow:"Spaces that feel like you",heroTitle:"Every home has a story,|and every detail leaves a mark.",
  heroDescription:"Discover WOOTURE furniture and home décor: thoughtfully designed pieces that bring together refined style, everyday comfort, and lasting quality.",
  heroButton:"Explore collections",storyTitle:"Rooted in Damietta,|where wood tells a story.",manifesto:"More harmonious spaces.|Details that feel closer to home.",
  contactTitle:"Looking for|your next favourite piece?",navHome:"Home",navCollections:"Collections",navStory:"Our Story",navContact:"Contact",
  collectionsEyebrow:"Find your space",collectionsTitle:"Our Collections",collectionsDescription:"Explore our collections and discover pieces designed to complement the way you live.",
  manifestoFooter:"WOOTURE — CRAFTED FOR LIVING",contactEyebrow:"Let’s talk about your space",contactButton:"Contact us on WhatsApp",footerText:"Furniture and décor, thoughtfully detailed.",
  footerCopyright:"ALL RIGHTS RESERVED.",heroSideLabel:"WOOTURE / EST. FOR LIVING",categoryBack:"Home",categorySectionTitle:"The collection",sortLabel:"Sort by",
  sortNewest:"Collection order",sortAZ:"Name: A–Z",catalogHelp:"Need help choosing the right piece?",catalogContact:"Get in touch",productInquiry:"Enquire about this piece",whatsappLabel:"Chat with us"};

/* ------------------------------------------------------------------ state */
let lang = (()=>{try{return new URLSearchParams(location.search).get("lang")==="en"?"en":(localStorage.getItem("wooture_lang")||"ar")}catch{return"ar"}})();
let PRODUCTS = [];
let SETTINGS = {...DEFAULTS};
const IMG = {};                       // "idb:<id>" -> object URL

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,"0");
const lsGet = k => {try{const v=localStorage.getItem(k);return v===null?null:JSON.parse(v)}catch{return null}};
function lsSet(k,v){const s=JSON.stringify(v);localStorage.setItem(k,s);if(localStorage.getItem(k)!==s)throw new Error("لم يتم تأكيد الحفظ في المتصفح")}
const getSettings = () => SETTINGS;
const readProducts = () => PRODUCTS;
const tr = (key,s=SETTINGS) => lang==="en" ? (s[key+"En"]||EN_COPY[key]||s[key]||DEFAULTS[key]||"") : (s[key]||DEFAULTS[key]||"");
const esc = (s="") => String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const cat = id => CATS.find(c=>c.id===id)||CATS[0];
const categoryData = id => {const c={...cat(id),...(SETTINGS.categories?.[id]||{})};c.cover=c.image||`assets/site/default-${c.id}.jpg`;return c};
const isAdminBrowser = () => {try{return localStorage.getItem(ADMIN_KEY)==="1"}catch{return false}};
function waUrl(text=""){const n=String(SETTINGS.whatsapp||"201067016962").replace(/\D/g,"");return `https://wa.me/${n}${text?`?text=${encodeURIComponent(text)}`:""}`}

function saveProducts(list){PRODUCTS=list;lsSet(KEY,list);localStorage.setItem(DIRTY_KEY,"1")}
function saveSettings(s){SETTINGS=s;lsSet(SETTINGS_KEY,s);localStorage.setItem(DIRTY_KEY,"1")}

/* ------------------------------------------------------------- IndexedDB */
let _db;
const idb = () => _db || (_db = new Promise((res,rej)=>{
  if(!window.indexedDB) return rej(new Error("IndexedDB unavailable"));
  const r=indexedDB.open("wooture",1);
  r.onupgradeneeded=()=>r.result.createObjectStore("img");
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
}));
async function idbTx(mode,fn){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction("img",mode),st=t.objectStore("img");const rq=fn(st);t.oncomplete=()=>res(rq?.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
const idbPut = (k,b) => idbTx("readwrite",s=>s.put(b,k));
const idbDel = k => idbTx("readwrite",s=>s.delete(k)).catch(()=>{});
const idbGet = k => idbTx("readonly",s=>s.get(k));
async function hydrateImages(){
  const keys=PRODUCTS.filter(p=>String(p.image||"").startsWith("idb:")).map(p=>p.image);
  if(!keys.length) return;
  try{for(const k of keys){const b=await idbGet(k.slice(4));if(b)IMG[k]=URL.createObjectURL(b)}}catch(e){console.warn("Image store not available",e)}
}
const imgSrc = p => !p||!p.image ? "" : String(p.image).startsWith("idb:") ? (IMG[p.image]||"") : p.image;

/* --------------------------------------------------------------- images */
function loadImage(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);res(img)};img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("تعذرت قراءة الصورة"))};img.src=url})}
async function fileToBlob(file,max=1400,quality=.84,type="image/jpeg"){
  const img=await loadImage(file),scale=Math.min(1,max/Math.max(img.width,img.height));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
  const ctx=c.getContext("2d");if(type==="image/jpeg"){ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height)}
  ctx.drawImage(img,0,0,c.width,c.height);
  return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error("تعذر تجهيز الصورة")),type,quality));
}
const blobToDataURL = b => new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
const fileToDataURL = async (file,max,q,type) => blobToDataURL(await fileToBlob(file,max,q,type));

/* ----------------------------------------------------- data (load/normalise) */
function normalise(list){
  const used={},out=[];
  const valid=(Array.isArray(list)?list:[]).filter(p=>p&&p.id&&CATS.some(c=>c.id===p.category));
  // keep products that already own a slot first
  const pending=[];
  for(const p of valid){
    used[p.category]=used[p.category]||new Set();
    const s=Number(p.slot);
    if(Number.isInteger(s)&&s>=1&&s<=SLOTS&&!used[p.category].has(s)){used[p.category].add(s);out.push({...p,slot:s})}else pending.push(p);
  }
  // legacy products had no slot: oldest first (the old list stored newest first)
  for(const p of pending.reverse()){
    const u=used[p.category];let s=1;while(u.has(s)&&s<=SLOTS)s++;
    if(s<=SLOTS){u.add(s);out.push({...p,slot:s})}
  }
  return out;
}
const slotsFor = id => {const a=Array(SLOTS).fill(null);PRODUCTS.forEach(p=>{if(p.category===id&&p.slot>=1&&p.slot<=SLOTS)a[p.slot-1]=p});return a};
const publicSlots = id => slotsFor(id).map(p=>p&&!p.hidden?p:null);
const publicCount = id => PRODUCTS.filter(p=>p.category===id&&!p.hidden).length;
const DEFAULT_COVER = id => `assets/site/default-${id}.jpg`;
const DEFAULT_HERO = "assets/site/default-hero.jpg";
const productName = p => lang==="en" ? (p.nameEn||p.name||"") : (p.name||p.nameEn||"");
const productSlug = p => {const raw=p.slug||p.nameEn||(/^[\x00-\x7F]+$/.test(p.name||"")?p.name:"")||p.id;return String(raw||p.id).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||String(p.id)};

async function fetchPublished(){
  try{
    const r=await fetch("catalog.json?v="+Date.now(),{cache:"no-store"});if(!r.ok)return null;
    const d=await r.json();
    if(d?.format==="wooture-catalog"&&Array.isArray(d.products))return d;
  }catch(e){console.warn("catalog.json not loaded",e)}
  return null;
}
async function loadState(){
  const page=document.body.dataset.page,isAdmin=page==="admin";
  let products=lsGet(KEY),settings=lsGet(SETTINGS_KEY);
  if(isAdmin){
    let migrated=false;
    if(products===null){const old=lsGet(LEGACY_KEY);if(Array.isArray(old)&&old.length){products=old;migrated=true}}
    if(settings===null){const old=lsGet(LEGACY_SETTINGS_KEY);if(old&&typeof old==="object"){settings=old;migrated=true}}
    try{localStorage.setItem(ADMIN_KEY,"1")}catch{}
    if(products===null&&settings===null){
      const pub=await fetchPublished();
      if(pub){products=pub.products;settings=pub.settings||{}}
    }
    PRODUCTS=normalise(products||[]);SETTINGS={...DEFAULTS,...(settings||{})};
    if(migrated){try{saveProducts(PRODUCTS);saveSettings(SETTINGS)}catch(e){console.warn(e)}}
  }else{
    const dirty=localStorage.getItem(DIRTY_KEY)==="1"&&(products!==null||settings!==null);
    if(dirty){PRODUCTS=normalise(products||[]);SETTINGS={...DEFAULTS,...(settings||{})}}
    else{
      const pub=await fetchPublished();
      PRODUCTS=normalise(pub?.products||[]);SETTINGS={...DEFAULTS,...(pub?.settings||{})};
    }
  }
  SETTINGS.categories=SETTINGS.categories||{};
  await hydrateImages();
}

/* ------------------------------------------------------------ theme / lang */
function applyTheme(){
  const s=SETTINGS,r=document.documentElement.style;
  r.setProperty("--brand-primary",s.primary);r.setProperty("--page-bg",s.background);r.setProperty("--brand-text",s.text);r.setProperty("--brand-accent",s.accent);
  r.setProperty("--font-scale",(Number(s.fontScale)||100)/100);r.setProperty("--heading-scale",(Number(s.headingScale)||100)/100);r.setProperty("--icon-scale",(Number(s.iconScale)||125)/100);
  const logo=s.logo||DEFAULTS.logo;r.setProperty("--logo",`url("${logo}")`);
  document.querySelectorAll(".brand img,.footer-brand img").forEach(i=>{if(i.getAttribute("src")!==logo)i.src=logo});
}
function applyLang(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.body.classList.toggle("is-english",lang==="en");
  const b=$("languageToggle");if(b)b.textContent=lang==="ar"?"EN":"عربي";
  const wa=$("floatingWhatsApp");if(wa){wa.setAttribute("aria-label",lang==="ar"?"تواصل معنا عبر واتساب":"Chat with us on WhatsApp");const l=wa.querySelector(".floating-whatsapp-label");if(l)l.textContent=tr("whatsappLabel")}
  try{localStorage.setItem("wooture_lang",lang)}catch{}
}
function observeReveal(){
  const els=document.querySelectorAll(".reveal:not(.in)");
  if(!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("in"));return}
  window._io=window._io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");window._io.unobserve(e.target)}}),{threshold:.08,rootMargin:"0px 0px -6% 0px"});
  els.forEach(e=>window._io.observe(e));
}
const titleHtml = (key,s=SETTINGS) => {const [a,b]=tr(key,s).split("|");return esc(a)+(b?`<br><em>${esc(b)}</em>`:"")};
function updatePageMeta(title,description,canonicalPath){document.title=title;const d=document.querySelector('meta[name="description"]');if(d)d.content=description;const ogt=document.querySelector('meta[property="og:title"]'),ogd=document.querySelector('meta[property="og:description"]'),twt=document.querySelector('meta[name="twitter:title"]'),twd=document.querySelector('meta[name="twitter:description"]');if(ogt)ogt.content=title;if(ogd)ogd.content=description;if(twt)twt.content=title;if(twd)twd.content=description;const path=canonicalPath||location.pathname,canonical=location.origin+path;const cl=document.querySelector('link[rel="canonical"]');if(cl)cl.href=canonical;document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(l=>l.href=canonical+(l.hreflang==="en"?"?lang=en":""));const image=new URL('assets/site/default-hero.jpg',location.origin).href;const oi=document.querySelector('meta[property="og:image"]'),ti=document.querySelector('meta[name="twitter:image"]');if(oi)oi.content=image;if(ti)ti.content=image;}
function commonFooter(){
  const s=SETTINGS,w=waUrl();
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};
  set("footerText",tr("footerText"));set("footerCopyright",tr("footerCopyright"));set("year",new Date().getFullYear());
  const ph=$("footerPhone");if(ph){ph.href=`tel:+${String(s.whatsapp||"201067016962").replace(/\D/g,"")}`;ph.innerHTML=`<span aria-hidden="true">☎</span> <bdi dir="ltr">${esc(s.phoneDisplay)}</bdi>`}
  const fw=$("floatingWhatsApp");if(fw)fw.href=waUrl(lang==="ar"?"مرحبًا، أود الاستفسار عن منتجات WOOTURE.":"Hello, I would like to enquire about WOOTURE products.");
}

/* ------------------------------------------------------------------ home */
function renderHome(){
  const s=SETTINGS,grid=$("homeCollections");if(!grid)return;updatePageMeta(lang==="ar"?"WOOTURE | أثاث فاخر - غرف نوم وصالونات وسفرة وديكورات":"WOOTURE | Luxury Furniture, Bedrooms, Dining & Décor",lang==="ar"?"WOOTURE — أثاث فاخر وغرف نوم وسفرة وصالونات وديكورات بتفاصيل راقية.":"WOOTURE — Luxury furniture, bedrooms, dining rooms, living spaces and décor.","/");
  const set=(id,key)=>{const e=$(id);if(e)e.textContent=tr(key,s)};
  set("announcementText","announcement");
  ["collectionsEyebrow","collectionsTitle","collectionsDescription","manifestoFooter","contactEyebrow","contactButton","heroSideLabel","heroEyebrow","heroDescription","heroButton","storyDescription"].forEach(k=>set(k,k));
  const nav=[tr("navHome"),tr("navCollections"),tr("navStory"),tr("navContact")];
  document.querySelectorAll(".nav-right a").forEach((a,i)=>a.textContent=nav[i+1]);
  const nl=document.querySelector(".nav-left a");if(nl)nl.textContent=nav[3];
  document.querySelectorAll("#drawer nav a").forEach((a,i)=>a.textContent=nav[i]);
  $("heroTitle").innerHTML=titleHtml("heroTitle");$("storyTitle").innerHTML=titleHtml("storyTitle");$("contactTitle").innerHTML=titleHtml("contactTitle");
  $("manifestoText").innerHTML=tr("manifesto").split("|").map(esc).join("<br>");
  const mm=$("manifestoMark");mm.textContent=s.manifestoMark;mm.hidden=!s.showManifestoMark;

  const hero=$("heroImage"),heroSrc=s.heroImage||DEFAULT_HERO,heroWebp=$("heroWebpSource");
  if(hero.getAttribute("src")!==heroSrc)hero.src=heroSrc;if(heroWebp){if(!s.heroImage)heroWebp.srcset="assets/site/default-hero.webp";else heroWebp.removeAttribute("srcset");}
  hero.alt=lang==="ar"?"مساحة معيشة من WOOTURE":"A WOOTURE living space";

  const strip=$("categoryStrip");
  if(strip)strip.innerHTML=CATS.map(b=>{const c=categoryData(b.id);return `<a href="/collections/${c.id}">${esc(lang==="ar"?c.ar:c.en)}</a>`}).join("");
  const ar=lang==="ar";
  grid.innerHTML=CATS.map((b,i)=>{const c=categoryData(b.id),n=publicCount(c.id),name=ar?c.ar:c.en;
    const count=n?(ar?`${n} قطعة`:`${n} ${n===1?"piece":"pieces"}`):(ar?"قريبًا":"Coming soon");
    return `<a class="collection-card reveal" style="--d:${(i%3)*.1}s" href="/collections/${c.id}"><div class="collection-image"><picture>${c.cover.includes("/default-")?`<source srcset="${esc(c.cover.replace(/\.jpg$/i,".webp"))}" type="image/webp">`:""}<img src="${esc(c.cover)}" alt="${esc(name)}" loading="lazy" decoding="async"></picture><span class="c-num">${pad(i+1)}</span></div><div class="collection-info"><div><h3>${esc(name)}</h3><span>${esc(ar?c.en:c.ar)}</span></div><div class="collection-meta"><small>${esc(count)}</small><span class="collection-arrow" aria-hidden="true"></span></div></div></a>`}).join("");
  const w=waUrl();$("whatsappLink").href=w;commonFooter();
}

function addBreadcrumbSchema(items){const old=document.getElementById("wootureBreadcrumbSchema");if(old)old.remove();const node=document.createElement("script");node.id="wootureBreadcrumbSchema";node.type="application/ld+json";node.textContent=JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":items.map((x,i)=>({"@type":"ListItem","position":i+1,"name":x.name,"item":x.url}))});document.head.append(node)}

/* ------------------------------------------------------------- collection */
function productCard(p,n){
  const name=productName(p),src=imgSrc(p),slug=productSlug(p);
  return `<div class="product-card reveal" style="--d:${(n%4)*.06}s"><a class="product-card-link" href="/product/${encodeURIComponent(slug)}"><div class="product-image"><span class="slot-no">${pad(p.slot)}</span>${src?`<img src="${esc(src)}" alt="${esc(name||"WOOTURE")}" loading="lazy">`:`<div class="placeholder"><span class="logo-mask"></span></div>`}</div>${name||p.price?`<div class="product-card-info">${name?`<h3>${esc(name)}</h3>`:""}${p.price?`<span>${esc(p.price)}</span>`:""}</div>`:""}</a></div>`;
}
function renderCategory(){
  const c=categoryData(new URLSearchParams(location.search).get("c")),s=SETTINGS,ar=lang==="ar";
  updatePageMeta(`${ar?c.ar:c.en} | WOOTURE`,ar?`${c.ar} من WOOTURE — أثاث فاخر بتفاصيل راقية.`:`${c.en} by WOOTURE — thoughtfully crafted luxury furniture.`,`/collections/${c.id}`);addBreadcrumbSchema([{name:"WOOTURE",url:location.origin+"/"},{name:ar?c.ar:c.en,url:location.origin+"/collections/"+c.id}]);
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};
  set("backHome",tr("categoryBack"));set("heroKicker",ar?"مجموعات WOOTURE":"WOOTURE COLLECTIONS");
  set("categoryTitle",ar?c.ar:c.en);set("categorySectionTitle",tr("categorySectionTitle"));set("sortLabelText",tr("sortLabel"));
  document.querySelector("#sortProducts option[value=default]").textContent=tr("sortNewest");document.querySelector("#sortProducts option[value=az]").textContent=tr("sortAZ");
  set("catalogHelp",tr("catalogHelp"));set("catalogContactText",tr("catalogContact"));set("categoryIntro",ar?c.desc:(c.descEn||EN_CATEGORY_DESC[c.id]||""));set("categoryEnglish",c.en.toUpperCase());
  const cover=$("categoryCover");
  cover.innerHTML=`<picture>${c.cover.includes("/default-")?`<source srcset="${esc(c.cover.replace(/\.jpg$/i,".webp"))}" type="image/webp">`:""}<img src="${esc(c.cover)}" alt="${esc(ar?c.ar:c.en)}" fetchpriority="high" decoding="async"></picture>`;
  const otherCats=$("otherCollections");
  if(otherCats)otherCats.innerHTML=CATS.map(b=>{const x=categoryData(b.id);return `<a href="/collections/${x.id}" ${x.id===c.id?'aria-current="page"':""}>${esc(ar?x.ar:x.en)}</a>`}).join("");

  const slots=publicSlots(c.id),filled=slots.filter(Boolean),showEmpty=s.showEmptySlots!==false,admin=isAdminBrowser(),grid=$("productGrid");
  set("productCount",ar?`${filled.length} من ${SLOTS} منتج`:`${filled.length} of ${SLOTS} pieces`);
  const emptyCard=n=>{const inner=`<div class="product-image"><span class="slot-no">${pad(n)}</span>${admin?`<span class="slot-plus">${ar?"إضافة منتج":"Add piece"}</span>`:""}</div>`;
    return admin?`<a class="product-card empty-slot" href="admin.html?category=${c.id}&slot=${n}#productsPanel" aria-label="${ar?"أضيفي منتجًا":"Add a piece"}">${inner}</a>`:`<div class="product-card empty-slot" aria-hidden="true">${inner}</div>`};
  function draw(mode){
    let html="",n=0;
    if(mode==="az"){
      const a=[...filled].sort((x,y)=>productName(x).localeCompare(productName(y),lang));
      html=a.map(p=>productCard(p,n++)).join("")+(showEmpty?slots.map((p,i)=>p?"":emptyCard(i+1)).join(""):"");
    }else html=slots.map((p,i)=>p?productCard(p,n++):(showEmpty?emptyCard(i+1):"")).join("");
    grid.innerHTML=html;
    const note=$("emptyNote"),none=!filled.length&&!showEmpty;note.hidden=!none;grid.hidden=none;
    if(none)note.querySelector("p").textContent=ar?"نعمل على إعداد هذه المجموعة.\nستجدون هنا اختيارات WOOTURE قريبًا.":"We are preparing this collection.\nDiscover WOOTURE selections here soon.";
    observeReveal();
  }
  draw($("sortProducts").value);$("sortProducts").onchange=e=>draw(e.target.value);
  const w=waUrl();$("categoryWhatsApp").href=w;$("catalogWhatsApp").href=w;commonFooter();
}

/* ---------------------------------------------------------------- product */
function renderProduct(){
  const params=new URLSearchParams(location.search),id=params.get("id"),slug=params.get("slug")||decodeURIComponent(location.pathname.split("/").filter(Boolean).pop()||""),el=$("productDetail"),ar=lang==="ar";
  const p=PRODUCTS.find(x=>(x.id===id||productSlug(x)===slug)&&(!x.hidden||isAdminBrowser()));
  $("related").hidden=true;
  if(!p){el.innerHTML=`<div class="empty-note" style="grid-column:1/-1"><span>W.</span><p>${ar?"هذه القطعة غير متاحة حاليًا.":"This piece is currently unavailable."}</p><a class="button button-outline" href="index.html">${ar?"العودة للرئيسية":"Back to home"}</a></div>`;commonFooter();return}
  const c=categoryData(p.category),name=productName(p)||"WOOTURE",src=imgSrc(p);
  const description=ar?(p.description||"قطعة مختارة بعناية لتكمل تفاصيل مساحتكم."):(p.descriptionEn||"A thoughtfully selected piece, designed to complete your space.");
  updatePageMeta(`${name} | WOOTURE`,description,`/product/${productSlug(p)}`);addBreadcrumbSchema([{name:"WOOTURE",url:location.origin+"/"},{name:ar?c.ar:c.en,url:location.origin+"/collections/"+c.id},{name,url:location.origin+"/product/"+productSlug(p)}]);
  const back=$("backCategory");back.href=`/collections/${c.id}`;back.textContent=ar?"العودة للمجموعة":"Back to collection";
  const gallery=[...new Set([src,...(Array.isArray(p.images)?p.images:[])].filter(Boolean))];
  const specs=[["dimensions","المقاسات","Dimensions"],["materials","الخامات","Materials"],["colors","الألوان المتاحة","Available colours"],["deliveryTime","مدة التسليم","Delivery time"]].map(([k,a,e])=>`<dt>${ar?a:e}</dt><dd>${esc(p[k]?(typeof p[k]==="object"?(ar?p[k].ar:p[k].en)||p[k].ar||p[k].en:p[k]):(ar?"[PLACEHOLDER]":"[PLACEHOLDER]"))}</dd>`).join("");
  const price=p.startingFrom?(ar?`يبدأ من ${p.startingFrom}`:`Starting from ${p.startingFrom}`):p.price;
  el.innerHTML=`<div class="detail-gallery reveal"><div class="detail-image">${gallery.length?`<img id="mainProductImage" src="${esc(gallery[0])}" alt="${esc(name)} — WOOTURE" fetchpriority="high">`:`<div class="placeholder"><span class="logo-mask"></span></div>`}</div>${gallery.length>1?`<div class="detail-thumbs">${gallery.map((im,i)=>`<button type="button" class="detail-thumb ${i===0?"active":""}" data-image="${esc(im)}" aria-label="${ar?`عرض الصورة ${i+1}`:`View image ${i+1}`}"><img src="${esc(im)}" alt="${esc(name)} ${i+1}" loading="lazy"></button>`).join("")}</div>`:""}</div><div class="detail-copy reveal" style="--d:.12s"><a class="detail-back" href="/collections/${c.id}">${esc(ar?c.ar:c.en)} · ${pad(p.slot)}</a><h1>${esc(name)}</h1>${price?`<div class="detail-price">${esc(price)}</div>`:""}<p>${esc(description)}</p>${specs?`<dl class="product-specs">${specs}</dl>`:""}<a class="button button-gold" href="${waUrl((ar?"مرحبًا، أود الاستفسار عن ":"Hello, I would like to enquire about ")+name+"\n"+location.href)}" target="_blank" rel="noopener noreferrer"><span>${esc(tr("productInquiry"))}</span><b class="arrow-mark" aria-hidden="true"></b></a></div>`;
  el.querySelectorAll(".detail-thumb").forEach(btn=>btn.addEventListener("click",()=>{const main=$("mainProductImage");if(main)main.src=btn.dataset.image;el.querySelectorAll(".detail-thumb").forEach(x=>x.classList.toggle("active",x===btn))}));
  document.getElementById("wootureProductSchema")?.remove();const productSchema=document.createElement("script");productSchema.id="wootureProductSchema";productSchema.type="application/ld+json";const numericPrice=Number(String(p.price||"").replace(/[^0-9.]/g,""));productSchema.textContent=JSON.stringify({"@context":"https://schema.org","@type":"Product","name":name,"description":description,"image":gallery,"offers":Number.isFinite(numericPrice)&&numericPrice>0?{"@type":"Offer","priceCurrency":"EGP","price":numericPrice}:undefined});document.head.append(productSchema);
  const others=publicSlots(c.id).filter(x=>x&&x.id!==p.id),after=others.filter(x=>x.slot>p.slot),rel=[...after,...others.filter(x=>x.slot<p.slot)].slice(0,4);
  if(rel.length){const r=$("related");r.hidden=false;r.innerHTML=`<span class="eyebrow">${esc(c.en.toUpperCase())}</span><h2>${ar?"من المجموعة نفسها":"From the same collection"}</h2><div class="product-grid">${rel.map((x,i)=>productCard(x,i)).join("")}</div>`}
  commonFooter();observeReveal();
}

/* ------------------------------------------------------------------ zip */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u8=>{let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRC[(c^u8[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function makeZip(files){
  const enc=new TextEncoder(),d=new Date(),time=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),date=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  const parts=[],central=[];let offset=0;
  for(const f of files){
    const name=enc.encode(f.name),crc=crc32(f.data),size=f.data.length;
    const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,time,true);lh.setUint16(12,date,true);lh.setUint32(14,crc,true);lh.setUint32(18,size,true);lh.setUint32(22,size,true);lh.setUint16(26,name.length,true);lh.setUint16(28,0,true);
    parts.push(lh.buffer,name,f.data);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,time,true);ch.setUint16(14,date,true);ch.setUint32(16,crc,true);ch.setUint32(20,size,true);ch.setUint32(24,size,true);ch.setUint16(28,name.length,true);ch.setUint32(42,offset,true);
    central.push(ch.buffer,name);offset+=30+name.length+size;
  }
  const csize=central.reduce((a,b)=>a+(b.byteLength??b.length),0),end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,csize,true);end.setUint32(16,offset,true);
  return new Blob([...parts,...central,end.buffer],{type:"application/zip"});
}
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const extOf = mime => ({"image/png":"png","image/webp":"webp","image/jpeg":"jpg"}[mime]||"jpg");
async function dataUrlToBytes(u){const r=await fetch(u);const b=await r.blob();return {bytes:new Uint8Array(await b.arrayBuffer()),mime:b.type}}

/* ----------------------------------------------------------------- admin */
function setupAdmin(){
  const msg=$("adminMessage"),params=new URLSearchParams(location.search);
  let curCat=CATS.some(c=>c.id===params.get("category"))?params.get("category"):CATS[0].id;
  const note=(t,el=msg)=>{el.textContent=t||""};

  /* ---- stats + diagnostics */
  function refreshMeta(){
    const total=PRODUCTS.length;
    $("adminStats").innerHTML=`<div class="stat-card"><strong>${total}</strong><span>منتج مضاف من ${CATS.length*SLOTS} خانة</span></div>`+CATS.map(c=>`<div class="stat-card"><strong>${PRODUCTS.filter(p=>p.category===c.id).length}/${SLOTS}</strong><span>${c.ar}</span></div>`).join("");
    let used=0;try{used=new Blob([localStorage.getItem(KEY)||"",localStorage.getItem(SETTINGS_KEY)||""]).size}catch{}
    $("storageDiagnostic").innerHTML=`<b>ملاحظة مهمة:</b> التعديلات تُحفظ في هذا المتصفح فقط (<code>${esc(location.origin)}</code>) إلى أن تضغطي <b>«تجهيز ملف تحديث الموقع (ZIP)»</b> وترفعي محتواه على GitHub — وقتها فقط تظهر للزوار وعلى باقي الأجهزة. الصور تُحفظ في مخزن الصور بالمتصفح، وحجم البيانات النصية الآن ${(used/1024).toFixed(0)} KB.`;
  }

  /* ---- slot tabs + grid */
  function renderTabs(){
    $("slotTabs").innerHTML=CATS.map(c=>`<button type="button" class="slot-tab ${c.id===curCat?"active":""}" data-cat="${c.id}">${esc(categoryData(c.id).ar)} <b>${PRODUCTS.filter(p=>p.category===c.id).length}/${SLOTS}</b></button>`).join("");
    $("slotTabs").querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{curCat=b.dataset.cat;renderTabs();renderGrid()});
  }
  let slotFilter="all";
  function renderGrid(){
    const slots=slotsFor(curCat),grid=$("slotGrid");
    const filled=slots.filter(Boolean),hidden=filled.filter(p=>p.hidden).length;
    const legend=$("slotLegend");
    if(legend)legend.innerHTML=[["all",`الكل ${SLOTS}`],["filled",`معروض ${filled.length-hidden}`],["hidden",`مخفي ${hidden}`],["empty",`فارغ ${SLOTS-filled.length}`]].map(([k,t])=>`<button type="button" class="legend-chip ${k} ${slotFilter===k?"active":""}" data-filter="${k}" aria-pressed="${slotFilter===k}">${t}</button>`).join("");
    legend?.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{slotFilter=b.dataset.filter;renderGrid()});
    const pv=$("previewCategory");if(pv)pv.href=`/collections/${curCat}`;
    grid.innerHTML=slots.map((p,i)=>{
      const n=pad(i+1),state=!p?"empty":p.hidden?"hidden":"filled";
      if(slotFilter!=="all"&&slotFilter!==state)return "";
      if(!p)return `<button type="button" class="slot-cell" data-slot="${i+1}" aria-label="خانة ${n} فارغة — إضافة منتج"><span class="n">${n}</span><span class="plus" aria-hidden="true">+</span></button>`;
      const src=imgSrc(p);
      return `<button type="button" class="slot-cell filled ${src?"":"noimg"} ${p.hidden?"is-hidden":""}" data-slot="${i+1}" draggable="true" aria-label="خانة ${n}: ${esc(p.name||p.nameEn||"بدون اسم")}${p.hidden?" (مخفي)":""}"><span class="n">${n}</span>${p.hidden?'<span class="badge">مخفي</span>':""}${src?`<img src="${esc(src)}" alt="" loading="lazy">`:""}<span class="cap">${esc(p.name||p.nameEn||"بدون اسم")}</span></button>`}).join("")||`<p class="upload-tip">لا توجد خانات بهذا التصنيف.</p>`;
    grid.querySelectorAll("[data-slot]").forEach(b=>{
      b.onclick=()=>openSlot(Number(b.dataset.slot));
      b.ondragstart=e=>{e.dataTransfer.setData("text/plain",b.dataset.slot);e.dataTransfer.effectAllowed="move";b.classList.add("dragging")};
      b.ondragend=()=>b.classList.remove("dragging");
      b.ondragover=e=>{e.preventDefault();b.classList.add("drop-target")};
      b.ondragleave=()=>b.classList.remove("drop-target");
      b.ondrop=e=>{e.preventDefault();b.classList.remove("drop-target");const from=Number(e.dataTransfer.getData("text/plain")),to=Number(b.dataset.slot);if(from&&to&&from!==to)moveSlot(from,to)};
    });
    refreshMeta();
  }
  /* swap the contents of two slots in the current collection (other products untouched) */
  function moveSlot(from,to){
    if(to<1||to>SLOTS||from===to)return false;
    const all=PRODUCTS.map(p=>({...p}));
    const a=all.find(p=>p.category===curCat&&p.slot===from),b=all.find(p=>p.category===curCat&&p.slot===to);
    if(!a)return false;
    a.slot=to;a.updatedAt=Date.now();if(b){b.slot=from;b.updatedAt=Date.now()}
    try{saveProducts(all);renderTabs();renderGrid();note(`تم نقل المنتج من الخانة ${pad(from)} إلى ${pad(to)}.`);return true}
    catch(err){note(err.message);return false}
  }

  /* ---- slot dialog */
  const dlg=$("slotDialog");let editing=null,pendingFile=null,removeImage=false,previewUrl=null;
  const setPreview=src=>{const d=$("imageDrop");d.style.backgroundImage=src?`url("${src}")`:"";d.classList.toggle("has-image",!!src)};
  function openSlot(n){
    const p=slotsFor(curCat)[n-1];editing={slot:n,product:p||null};pendingFile=null;removeImage=false;
    $("slotForm").reset();note("",$("dialogMessage"));
    $("dialogTitle").textContent=`${categoryData(curCat).ar} — خانة ${pad(n)}`;$("dialogSub").textContent=p?"EDIT":"NEW";
    $("pName").value=p?.name||"";$("pNameEn").value=p?.nameEn||"";$("pPrice").value=p?.price||"";$("pDescription").value=p?.description||"";$("pDescriptionEn").value=p?.descriptionEn||"";$("pSlot").value=n;
    $("clearSlot").hidden=!p;setPreview(p?imgSrc(p):"");
    $("pHidden").checked=!!p?.hidden;$("removeImage").hidden=!(p&&p.image);
    $("moveEarlier").hidden=$("moveLater").hidden=!p;$("moveEarlier").disabled=n<=1;$("moveLater").disabled=n>=SLOTS;
    const pl=$("previewProduct");pl.hidden=!p;if(p)pl.href=`product.html?id=${encodeURIComponent(p.id)}`;
    if(typeof dlg.showModal==="function")dlg.showModal();else dlg.setAttribute("open","");
  }
  $("pImage").onchange=e=>{const f=e.target.files[0];if(!f)return;pendingFile=f;removeImage=false;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(f);setPreview(previewUrl)};
  $("removeImage").onclick=()=>{pendingFile=null;removeImage=true;$("pImage").value="";setPreview("");$("removeImage").hidden=true;note("سيتم حذف الصورة عند الحفظ.",$("dialogMessage"))};
  const moveFromDialog=d=>{const n=editing.slot;if(moveSlot(n,n+d)){dlg.close()}};
  $("moveEarlier").onclick=()=>moveFromDialog(-1);
  $("moveLater").onclick=()=>moveFromDialog(1);
  $("cancelSlot").onclick=()=>dlg.close();
  $("slotForm").onsubmit=async e=>{
    e.preventDefault();const btn=$("saveSlot"),dm=$("dialogMessage");btn.disabled=true;note("جارٍ الحفظ…",dm);
    try{
      const old=editing.product,id=old?.id||("w"+Date.now().toString(36)+Math.random().toString(36).slice(2,5));
      const target=Math.min(SLOTS,Math.max(1,Number($("pSlot").value)||editing.slot));
      const name=$("pName").value.trim(),nameEn=$("pNameEn").value.trim();
      const keepsImage=!!pendingFile||(!!old?.image&&!removeImage);
      if(!keepsImage&&!name&&!nameEn)throw new Error("أضيفي صورة أو اسمًا للمنتج على الأقل.");
      let image=removeImage?"":(old?.image||"");
      if(removeImage&&!pendingFile&&String(old?.image).startsWith("idb:")){await idbDel(id);if(IMG[old.image])URL.revokeObjectURL(IMG[old.image]);delete IMG[old.image]}
      if(pendingFile){
        const blob=await fileToBlob(pendingFile,1400,.84);
        try{await idbPut(id,blob);image="idb:"+id;if(IMG[image])URL.revokeObjectURL(IMG[image]);IMG[image]=URL.createObjectURL(blob)}
        catch{image=await blobToDataURL(blob)}
      }
      const all=PRODUCTS.map(p=>({...p}));
      const other=all.find(p=>p.category===curCat&&p.slot===target&&p.id!==id);
      if(other){if(!old)throw new Error(`الخانة ${pad(target)} مشغولة. اختاري خانة فارغة.`);other.slot=old.slot}
      const item={id,category:curCat,slot:target,name,nameEn,price:$("pPrice").value.trim(),description:$("pDescription").value.trim(),descriptionEn:$("pDescriptionEn").value.trim(),image,hidden:$("pHidden").checked,updatedAt:Date.now()};
      const i=all.findIndex(p=>p.id===id);if(i>=0)all[i]=item;else all.push(item);
      saveProducts(all);dlg.close();renderTabs();renderGrid();
      note(`تم حفظ الخانة ${pad(target)}${item.hidden?" (مخفية عن الزوار)":""} في هذا المتصفح. اضغطي «تجهيز ملف تحديث الموقع» لنشرها للزوار.`);
    }catch(err){
      note((err?.name==="QuotaExceededError"||/quota/i.test(err?.message||""))?"مساحة التخزين في المتصفح ممتلئة. جهّزي ملف التحديث ثم صدّري نسخة احتياطية.":(err?.message||"تعذر الحفظ"),dm);
    }finally{btn.disabled=false}
  };
  $("clearSlot").onclick=async()=>{
    const p=editing.product;if(!p||!confirm("إفراغ هذه الخانة وحذف المنتج والصورة؟"))return;
    if(String(p.image).startsWith("idb:")){await idbDel(p.id);delete IMG[p.image]}
    try{saveProducts(PRODUCTS.filter(x=>x.id!==p.id));dlg.close();renderTabs();renderGrid();note(`تم إفراغ الخانة ${pad(p.slot)}.`)}catch(err){note(err.message,$("dialogMessage"))}
  };
  dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});

  /* ---- bulk upload: fills the next empty slots in the current collection */
  $("bulkBtn").onclick=()=>$("bulkImages").click();
  $("bulkImages").onchange=async e=>{
    const files=[...e.target.files].filter(f=>f.type.startsWith("image/")).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));e.target.value="";
    if(!files.length)return;
    const free=slotsFor(curCat).map((p,i)=>p?0:i+1).filter(Boolean);
    const take=files.slice(0,free.length);let done=0;
    try{
      const all=PRODUCTS.map(p=>({...p}));
      for(const f of take){
        note(`جارٍ رفع الصور… ${done+1} / ${take.length}`);
        const id="w"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),blob=await fileToBlob(f,1400,.84);let image;
        try{await idbPut(id,blob);image="idb:"+id;IMG[image]=URL.createObjectURL(blob)}catch{image=await blobToDataURL(blob)}
        all.push({id,category:curCat,slot:free[done],name:"",nameEn:"",price:"",description:"",descriptionEn:"",image,updatedAt:Date.now()});done++;
      }
      saveProducts(all);renderTabs();renderGrid();
      note(`تمت إضافة ${done} صورة في أول الخانات الفارغة${files.length>take.length?` (تبقّى ${files.length-take.length} صورة بلا خانات)`:""}. اضغطي على كل خانة لإضافة الاسم والسعر.`);
    }catch(err){note("تعذر رفع الصور: "+(err.message||"خطأ"));if(done){try{renderTabs();renderGrid()}catch{}}}
  };
  $("showEmptySlots").checked=SETTINGS.showEmptySlots!==false;
  $("showEmptySlots").onchange=e=>{try{saveSettings({...SETTINGS,showEmptySlots:e.target.checked});note(e.target.checked?"ستظهر الخانات الفارغة للزوار.":"سيرى الزوار المنتجات المضافة فقط.")}catch(err){note(err.message)}};

  /* ---- export / import */
  async function buildPackage(){
    const files=[],enc=new TextEncoder(),stamp=t=>(t||0).toString(36);
    const products=[];
    for(const p of PRODUCTS){
      const out={...p};
      if(String(p.image).startsWith("idb:")){
        const b=await idbGet(p.id);
        if(b){const name=`assets/products/${p.category}-${pad(p.slot)}-${stamp(p.updatedAt)}.jpg`;files.push({name,data:new Uint8Array(await b.arrayBuffer())});out.image=name}else out.image=""
      }else if(String(p.image).startsWith("data:")){
        const {bytes,mime}=await dataUrlToBytes(p.image),name=`assets/products/${p.category}-${pad(p.slot)}-${stamp(p.updatedAt)}.${extOf(mime)}`;files.push({name,data:bytes});out.image=name;
      }
      products.push(out);
    }
    const settings=JSON.parse(JSON.stringify(SETTINGS));
    const moveImg=async(holder,field,base)=>{const v=holder[field];if(typeof v==="string"&&v.startsWith("data:")){const {bytes,mime}=await dataUrlToBytes(v),name=`assets/site/${base}-${stamp(Date.now())}.${extOf(mime)}`;files.push({name,data:bytes});holder[field]=name}};
    await moveImg(settings,"heroImage","hero");await moveImg(settings,"logo","logo");
    for(const id of Object.keys(settings.categories||{}))await moveImg(settings.categories[id],"image","cover-"+id);
    files.unshift({name:"catalog.json",data:enc.encode(JSON.stringify({format:"wooture-catalog",version:2,exportedAt:new Date().toISOString(),products,settings},null,2))});
    files.push({name:"README-UPDATE.txt",data:enc.encode("WOOTURE update package\n\n1) Unzip.\n2) In GitHub (main branch) upload catalog.json to the repository root (replace the old one).\n3) Upload the assets folder as it is (merge with the existing assets folder).\n4) Commit. When Vercel shows Ready, the changes are live for everyone.\n")});
    return {blob:makeZip(files),count:files.length-2};
  }
  $("publishExport").onclick=async()=>{
    const b=$("publishExport");b.disabled=true;note("جارٍ تجهيز ملف التحديث…");
    try{const {blob,count}=await buildPackage();download(blob,"wooture-update.zip");note(`تم تجهيز wooture-update.zip (${count} صورة). فكّي الضغط، ارفعي catalog.json ومجلد assets إلى GitHub ثم Commit، وانتظري Vercel حتى يصبح Ready.`)}
    catch(err){note("تعذر تجهيز الملف: "+(err.message||"خطأ"))}finally{b.disabled=false}
  };
  $("exportData").onclick=async()=>{
    try{
      const products=[];for(const p of PRODUCTS){const o={...p};if(String(p.image).startsWith("idb:")){const b=await idbGet(p.id);o.image=b?await blobToDataURL(b):""}products.push(o)}
      download(new Blob([JSON.stringify({format:"wooture-catalog",version:2,backup:true,exportedAt:new Date().toISOString(),products,settings:SETTINGS})],{type:"application/json"}),"wooture-backup.json");
      note("تم تنزيل النسخة الاحتياطية (تشمل الصور). احتفظي بها في مكان آمن.");
    }catch(err){note("تعذر التصدير: "+err.message)}
  };
  $("importData").onchange=async e=>{
    const f=e.target.files[0];e.target.value="";if(!f)return;
    try{
      let d=JSON.parse(await f.text());if(Array.isArray(d))d={products:d};
      if(!Array.isArray(d.products))throw new Error("الملف ليس نسخة كتالوج WOOTURE صحيحة.");
      if(!confirm("سيتم استبدال المنتجات والإعدادات الحالية بمحتوى الملف. متابعة؟"))return;
      const list=normalise(d.products);
      for(const p of list){if(String(p.image).startsWith("data:")){try{const blob=await (await fetch(p.image)).blob();await idbPut(p.id,blob);p.image="idb:"+p.id}catch{}}}
      saveProducts(list);if(d.settings&&typeof d.settings==="object")saveSettings({...DEFAULTS,...d.settings});
      alert("تم استيراد الملف.");location.reload();
    }catch(err){note("تعذر الاستيراد: "+(err.message||"ملف غير صالح"))}
  };

  /* ---- design */
  const s0=SETTINGS;
  $("colorPrimary").value=s0.primary;$("colorBackground").value=s0.background;$("colorText").value=s0.text;$("colorAccent").value=s0.accent;
  [["fontScale","fontScaleValue",100],["headingScale","headingScaleValue",100],["iconScale","iconScaleValue",125]].forEach(([i,o,def])=>{const inp=$(i),out=$(o);inp.value=s0[i]??def;out.textContent=inp.value+"%";inp.oninput=()=>out.textContent=inp.value+"%"});
  $("designForm").onsubmit=async e=>{e.preventDefault();try{
    const n={...SETTINGS,primary:$("colorPrimary").value,background:$("colorBackground").value,text:$("colorText").value,accent:$("colorAccent").value,fontScale:Number($("fontScale").value),headingScale:Number($("headingScale").value),iconScale:Number($("iconScale").value)};
    const f=$("logoUpload").files[0];if(f)n.logo=await fileToDataURL(f,700,1,"image/png");
    saveSettings(n);applyTheme();alert("تم حفظ الهوية والألوان.")}catch(err){alert("تعذر الحفظ: "+err.message)}};
  $("resetDesign").onclick=()=>{try{saveSettings({...SETTINGS,primary:DEFAULTS.primary,background:DEFAULTS.background,text:DEFAULTS.text,accent:DEFAULTS.accent,logo:DEFAULTS.logo,fontScale:100,headingScale:100,iconScale:125});location.reload()}catch(err){alert(err.message)}};

  /* ---- home texts (+ English) */
  const homeMap={sAnnouncement:"announcement",sHeroEyebrow:"heroEyebrow",sHeroTitle:"heroTitle",sHeroDescription:"heroDescription",sHeroButton:"heroButton",sStoryTitle:"storyTitle",sStoryDescription:"storyDescription",sManifesto:"manifesto",sContactTitle:"contactTitle",sNavHome:"navHome",sNavCollections:"navCollections",sNavStory:"navStory",sNavContact:"navContact",sCollectionsEyebrow:"collectionsEyebrow",sCollectionsTitle:"collectionsTitle",sCollectionsDescription:"collectionsDescription",sManifestoMark:"manifestoMark",sManifestoFooter:"manifestoFooter",sContactEyebrow:"contactEyebrow",sContactButton:"contactButton",sFooterText:"footerText",sHeroSideLabel:"heroSideLabel",sCategorySectionTitle:"categorySectionTitle",sCatalogHelp:"catalogHelp",sProductInquiry:"productInquiry",sCategoryBack:"categoryBack",sCatalogContact:"catalogContact"};
  for(const [id,key] of Object.entries(homeMap))$(id).value=SETTINGS[key]||"";
  const bilingual=["announcement","heroEyebrow","heroTitle","heroDescription","heroButton","storyTitle","storyDescription","manifesto","contactTitle","navHome","navCollections","navStory","navContact","collectionsEyebrow","collectionsTitle","collectionsDescription","manifestoFooter","contactEyebrow","contactButton","footerText","footerCopyright","heroSideLabel","categoryBack","categorySectionTitle","sortLabel","sortNewest","sortAZ","catalogHelp","catalogContact","productInquiry"];
  const longKeys=["heroDescription","storyDescription","manifesto","collectionsDescription"];
  const en=document.createElement("div");en.className="wide settings-grid";
  en.innerHTML=`<div class="wide"><h3 style="font:500 17px var(--f-body);margin:14px 0 4px">English website content</h3><p class="upload-tip">النسخة الإنجليزية لكل نص. لو تركتي خانة فارغة يُستخدم النص الافتراضي.</p></div>`+bilingual.map(k=>`<label>${k.replace(/([A-Z])/g," $1")} (EN)${longKeys.includes(k)?`<textarea data-en="${k}" rows="2" dir="ltr"></textarea>`:`<input data-en="${k}" dir="ltr">`}</label>`).join("");
  $("homeForm").insertBefore(en,$("homeForm").querySelector(".settings-actions"));
  en.querySelectorAll("[data-en]").forEach(el=>el.value=SETTINGS[el.dataset.en+"En"]||EN_COPY[el.dataset.en]||"");
  $("sShowManifestoMark").checked=SETTINGS.showManifestoMark!==false;
  $("homeForm").onsubmit=async e=>{e.preventDefault();try{
    const n={...SETTINGS};for(const [id,key] of Object.entries(homeMap))n[key]=$(id).value;
    en.querySelectorAll("[data-en]").forEach(el=>{n[el.dataset.en+"En"]=el.value.trim()});
    n.showManifestoMark=$("sShowManifestoMark").checked;const f=$("heroUpload").files[0];if(f)n.heroImage=await fileToDataURL(f,1800,.8);
    saveSettings(n);alert("تم حفظ محتوى الصفحة الرئيسية.")}catch(err){alert("تعذر الحفظ: "+err.message)}};

  /* ---- contact */
  $("sWhatsapp").value=SETTINGS.whatsapp;$("sPhoneDisplay").value=SETTINGS.phoneDisplay;
  $("contactForm").onsubmit=e=>{e.preventDefault();try{saveSettings({...SETTINGS,whatsapp:$("sWhatsapp").value.replace(/\D/g,""),phoneDisplay:$("sPhoneDisplay").value});alert("تم حفظ بيانات التواصل.")}catch(err){alert(err.message)}};

  /* ---- categories */
  const box=$("categorySettings");
  box.innerHTML=CATS.map(c=>{const x=categoryData(c.id);return `<div class="category-setting" data-category="${c.id}"><h3>${c.ar} / ${c.en}</h3><label>اسم القسم<input data-field="ar" value="${esc(x.ar)}"></label><label>الاسم بالإنجليزية<input data-field="en" value="${esc(x.en)}" dir="ltr"></label><label>وصف القسم بالعربية<textarea data-field="desc" rows="2">${esc(x.desc)}</textarea></label><label>Collection description in English<textarea data-field="descEn" rows="2" dir="ltr">${esc(x.descEn||EN_CATEGORY_DESC[c.id])}</textarea></label><label>صورة الغلاف<input data-field="image" type="file" accept="image/*"></label>${x.image?'<small class="upload-tip">توجد صورة غلاف محفوظة؛ رفع صورة جديدة يستبدلها.</small>':""}</div>`}).join("");
  $("saveCategories").onclick=async()=>{const b=$("saveCategories");b.disabled=true;try{
    const x={...SETTINGS,categories:{...SETTINGS.categories}};
    for(const el of box.querySelectorAll("[data-category]")){const id=el.dataset.category;x.categories[id]={...(x.categories[id]||{})};
      for(const f of ["ar","en","desc","descEn"])x.categories[id][f]=el.querySelector(`[data-field="${f}"]`).value;
      const file=el.querySelector('[data-field="image"]').files[0];if(file)x.categories[id].image=await fileToDataURL(file,1400,.8)}
    saveSettings(x);renderTabs();alert("تم حفظ الأقسام وصورها.")}catch(err){alert("تعذر حفظ الأقسام: "+err.message)}finally{b.disabled=false}};

  renderTabs();renderGrid();applyTheme();
  const want=Number(params.get("slot"));if(want>=1&&want<=SLOTS)setTimeout(()=>openSlot(want),150);
}

/* ------------------------------------------------------------------ boot */
function renderPage(){
  const page=document.body.dataset.page;
  if(page==="home")renderHome();else if(page==="category")renderCategory();else if(page==="product")renderProduct();
  applyTheme();observeReveal();
}
async function startWooture(){
  if(!document.body.dataset.page)document.body.dataset.page=/category\.html$/.test(location.pathname)?"category":/product\.html$/.test(location.pathname)?"product":/admin\.html$/.test(location.pathname)?"admin":"home";
  try{await loadState()}catch(err){console.error("WOOTURE: failed to load data",err)}
  const page=document.body.dataset.page;
  if(page==="admin"){applyTheme();setupAdmin();return}
  const toggle=$("menuToggle"),setMenu=o=>{document.body.classList.toggle("menu-open",o);toggle?.setAttribute("aria-expanded",String(o))};
  toggle?.addEventListener("click",()=>setMenu(!document.body.classList.contains("menu-open")));
  document.querySelectorAll("#drawer a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
  const lt=$("languageToggle");if(lt)lt.onclick=()=>{lang=lang==="ar"?"en":"ar";try{const u=new URL(location.href);if(lang==="en")u.searchParams.set("lang","en");else u.searchParams.delete("lang");history.replaceState({},"",u)}catch{}applyLang();renderPage()};
  applyLang();renderPage();showDraftBanner();
}
function showDraftBanner(){
  let dirty=false;try{dirty=localStorage.getItem(DIRTY_KEY)==="1"}catch{}
  if(!dirty||!isAdminBrowser()||document.getElementById("draftBanner"))return;
  const b=document.createElement("div");b.id="draftBanner";b.className="draft-banner";b.setAttribute("role","status");
  b.innerHTML=`<span>وضع المعاينة — أنتِ ترين تعديلات غير منشورة بعد. الزوار يرون النسخة المنشورة فقط.</span><a href="admin.html">العودة للوحة التحكم</a>`;
  document.body.appendChild(b);document.body.classList.add("has-draft");
}
startWooture();
