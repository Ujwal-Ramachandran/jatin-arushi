from lib import *
import math
# --- cities from harbour.png (native alpha) ---
h = alpha_clean(load('art/harbour.png'), .08, .98)
van = trim(h.crop((0, 0, 790, 887))); sin = trim(h.crop((790, 0, 1774, 887)))
save(van, 'props/vancouver', 'prop', 'art/harbour.png left', 'crop', 1, 'native resolution, alpha from source')
save(sin, 'props/singapore', 'prop', 'art/harbour.png right', 'crop', 1, 'native resolution, alpha from source')
# --- keyed cell helpers (reuse bg.py logic) ---
land = load('art/land.png').convert('RGB')
cell = lambda i: land.crop((i % 2 * 630 + 4, i // 2 * 415 + 6, i % 2 * 630 + 626, i // 2 * 415 + 410))
def key(im, tol=26):
    a = np.asarray(im, np.int16); paper = np.median(a[:6, 150:450].reshape(-1, 3), axis=0)
    m = Image.fromarray(((np.abs(a - paper).max(axis=2) < tol) * 255).astype(np.uint8), 'L')
    for x in range(0, m.width, 4):
        for y in (0, 3):
            if m.getpixel((x, y)) == 255: ImageDraw.floodfill(m, (x, y), 128)
    al = Image.fromarray(np.where(np.asarray(m) == 128, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    o = im.convert('RGBA'); o.putalpha(al); return o
d = key(cell(2)).crop((100, 0, 530, 330)); d = trim(d)
# lower part of the temple frame includes lawn; cut to temple body
d = d.crop((0, 0, d.width, int(d.height * .82)))
f = 3.0; save(up(d, (round(d.width * f), round(d.height * f))), 'props/delhi-skyline', 'prop', 'art/land.png cell 2 (sky keyed)', 'lanczos', f, 'stand-in: 430px temple upscaled 3x')
# --- other props from existing crops (1:1 or mild upscale) ---
cp = lambda src, rel, note, f=1.0, source=None: save(up(load(src), (round(load(src).width * f), round(load(src).height * f))) if f != 1 else load(src), rel, 'prop', source or src, 'crop' if f == 1 else 'lanczos', f, note)
cp('public/rail.webp', 'props/delhi-railing', 'rails.png railing crop', 1.5)
cp('public/g2.webp', 'props/delhi-bench', 'garden.png bench', 1.5)
cp('public/g4.webp', 'props/haldi-cage', 'garden.png birdcage with garland', 1.5)
cp('public/flowers.webp', 'props/haldi-garland', 'stand-in: marigold strip from rails.png (no true garland art)', 1.5)
cp('public/lights.webp', 'props/sangeet-lights', 'rails.png bulb string', 1.5)
cp('public/g5.webp', 'props/shaadi-diya', 'garden.png brass lamp', 2.0)
cp('public/branch.webp', 'props/blessings-branch', 'rails.png blossom branch', 1.5)
# glow (procedural)
N = 512; yy, xx = np.mgrid[0:N, 0:N]; r = np.hypot(xx - N / 2, yy - N / 2) / (N / 2)
a = np.clip(1 - r, 0, 1) ** 2.2; g = np.zeros((N, N, 4), np.uint8); g[..., 0] = 255; g[..., 1] = 214; g[..., 2] = 120; g[..., 3] = (a * 255).astype(np.uint8)
save(Image.fromarray(g, 'RGBA'), 'props/sangeet-glow', 'prop', 'procedural', 'procedural', 1, 'warm radial glow')
# flame (procedural teardrop)
W, H = 192, 288; yy, xx = np.mgrid[0:H, 0:W]; x = (xx - W / 2) / (W / 2); y = (yy - H * .15) / (H * .85)
yc = np.clip(y, 0, 1); wdt = yc ** .9 * np.sqrt(np.clip(1 - yc ** 6, 0, 1)); m = (np.abs(x) < wdt * .8) & (y > 0) & (y < 1)
core = np.clip(1 - np.abs(x) / np.maximum(wdt * .8, .01), 0, 1)
fl = np.zeros((H, W, 4), np.float32); t = np.clip(y, 0, 1)
fl[..., 0] = 255; fl[..., 1] = 150 + 90 * core * (t) ; fl[..., 2] = 40 + 130 * core ** 2 * t; fl[..., 3] = m * 255 * np.clip(core * 1.6 + .2, 0, 1)
im = Image.fromarray(fl.astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(2.5))
save(im, 'props/shaadi-flame', 'prop', 'procedural', 'procedural', 1, 'teardrop flame')
# emblem: palm cluster from blessings cell
e = cell(5).crop((40, 150, 330, 300)).convert('RGBA'); a_ = np.asarray(e, np.int16); pp = np.array([248, 238, 224]); al_ = np.clip((np.abs(a_[..., :3] - pp).max(axis=2) - 14) * 12, 0, 255).astype(np.uint8); e.putalpha(Image.fromarray(al_).filter(ImageFilter.GaussianBlur(.8))); e = trim(e)
save(up(e, (e.width * 3, e.height * 3)), 'props/blessings-emblem', 'prop', 'art/land.png cell 5 palms/trees (sky keyed)', 'lanczos', 3, 'stand-in: trees & palms band; real emblem art needed')
# shared foliage sweep
g0 = load('public/g0.webp'); g0 = up(g0, (g0.width * 2, g0.height * 2))
save(g0, 'props/foliage-left', 'prop', 'public/g0.webp', 'lanczos', 2, 'bougainvillea sweep; top-left')
save(g0.transpose(Image.FLIP_LEFT_RIGHT), 'props/foliage-right', 'prop', 'public/g0.webp mirrored', 'lanczos', 2, 'mirrored sweep; top-right')
# --- FX 128x128 ---
rng = np.random.default_rng(11)
def petal(col, edge, ratio=.55, rot=0, name='x', n=4):
    S = 512; im = Image.new('RGBA', (S, S)); dr = ImageDraw.Draw(im)
    pts = [(S / 2 + S * .42 * math.cos(t) , S / 2 + S * .42 * ratio * math.sin(t) * (1 if math.cos(t) < 0 else 1 - .25 * math.cos(t))) for t in np.linspace(0, 2 * math.pi, 60)]
    dr.polygon(pts, fill=col + (255,), outline=edge + (255,)); dr.line(pts + [pts[0]], fill=edge + (255,), width=5)
    dr.line([(S * .15, S / 2), (S * .65, S / 2)], fill=edge + (120,), width=3)
    im = im.rotate(rot, resample=Image.BICUBIC); return im.resize((128, 128), Image.LANCZOS)
def flower(col, col2, petals, r1, rot=0):
    S = 512; im = Image.new('RGBA', (S, S)); dr = ImageDraw.Draw(im)
    for k in range(petals):
        a = rot + k * 2 * math.pi / petals; cx = S / 2 + math.cos(a) * S * r1; cy = S / 2 + math.sin(a) * S * r1; R = S * (.2 if petals > 8 else .24)
        dr.ellipse((cx - R, cy - R, cx + R, cy + R), fill=col + (255,), outline=col2 + (255,), width=4)
    R = S * .16; dr.ellipse((S / 2 - R, S / 2 - R, S / 2 + R, S / 2 + R), fill=col2 + (255,))
    return im.filter(ImageFilter.GaussianBlur(1.2)).resize((128, 128), Image.LANCZOS)
save(flower((250, 168, 28), (214, 110, 10), 12, .22), 'fx/marigold', 'fx', 'procedural', 'procedural', 1, 'simple painted-look marigold')
save(flower((236, 120, 150), (176, 60, 92), 7, .22, .3), 'fx/rose', 'fx', 'procedural', 'procedural', 1, 'simple rose')
save(petal((255, 250, 242), (214, 206, 190)), 'fx/petal-white', 'fx', 'procedural', 'procedural', 1, 'white petal')
S = 256; im = Image.new('RGBA', (S, S)); dr = ImageDraw.Draw(im)
dr.polygon([(S / 2, 8), (S / 2 + 20, S / 2 - 20), (S - 8, S / 2), (S / 2 + 20, S / 2 + 20), (S / 2, S - 8), (S / 2 - 20, S / 2 + 20), (8, S / 2), (S / 2 - 20, S / 2 - 20)], fill=(255, 236, 160, 255))
im = im.filter(ImageFilter.GaussianBlur(3)); glow = Image.new('RGBA', (S, S)); ga = np.clip(1 - np.hypot(*np.mgrid[0:S, 0:S] - S / 2) / (S / 2), 0, 1) ** 2 * 150
glow.putalpha(Image.fromarray(ga.astype(np.uint8))); glow.paste((255, 214, 120), (0, 0, S, S), glow.getchannel('A')); glow.alpha_composite(im)
save(glow.resize((128, 128), Image.LANCZOS), 'fx/spark', 'fx', 'procedural', 'procedural', 1, 'four-point gold spark with glow')
# --- twoskies sky + clouds ---
cloud = load('public/cloud.webp')
for tag, size in (('desktop', (2880, 1620)), ('phone', (1290, 2800))):
    W, H = size; t = np.linspace(0, 1, H)[:, None, None]
    arr = np.array([150, 196, 226], np.float32) * (1 - t) + np.array([252, 238, 214], np.float32) * t
    arr = np.broadcast_to(arr, (H, W, 3)).copy(); rng = np.random.default_rng(5 + W)
    for sc_, amt in [(300, 5), (70, 3), (6, 1.4), (2, 1.5)]:
        n = rng.normal(0, amt, (H // sc_ + 2, W // sc_ + 2)).astype(np.float32); arr += np.asarray(Image.fromarray(n, 'F').resize((W, H), Image.BICUBIC))[..., None]
    save(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB').convert('RGBA'), f'bg/twoskies/sky-{tag}', 'layer', 'procedural', 'procedural', 1, 'stand-in painted sky wash: blue to warm ivory')
    cv = Image.new('RGBA', size); k = 0
    spots = [(.15, .15, 1.0), (.55, .08, 1.4), (.85, .22, 1.0), (.3, .45, 1.6), (.7, .5, 1.2), (.1, .7, 1.3), (.9, .75, 1.5), (.5, .85, 1.0)]
    for fx, fy, s in spots:
        sc = s * 1.15 if tag == 'desktop' else s * .8
        c = up(cloud, (round(cloud.width * sc), round(cloud.height * sc)))
        if k % 2: c = c.transpose(Image.FLIP_LEFT_RIGHT)
        x = int(fx * W - c.width / 2); y = int(fy * H - c.height / 2)
        cv.alpha_composite(c.crop((max(0, -x), max(0, -y), min(c.width, W - x), min(c.height, H - y))), (max(0, x), max(0, y))); k += 1
    save(cv, f'bg/twoskies/clouds-{tag}', 'layer', 'public/cloud.webp (art/bird.png cloud)', 'lanczos', 1.7 if tag == 'desktop' else 1.2, 'stand-in: one painted cloud repeated/flipped/scaled')
