# Sito pubblico di Bosco Vivo Salza Irpina APS

Sito statico, pubblicato da Plesk a ogni push su `main`.

## Regole fisse (decise da Alfonso, presidente)

1. **Nessun link apre un file da solo** (PDF, immagini, documenti). Ogni file si apre dentro una pagina del sito, con logo, titolo leggibile e pulsante per scaricarlo:
   - immagini: basta il link normale all'immagine, `assets/js/zoom.js` la ingrandisce dentro la pagina (la pagina Storia usa il suo visore `storia.js`);
   - PDF: pagina `documento.html?doc=<chiave>` con le pagine del PDF in immagini (`documenti/<chiave>/pagina-NN.webp`) e il pulsante «Scarica il PDF» (attributo `download`). Per un nuovo PDF aggiungi la chiave nell'oggetto `D` di `documento.html`.
   - Unica eccezione: link a fonti esterne di altri enti (es. inventari della Soprintendenza).
   - Controllo automatico: `scripts/controlla-link.sh` (gira anche su GitHub a ogni push).
2. Ogni pagina ha favicon e titolo; `favicon.ico` resta anche nella radice.
3. Niente accenni all'assicurazione dei volontari finché la polizza non è sottoscritta.
4. Niente telefoni privati; nei documenti pubblicati i dati personali non necessari (firme, codici fiscali di persone) vanno tolti davvero.
5. Testi semplici, in italiano, con le norme di riferimento quando si danno indicazioni.
6. Dopo ogni modifica a CSS/JS aggiorna il `?v=` nei `<link>`/`<script>` di tutte le pagine.
