const SUPABASE_URL = 'https://zyhzliinjkpndtkggzye.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_9QckH-I84u-VA4aqzS8-mw_O8tpS2Z3';
const SITE_URL = 'https://luqta-yemen.pages.dev';

const CURRENCY_LABELS = {
  YER: 'ريال يمني',
  SAR: 'ريال سعودي',
  USD: 'دولار أمريكي',
  NEGOTIABLE: 'على السوم'
};

const CURRENCY_CODES = {
  YER: 'YER',
  SAR: 'SAR',
  USD: 'USD'
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // 1. خريطة الموقع الديناميكية sitemap.xml
    if (pathname === '/sitemap.xml') {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/ads?select=id,created_at,bumped_at&is_sold=eq.false&order=bumped_at.desc&limit=1000`,
          {
            headers: {
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`
            }
          }
        );
        const ads = res.ok ? await res.json() : [];
        const nowIso = new Date().toISOString().split('T')[0];

        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
        xml += `  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${nowIso}</lastmod>\n    <changefreq>hourly</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;

        for (const ad of ads) {
          const lastMod = (ad.bumped_at || ad.created_at || nowIso).split('T')[0];
          xml += `  <url>\n    <loc>${SITE_URL}/ad/${escapeHtml(ad.id)}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
        }
        xml += `</urlset>`;

        return new Response(xml, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=1800'
          }
        });
      } catch (e) {
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_URL}/</loc></url></urlset>`,
          { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
        );
      }
    }

    // 2. معالجة روابط الإعلانات /ad/ID لتحسين SEO ومعاينات واتساب
    const adMatch = pathname.match(/^\/ad\/([^/]+)\/?$/);
    if (adMatch) {
      const adId = decodeURIComponent(adMatch[1]);
      const assetResponse = await env.ASSETS.fetch(new Request(`${url.origin}/index.html`, request));
      let html = await assetResponse.text();

      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/ads?id=eq.${encodeURIComponent(adId)}&select=id,title,description,governorate,district,price,currency,condition,images,is_sold,created_at&limit=1`,
          {
            headers: {
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`
            }
          }
        );

        if (res.ok) {
          const rows = await res.json();
          if (rows && rows.length > 0) {
            const ad = rows[0];
            const pageTitle = `${ad.title} في ${ad.governorate} - لقطة يمن`;
            const priceText =
              ad.currency === 'NEGOTIABLE' || !ad.price
                ? 'على السوم'
                : `${Number(ad.price).toLocaleString('en-US')} ${CURRENCY_LABELS[ad.currency] || ''}`;
            const rawDesc = `${priceText} | ${ad.governorate}${ad.district ? ' - ' + ad.district : ''} — ${(ad.description || '').slice(0, 140)}`;
            const ogImage =
              Array.isArray(ad.images) && ad.images.length > 0
                ? ad.images[0]
                : `${SITE_URL}/icon-512.png`;
            const canonicalUrl = `${SITE_URL}/ad/${encodeURIComponent(ad.id)}`;

            // بناء كائن JSON-LD لمحركات البحث
            const jsonLd = {
              '@context': 'https://schema.org',
              '@type': 'Product',
              name: ad.title,
              description: ad.description || pageTitle,
              image: Array.isArray(ad.images) && ad.images.length > 0 ? ad.images : [ogImage],
              url: canonicalUrl,
              offers: {
                '@type': 'Offer',
                url: canonicalUrl,
                priceCurrency: CURRENCY_CODES[ad.currency] || 'YER',
                price: ad.currency === 'NEGOTIABLE' || !ad.price ? '0' : String(ad.price),
                availability: ad.is_sold
                  ? 'https://schema.org/SoldOut'
                  : 'https://schema.org/InStock',
                itemCondition:
                  ad.condition === 'new'
                    ? 'https://schema.org/NewCondition'
                    : 'https://schema.org/UsedCondition',
                areaServed: {
                  '@type': 'Place',
                  name: `${ad.governorate}${ad.district ? '، ' + ad.district : ''}، اليمن`
                }
              }
            };

            const safeTitle = escapeHtml(pageTitle);
            const safeDesc = escapeHtml(rawDesc);
            const safeImage = escapeHtml(ogImage);
            const safeUrl = escapeHtml(canonicalUrl);
            const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

            html = html
              .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
              .replace(
                /<meta name="description" content="[^"]*"\s*\/?>/i,
                `<meta name="description" content="${safeDesc}" />`
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/?>/i,
                `<link rel="canonical" href="${safeUrl}" />`
              )
              .replace(
                /<meta property="og:title" content="[^"]*"\s*\/?>/i,
                `<meta property="og:title" content="${safeTitle}" />`
              )
              .replace(
                /<meta property="og:description" content="[^"]*"\s*\/?>/i,
                `<meta property="og:description" content="${safeDesc}" />`
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/?>/i,
                `<meta property="og:url" content="${safeUrl}" />`
              )
              .replace(
                /<meta property="og:image" content="[^"]*"\s*\/?>/i,
                `<meta property="og:image" content="${safeImage}" />`
              )
              .replace(
                /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
                `<meta name="twitter:title" content="${safeTitle}" />`
              )
              .replace(
                /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
                `<meta name="twitter:description" content="${safeDesc}" />`
              )
              .replace(
                /<meta name="twitter:image" content="[^"]*"\s*\/?>/i,
                `<meta name="twitter:image" content="${safeImage}" />`
              )
              .replace(
                /<script id="ld-json" type="application\/ld\+json">[\s\S]*?<\/script>/i,
                `<script id="ld-json" type="application/ld+json">${safeJsonLd}</script>`
              );
          }
        }
      } catch (err) {
        // في حال تعذر الجلب نُرجع index.html القياسي ليعالجه المتصفح
      }

      return new Response(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=60'
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
