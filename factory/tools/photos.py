#!/usr/bin/env python3
"""See every photo of a site in ONE picture, before designing with any of them.
  python3 factory/tools/photos.py <slug> <list.txt>     list.txt: one image URL or local path per line
Saves full-size copies to /tmp/photos/<slug>/ (never committed; the live page keeps its own source), prints native sizes,
and writes /tmp/shots/<slug>/photos.jpg: one numbered contact sheet. Read that single file."""
import sys, os, io, json, urllib.request, urllib.error
from PIL import Image, ImageDraw, ImageOps
slug, lst = sys.argv[1], sys.argv[2]
cache = f'/tmp/photos/{slug}'; shots = f'/tmp/shots/{slug}'; os.makedirs(cache, exist_ok=True); os.makedirs(shots, exist_ok=True)
idx, rows, blocked = {}, [], set()
for n, u in enumerate([l.strip() for l in open(lst) if l.strip() and not l.startswith('#')], 1):
    try:
        data = open(u, 'rb').read() if os.path.exists(u) else urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read()
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert('RGB')
    except Exception as e:
        host = u.split('/')[2] if '://' in u else u
        if '403' in str(e) or 'Tunnel' in str(e): blocked.add(host)
        print(f'{n:>2} FAILED {str(e)[:60]}  {u[:90]}'); continue
    f = f'{cache}/{n}.jpg'; im.save(f, quality=92); idx[u] = f; rows.append((n, im))
    w, h = im.size; print(f"{n:>2} {w}x{h}  {'opening ok' if w >= 1600 else 'small: max ' + str(w) + 'px wide'}  {u[:90]}")
json.dump(idx, open(f'{cache}/index.json', 'w'))
if blocked: print('\nBLOCKED by network settings: ' + ', '.join(sorted(blocked)) + '\nStop here: do not design with photographs you have not seen. Ask Balazs to allow these domains.')
if rows:
    W, cols = 1400, 3 if len(rows) > 2 else len(rows); cw = W // cols; ch = int(cw * .7)
    sheet = Image.new('RGB', (W, ch * -(-len(rows) // cols)), '#fff'); d = ImageDraw.Draw(sheet)
    for i, (n, im) in enumerate(rows):
        t = ImageOps.contain(im, (cw - 8, ch - 8)); x, y = (i % cols) * cw + 4, (i // cols) * ch + 4
        sheet.paste(t, (x, y)); d.rectangle((x, y, x + 34, y + 22), fill='#000'); d.text((x + 8, y + 5), str(n), fill='#fff')
    sheet.save(f'{shots}/photos.jpg', quality=72); print(f'\nLook once: {shots}/photos.jpg')
sys.exit(1 if blocked or not rows else 0)
