import fs from 'node:fs';
const SITE=(process.env.SITE_URL||'https://your-domain.com').replace(/\/$/,'');
const categories=['bedrooms','dining','living','salon','decor','kids'];
const urls=['/',...categories.map(c=>`/collections/${c}`),'/privacy.html','/terms.html'];
try { const catalog=JSON.parse(fs.readFileSync('./catalog.json','utf8')); for(const p of (catalog.products||[])){ const raw=p.slug||p.nameEn||(/^[\x00-\x7F]+$/.test(p.name||'')?p.name:'')||p.id; const slug=String(raw||p.id).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||String(p.id); urls.push(`/product/${encodeURIComponent(slug)}`); } } catch {}
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(urls)].map(u=>`  <url><loc>${SITE}${u}</loc></url>`).join('\n')+'\n</urlset>\n'; fs.writeFileSync('./sitemap.xml',xml); console.log(`Wrote sitemap.xml with ${urls.length} URLs for ${SITE}`);
