#!/usr/bin/env python3
"""Controllo automatico di layout su tutte le pagine.

Per ogni pagina, lingua e larghezza verifica:
  1. nessuno scroll orizzontale
  2. titoli (h1 e h2.display-s) al massimo su 2 righe
  3. nessun errore JavaScript

Requisiti (una tantum):
  pip install playwright
  playwright install chromium

Uso:  python3 tools/check_layout.py           (controlla site/)
      python3 tools/check_layout.py site-v2   (controlla un'altra cartella, qui la versione 2)
Esce con codice 1 se trova problemi.
"""
import glob, os, sys
from playwright.sync_api import sync_playwright

FOLDER = ([a for a in sys.argv[1:] if not a.startswith("--")] or ["site"])[0]
SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", FOLDER))
PAGES = sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(SITE, "*.html")))
SIZES = [(320, 640), (360, 780), (375, 800), (390, 844), (430, 930), (600, 900), (768, 1024),
         (820, 1180), (1024, 768), (1280, 800), (1440, 900), (1920, 1080), (3440, 1440)]
LANGS = ["it-IT", "en-US"]
MAX_LINES = 2

JS = """()=>({
  sx: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  h: [...document.querySelectorAll('h1,h2.display-s')].map(h => {
    const lh = parseFloat(getComputedStyle(h).lineHeight);
    return {t: h.textContent.trim().slice(0, 30), n: Math.round(h.getBoundingClientRect().height / lh)};
  })
})"""

problems = checks = 0
with sync_playwright() as p:
    browser = p.chromium.launch()
    for lang in LANGS:
        for (w, h) in SIZES:
            ctx = browser.new_context(viewport={"width": w, "height": h}, locale=lang)
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            for name in PAGES:
                page.goto("file://%s/%s.html" % (SITE, name))
                page.wait_for_timeout(250)
                checks += 1
                r = page.evaluate(JS)
                long_h = [(x["t"], x["n"]) for x in r["h"] if x["n"] > MAX_LINES]
                if r["sx"] or long_h or errors:
                    problems += 1
                    print(lang, w, name, "SCROLL ORIZZONTALE" if r["sx"] else "", long_h, errors[:2])
            ctx.close()
    browser.close()

print("controlli: %d | problemi: %d" % (checks, problems))
sys.exit(1 if problems else 0)
