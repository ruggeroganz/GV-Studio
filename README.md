# GV Studio

Sito statico multipagina (HTML, CSS, JS puri) per GV Studio, Milano.

Aprire `site/index.html` nel browser per vederlo, non serve nessun server.

Per lavorarci con Claude Code leggere `CLAUDE.md`, che contiene vincoli, flusso di lavoro, test e l'elenco dei segnaposto da sostituire.

Comandi utili:

```
python3 tools/sync_shared.py      # propaga stile.css e script.js nelle pagine
python3 tools/check_layout.py     # test layout in browser (richiede Playwright)
```
