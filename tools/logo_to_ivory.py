#!/usr/bin/env python3
"""Converte un logo (PNG, JPG, WEBP, SVG) in PNG avorio su fondo trasparente per la barra dei brand.

Uso:
  python3 tools/logo_to_ivory.py ORIGINALE NOME [--scala 1.0] [--soglia 0.10] [--gamma 1.0]

  ORIGINALE   file del logo (per gli SVG serve:  pip install cairosvg)
  NOME        nome del file di uscita, senza estensione (finisce in site/immagini/loghi/NOME.png)
  --scala     peso ottico: stampa il valore da usare come  --k  nel markup (informativo)
  --soglia    taglio dell'alfa sotto questo valore (alzalo per eliminare filigrane, es. 0.42)
  --gamma     sotto 1 ispessisce il tratto (utile per loghi sottili), sopra 1 lo assottiglia

Il logo viene ritagliato sull'inchiostro, reso avorio (#efece5) e portato a 130 px di altezza.
Dopo averlo creato va aggiunto alla barra, vedi CLAUDE.md.
"""
import argparse, os, sys
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("name")
ap.add_argument("--scala", type=float, default=1.0)
ap.add_argument("--soglia", type=float, default=0.10)
ap.add_argument("--gamma", type=float, default=1.0)
a = ap.parse_args()

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "immagini", "loghi")
IVORY = (239, 236, 229)

src = a.src
if src.lower().endswith(".svg"):
    import cairosvg
    cairosvg.svg2png(url=src, write_to="/tmp/_logo.png", output_width=1800, background_color="white")
    src = "/tmp/_logo.png"

im = Image.open(src).convert("RGBA")
arr = np.array(im).astype(np.float32)
rgb, al = arr[..., :3], arr[..., 3] / 255.0
comp = rgb * al[..., None] + 255.0 * (1 - al[..., None])      # composito su bianco
m = np.clip((235.0 - comp.mean(axis=2)) / 175.0, 0, 1)         # piu scuro = piu opaco
m[m < a.soglia] = 0.0
if a.soglia > 0.2:
    m = np.clip((m - a.soglia) / (1 - a.soglia), 0, 1)
m = np.power(m, a.gamma)
ys, xs = np.nonzero(m > 0.14)
if len(xs) == 0:
    sys.exit("Nessun inchiostro trovato: controlla il file o abbassa --soglia")
m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
h, w = m.shape
out = np.zeros((h, w, 4), np.uint8)
out[..., 0], out[..., 1], out[..., 2] = IVORY
out[..., 3] = (m * 255).astype(np.uint8)
H = 130
img = Image.fromarray(out, "RGBA").resize((max(1, round(w * H / h)), H), Image.LANCZOS)
os.makedirs(OUT, exist_ok=True)
dest = os.path.join(OUT, a.name + ".png")
img.save(dest, optimize=True)
print("creato %s  (%d x %d px)" % (os.path.normpath(dest), img.width, img.height))
print('markup:  <li class="logo" style="--k:%.2f"><img src="immagini/loghi/%s.png" alt="NOME BRAND" width="%d" height="%d"></li>'
      % (a.scala, a.name, img.width, img.height))
