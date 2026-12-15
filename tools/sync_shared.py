#!/usr/bin/env python3
"""Sincronizza site/stile.css e site/script.js dentro tutte le pagine HTML.

Le pagine hanno stile e script incorporati (cosi funzionano anche aperte da sole).
La fonte di verita e stile.css / script.js: si modificano quelli, poi si lancia
questo script, che riscrive il blocco <style> e l'ultimo blocco <script> di ogni pagina.

Uso:  python3 tools/sync_shared.py          (applica)
      python3 tools/sync_shared.py --check  (non scrive, esce con 1 se ci sono differenze)
      python3 tools/sync_shared.py site-v2  (lavora su un'altra cartella, qui la versione 2; vale anche con --check)
"""
import glob, os, re, sys

check = "--check" in sys.argv
folder = ([a for a in sys.argv[1:] if not a.startswith("--")] or ["site"])[0]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", folder)

css = open(os.path.join(ROOT, "stile.css"), encoding="utf-8").read()
js = open(os.path.join(ROOT, "script.js"), encoding="utf-8").read()

style_re = re.compile(r"<style>.*?</style>", re.S)
script_re = re.compile(r"<script>.*?</script>", re.S)

dirty = []
for path in sorted(glob.glob(os.path.join(ROOT, "*.html"))):
    src = open(path, encoding="utf-8").read()
    out = style_re.sub(lambda m: "<style>\n" + css + "\n</style>", src, count=1)
    scripts = list(script_re.finditer(out))
    if not scripts:
        print("ATTENZIONE: nessun blocco script in", os.path.basename(path)); continue
    last = scripts[-1]
    out = out[:last.start()] + "<script>\n" + js + "\n</script>" + out[last.end():]
    if out != src:
        dirty.append(os.path.basename(path))
        if not check:
            open(path, "w", encoding="utf-8").write(out)

if check:
    print("Pagine non allineate:", dirty or "nessuna")
    sys.exit(1 if dirty else 0)
print("Aggiornate:", dirty or "nessuna (gia allineate)")
