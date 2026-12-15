# Builds public/assets/manifest.json from tools/art/manifest-entries.json and checks every path in docs/build-plan.md.
import json, os
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); A = R + '/public/assets/'
ent = json.load(open(R + '/tools/art/manifest-entries.json'))
exp = {}
for s, ls in dict(twoskies='sky clouds', delhi='sky far mid fg', haldi='sky far mid fg', sangeet='sky far mid fg', shaadi='sky far mid fg', blessings='sky far mid fg').items():
    for l in ls.split():
        exp[f'bg/{s}/{l}-desktop'] = (2880, 1620); exp[f'bg/{s}/{l}-phone'] = (1290, 2800)
for p in 'globe vancouver singapore delhi-skyline delhi-railing delhi-bench haldi-cage haldi-garland sangeet-lights sangeet-glow shaadi-diya shaadi-flame blessings-emblem blessings-branch foliage-left foliage-right'.split(): exp['props/' + p] = None
for n in ['flap-0', 'flap-1', 'flap-2', 'flap-3', 'glide', 'perch']: exp['doves/' + n] = (512, 512)
for i in range(6): exp[f'chars/delhi/pair-{i}'] = exp[f'chars/haldi/pair-{i}'] = exp[f'chars/sangeet/arushi-{i}'] = exp[f'chars/shaadi/arushi-{i}'] = None
exp['chars/haldi/turmeric'] = None
for i in range(4): exp[f'chars/sangeet/jatin-{i}'] = exp[f'chars/shaadi/jatin-{i}'] = None
for f in 'marigold rose spark petal-white'.split(): exp['fx/' + f] = (128, 128)
bad = 0; tot = 0
for k, sz in exp.items():
    p = A + k + '.webp'
    if not os.path.exists(p): print('MISSING', k); bad += 1; continue
    im = Image.open(p); tot += os.path.getsize(p)
    if sz and im.size != sz: print('SIZE', k, im.size, sz); bad += 1
    if k not in ent: print('NO MANIFEST', k); bad += 1
# same-canvas checks per action
import collections
g = collections.defaultdict(set)
for k in exp:
    if k.startswith(('chars/', 'doves/')): g[k.rsplit('-', 1)[0] if k[-1].isdigit() else k].add(Image.open(A + k + '.webp').size)
for k, v in g.items():
    if len(v) > 1 and not k.endswith(('turmeric', 'glide', 'perch')) and not k.startswith('doves/glide'): print('CANVAS MISMATCH', k, v); bad += 1
man = [ent[k] for k in exp if k in ent]
json.dump(man, open(A + 'manifest.json', 'w'), indent=1)
print('files', len(exp), 'bad', bad, 'bytes MB %.1f' % (tot / 1e6)); print('worst upscales:', sorted(((e['upscale'], e['path']) for e in man), reverse=True)[:8])
