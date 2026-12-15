import json, os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'assets')
MAN = os.path.join(ROOT, 'tools', 'art', 'manifest-entries.json')
entries = {}
def P(*a): return os.path.join(ROOT, *a)
def load(p): return Image.open(P(p)).convert('RGBA')
def sharpen(im, pct=60):
    if im.mode == 'RGBA':
        a = im.getchannel('A'); c = im.convert('RGB').filter(ImageFilter.UnsharpMask(1.5, pct, 2)); c.putalpha(a); return c
    return im.filter(ImageFilter.UnsharpMask(1.5, pct, 2))
def up(im, size, sh=True):
    r = im.resize(size, Image.LANCZOS)
    return sharpen(r) if sh else r
def alpha_clean(im, lo=0.09, hi=0.95):
    a = np.asarray(im.getchannel('A'), np.float32) / 255
    a = np.clip((a - lo) / (hi - lo), 0, 1)
    im = im.copy(); im.putalpha(Image.fromarray((a * 255).astype(np.uint8))); return im
def trim(im, pad=0):
    b = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    im = im.crop(b)
    if pad:
        c = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad)); c.paste(im, (pad, pad)); im = c
    return im
def grain(arr, amt=5, seed=1, scale=1):
    rng = np.random.default_rng(seed)
    h, w = arr.shape[:2]
    n = rng.normal(0, amt, (h // scale + 1, w // scale + 1)).astype(np.float32)
    n = np.asarray(Image.fromarray(n, 'F').resize((w, h), Image.BICUBIC)) if scale > 1 else n[:h, :w]
    return arr + n[..., None]
def save(im, rel, kind, source, method, upf=1, note='', q=82):
    p = os.path.join(OUT, rel + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, 'WEBP', quality=q, method=4)
    entries[rel] = dict(path='assets/' + rel + '.webp', width=im.width, height=im.height, kind=kind, standin=True,
                        source=source, method=method, upscale=round(upf, 2), note=note)
    # merge into json on every save so scripts can run independently
    d = json.load(open(MAN)) if os.path.exists(MAN) else {}
    d[rel] = entries[rel]; json.dump(d, open(MAN, 'w'), indent=1)
def paste_c(canvas, im, cx, cy):
    canvas.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2))) if (cx - im.width/2 >= 0 and cy - im.height/2 >= 0) else canvas.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)
