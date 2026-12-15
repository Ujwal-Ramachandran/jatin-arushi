# Flag frames that barely differ from the previous one (no visible motion). Usage: python -I tools/verify/motion.py docs/verify/390/frames
import sys, glob, numpy as np
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + "/*.jpg"))
prev, still = None, []
for f in fs:
    a = np.asarray(Image.open(f).convert("L").resize((195, 422)), dtype=np.float32)
    if prev is not None:
        d = np.mean(np.abs(a - prev) > 6) * 100  # % of pixels visibly changed
        if d < 0.5: still.append((f.split("\\")[-1].split("/")[-1], round(d, 2)))
    prev = a
print(f"{len(fs)} frames, {len(still)} near-static:", still)
