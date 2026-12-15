from lib import *
def canvas_set(frames, target_h, names, folder, source, note, pad=40, notes=None):
    """frames: RGBA images (original res). Shared scale so tallest = target_h; bottom/centre aligned on one canvas."""
    f = target_h / max(im.height for im in frames)
    sc = [up(im, (round(im.width * f), round(im.height * f))) for im in frames]
    W = max(i.width for i in sc) + 2 * pad; H = max(i.height for i in sc) + 2 * pad
    for i, (im, n) in enumerate(zip(sc, names)):
        cv = Image.new('RGBA', (W, H)); cv.alpha_composite(im, ((W - im.width) // 2, H - pad - im.height))
        save(cv, f'chars/{folder}/{n}', 'char', source, 'crop' if not notes else 'composite', f, (notes[i] if notes else note))
    print(folder, 'canvas', W, H, 'upscale', round(f, 2))
w = lambda n: load(f'public/{n}.webp')
# sangeet
canvas_set([w('d0'), w('d0'), w('d1'), w('d1')], 1400, [f'jatin-{i}' for i in range(4)], 'sangeet', 'art/dance.png cells 0-1', 'stand-in: 2 painted poses reused (arms-out, arms-up)')
canvas_set([w(f'd{i}') for i in range(2, 8)], 1400, [f'arushi-{i}' for i in range(6)], 'sangeet', 'art/dance.png cells 2-7', 'spin front,3/4,profile,back,3/4,front (native 6 poses)')
# shaadi
canvas_set([w(n) for n in ['w3', 'w4', 'w5', 'w4', 'w3', 'w4']], 1400, [f'arushi-{i}' for i in range(6)], 'shaadi', 'art/wed.png cells 3-5', 'stand-in: 3 poses reused as walk cycle')
canvas_set([w('w0'), w('w1'), w('w2'), w('w2')], 1400, [f'jatin-{i}' for i in range(4)], 'shaadi', 'art/wed.png cells 0-2', 'stand-in: front, turn, namaste (last reused)')
# haldi
canvas_set([w('p1'), w('p1'), w('p2'), w('p2'), w('p2'), w('p1')], 1500, [f'pair-{i}' for i in range(6)], 'haldi', 'art/pair.png rows 1-2', 'stand-in: 2 painted poses (seated, dab) reused')
# delhi: p0 + rotated lean part
p0 = w('p0'); lean = load('art/parts/lean.png'); piv = (0.58 * 682, 0.66 * 484)
fr = []
for a in [0, -1.2, -2.5, -3.2, -4, -3]:
    im = p0.copy()
    if a:
        r = lean.rotate(-a * -1 * 1 if False else a, resample=Image.BICUBIC, center=piv); im.alpha_composite(r)
    fr.append(im)
canvas_set(fr, 1500, [f'pair-{i}' for i in range(6)], 'delhi', 'art/pair.png row 0 + art/parts/lean.png', '', notes=[f'her upper body rotated {a} deg about hip over base pose' for a in [0, -1.2, -2.5, -3.2, -4, -3]])
# turmeric smudge
yy, xx = np.mgrid[0:256, 0:256]; r = np.hypot(xx - 128, yy - 128) / 120
rng = np.random.default_rng(3); n = np.asarray(Image.fromarray(rng.random((16, 16)).astype(np.float32), 'F').resize((256, 256), Image.BICUBIC))
a = np.clip(1 - r + (n - .5) * .5, 0, 1) ** 1.3
im = np.zeros((256, 256, 4), np.uint8); im[..., 0] = 244; im[..., 1] = 190; im[..., 2] = 30; im[..., 3] = (a * 230).astype(np.uint8)
save(Image.fromarray(im, 'RGBA'), 'chars/haldi/turmeric', 'char', 'procedural', 'procedural', 1, 'soft yellow smudge')
