# Resoconto del lavoro con l'AI

Questo file documenta in modo trasparente il lavoro svolto con strumenti di intelligenza artificiale, come richiesto dal punto 5 del progetto d'esame.

## Come aggiornare questo file (promemoria)
Alla fine di **ogni sessione di lavoro**, aggiungi in fondo una nuova sezione con questo schema:

```markdown
## Sessione N — [Titolo breve / Data]
- **Che cosa è stato chiesto:** ...
- **Che cosa è stato usato, modificato o scartato:** ...
- **Come è stato verificato:** ...
- **Problemi risolti:** ...
```

> **Consiglio:** scrivi poche righe chiare subito dopo ogni blocco di lavoro (es. dopo aver fatto i test o prima di un commit importante su GitHub), così non dimentichi cosa hai provato o scartato.

---

## Sessione 1 — Scelta del concept e creazione dello scheletro iniziale
- **Che cosa è stato chiesto:** Analisi dei requisiti del bando d'esame, brainstorming di concept originali su una nicchia poco presidiata legata a viaggi, geografia e curiosità, verifica della fattibilità rispetto ai vincoli tecnici (sorgente dati esterna, API senza chiave e compatibile con CORS, libreria CDN, 3 pagine accessibili) e creazione della struttura iniziale del progetto.
- **Che cosa è stato usato, modificato o scartato:**
  - *Scartate* le proposte troppo complesse o fuori tema rispetto alle preferenze (diario foto privato per singolo utente con gestione account/storage; archivio insegne locali di Torino).
  - *Scelto* il concept **Atlante dei Confini Assurdi, Enclavi e "Terre di Nessuno"**.
  - *Creati* i file iniziali del sito (`index.html`, `atlante.html`, `tipologie.html`, `css/style.css`, `js/atlante.js`), `.gitignore` e la documentazione base (`README.md`, `dati/SCHEMA.md`, `progettazione/resoconto-ai.md`), inizializzando il repository Git locale.
- **Come è stato verificato:** Da verificare al primo avvio locale e dopo la pubblicazione iniziale su GitHub Pages (navigazione tra le 3 pagine, viewport 375/768/1280 px, caricamento mappa Leaflet e test CORS dell'API Wikipedia).
- **Problemi risolti:** Chiariti i requisiti su API esterne senza chiave/CORS (evitando API che richiedono chiavi come REST Countries v5 o con possibili blocchi CORS dal browser) e definita l'architettura dati separata tra dataset curato (Google Sheets CSV / Supabase) e API esterna (Wikipedia REST API).

## Sessione 2 — Collegamento a Google Sheets CSV con Papa Parse e gestione dei 4 stati
- **Che cosa è stato chiesto:** Creazione del dataset iniziale di 18 anomalie reali su Google Sheets pubblicato come CSV e collegamento della pagina `atlante.html` alla sorgente dati esterna.
- **Che cosa è stato usato, modificato o scartato:**
  - *Scartato* l'array statico temporaneo `ANOMALIE_PROVA` in `js/atlante.js`.
  - *Aggiunta* la libreria **Papa Parse** da CDN in `atlante.html` per il parsing sicuro del CSV pubblicato da Google Sheets.
  - *Implementati* i 4 stati espliciti nella sezione elenco (`caricamento`, `dati`, `nessun_dato` con distinzione tra foglio vuoto e filtri senza risultati + pulsante di reset, ed `errore` isolato senza bloccare mappa e API).
  - *Aggiunti* ricerca testuale libera (`filtro-ricerca`), opzione `Confine insolito` e `Oceania` nei filtri, aggiornamento di `tipologie.html`, `README.md`, `dati/SCHEMA.md` e `css/style.css`.
- **Come è stato verificato:** Da verificare in locale con Live Server e dopo il push su GitHub Pages (caricamento delle 18 righe CSV, stato vuoto selezionando Oceania o una ricerca senza risultati, stato errore e API Wikipedia).
- **Problemi risolti:** Gestita la normalizzazione di eventuali coordinate decimali con virgola o punto e separato lo stato di errore del CSV da quello dell'API esterna di Wikipedia.

## Sessione 3 — Diagnosi bug coordinate CSV e passaggio al globo 3D (MapLibre GL JS)
- **Che cosa è stato chiesto:** Individuare perché non comparivano tutte le anomalie/marker sul sito pubblicato e sostituire la mappa 2D con un globo 3D interattivo stile Google Earth usabile con mouse su PC e touch su smartphone.
- **Che cosa è stato usato, modificato o scartato:**
  - *Individuato il bug sul CSV di Google Sheets:* Google Sheets (con impostazioni italiane) aveva convertito automaticamente le coordinate decimali (es. `51.4436`) in durate orarie (`124.56.00`), rendendo `NaN` tutte le coordinate al parsing e impedendo la visualizzazione dei pin.
  - *Sostituita* la libreria **Leaflet** con **MapLibre GL JS (v5)** in modalità `projection: { type: 'globe' }` abbinata ai tasselli satellitari gratuiti **EOxCloudless** (con atmosfera 3D, `flyTo` animato verso il luogo scelto, pin `<button>` accessibili da tastiera/touch e pulsante *Vista pianeta*).
  - *Aggiornati* `atlante.html`, `css/style.css`, `js/atlante.js`, `tipologie.html`, `README.md` e `dati/SCHEMA.md` (inclusa validazione del range coordinate `[-90, 90]` / `[-180, 180]`).
- **Come è stato verificato:** Ispezione diretta dell'output CSV pubblico di Google Sheets (che ha confermato la presenza di 18 righe ma con coordinate alterate in formato `HH.MM.SS`). Da verificare online dopo il ripristino delle coordinate in formato testo su Google Sheets e il nuovo push su GitHub Pages.
- **Problemi risolti:** Risolta la causa della mancata visualizzazione dei marker su mappa/globo e implementata la navigazione planetaria 3D desktop + mobile senza chiavi API.
