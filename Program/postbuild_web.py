# Melengkapi hasil `expo export -p web` jadi PWA: manifest, ikon, meta HP, dan file kompres siap host.
# Jalankan setelah export: python -I Program/postbuild_web.py
# Author : Zainul - Engineer PT. Elmecon Multikencana
import gzip, json, os, re, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
DIST = os.path.join(ROOT, 'dist')
if not os.path.isfile(os.path.join(DIST, 'index.html')):
    sys.exit('dist/index.html tidak ada — jalankan dulu: npx expo export -p web')

# ikon PWA dari ikon aplikasi
src = Image.open(os.path.join(ROOT, 'assets', 'icon.png')).convert('RGBA')
for n in (192, 512):
    src.resize((n, n), Image.LANCZOS).save(os.path.join(DIST, f'icon-{n}.png'), optimize=True)
src.resize((180, 180), Image.LANCZOS).convert('RGB').save(os.path.join(DIST, 'apple-touch-icon.png'), optimize=True)

manifest = {
    'name': 'Sel Rahasia — Lembur Bareng Hantu',
    'short_name': 'Sel Rahasia',
    'description': 'Game belajar Excel horor-komedi: 10 bab, 100 level. Author : Zainul - Engineer PT. Elmecon Multikencana',
    'lang': 'id',
    'start_url': '/',
    'scope': '/',
    'display': 'standalone',
    'orientation': 'portrait',
    'background_color': '#06090B',
    'theme_color': '#06090B',
    'icons': [
        {'src': '/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any maskable'},
        {'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any maskable'},
    ],
}
with open(os.path.join(DIST, 'manifest.webmanifest'), 'w', encoding='utf-8') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)

p = os.path.join(DIST, 'index.html')
html = open(p, encoding='utf-8').read()
html = html.replace('<meta httpEquiv="X-UA-Compatible" content="IE=edge" />', '')
html = html.replace(
    '<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />',
)
extra = (
    '<link rel="manifest" href="/manifest.webmanifest">\n'
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
    '<meta name="author" content="Zainul - Engineer PT. Elmecon Multikencana">\n'
    # cegah tarik-segarkan & sorot biru saat mengetuk di HP
    '<style>html,body{overscroll-behavior:none;background:#06090B;-webkit-tap-highlight-color:transparent}</style>\n'
)
if 'rel="manifest"' not in html:
    html = html.replace('</head>', extra + '</head>', 1)
open(p, 'w', encoding='utf-8').write(html)

# salinan .gz untuk host yang mendukung pre-compressed (Cloudflare/Netlify tetap kompres otomatis)
tot = 0
for dp, _, fs in os.walk(DIST):
    for fn in fs:
        fp = os.path.join(dp, fn)
        tot += os.path.getsize(fp)
js = [os.path.join(dp, f) for dp, _, fs in os.walk(DIST) for f in fs if f.endswith('.js')]
gz = sum(len(gzip.compress(open(f, 'rb').read(), 9)) for f in js)
print(f'ok · total dist {tot/1024:.0f} KB · JS gzip {gz/1024:.0f} KB')
