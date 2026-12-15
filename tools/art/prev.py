import sys
from lib import *
def comp(scene, tag):
    im = None
    for l in ['sky', 'far', 'mid', 'fg']:
        x = Image.open(P(f'public/assets/bg/{scene}/{l}-{tag}.webp')).convert('RGBA')
        im = x if im is None else (im.alpha_composite(x) or im)
    return im.convert('RGB')
SP = sys.argv[1]
ims = [comp(s, 'desktop').resize((960, 540)) for s in ['delhi', 'haldi', 'sangeet', 'shaadi', 'blessings']]
sheet = Image.new('RGB', (1920, 1620))
for i, m in enumerate(ims): sheet.paste(m, (i % 2 * 960, i // 2 * 540))
ph = [comp(s, 'phone').resize((258, 560)) for s in ['delhi', 'haldi', 'sangeet', 'shaadi', 'blessings']]
for i, m in enumerate(ph): sheet.paste(m, (960 + 258 * i // 1 if False else 1 * 0 + (i * 258) % 1290 + 0, 1080)) if False else None
sheet.save(SP + '/bgprev.png')
ps = Image.new('RGB', (258 * 5, 560))
for i, m in enumerate(ph): ps.paste(m, (i * 258, 0))
ps.save(SP + '/phprev.png')
