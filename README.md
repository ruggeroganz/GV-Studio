# GV Studio

Sito statico multipagina (HTML, CSS, JS puri) per GV Studio, Milano.

Aprire `site/index.html` nel browser per vederlo, non serve nessun server.

Per lavorarci con Claude Code leggere `CLAUDE.md`, che contiene vincoli, flusso di lavoro, test e l'elenco dei segnaposto da sostituire.

Comandi utili:

```
python3 tools/sync_shared.py      # propaga stile.css e script.js nelle pagine
python3 tools/check_layout.py     # test layout in browser (richiede Playwright)
```

## Versione 2 (in prova)

`site-v2/` è una seconda versione del sito, costruita da zero accanto a quella attuale, che resta intatta in `site/`. Stessi testi, stessi due colori, stesso carattere, ma impaginata come una presentazione: lastre a tutto schermo che si coprono, tipografia in movimento, galleria orizzontale. Si apre da `site-v2/index.html`. Gli stessi comandi funzionano aggiungendo il nome della cartella:

```
python3 tools/sync_shared.py site-v2
python3 tools/check_layout.py site-v2
```
