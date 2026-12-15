from lib import *
import math
N = 2400; CMAX = math.radians(115); LON0, LAT0 = 60.0, 25.0
polys = {
 'na': [(-168,66),(-150,71),(-120,70),(-95,73),(-80,70),(-62,60),(-56,50),(-66,44),(-76,35),(-81,26),(-97,26),(-97,19),(-87,21),(-83,10),(-78,8),(-90,14),(-105,20),(-115,30),(-124,40),(-125,49),(-135,58),(-150,60),(-165,60)],
 'sa': [(-78,8),(-60,10),(-50,0),(-35,-6),(-40,-22),(-58,-38),(-65,-55),(-73,-50),(-72,-30),(-80,-5)],
 'eu': [(-10,36),(-9,43),(0,49),(10,55),(5,62),(15,69),(30,71),(60,70),(100,77),(140,72),(170,68),(180,65),(160,58),(142,52),(135,43),(127,38),(122,30),(120,22),(108,20),(106,10),(104,1),(100,3),(98,8),(98,16),(92,22),(87,21),(80,15),(77,8),(73,17),(70,22),(66,25),(57,25),(59,22),(52,16),(43,12),(35,28),(34,31),(36,36),(27,37),(26,40),(20,40),(12,44),(3,43),(-2,37)],
 'af': [(-17,21),(-6,36),(10,37),(32,31),(35,28),(43,12),(51,12),(40,-5),(40,-15),(33,-28),(20,-35),(14,-22),(12,-5),(9,4),(-8,4),(-17,14)],
 'au': [(114,-22),(130,-12),(142,-11),(153,-26),(147,-38),(135,-35),(116,-35)],
 'sum': [(95,5),(106,-6),(103,-5),(98,2)], 'bor': [(109,2),(117,7),(119,1),(114,-4),(110,-3)],
 'jp': [(130,32),(141,40),(142,45),(138,37)], 'gl': [(-55,60),(-20,70),(-30,83),(-60,80)], 'uk': [(-6,50),(1,52),(-3,58),(-6,55)],
 'mad': [(44,-25),(50,-15),(49,-13),(43,-17)], 'nz': [(172,-34),(178,-38),(174,-41)],
}
mw, mh = 2880, 1440
m = Image.new('L', (mw, mh), 0); dr = ImageDraw.Draw(m)
tr = lambda lo, la: ((lo + 180) / 360 * mw, (90 - la) / 180 * mh)
for p in polys.values(): dr.polygon([tr(*q) for q in p], fill=255)
mm = np.asarray(m.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
rng = np.random.default_rng(7)
def noise(h, w, s):
    n = rng.normal(0, 1, (h // s + 2, w // s + 2)).astype(np.float32); return np.asarray(Image.fromarray(n, 'F').resize((w, h), Image.BICUBIC))
mm = mm + 0.2 * noise(mh, mw, 40) + 0.05 * noise(mh, mw, 10); land_map = (mm > 0.5).astype(np.float32)
# inverse azimuthal equidistant
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); x = (xx + .5 - N / 2) / (N / 2); y = -(yy + .5 - N / 2) / (N / 2)
rho = np.hypot(x, y); inside = rho <= 1
c = rho * CMAX; p0 = math.radians(LAT0); l0 = math.radians(LON0)
sc, cc = np.sin(c), np.cos(c); rs = np.where(rho > 0, rho, 1)
xr, yr = x / rs, y / rs
lat = np.arcsin(np.clip(cc * math.sin(p0) + yr * sc * math.cos(p0), -1, 1))
lon = l0 + np.arctan2(xr * sc, cc * math.cos(p0) - yr * sc * math.sin(p0))
u = ((np.degrees(lon) + 180) % 360) / 360 * mw; v = (90 - np.degrees(lat)) / 180 * mh
land = np.asarray(Image.fromarray(land_map).resize((mw, mh)))[np.clip(v.astype(int), 0, mh - 1), np.clip(u.astype(int), 0, mw - 1)]
land = np.asarray(Image.fromarray((land * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 255
# paint
def tex(s, a): return noise(N, N, s) * a
wash = tex(300, .5) + tex(60, .35) + tex(6, .18)
ocean_a = np.array([196, 222, 226], np.float32); ocean_b = np.array([112, 164, 184], np.float32)
t = np.clip(rho * .9 + wash * .15, 0, 1)[..., None]
ocean = ocean_a * (1 - t) + ocean_b * t
land_c = np.array([226, 222, 184], np.float32) * (1 - np.clip(.5 + wash * .5, 0, 1)[..., None] * .25) + np.array([132, 168, 120], np.float32) * np.clip(.5 + wash * .8, 0, 1)[..., None] * .55
img = ocean * (1 - land[..., None]) + land_c * land[..., None]
# coast line darker rim
edge = np.abs(np.asarray(Image.fromarray((land * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), np.float32) / 255 - .5)
img = img * (1 - np.clip(1 - edge * 5, 0, 1)[..., None] * .13)
# sphere shading: light upper-left, limb darkening
light = np.clip(1.0 - 0.33 * (np.hypot(x + .35, y - .35) - .2), .6, 1.1)
limb = 1 - .22 * np.clip(rho, 0, 1) ** 4
img = img * (light * limb)[..., None]
img += (tex(2, 3.5))[..., None]
# graticule faint
for deg in range(-90, 91, 30):
    img -= 6 * (np.abs(np.degrees(lat) - deg) < .35)[..., None]
    img -= 6 * (np.abs(((np.degrees(lon) - deg * 2 + 180) % 360) - 180) < .35)[..., None] * (deg % 60 == 0)
ring = ((rho > .985) & (rho <= 1)).astype(np.float32)
img = img * (1 - ring[..., None] * .5) + np.array([190, 160, 90], np.float32) * ring[..., None] * .5
alpha = np.clip((1 - rho) * N / 2, 0, 1)
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
# soft atmospheric halo lighter? keep clean; markers
pts = {}
for name, (lo, la) in dict(vancouver=(-123.1, 49.3), singapore=(103.8, 1.35), delhi=(77.2, 28.6)).items():
    ph, dl = math.radians(la), math.radians(lo) - l0
    cosc = math.sin(p0) * math.sin(ph) + math.cos(p0) * math.cos(ph) * math.cos(dl); cv_ = math.acos(max(-1, min(1, cosc)))
    az = math.atan2(math.sin(dl) * math.cos(ph), math.cos(p0) * math.sin(ph) - math.sin(p0) * math.cos(ph) * math.cos(dl))
    r = cv_ / CMAX; px = .5 + r * math.sin(az) / 2; py = .5 - r * math.cos(az) / 2; pts[name] = [round(px, 4), round(py, 4)]
    print(name, 'c=%.0f deg' % math.degrees(cv_), pts[name])
im_a = np.asarray(im).copy(); im_a[..., 3] = (alpha * 255).astype(np.uint8); im = Image.fromarray(im_a, 'RGBA')
dr = ImageDraw.Draw(im)
for k, (px, py) in pts.items():
    X, Y = px * N, py * N; col = (214, 84, 104, 255) if k != 'delhi' else (232, 160, 40, 255); r = 26 if k == 'delhi' else 20
    dr.ellipse((X - r - 6, Y - r - 6, X + r + 6, Y + r + 6), fill=(255, 250, 235, 230)); dr.ellipse((X - r, Y - r, X + r, Y + r), fill=col)
im = im.filter(ImageFilter.GaussianBlur(.6)) if False else im
json.dump(dict(vancouver=pts['vancouver'], singapore=pts['singapore'], delhi=pts['delhi'], note='normalized [x,y] in props/globe.webp (0..1, y down). Azimuthal-equidistant, centre 60E/25N, circle edge = 115 deg; Vancouver is at ~106 deg i.e. near the limb (orthographic would hide it).'), open(P('tools/art/globe-points.json'), 'w'), indent=1)
save(im, 'props/globe', 'prop', 'procedural', 'procedural', 1, 'painted-look procedural globe; azimuthal-equidistant, see tools/art/globe-points.json')
im.resize((800, 800)).save(os.environ['SP'] + '/globe.png')
