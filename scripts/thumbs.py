"""Prumysl: small copies of the photos for phones -> thumbs/<folder>/<photo>-480.webp and -800.webp

  python scripts/thumbs.py        (needs: pip install pillow)

Run it after you add or change a photo, then run  node scripts/build-products.mjs
The pages keep using the normal photo when there is no small copy.
"""
import hashlib, json, os, re, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {'admin', 'prumyslmarocadmin2026', 'products', 'thumbs', 'MMPM300', 'node_modules'}
LIST = os.path.join(ROOT, 'thumbs', 'list.json')
old = json.load(open(LIST)) if os.path.exists(LIST) else {}

def one(path):
    rel = os.path.relpath(path, ROOT).replace('\\', '/')
    data = open(path, 'rb').read()
    sha = hashlib.sha1(data).hexdigest()[:12]
    folder = os.path.dirname(rel).replace('/images', '').replace('images', 'home') or 'home'
    base = 'thumbs/%s/%s' % (folder, re.sub(r'[^\w.-]', '_', os.path.basename(rel)))
    if rel in old and old[rel]['sha'] == sha and 'height' in old[rel] and all(os.path.exists(os.path.join(ROOT, f)) for f, _ in old[rel]['files']):
        return rel, old[rel]
    try:
        im = Image.open(path)
        if getattr(im, 'n_frames', 1) > 1:
            return None
        im = ImageOps.exif_transpose(im)
    except Exception:
        return None
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    files = []
    for w in (480, 800):
        if (w == 480 and im.width <= 528) or (w == 800 and im.width <= 480 and files):
            continue
        ww = min(w, im.width)
        out = '%s-%d.webp' % (base, w)
        os.makedirs(os.path.dirname(os.path.join(ROOT, out)), exist_ok=True)
        im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS).save(os.path.join(ROOT, out), 'WEBP', quality=74, method=5)
        files.append([out, ww])
    return rel, {'sha': sha, 'width': im.width, 'height': im.height, 'files': files}

photos = [p for p in glob.glob(ROOT + '/images/*') + glob.glob(ROOT + '/*/images/*')
          if re.search(r'\.(jpe?g|png|webp)$', p, re.I) and os.path.relpath(p, ROOT).replace('\\', '/').split('/')[0] not in SKIP]
with ThreadPoolExecutor(6) as ex:
    done = dict(r for r in ex.map(one, photos) if r and r[1]['files'])
json.dump(dict(sorted(done.items())), open(LIST, 'w', newline='\n'), indent=0)
print(len(done), 'photos,', sum(os.path.getsize(os.path.join(ROOT, f)) for d in done.values() for f, _ in d['files']) // 1024, 'KB of small copies')
