WOOTURE — Premium Storefront Upgrade

WHAT'S INCLUDED
- Refined bilingual Arabic RTL / English LTR storefront while retaining the original brand identity.
- Existing admin.html and its image/product management interface are preserved unchanged.
- Premium story, craftsmanship, Why WOOTURE, testimonials carousel, work gallery, FAQ, contact form, visit section and footer.
- Category URLs: /collections/bedrooms, /collections/dining, /collections/living, /collections/salon, /collections/decor, /collections/kids.
- Product URLs: /product/<slug>. Existing product IDs remain supported for older product links.
- Product details support optional images[], dimensions, materials, colors, deliveryTime and startingFrom fields in each catalog product record. Missing specs display [PLACEHOLDER].
- Search, browser-local favourites, WhatsApp enquiry form, floating WhatsApp, phone links, cookie consent and analytics event hooks.
- SEO metadata, Open Graph / Twitter Cards, JSON-LD, sitemap, robots, 404, privacy and terms pages.
- Optimized WebP copies of the default site imagery; original JPGs are retained as fallbacks.

DEPLOY
1) Upload the contents of this folder to the root of the existing GitHub repository (the same repo connected to Vercel).
2) Commit and wait for Vercel deployment to finish.
3) Confirm the Vercel project uses this folder as its root directory. The included vercel.json provides clean collection/product rewrites.
4) Do not replace admin.html or the existing catalog management flow with a new dashboard.

IMPORTANT [PLACEHOLDER] DATA TO REPLACE
- Business address and exact Google Maps embed location in index.html.
- Working hours and public contact email in index.html.
- Years of experience, workshop/factory details, woods/fabrics/finishes, and the 3–4 real craftsmanship steps.
- Delivery, installation and warranty details; customisation terms; payment methods; returns/exchange policy.
- Real customer testimonials (names, cities, approved quotes) and completed-project photos.
- Privacy Policy and Terms content in privacy.html and terms.html.
- Product dimensions, materials, available colours, delivery time, and optional gallery images. These are optional product fields in catalog.json; the current admin image manager is intentionally unchanged.
- Replace [GA4_ID] and [PIXEL_ID] in enhancements.js with the real measurement IDs.
- Replace https://your-domain.com in sitemap.xml with the connected domain. After publishing products, run `node generate-sitemap.mjs` from this folder with SITE_URL set to the real domain to include product URLs.

CONTACT / FORM
- The contact form validates its fields and opens WhatsApp with a prefilled message. It does not currently send email. To add email delivery, configure a provider such as Formspree or a Vercel serverless function and its API key; no provider credentials were supplied.
- WhatsApp number is currently +20 106 701 6962, as supplied in the project.

ANALYTICS CHECKLIST
1) Replace GA4 and Meta Pixel placeholders.
2) Accept cookies on the live site and verify GA4 Realtime / DebugView and Meta Events Manager Test Events.
3) Test WhatsApp click, phone click, product view, favourite and form_submit events.
4) Enable Vercel Web Analytics and Speed Insights in the Vercel project; scripts are included and consent-gated.
5) Verify the live sitemap.xml domain, then add https://YOUR-DOMAIN/sitemap.xml in Google Search Console and request indexing for the home and category pages.

NOTES
- Favourites and cookie choice are stored in the visitor's browser localStorage.
- Product images are loaded from the existing published catalog; do not remove the current assets or admin files.
- Lighthouse 90+ is a target, not a guarantee; run Lighthouse against the deployed domain and address any hosting/font/image issues it reports.
