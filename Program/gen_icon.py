# Ikon "Sel Rahasia": sel spreadsheet putih berbingkai hijau berisi tanda tanya.
# Author : Zainul - Engineer PT. Elmecon Multikencana
import os
from PIL import Image, ImageDraw, ImageFont
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
def font(sz):
    for f in ['C:/Windows/Fonts/arialbd.ttf', 'C:/Windows/Fonts/segoeuib.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
def cell(img, box, txt, sz, fill=(255,255,255,255), ink=(16,124,65,255), border=(33,163,102,255), bw=28):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle(box, radius=40, fill=fill, outline=border, width=bw)
    f = font(sz); x0,y0,x1,y1 = box
    tb = d.textbbox((0,0), txt, font=f); w, h = tb[2]-tb[0], tb[3]-tb[1]
    d.text(((x0+x1-w)/2 - tb[0], (y0+y1-h)/2 - tb[1]), txt, font=f, fill=ink)
def grid(img, col, step=128, w=4):
    d = ImageDraw.Draw(img)
    for k in range(0, 1025, step):
        d.line([(k,0),(k,1024)], fill=col, width=w); d.line([(0,k),(1024,k)], fill=col, width=w)
# ikon penuh
im = Image.new('RGBA', (1024,1024), (14,23,18,255)); grid(im, (31,49,39,255))
cell(im, (232,282,792,742), 'S?', 330)
im.save(os.path.join(A,'icon.png'))
# adaptive foreground (zona aman ~66% tengah)
fg = Image.new('RGBA', (1024,1024), (0,0,0,0)); cell(fg, (322,352,702,672), 'S?', 220, bw=20)
fg.save(os.path.join(A,'android-icon-foreground.png'))
mono = Image.new('RGBA', (1024,1024), (0,0,0,0)); cell(mono, (322,352,702,672), 'S?', 220, fill=(0,0,0,0), ink=(255,255,255,255), border=(255,255,255,255), bw=20)
mono.save(os.path.join(A,'android-icon-monochrome.png'))
fav = im.resize((48,48), Image.LANCZOS); fav.save(os.path.join(A,'favicon.png'))
print('ok')
