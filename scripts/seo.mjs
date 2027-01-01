/**
 * Prumysl — what Google needs, made by scripts/build-products.mjs on every build:
 * the French pages, the Arabic ⇄ French links, the « other products » links, the free-delivery data and sitemap.xml.
 *
 * To add French for a new product: copy products/_fr/projector-300w.json to products/_fr/<slug>.json and fill it.
 * {price} in the description is replaced by the price of the Arabic page.
 */
import fs from 'fs';
import path from 'path';

const read = (p) => fs.readFileSync(p, 'utf8');
const mark = (k, html) => `<!-- seo:${k}:start -->${html}<!-- seo:${k}:end -->`;
const markRe = (k) => new RegExp(`\\s*<!-- seo:${k}:start -->[\\s\\S]*?<!-- seo:${k}:end -->`, 'g');
export const stripMarks = (h) => h.replace(markRe('lang'), '').replace(markRe('related'), '');

// the hand-made pages: name used in links, category, delivery time in days
const HAND = {
  moka: { name: 'كاميرا موكا الشمسية 4G', cat: 'cameras' },
  'moka-pro-max': { name: 'كاميرا موكا برو ماكس 4G زووم 10×', cat: 'cameras' },
  'guard-corps': { name: 'كاميرا Guard Corps بثلاث عدسات', cat: 'cameras' },
  saqr: { name: 'كاميرا الصقر زووم 36×', cat: 'cameras' },
  PE: { name: 'بانس العقص HSC8 6-4A', cat: 'tools' }
};
const CATS = [
  ['cameras', 'Caméras de surveillance', 'Solaires, 4G'], ['lighting', 'Éclairage solaire', 'De 200W à 600W'],
  ['farm', 'Matériel agricole', 'Pulvérisateurs'], ['tools', 'Outils', 'Pince à sertir']
];
const SOCIAL = ['https://www.facebook.com/profile.php?id=61574051673220', 'https://www.instagram.com/prumysl.camera/', 'https://www.youtube.com/@PrumyslMaroc', 'https://www.tiktok.com/@prumyslmaroc'];
// the shop, exactly as on its Google Maps listing: change both together
const MAPS = 'https://www.google.com/maps?cid=3249220759450900030';
const hours = (days, opens, closes) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes });
const SHOP = (SITE) => ({ '@type': 'Store', '@id': SITE + '/#shop', name: 'PRUMYSL MAROC', url: SITE + '/', image: SITE + '/images/Home-Moka-Pro-Max.jpeg', telephone: '+212-529-205573', parentOrganization: { '@id': SITE + '/#organization' },
  address: { '@type': 'PostalAddress', streetAddress: 'Av. Tizi Ousli', addressLocality: 'Casablanca', postalCode: '20580', addressCountry: 'MA' },
  geo: { '@type': 'GeoCoordinates', latitude: 33.6060684, longitude: -7.5336845 }, hasMap: MAPS,
  openingHoursSpecification: [hours(['Tuesday', 'Wednesday'], '10:00', '18:00'), hours(['Monday', 'Thursday', 'Friday'], '10:00', '18:30'), hours(['Saturday'], '11:00', '16:30')] });
const shopLine = (lang) => `<p class="footer-shop" style="margin:18px 0 64px"><a href="${MAPS}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;text-underline-offset:4px">${lang === 'fr' ? '📍 Notre magasin : Av. Tizi Ousli, Casablanca' : '📍 المحل ديالنا: شارع تيزي أوسلي، الدار البيضاء'}</a></p>`;
const WA = 'https://api.whatsapp.com/send?phone=212723496854&amp;text=' + encodeURIComponent('Bonjour, je veux des informations sur les produits Prumysl');

// the fixed texts of the page design, Arabic → French
const TEXTS = [
  ['تخطي إلى المحتوى الرئيسي', 'Aller au contenu'],
  ['توصيل مجاني لجميع المدن <strong>+ الدفع عند الاستلام</strong> — أسرع ما يمكن 🚚', 'Livraison gratuite partout au Maroc <strong>+ paiement à la livraison</strong> 🚚'],
  ['Prumysl — الصفحة الرئيسية', 'Prumysl — Accueil'], ['Prumysl — كاميرات شمسية للمغرب', 'Prumysl Maroc'],
  ['تواصل سريع', 'Contact rapide'], ['اتصل بنا للطلب', 'Appelez-nous'], ['تواصل معنا على واتساب', 'WhatsApp'],
  ['الانتقال إلى نموذج الطلب', 'Aller au formulaire de commande'],
  ['اطلب دابا بـ ', 'Commandez à '], ['</span> فقط', '</span> seulement'], ['بدل <s>', 'au lieu de <s>'], ['وفّر ', 'Économisez '],
  ['🔥 عرض اليوم: توصيل مجاني + الدفع عند الاستلام', '🚚 Livraison gratuite + paiement à la livraison'],
  ['الكمية محدودة — أكّد طلبك دابا ✅', 'Remplissez le formulaire, nous vous appelons pour confirmer ✅'],
  ['تأكيد الطلب الآن ✅ — الدفع عند الاستلام', 'Commander ✅ Paiement à la livraison'], ['اطلب الآن ✅ — الدفع عند الاستلام', 'Commander ✅ Paiement à la livraison'],
  ['🤝 ماكاين حتى مخاطرة: كتخلّص غير ملي توصلك وتشوفها والتوصيل مجاني لجميع المدن.', '🤝 Aucun risque : vous payez seulement après avoir reçu et vu le produit.'],
  ['✅ توصيل مجاني | ✅ تأكيد عبر الهاتف | ✅ كتخلّص ملي توصلك', '✅ Livraison gratuite | ✅ Confirmation par téléphone | ✅ Paiement à la livraison'],
  ['أدخل اسمك هنا', 'Votre nom'], ['مدينتك', 'Votre ville'], ['الاسم الكامل', 'Nom complet'], ['رقم الهاتف', 'Téléphone'], ['المدينة', 'Ville'],
  ['المواصفات التقنية', 'Caractéristiques techniques'], ['شنو كيجيك فالكرطونة', 'Contenu du carton'], ['معرض الصور', 'Photos'], ['الأسئلة الشائعة', 'Questions fréquentes'],
  ['شاهد ', 'Vidéo : '], [' فيديو</h3>', '</h3>'], ['فيديو ', 'Vidéo : '],
  ['توصيل سريع ومجاني', 'Livraison rapide et gratuite'], ['ضمان الجودة 100%', 'Garantie Prumysl'],
  ['جميع الحقوق محفوظة.', 'Tous droits réservés.'], ['صنع بكل إتقان لخدمة زبنائنا في المغرب', 'Au service de nos clients partout au Maroc'],
  ['تواصل عبر واتساب', 'WhatsApp'], ['جاري تأكيد الطلب...', 'Commande en cours...'], ['⏳ العرض كيسالي ف: ', ''],
  // thank-you page
  ['توصيل مجاني + الدفع عند الاستلام — فريقنا غادي يتاصل بيك قريباً 📞', 'Livraison gratuite + paiement à la livraison. Nous vous appelons bientôt 📞'],
  ['شكراً لطلبك | Prumysl', 'Merci pour votre commande | Prumysl'],
  ['تم استلام طلبك بنجاح. سيتواصل معك فريق Prumysl قريباً لتأكيد الطلب.', 'Votre commande est bien reçue. L’équipe Prumysl vous appelle bientôt pour la confirmer.'],
  ['شكراً لك يا ', 'Merci '], ['شكراً لك!', 'Merci !'],
  ['تم استلام طلبك بنجاح. سيتصل بك فريقنا في أقرب وقت', 'Votre commande est bien reçue. Notre équipe vous appelle rapidement'], ['(غالباً خلال 24 ساعة)', '(en général sous 24 heures)'], ['لتأكيد العنوان وموعد التوصيل.', 'pour confirmer l’adresse et la date de livraison.'],
  ['ملخص الطلب', 'Votre commande'], ['المنتج</span>', 'Produit</span>'], ['الاسم</span>', 'Nom</span>'], ['الكمية</span>', 'Quantité</span>'], ['المجموع (الدفع عند الاستلام)', 'Total (paiement à la livraison)'],
  ['الخطوات الجاية', 'Et maintenant ?'], ['غادي نعاودو نتاصلوا بيك على الهاتف لتأكيد الطلب', 'Nous vous appelons pour confirmer la commande'], ['التوصيل مجاني لجميع مدن المغرب', 'La livraison est gratuite partout au Maroc'], ['كتخلّص غير ملي توصلك الطلبية — الدفع عند الاستلام', 'Vous payez seulement à la livraison'],
  ['اتصل بنا', 'Appelez-nous'], ['العودة لصفحة الصقر', 'Retour au produit'], ['العودة لصفحة البروجيكتورات', 'Retour au produit'], ['العودة لصفحة المنتج', 'Retour au produit'], ['العودة لصفحة Guard Corps', 'Retour au produit'],
  ['🎁 بطاقة SD هدية مع كاميرا الصقر', '🎁 Carte SD offerte'], ['سلام، أكدت طلبي دابا — ', 'Bonjour, je viens de commander : '], [' (الاسم: ', ' (nom : '], [' — الكمية: ', ', quantité : '],
  ["toLocaleString('ar-MA')", "toLocaleString('fr-MA')"],
  ['الدفع عند الاستلام', 'Paiement à la livraison'], [' درهم', ' DH']
];
const ARABIC = /[\u0600-\u06FF]/;

export function buildSeo({ ROOT, SITE, SRC, products, esc, plain, page, thankYou }) {
  const at = (...x) => path.join(ROOT, ...x);
  const save = (f, h) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, h); };

  // ---------- every product Google should know: hand-made + built ----------
  const items = [];
  for (const [slug, h] of Object.entries(HAND)) {
    const m = read(at(slug, 'index.html')).match(/"@type"\s*:\s*"Offer"[^}]*?"price"\s*:\s*"?(\d+)/);
    if (!m) throw new Error(slug + '/index.html: the price is missing in its product data');
    items.push({ slug, name: h.name, cat: h.cat, price: Number(m[1]), days: [1, 2] });
  }
  for (const p of products) items.push({ slug: p.slug, name: plain(p.name), cat: (p.home || {}).category || 'tools', price: p.price, oldPrice: p.oldPrice, sku: p.sku, brand: p.brand, days: (p.home || {}).category === 'farm' ? [1, 3] : [1, 2] });
  const order = CATS.map((c) => c[0]);
  items.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));
  for (const it of items) {
    const f = path.join(SRC, '_fr', it.slug + '.json');
    if (!fs.existsSync(f)) { console.warn('! no French text for /' + it.slug + '/ (products/_fr/' + it.slug + '.json)'); continue; }
    it.fr = JSON.parse(read(f));
  }
  const inFrench = items.filter((x) => x.fr);

  // ---------- pieces shared by all pages ----------
  const alternates = (slug, fr) => {
    const s = slug ? slug + '/' : '';
    return [['ar', '/'], ...(fr ? [['fr', '/fr/']] : []), ['x-default', '/']].map(([l, b]) => `    <link rel="alternate" hreflang="${l}" href="${SITE}${b}${s}">`).join('\n');
  };
  const setAlternates = (h, slug, fr) => h.replace(/[ \t]*<link rel="alternate" hreflang="[^>]*>\r?\n/g, '')
    .replace(/([ \t]*<link rel="canonical"[^>]*>\r?\n)/, (m) => m + alternates(slug, fr) + '\n');
  const langLink = (href, to) => '\n            ' + mark('lang', `<a href="${href}" hreflang="${to}" lang="${to}" style="position:absolute;inset-inline-end:14px;top:50%;transform:translateY(-50%);padding:6px 10px;border:1px solid #d5d8ea;border-radius:10px;color:#202895;background:#fff;font-size:.8rem;font-weight:800;text-decoration:none">${to === 'fr' ? 'Français' : 'العربية'}</a>`);
  const setLang = (h, href, to) => stripMarks(h).replace('<div class="header-inner">', (m) => m + langLink(href, to));
  const related = (current, lang, base) => {
    const list = (lang === 'fr' ? inFrench : items).filter((x) => x.slug !== current);
    const li = list.map((x) => `<li><a href="${base}${x.slug}/" style="display:flex;justify-content:space-between;gap:12px;align-items:center;background:#fff;border:1px solid #e3e5f0;border-radius:12px;padding:12px 14px;color:#1a1a1a;font-weight:700;text-decoration:none"><span>${lang === 'fr' ? esc(x.fr.name) : esc(x.name).replace(/(\d+×)/g, (n) => '<bdi dir="ltr">' + n + '</bdi>')}</span><b style="color:#202895;white-space:nowrap">${x.price} ${lang === 'fr' ? 'DH' : 'درهم'}</b></a></li>`).join('\n                    ');
    const title = lang === 'fr' ? 'Nos autres produits' : 'منتجات أخرى من Prumysl';
    return mark('related', `
    <section style="padding:40px 16px;background:#f8f9fa" aria-label="${title}">
        <div style="max-width:900px;margin:0 auto">
            <h2 style="text-align:center;font-size:1.4rem;font-weight:900;margin-bottom:18px">${title}</h2>
            <ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">
                    ${li}
            </ul>
        </div>
    </section>
    `);
  };
  const setRelated = (h, slug, lang, base) => h.replace(/\s*<\/main>/, () => '\n    ' + related(slug, lang, base) + '\n    </main>');
  // free delivery + social profiles in the product data (JSON-LD)
  const setData = (h, days, home) => h.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, a, body, z) => {
    const d = JSON.parse(body);
    const q = (min, max) => ({ '@type': 'QuantitativeValue', minValue: min, maxValue: max, unitCode: 'DAY' });
    for (const n of d['@graph'] || []) {
      if (n['@type'] === 'Organization') n.sameAs = SOCIAL;
      if (n['@type'] === 'Product' && n.offers && n.offers['@type'] === 'Offer' && days) {
        n.offers.shippingDetails = { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'MAD' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'MA' },
          deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: q(0, 1), transitTime: q(days[0], days[1]) } };
      }
    }
    if (home) d['@graph'] = [...d['@graph'].filter((n) => n['@id'] !== SITE + '/#shop'), SHOP(SITE)];
    return a + '\n' + JSON.stringify(d, null, 1).replace(/</g, '\\u003c') + '\n    ' + z;
  });

  // ---------- Arabic pages ----------
  for (const it of items) {
    const f = at(it.slug, 'index.html');
    let h = read(f);
    h = setData(setAlternates(h, it.slug, !!it.fr), it.days);
    h = it.fr ? setLang(h, '../fr/' + it.slug + '/', 'fr') : stripMarks(h);
    save(f, setRelated(h, it.slug, 'ar', '../'));
  }
  save(at('projectors', 'index.html'), setRelated(stripMarks(setData(read(at('projectors', 'index.html')))), 'projectors', 'ar', '../'));
  save(at('index.html'), setData(setLang(setAlternates(read(at('index.html')), '', true), 'fr/', 'fr'), null, true)
    .replace(/\s*<p class="footer-shop"[^>]*>[\s\S]*?<\/p>/, '').replace(/(<footer class="site-footer">[\s\S]*?<\/p>)/, (m) => m + '\n        ' + shopLine('ar')));

  // ---------- French pages ----------
  const toFrench = (h, it) => {
    const order = JSON.stringify(it.fr.orderName || it.name);   // the dashboard keeps the Arabic product name
    h = h.split('product: ' + order).join('product: @@ORDER@@');
    for (const [a, b] of TEXTS) h = h.split(a).join(b);
    h = h.replace('<html lang="ar" dir="rtl">', '<html lang="fr" dir="ltr">').replace('content="ar_MA"', 'content="fr_MA"')
      .replace(/alert\(phoneErr \|\| '[^']*'\)/, "alert('Entrez un numéro marocain valide : 10 chiffres qui commencent par 06 ou 07.')").replace(/'المرجو إدخال رقم هاتف صحيح\.'/g, "'invalide'")
      .replace(/(phone=212723496854&(?:amp;)?text=)%D8[^"]*/g, (m, a) => a + encodeURIComponent('Bonjour, je veux des informations sur les produits Prumysl'))
      .replace(/[ \t]*<div class="timer" id="offerTimer">[^<]*<\/div>\r?\n/, '')
      .replace(/<!--[\s\S]*?-->/g, (m) => (/seo:/.test(m) ? m : '')).replace(/\/\*[\s\S]*?\*\//g, (m) => (ARABIC.test(m) ? '' : m)).replace(/^[ \t]*\/\/.*[\u0600-\u06FF].*$/gm, '');
    const left = h.split('\n').filter((l) => ARABIC.test(l));
    if (left.length) throw new Error('fr/' + it.slug + ': still in Arabic (add it to TEXTS in scripts/seo.mjs):\n  ' + left.slice(0, 5).map((l) => l.trim().slice(0, 160)).join('\n  '));
    return h.split('@@ORDER@@').join(order);
  };
  // css / js / photos stay in the Arabic folders: nothing is copied
  const rebase = (h, up, it) => h.replace(/((?:href|src|poster)="|["'(])((?:\.\.\/)*)(css|js|images)\/(?=[\w. %-]+\.\w+)/g, (m, pre, dots, dir) => {
    if (dots.length / 3 === up.length / 3) return pre + '../' + up + dir + '/';                              // the site's own css/, js/
    const from = dir === 'images' ? it.slug : dir === 'js' ? it.fr.backend || 'guard-corps' : 'guard-corps';
    return pre + '../' + up + from + '/' + dir + '/';
  }).split('data-base="js/"').join('');
  const LTR = `
    <style>
        .guard-corps-page .desktop-fold .order-title, .guard-corps-page .desktop-fold .order-title .seo-h1-product, .guard-corps-page .desktop-fold .order-title .seo-h1-cta,
        .guard-corps-page .desktop-fold .order-subtitle, .guard-corps-page .desktop-fold .urgency-box, .form-group input, .specs-table th, .specs-table td { text-align: left; }
        @media (min-width: 1024px) { .guard-corps-page .retarget-section .order-subtitle { text-align: left; } }
        .urgency-box { border-right: 0; border-left: 4px solid var(--danger-red); }
        .form-group input[type="tel"] { direction: ltr; }
        @media (max-width: 1023px) { .guard-corps-page .order-title, .guard-corps-page .order-title span, .guard-corps-page .order-subtitle { text-align: center !important; } }
    </style>
</head>`;
  fs.rmSync(at('fr'), { recursive: true, force: true });
  for (const it of inFrench) {
    const p = { ...it.fr, slug: it.slug, path: 'fr/' + it.slug, price: it.price, oldPrice: it.oldPrice, brand: it.brand, sku: it.sku || (read(at(it.slug, 'index.html')).match(/"sku"\s*:\s*"([^"]+)"/) || [])[1], orderName: it.fr.orderName || it.name, dir: path.join(SRC, it.slug) };
    p.description = p.description.replace('{price}', it.price);
    const imgs = [p.hero, ...p.features.items, ...p.gallery].map((x) => x.image);
    for (const im of imgs) if (!fs.existsSync(at(it.slug, 'images', im))) throw new Error('products/_fr/' + it.slug + '.json: photo not found: ' + it.slug + '/images/' + im);
    let h = toFrench(page(p), it);
    h = setData(setAlternates(h, it.slug, true), it.days);
    h = setRelated(setLang(h, '../../' + it.slug + '/', 'ar'), it.slug, 'fr', '../').replace('</head>', () => LTR);
    h = rebase(h, '../', it).replace('js/load-orders-backend.js">', `js/load-orders-backend.js" data-base="../../${it.fr.backend || 'guard-corps'}/js/">`);
    save(at('fr', it.slug, 'index.html'), h.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Built by scripts/build-products.mjs from products/_fr/' + it.slug + '.json — edit that file, not this one. -->'));
    let t = toFrench(thankYou(p), it);
    t = t.split('prumyslFireThankYouConversion({ meta: meta, pp: pp })').join('prumyslFireThankYouConversion({ meta: meta, pp: pp, source: ' + JSON.stringify(it.fr.source || it.slug) + ' })')
      .replace(/[ \t]*<script src="[^"]*thank-you-recommendations\.js"><\/script>\r?\n/, '').replace(/[ \t]*<div id="recommendedProducts"[^>]*><\/div>\r?\n/, '')
      .replace('</head>', '    <style>.order-summary, .steps-box { text-align: left !important; } .steps-box li { padding: 6px 0 6px 22px !important; } .steps-box li::before { right: auto !important; left: 0; }</style>\n</head>');
    save(at('fr', it.slug, 'thank-you', 'index.html'), rebase(t, '../../', it));
  }
  save(at('fr', 'index.html'), frenchHome());

  function frenchHome() {
    const ar = read(at('index.html'));
    const cut = (a, b) => { const i = ar.indexOf(a), j = ar.indexOf(b, i); if (i < 0 || j < 0) throw new Error('index.html changed: cannot find ' + a); return ar.slice(i, j + b.length); };
    const url = SITE + '/fr/';
    const title = 'Caméra solaire 4G et projecteur solaire au Maroc | Prumysl';
    const desc = 'Caméras de surveillance solaires 4G, projecteurs solaires 200W à 600W et pulvérisateurs au Maroc. Livraison gratuite et paiement à la livraison.';
    const card = (x) => { const img = `../${x.slug}/images/${(x.fr.home || {}).image || x.fr.hero.image}`; return `
                    <article class="product-card">
                        <a class="product-card__media" href="${x.slug}/"><img src="${esc(img)}" alt="${esc(x.fr.hero.alt)}" width="400" height="400" loading="lazy" decoding="async"></a>
                        <div class="product-card__body">
                            <span class="product-card__tag">${esc(x.fr.home.tag)}</span>
                            <h3>${esc(x.fr.name)}</h3>
                            <p class="product-card__desc">${esc(x.fr.home.text)}</p>
                            <div class="product-card__footer"><div class="product-card__price">${x.price} <small>DH</small></div><a class="product-card__cta" href="${x.slug}/">Voir le produit</a></div>
                        </div>
                    </article>`; };
    const cats = CATS.filter((c) => inFrench.some((x) => x.cat === c[0]));
    const faq = [
      ['Comment commander chez Prumysl ?', 'Choisissez un produit, ouvrez sa page et remplissez le formulaire avec votre nom, votre ville et votre téléphone. Notre équipe vous appelle pour confirmer avant l’envoi.'],
      ['La livraison est-elle gratuite au Maroc ?', 'Oui, la livraison est gratuite dans toutes les villes du Maroc, sans frais cachés.'],
      ['Comment payer ?', 'Uniquement à la livraison : vous payez en espèces quand vous recevez le produit et que vous l’avez vu.'],
      ['Quel est le délai de livraison ?', 'En général 24 à 48 heures selon la ville, et jusqu’à 72 heures pour les pulvérisateurs.'],
      ['Les caméras ont-elles besoin du WiFi ?', 'Non. Nos caméras solaires fonctionnent avec une carte SIM 4G. Elles conviennent aux fermes, aux villas et aux terrains sans internet fixe.'],
      ['Quel projecteur solaire choisir ?', '200W pour une petite cour, 300W pour une entrée ou une terrasse, 400W pour une grande cour ou une ferme, et 600W pour un entrepôt ou un parking.'],
      ['Y a-t-il une garantie ?', 'Oui, selon le produit : par exemple 3 ans pour les projecteurs. Nous vous aidons aussi par téléphone et WhatsApp pour l’installation.']
    ];
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': SITE + '/#organization', name: 'Prumysl', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/images/logo.svg' }, areaServed: { '@type': 'Country', name: 'Morocco' }, sameAs: SOCIAL, contactPoint: [{ '@type': 'ContactPoint', telephone: '+212-723-496854', contactType: 'sales', areaServed: 'MA', availableLanguage: ['Arabic', 'French'] }] },
      SHOP(SITE),
      { '@type': 'CollectionPage', '@id': url + '#webpage', url, name: title, description: desc, inLanguage: 'fr', isPartOf: { '@id': SITE + '/#website' } },
      { '@type': 'ItemList', itemListElement: inFrench.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: url + x.slug + '/', name: x.fr.name })) },
      { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } ] };
    const trackers = cut('    <script>\n    !function(f,b,e,v,n,t,s)', '    <script src="js/google-ads-init.js" defer></script>').split('src="js/').join('src="../js/');
    return `<!DOCTYPE html>
<!-- Built by scripts/build-products.mjs (scripts/seo.mjs) — do not edit by hand. -->
<html lang="fr" dir="ltr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${desc}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="canonical" href="${url}">
${alternates('', true)}
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${desc}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${SITE}/moka-pro-max/images/G-2.jpg">
    <meta property="og:locale" content="fr_MA">
    <meta property="og:site_name" content="Prumysl">
    <meta name="theme-color" content="#202895">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/brand.css">
    <link rel="stylesheet" href="../css/social-footer.css">
    <script type="application/ld+json">
${JSON.stringify(ld, null, 1).replace(/</g, '\\u003c')}
    </script>
${trackers}
${cut('<style>\n        :root', '</style>')}
    <style>.cat-block__title { padding-right: 0; border-right: 0; padding-left: 12px; border-left: 4px solid var(--accent-blue); } .faq-question::after { margin-right: 0; margin-left: 12px; } .faq-question { text-align: left; }</style>
</head>
<body class="home-page">
    <a class="skip-link" href="#main-content">Aller au contenu</a>
    <div class="top-bar"><span class="pulse-dot"></span>Livraison gratuite partout au Maroc <strong>+ paiement à la livraison</strong> 🚚</div>
    <header>
        <div class="header-inner">${langLink('../', 'ar')}
            <div class="logo-container"><a href="./" aria-label="Prumysl — Accueil"><img src="../images/logo.svg" alt="Prumysl Maroc" width="150" height="50"></a></div>
        </div>
    </header>
    <div class="contact-quick-row" role="region" aria-label="Contact rapide">
        <div class="contact-quick-inner">
            <a class="contact-quick-btn contact-quick-btn--call" href="tel:+212723496854">Appelez-nous</a>
            <a class="contact-quick-btn contact-quick-btn--wa" href="${WA}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
    </div>
    <main id="main-content">
        <section class="home-hero">
            <h1>Caméras solaires 4G et projecteurs solaires au Maroc</h1>
            <p><b>Prumysl</b> vous livre des caméras de surveillance, des projecteurs solaires et du matériel agricole. La livraison est gratuite et vous payez à la réception.</p>
            <div class="hero-pills"><span class="hero-pill">🚚 Livraison gratuite</span><span class="hero-pill">🤝 Paiement à la livraison</span><span class="hero-pill">☀️ Énergie solaire</span><span class="hero-pill">📞 Assistance</span></div>
        </section>
        <section class="products-section" aria-labelledby="products-heading">
            <div class="container">
                <div class="section-head"><h2 id="products-heading">Nos produits</h2><p>Choisissez un produit et commandez directement sur sa page</p></div>
                <nav class="cat-nav" aria-label="Catégories">${cats.map(([k, n, sub]) => { const x = inFrench.find((y) => y.cat === k); return `
                    <a class="cat-card" href="#cat-${k}"><span class="cat-card__media"><img src="../${x.slug}/images/${esc((x.fr.home || {}).image || x.fr.hero.image)}" alt="${esc(n)}" width="300" height="300" loading="lazy" decoding="async"></span><span class="cat-card__text"><strong>${n}</strong><small>${sub}</small></span><span class="cat-card__go" aria-hidden="true">›</span></a>`; }).join('')}
                </nav>${cats.map(([k, n]) => `
                <div class="cat-block" id="cat-${k}">
                    <h3 class="cat-block__title">${n}</h3>
                    <div class="product-grid">${inFrench.filter((x) => x.cat === k).map(card).join('')}
                    </div>
                </div>`).join('')}
            </div>
        </section>
        <section class="home-faq-section" aria-labelledby="faq-heading">
            <div class="container">
                <div class="section-head"><h2 id="faq-heading">Questions fréquentes</h2><p>Commande, livraison et paiement chez Prumysl</p></div>${faq.map(([q, a]) => `
                <div class="faq-item"><button type="button" class="faq-question" aria-expanded="false">${esc(q)}</button><div class="faq-answer">${esc(a)}</div></div>`).join('')}
            </div>
        </section>
    </main>
    <footer class="site-footer"><img src="../images/logo.svg" alt="Prumysl" class="footer-logo" width="120" height="40"><p>© ${new Date().getFullYear()} Prumysl — Maroc</p>${shopLine('fr')}</footer>
    <a class="whatsapp-float" href="${WA}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><img src="../images/whatsapp.png" alt="WhatsApp" width="56" height="56" decoding="async"></a>
    <script src="../js/faq-accordion.js" defer></script>
    <script src="../js/social-footer.js" defer></script>
</body>
</html>
`;
  }

  // ---------- sitemap.xml ----------
  const today = new Date().toISOString().slice(0, 10);
  const old = {};
  if (fs.existsSync(at('sitemap.xml'))) for (const m of read(at('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><!-- (\w+) -->/g)) old[m[1]] = [m[2], m[3]];
  const hash = (s) => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  // the date changes only when the page's own text changes, so Google can trust it
  const entry = (rel) => {
    const loc = SITE + '/' + rel;
    const id = hash(stripMarks(read(at(rel, 'index.html'))).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/\s+/g, ' '));
    return `  <url><loc>${loc}</loc><lastmod>${old[loc] && old[loc][1] === id ? old[loc][0] : today}</lastmod><!-- ${id} --></url>`;
  };
  const urls = ['', ...items.map((x) => x.slug + '/'), 'projectors/', 'MMPM/', 'fr/', ...inFrench.map((x) => 'fr/' + x.slug + '/')];
  save(at('sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(entry).join('\n') + '\n</urlset>\n');
  return inFrench.length + 1;
}
