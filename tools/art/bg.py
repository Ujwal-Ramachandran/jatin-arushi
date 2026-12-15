from lib import *
land = load('art/land.png').convert('RGB')
cells = [land.crop((i % 2 * 630 + 4, i // 2 * 415 + 6, i % 2 * 630 + 626, i // 2 * 415 + 410)) for i in range(6)]
D = (2880, 1620); PH = (1290, 2800)
SC = ['vancouver', 'singapore', 'delhi', 'haldi', 'shaadi', 'blessings']
def key_sky(im, tol=26):
    """Remove paper-coloured sky connected to the top edge -> RGBA (flood fill, soft edge)."""
    a = np.asarray(im, np.int16); paper = np.median(a[:6, 150:450].reshape(-1, 3), axis=0)
    m = (np.abs(a - paper).max(axis=2) < tol).astype(np.uint8) * 255
    mi = Image.fromarray(m, 'L')
    for x in range(0, mi.width, 6):
        if mi.getpixel((x, 0)) == 255: ImageDraw.floodfill(mi, (x, 0), 128)
    sky = (np.asarray(mi) == 128)
    al = Image.fromarray(np.where(sky, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert('RGBA'); out.putalpha(al); return out
def ramp(h, y0, y1):  # 0 above y0, 1 below y1
    r = np.clip((np.arange(h) - y0) / max(1, (y1 - y0)), 0, 1)
    return r
def mulalpha(im, vec):
    a = np.asarray(im.getchannel('A'), np.float32) * vec[:, None]; im = im.copy(); im.putalpha(Image.fromarray(a.astype(np.uint8))); return im
def place(im, size, scale, anchor_bottom=True, cx=None):
    """scale im, place on transparent canvas of `size`, bottom aligned, centred on source cx fraction."""
    s = up(im, (round(im.width * scale), round(im.height * scale)))
    cv = Image.new('RGBA', size)
    cxx = (cx if cx is not None else .5) * s.width
    x = int(size[0] / 2 - cxx); y = size[1] - s.height
    cv.alpha_composite(s.crop((max(0, -x), max(0, -y), min(s.width, size[0] - x), min(s.height, size[1] - y))), (max(0, x), max(0, y)))
    return cv
def sky(size, top, bot, seed, tag_fn=None):
    h, w = size[1], size[0]
    t = np.linspace(0, 1, h)[:, None, None]
    arr = np.array(top, np.float32) * (1 - t) + np.array(bot, np.float32) * t
    arr = np.broadcast_to(arr, (h, w, 3)).copy()
    # soft watercolor mottling
    rng = np.random.default_rng(seed)
    for sc, amt in [(240, 5), (60, 3), (6, 1.4), (2, 1.6)]:
        n = rng.normal(0, amt, (h // sc + 2, w // sc + 2)).astype(np.float32)
        arr += np.asarray(Image.fromarray(n, 'F').resize((w, h), Image.BICUBIC))[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
def foliage(size, variant, grade=None):
    g0 = load('public/g0.webp'); g1 = load('public/g1.webp')
    cv = Image.new('RGBA', size); W, H = size
    s0 = W / 2880 * 1.0
    def put(im, f, x, y, mirror=False):
        im = up(im, (round(im.width * f), round(im.height * f)))
        if mirror: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        cv.alpha_composite(im, (x, y))
    f0 = min(W, H * 1.2) / 2880 * 2.4 * (1 if W > H else 1.0) if False else (1.5 if W > H else 1.45)
    f1 = 1.15 if W > H else 1.1
    a = g0.width * f0
    put(g0, f0, -int(a * .08), -int(g0.height * f0 * .06), False)
    put(g0, f0 * (.85 if variant else 1), W - int(a * (.85 if variant else 1) * .92), -int(g0.height * f0 * .06), True)
    put(g1, f1, -int(g1.width * f1 * .25), H - int(g1.height * f1 * .82), variant == 0)
    put(g1, f1 * .9, W - int(g1.width * f1 * .9 * .75), H - int(g1.height * f1 * .9 * .82), variant != 0)
    if grade: cv = grade(cv)
    return cv
def grade_dusk(im, k=(0.45, 0.5, 0.85), lift=0):
    a = np.asarray(im, np.float32).copy(); a[..., :3] = a[..., :3] * np.array(k) + lift
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
def build(scene, cell, skyspec, grade=None, fvar=0, sky_extra=None):
    K = key_sky(cell); h = K.height
    if grade: K = grade_dusk(K, (grade[0], grade[1], grade[2]), grade[3])
    far_v = 1 - ramp(h, h * .62, h * .80); mid_v = ramp(h, h * .52, h * .66)
    far = mulalpha(K, far_v); mid = mulalpha(K, mid_v)
    for tag, size in (('desktop', D), ('phone', PH)):
        if size == D:
            s = 2880 / 622; cx = .5; farl = place(far, size, s); midl = place(mid, size, s)
        else:
            s = 1290 / 385; cx = .5; crop = lambda im: im.crop((118, 0, 503, im.height))
            farl = place(crop(far), size, s); midl = place(crop(mid), size, s)
        # extend mid downwards so the bottom edge is solid on phone (ground continues)
        sk = sky(size, *skyspec(size) if callable(skyspec) else skyspec, seed=sum(map(ord, scene)) + (size == PH))
        if sky_extra: sk = sky_extra(sk, size)
        save(sk, f'bg/{scene}/sky-{tag}', 'layer', 'procedural paper wash', 'procedural', 1, 'stand-in painted sky/paper (procedural gradient + grain)')
        save(farl, f'bg/{scene}/far-{tag}', 'layer', f'art/land.png cell {cell_i[scene]} (sky keyed out)', 'lanczos', s, 'stand-in: 622x404 painting upscaled; mark for replacement')
        save(midl, f'bg/{scene}/mid-{tag}', 'layer', f'art/land.png cell {cell_i[scene]} lower band', 'lanczos', s, 'stand-in: lower band of same painting (feathered top)')
        fg = foliage(size, fvar, (lambda im: grade_dusk(im, grade[:3], grade[3])) if grade else None)
        save(fg, f'bg/{scene}/fg-{tag}', 'layer', 'public/g0.webp,g1.webp foliage mirrored', 'lanczos', 1.5 if size == D else 1.45, 'stand-in: foliage frame, transparent centre')
cell_i = dict(delhi=2, haldi=3, shaadi=4, blessings=5, sangeet=3)
paper = lambda size: ((250, 240, 224), (246, 232, 212))
build('delhi', cells[2], lambda s: ((248, 236, 222), (243, 232, 212)), fvar=0)
build('haldi', cells[3], lambda s: ((252, 238, 196), (250, 232, 190)), fvar=1)
build('shaadi', cells[4], lambda s: ((250, 238, 218), (246, 232, 208)), fvar=0)
build('blessings', cells[5], lambda s: ((250, 244, 232), (246, 238, 224)), fvar=1)
dusk = lambda im: grade_dusk(im, (0.42, 0.45, 0.78), 6)
build('sangeet', cells[3], lambda s: ((26, 30, 78), (96, 56, 108)), grade=(0.42, 0.45, 0.78, 6), fvar=0)
# fix sangeet grade call (build passes tuple)
