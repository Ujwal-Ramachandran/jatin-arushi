from lib import *
import math
bird = load('art/bird.png')
body = alpha_clean(bird.crop((0, 0, 640, 640))); wing = alpha_clean(bird.crop((644, 0, 1254, 640)))
perch = alpha_clean(bird.crop((0, 644, 600, 1254)))
bb = body.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); body = body.crop(bb)
wb = wing.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); wing = wing.crop(wb)
print('body', body.size, 'wing', wing.size)
# wing root = lowest-left opaque point; tip = farthest point from root
a = np.asarray(wing.getchannel('A')) > 100
ys, xs = np.nonzero(a)
i = np.argmax(ys - xs * 0.3)  # bottom-left
rx, ry = xs[i], ys[i]
d = (xs - rx) ** 2 + (ys - ry) ** 2; j = np.argmax(d); tx, ty = xs[j], ys[j]
tipang = math.degrees(math.atan2(-(ty - ry), tx - rx)); print('root', rx, ry, 'tip', tx, ty, 'tipang', tipang)
S = 0.58           # body px scale (source->512 canvas)
BW = int(body.width * S); BH = int(body.height * S)
bodyS = body.resize((BW, BH), Image.LANCZOS)
SHx, SHy = 0.50, 0.42   # shoulder on body (fraction of body bbox)
def wing_rot(w, target, scale, tint=None):
    # rotate wing about its root so tip points at `target` degrees; returns image and root position inside it
    ws = w.resize((int(w.width * scale), int(w.height * scale)), Image.LANCZOS)
    r = (rx * scale, ry * scale)
    big = Image.new('RGBA', (ws.width * 5, ws.height * 5)); off = (ws.width * 2, ws.height * 2)
    big.paste(ws, off)
    c = (off[0] + r[0], off[1] + r[1])
    rot = big.rotate(target - tipang, resample=Image.BICUBIC, center=c)
    if tint is not None:
        arr = np.asarray(rot, np.float32); arr[..., :3] = arr[..., :3] * tint; rot = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    return rot, c
def frame(near_ang, far_ang, ws=0.34):
    cv = Image.new('RGBA', (1024, 1024))   # 2x supersampled canvas; downscaled at the end
    bx, by = 512 - BW, 512 - BH  # body at 2x = double size
    b2 = body.resize((BW * 2, BH * 2), Image.LANCZOS)
    bpos = (512 - b2.width // 2, 512 - b2.height // 2)
    sh = (bpos[0] + b2.width * SHx, bpos[1] + b2.height * SHy)
    fw, fc = wing_rot(wing, far_ang, ws * 2 * S / 0.58 * 0.95, tint=np.array([.82, .88, .98]))
    cv.alpha_composite(fw, (int(sh[0] - fc[0] + 14), int(sh[1] - fc[1] - 6)))
    cv.alpha_composite(b2, bpos)
    nw, nc = wing_rot(wing, near_ang, ws * 2 * S / 0.58)
    cv.alpha_composite(nw, (int(sh[0] - nc[0]), int(sh[1] - nc[1])))
    return cv.resize((512, 512), Image.LANCZOS)
ang = dict(up=(100, 115), mu=(125, 140), md=(158, 168), down=(200, 208))
for k, name in enumerate(['up', 'mu', 'md', 'down']):
    im = frame(*ang[name]); save(im, f'doves/flap-{k}', 'dove', 'art/bird.png (body+wing)', 'composite', 1, f'wing rotated about shoulder, {name}')
save(frame(145, 155), 'doves/glide', 'dove', 'art/bird.png (body+wing)', 'composite', 1, 'wings spread level')
pb = perch.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); pr = perch.crop(pb)
pr = pr.resize((int(pr.width * 0.72), int(pr.height * 0.72)), Image.LANCZOS)
cv = Image.new('RGBA', (512, 512)); cv.alpha_composite(pr, (256 - pr.width // 2, 256 - pr.height // 2))
save(cv, 'doves/perch', 'dove', 'art/bird.png (perched dove)', 'composite', 1, 'anchor = bbox centre; feet near y~%d' % (256 + pr.height // 2))
# preview strip
S2 = Image.new('RGBA', (512 * 6, 512), (150, 170, 200, 255))
for k, n in enumerate(['flap-0', 'flap-1', 'flap-2', 'flap-3', 'glide', 'perch']):
    im = Image.open(P('public/assets/doves', n + '.webp')).convert('RGBA'); S2.alpha_composite(im, (k * 512, 0))
S2.convert('RGB').resize((1536, 256)).save(os.environ.get('SP', '.') + '/doves.png')
