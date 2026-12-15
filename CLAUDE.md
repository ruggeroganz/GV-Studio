# GV Studio, sito web

Sito multipagina per GV Studio S.r.l., studio di brand advisory, content strategy, storytelling e copywriting di Milano (fondatrice Giorgia Virzì). Settori dei clienti: moda, design, lifestyle, lusso. Bilingue italiano e inglese.

## Vincoli tecnici (non derogabili)

* Solo HTML, CSS e JavaScript puri. Niente framework, niente bundler, niente npm, niente passaggi di compilazione per il sito.
* Ogni pagina in `site/*.html` ha stile e script INCORPORATI (blocco `<style>` in testa, ultimo blocco `<script>` in fondo), così funziona anche aperta da sola dal disco.
* Fonte di verità di stile e script: `site/stile.css` e `site/script.js`. Dopo ogni modifica a uno dei due si lancia `python3 tools/sync_shared.py`, che riscrive i blocchi incorporati in tutte le pagine. Non modificare mai a mano i blocchi `<style>` o `<script>` dentro le pagine.
* Il contenuto specifico di una pagina (testi, struttura) si modifica direttamente nel suo file HTML.
* Tutte le immagini sono dentro `site/immagini/`. Mai immagini, font o script da server esterni. Unica chiamata esterna ammessa: l'invio del modulo a FormSubmit.
* Consegna finale sempre come zip della cartella `site/`.

## Struttura

* `site/`: index, studio, servizi, portfolio, contatti, privacy, cookie, più `stile.css`, `script.js`, `immagini/`
* `site/immagini/loghi/`: loghi dei clienti in PNG avorio su trasparente
* `tools/sync_shared.py`: propaga stile.css e script.js nelle pagine (`--check` verifica senza scrivere)
* `tools/check_layout.py`: test in browser vero (Playwright), vedi sotto
* `tools/logo_to_ivory.py`: converte un logo originale nel formato della barra
* `site-v2/`: versione 2 in prova, vedi la sezione dedicata più sotto. `site/` resta la versione di riferimento finché il cliente non sceglie

## Versione 2 (`site-v2/`)

Seconda versione costruita da zero su richiesta del cliente, che trovava la prima troppo anonima. Stesse sette pagine, stessi testi, stessi vincoli tecnici e di scrittura di questo file; cambia l'impaginazione, pensata come una presentazione.

* Stile e script propri in `site-v2/stile.css` e `site-v2/script.js`, incorporati nelle pagine come nella versione 1. I due strumenti accettano il nome della cartella: `python3 tools/sync_shared.py site-v2` (anche con `--check`) e `python3 tools/check_layout.py site-v2`. Senza argomento lavorano su `site/`
* Due colori usati a campiture piene: ogni sezione dichiara `data-theme="ink"` oppure `data-theme="paper"` e il CSS ne ricava sfondo e testo. Header, contatore di lastra e cursore usano `mix-blend-mode:difference`, quindi si leggono su entrambe
* Le sezioni `.slide` alte quanto lo schermo si agganciano (`position:sticky`) e vengono coperte dalla successiva; `.hold` e `.hold-s` le tengono ferme per un tratto di scorrimento. Se una sezione è più alta dello schermo scorre normalmente, lo decide `layout()` in `script.js`
* I titoli stanno in 2 righe a qualsiasi larghezza perché `fit()` in `script.js` riduce il corpo quando serve (mai lo aumenta). Si applica a `.display`, `.display-s` e a chi ha `data-fit="N"`. Non serve accorciare i testi per farli stare
* Apertura della home: il claim è diviso in due battute (`span.beat`) che si alternano; con movimento ridotto o senza JavaScript resta la frase intera
* `data-split` fa salire le parole da una maschera, `data-scrub` le accende seguendo lo scorrimento, `data-threads` disegna la trama di fili su un `<canvas>`, `.hz` è la galleria che scorre in orizzontale (su telefono diventa uno scorrimento a dito), `data-peek` mostra la lastra che segue il cursore in portfolio
* Le grafiche delle lastre (`.art.a1` fino a `.a8`) sono disegni CSS a due colori, segnaposto in attesa di immagini reali. La versione 2 non usa `hero.svg`, `drappo.svg` né le `lastra-*.svg`
* Tutti i segnaposto elencati in fondo a questo file valgono anche per la versione 2 (partita IVA, citazione, progetti, nomi dei clienti, testi legali, `noindex`)
* Le pagine sono nate da un generatore usa e getta che non è nel repository: si modificano direttamente i file HTML

## Identità visiva

* Due soli colori: grafite `#181a1c` e avorio `#efece5`, con le sfumature già definite nelle variabili CSS in `:root`. Nessun terzo colore, nessun accento.
* Un solo carattere grottesco (stack Helvetica), due pesi molto distanti: 700 per i titoli, 400 per il testo. Nessun serif.
* Movimento marcato: parallasse (`data-px`), alone che segue il cursore nell'apertura, reveal allo scroll (`.rv`), velo scuro tra le pagine, barra dei brand che scorre. Tutto deve rispettare `prefers-reduced-motion`.
* Logo: monogramma GV (G a cerchio aperto con V piena), SVG inline in ogni pagina e in `site/immagini/logo.svg`. La favicon è lo stesso disegno incorporato come data URI nel `<head>`.

## Regole di scrittura dei testi

* Niente trattini nei testi del sito (né lineette lunghe né trattini come punteggiatura).
* Corpi di testo al massimo 2 o 3 righe. Titoli (`h1`, `h2.display-s`) al massimo 2 righe a QUALSIASI larghezza, da 320 a 3440 px. Non mettere `max-width` inline sui titoli: la larghezza è governata da `.display` e `.display-s`.
* Ogni testo visibile è bilingue: elemento con attributi `data-it="..."` e `data-en="..."`, il contenuto iniziale è quello italiano. Quando si cambia un testo vanno aggiornati TUTTI e due gli attributi, e il contenuto interno.
* Non inventare dati, citazioni, numeri o clienti non forniti.

## Come si verifica (obbligatorio prima di dichiarare finito)

Requisiti una tantum: `pip install playwright` e `playwright install chromium`.

```
python3 tools/sync_shared.py --check
python3 tools/check_layout.py
```

`check_layout.py` apre ogni pagina in italiano e inglese su 13 larghezze (da 320 a 3440) e verifica: nessuno scroll orizzontale, titoli al massimo su 2 righe, nessun errore JavaScript. Deve chiudersi con 0 problemi. Per modifiche visive, fare anche uno screenshot a 375, 1280 e 3440 px e guardarlo.

## Modulo di contatto

FormSubmit. L'indirizzo email NON compare mai per intero nel sorgente: `script.js` lo compone da pezzi (`USER`, `DOM`) e imposta sia l'`action` del form sia i `mailto:`. C'è un campo trappola `_honey` e il captcha di FormSubmit attivo. Al primo invio reale FormSubmit manda una mail di attivazione all'indirizzo: finché non si clicca il link i messaggi non arrivano.

## Barra dei brand

Presente in `index.html` e `portfolio.html`, sempre con due `<ul>` identiche dentro `.mq-track` (la seconda con `aria-hidden`) per il loop continuo. Alterna un logo (`li.logo`) e un nome in testo. Per aggiungere un logo:

1. `python3 tools/logo_to_ivory.py ORIGINALE nomebrand --scala 1.0` (lo script stampa la riga `<li>` pronta)
2. Incollare la riga in ENTRAMBE le `<ul>`, in entrambe le pagine (quattro punti)
3. Il peso ottico si regola con `--k` sull'`<li>`: valori sotto 1 per loghi pesanti e larghi (es. Etro 0.80), sopra 1 per loghi sottili e bassi (es. Valextra 1.16)
4. Se il logo era un nome in testo nella lista, toglierlo dalla lista testuale

Sempre indicare larghezza e altezza sull'`<img>` e non usare `loading="lazy"` qui: farebbe scattare il loop.

## Da sostituire prima della pubblicazione

* Partita IVA: oggi è il segnaposto `IT00000000000` (footer di ogni pagina e informativa privacy)
* Indirizzo: oggi solo "Milano, Lombardia, Italia", manca la via
* Telefono in uso: +39 348 0190797. Email del modulo: composta in `script.js` (info all'indirizzo gv-studio.it)
* Citazione in home ("Il lusso non è un aggettivo. È una precisione."): scritta da noi, va sostituita con una frase reale di Giorgia o tolta
* Progetti in `portfolio.html`: sono descrizioni verosimili senza nome cliente, da riscrivere con lavori reali e solo clienti nominabili
* Immagini: `hero.svg`, `drappo.svg`, `lastra-1..6.svg` sono grafiche originali segnaposto. Sostituirle con foto di cui lo studio ha i diritti
* Nomi dei clienti elencati in testo nella barra (Harmont & Blaine, Liu Jo, Patrizia Pepe, Sease, Interparfums, Timex, Marchon, Furla, Geox, Jo Malone, Luisaviaroma): derivati dal profilo LinkedIn di Giorgia, verificare con lei quali sono nominabili
* Loghi dei brand: il cliente ha dichiarato di avere l'autorizzazione all'uso. Il logo Ferrari è il wordmark senza cavallino, verificare che sia la versione ammessa. I PNG sono raster: se arrivano gli SVG ufficiali, sostituirli
* Informativa privacy e cookie policy: testi di base, da far rivedere al consulente privacy prima della pubblicazione
* Dominio e hosting: non ancora definiti. Oggi c'è un'anteprima su GitHub Pages (https://ruggeroganz.github.io/GV-Studio/), pubblicata da `.github/workflows/pages.yml` a ogni push su `main`: la cartella `site/` alla radice e `site-v2/` sotto `/v2/` (https://ruggeroganz.github.io/GV-Studio/v2/)
* Indicizzazione: ogni pagina ha `<meta name="robots" content="noindex, nofollow">` subito dopo il viewport, per tenere l'anteprima fuori da Google. Va tolta da tutte e 7 le pagine della versione scelta al momento della pubblicazione vera

## Cose note

* Il test in browser è stato eseguito dopo l'ultima modifica su entrambe le versioni: 182 controlli, 0 problemi ciascuna. Nello schermo da telefono il titolo dell'apertura in home è volutamente più piccolo (circa 23 px a 360) per stare in due righe; se si vuole più impatto, accorciare il testo invece di ingrandire il corpo.
* Le pagine nascono da un generatore Python che non fa più parte del repository: oggi i file HTML sono la fonte di verità e si modificano direttamente.
