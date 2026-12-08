import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter

W, H = 2560, 1440
yy, xx = np.mgrid[0:H, 0:W]

def radial(cx, cy, rad, color, strength):
    d = np.sqrt(((xx - cx) / (W * rad))**2 + ((yy - cy) / (H * rad))**2)
    a = np.clip(1 - d, 0, 1)**2 * strength
    return a[..., None] * np.array(color, float)

def band(angle, center, width, color, strength):
    ang = np.deg2rad(angle); v = xx * np.cos(ang) + yy * np.sin(ang)
    v = (v - v.min()) / (v.max() - v.min())
    g = np.exp(-((v - center)**2) / (2 * width**2)) * strength
    return g[..., None] * np.array(color, float)

def basegrad(tl, br):
    t = (xx / W * 0.4 + yy / H * 0.6)
    return (1 - t)[..., None] * np.array(tl, float) + t[..., None] * np.array(br, float)

def shards(img, seed):
    random.seed(seed)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    pts = [(W*0.10,H*0.16),(W*0.18,H*0.30),(W*0.07,H*0.44),(W*0.30,H*0.11),(W*0.40,H*0.56),(W*0.24,H*0.64),(W*0.14,H*0.52)]
    for (cx, cy) in pts:
        w = random.randint(40, 150); h = random.randint(9, 20); ang = random.uniform(-38, -14)
        rect = Image.new('RGBA', (w, h), (255, 46, 111, random.randint(55, 115)))
        rect = rect.rotate(ang, expand=True)
        ov.alpha_composite(rect, (int(cx), int(cy)))
    ov = ov.filter(ImageFilter.GaussianBlur(2))
    base = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
    base.alpha_composite(ov)
    return np.array(base.convert('RGB')).astype(float)

def finish(img, name):
    noise = np.random.rand(H, W, 1) * 255 * 0.02
    img = np.clip(img + noise, 0, 255).astype(np.uint8)
    Image.fromarray(img).convert('RGB').save(name, quality=86, optimize=True)
    print(name)

# メイン：電光ブルー＋右上の強いコバルトグロー＋マゼンタ破片
m = basegrad([16, 50, 116], [5, 13, 34])
m += radial(W*0.80, H*-0.05, 0.72, [40, 104, 200], 0.9)
m += radial(W*-0.05, H*1.12, 0.6, [12, 34, 82], 0.7)
m += band(115, 0.46, 0.006, [120, 210, 235], 0.12)
m = shards(m, 5)
finish(m, 'bg_main.jpg')

# コンテンツ：やや沈めて可読性確保、破片なし
c = basegrad([12, 40, 96], [5, 12, 32])
c += radial(W*1.05, H*0.5, 0.7, [26, 72, 150], 0.55)
c += radial(W*-0.1, H*1.1, 0.55, [10, 30, 72], 0.6)
c += band(115, 0.62, 0.005, [120, 210, 235], 0.08)
finish(c, 'bg_content.jpg')
