/**
 * Prumysl — makes every shop page load fast. Called at the end of scripts/build-products.mjs.
 * It can run again and again on the same page: what is already done is not done twice.
 *
 *   fonts      Cairo comes from /fonts/ (not Google), and the text does not move when it arrives
 *   photos     phones get the small copies made by scripts/thumbs.py (only when they match the photo)
 *   videos     a YouTube video shows its picture first; the player loads on the click
 *   trackers   Meta, TikTok and Google load on the first touch / scroll / key, or 5 seconds after the page.
 *              Events wait in their queues until then. Thank-you pages load them at once: that is where sales are counted.
 *   animation  the GSAP library is not needed: js/scroll-reveal.js does it alone
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const SKIP = new Set(['admin', 'prumyslmarocadmin2026', 'products', 'MMPM300', 'node_modules', 'google-apps-script', 'thumbs', 'fonts', 'scripts']);
const AR = 'U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC';
const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-200B,U+2011-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const EXT = 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C4';
const face = (file, range) => `@font-face{font-family:Cairo;font-weight:400 800;font-display:swap;src:url(/fonts/cairo-${file}.woff2) format("woff2");unicode-range:${range}}`;
// Arial stretched to the size of Cairo, shown until Cairo arrives (both alphabets need the same weight groups)
const spare = (weight, range, size) => `@font-face{font-family:"Cairo Fallback";font-weight:${weight};src:local(${weight === 400 ? 'Arial' : '"Arial Bold"'}),local(${weight === 400 ? 'Arial' : '"Arial-BoldMT"'}),local(Roboto);size-adjust:${size}%;ascent-override:${(13030 / size).toFixed(1)}%;descent-override:${(5710 / size).toFixed(1)}%;line-gap-override:0%;unicode-range:${range}}`;
const FONT = (fr) => `<!-- speed:font:start -->${fr ? '' : '<link rel="preload" href="/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossorigin>'}<link rel="preload" href="/fonts/cairo-latin.woff2" as="font" type="font/woff2" crossorigin>
    <style>${face('arabic', AR)}${face('latin', LA)}${face('latin-ext', EXT)}${spare(400, AR, 129)}${spare(400, LA, 92)}${spare('600 700', AR, 137)}${spare('600 700', LA, 89)}${spare('800 900', AR, 142)}${spare('800 900', LA, 90)}</style><!-- speed:font:end -->`;
const ICON = '<!-- speed:icon --><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">';
const LATER = `<script>/* trackers wait for the first touch, or 5 seconds */
    (function(w){var q=[],on=0,e=['pointerdown','touchstart','keydown','scroll','mousemove'];function go(){if(on)return;on=1;e.forEach(function(n){w.removeEventListener(n,go)});q.forEach(function(f){f()})}
    w.prumyslLater=function(f){on?f():q.push(f)};e.forEach(function(n){w.addEventListener(n,go,{passive:true})});w.addEventListener('load',function(){setTimeout(go,5000)})})(window);</script>`;

export function speedUp(ROOT) {
  const listFile = path.join(ROOT, 'thumbs', 'list.json');
  const small = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
  const fresh = {};
  const stale = new Set();
  const copies = (rel) => {
    if (!(rel in fresh)) {
      const f = path.join(ROOT, rel);
      const ok = small[rel] && fs.existsSync(f) && crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 12) === small[rel].sha;
      if (!ok && fs.existsSync(f) && !rel.startsWith('MMPM300/') && /\.(jpe?g|png)$/i.test(rel) && !/whatsapp/.test(rel)) stale.add(rel);
      fresh[rel] = ok ? small[rel] : null;
    }
    return fresh[rel];
  };
  const pages = [];
  (function walk(d) {
    for (const f of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      if (f.name[0] === '.' || SKIP.has(f.name)) continue;
      const rel = d ? d + '/' + f.name : f.name;
      if (f.isDirectory()) walk(rel); else if (/^(index|404)\.html$/.test(f.name)) pages.push(rel);
    }
  })('');

  for (const rel of pages) {
    const file = path.join(ROOT, rel);
    const before = fs.readFileSync(file, 'utf8');
    const dir = path.posix.dirname(rel);
    const up = dir === '.' ? '' : '../'.repeat(dir.split('/').length);
    const fr = /<html lang="fr"/.test(before);
    const thanks = /thank-you/.test(rel);
    let h = before;

    // ---------- fonts and icon ----------
    h = h.replace(/[ \t]*<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>\r?\n/g, '');
    h = h.replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=Cairo[^>]*>|<!-- speed:font:start -->[\s\S]*?<!-- speed:font:end -->/, () => FONT(fr));
    h = h.replace(/(['"])Cairo\1, *sans-serif/g, (m, q) => `${q}Cairo${q}, ${q}Cairo Fallback${q}, sans-serif`);
    if (!/<!-- speed:icon -->/.test(h)) h = h.replace(/(<meta name="viewport"[^>]*>)/, (m) => m + '\n    ' + ICON);

    // ---------- trackers ----------
    if (!thanks) {
      h = h.replace(/(?<!prumyslLater\(function\(\)\{)s\.parentNode\.insertBefore\(t,s\)/g, 'prumyslLater(function(){s.parentNode.insertBefore(t,s)})')
        .replace(/(?<!prumyslLater\(function\(\)\{)e\.parentNode\.insertBefore\(n,e\)/g, 'prumyslLater(function(){e.parentNode.insertBefore(n,e)})')
        .replace(/<script src="([^"]*google-ads-(?:config|init)\.js)"><\/script>/g, '<script src="$1" defer></script>');
      if (/prumyslLater|google-ads-init/.test(h) && !h.includes('w.prumyslLater=')) h = h.replace(/(<meta name="viewport"[^>]*>)/, (m) => m + '\n    ' + LATER);
    }

    // ---------- animation ----------
    h = h.replace(/[ \t]*<script src="(?:https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[^"]*|[^"]*gsap-hero\.js)"[^>]*><\/script>\r?\n/g, '');

    // ---------- videos ----------
    h = h.replace(/<iframe\b[^>]*youtube-nocookie\.com\/embed\/([\w-]+)[^>]*>\s*<\/iframe>/g, (m, id) => {
      if (!fs.existsSync(path.join(ROOT, 'thumbs/yt', id + '.webp'))) { console.log('  ! no picture for the video ' + id + ': put one in thumbs/yt/' + id + '.webp to make the page faster'); return m; }
      const title = (m.match(/title="([^"]*)"/) || [, 'Prumysl'])[1];
      return `<button type="button" class="yt-play" data-yt="${id}" aria-label="▶ ${title}" onclick="var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/${id}?autoplay=1&amp;playsinline=1&amp;rel=0';f.title='Prumysl';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';this.replaceWith(f)" style="position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:#111;cursor:pointer"><img src="${up}thumbs/yt/${id}.webp" alt="" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;opacity:1"><svg viewBox="0 0 68 48" width="68" height="48" aria-hidden="true" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)"><rect width="68" height="48" rx="13" fill="#e00"/><path d="M27 14l18 10-18 10z" fill="#fff"/></svg></button>`;
    });

    // ---------- photos ----------
    // no separate preload: it would load the big photo on top of the small one (the main photo already has fetchpriority)
    h = h.replace(/[ \t]*<link rel="preload"[^>]*as="image"[^>]*>\r?\n/g, '');
    // the real shape of the logo (282 × 100), so the page does not move when it arrives
    h = h.replace(/(<img\b[^>]*logo\.svg"[^>]*?) width="(\d+)" height="\d+"/g, (m, a, w) => `${a} width="${w}" height="${Math.round(w / 2.82)}"`);
    h = h.replace(/<source media="\(max-width: 767px\)"[^>]*srcset="([^"\s,]+)[^>]*>/g, (m, src) => {
      const at = path.posix.normalize(path.posix.join(dir, decodeURI(src)));
      const c = copies(Object.keys(small).find((k) => small[k].files.some((f) => f[0] === at)) || at);
      return c ? `<source media="(max-width: 767px)" width="${c.width}" height="${c.height}" srcset="${c.files.map(([f, w]) => `${up}${f} ${w}w`).join(', ')}" sizes="94vw">` : m;
    });
    h = h.replace(/<img\b[^>]*>/g, (tag) => {
      const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1];
      if (!src || /^(https?:|data:)/.test(src) || /\/?thumbs\//.test(src)) return tag;
      let t = tag.replace(/ srcset="[^"]*thumbs\/[^"]*"/, '').replace(/ sizes="[^"]*"/, '');
      const hero = /width="900"|fetchpriority="high"/.test(t) && dir !== '.' && !/^(fr|MMPM)$/.test(dir);
      const photo = /\.(jpe?g|png|webp)$/i.test(src) && !/whatsapp/.test(src);
      if (/class="footer-logo"/.test(t) && !/\bwidth=/.test(t)) t = t.replace('>', ' width="120" height="43">');
      if (!photo || thanks) return t;
      if (!hero) {
        t = t.replace(/ fetchpriority="[^"]*"/, '');
        if (!/loading=/.test(t)) t = t.replace('>', ' loading="lazy">');
        if (!/decoding=/.test(t)) t = t.replace('>', ' decoding="async">');
      }
      const c = copies(path.posix.normalize(path.posix.join(dir, decodeURI(src))));
      // main photo: its real shape, so its place is kept while it loads
      if (c && hero) t = t.replace(/ width="\d+"/, ` width="${c.width}"`).replace(/ height="\d+"/, ` height="${c.height}"`);
      // a photo that the page swaps by itself keeps its single address
      if (!c || /\sid=|data-fallback/.test(t)) return t;
      const sizes = hero ? '(min-width: 1024px) 706px, 94vw' : /width="(300|400)"/.test(t) ? '(min-width: 768px) 400px, 46vw' : '(min-width: 768px) 400px, 46vw';
      return t.replace(/(\ssrc="[^"]+")/, (m) => `${m} srcset="${c.files.map(([f, w]) => `${up}${f} ${w}w`).join(', ')}" sizes="${sizes}"`);
    });
    if (h !== before) fs.writeFileSync(file, h);
  }
  if (stale.size) console.log('  ! no small copy for ' + stale.size + ' photo(s), run: python scripts/thumbs.py  (' + [...stale].slice(0, 4).join(', ') + ')');
  return pages.length;
}
