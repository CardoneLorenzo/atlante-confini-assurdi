# Resoconto del lavoro con l'AI — Atlante dei Confini Assurdi

Questo documento raccoglie il diario completo delle sessioni svolte con l'assistenza dell'intelligenza artificiale per la progettazione e lo sviluppo del sito, come richiesto dal punto 5 dei requisiti d'esame (*Ipermedia e AI*).

- **Strumenti e modelli AI usati:** Antigravity (con modello Gemini).
- **Nota sul metodo:** ogni modifica proposta dall'AI è stata integrata nella repository e controllata tramite anteprima locale in VS Code (Live Server) e/o verifica diretta su GitHub e GitHub Pages.

---

## Sessione 1 — 09/12/2026 · Scelta del concept e creazione dello scheletro iniziale
- **Che cosa è stato chiesto:** Analisi dei requisiti del bando d'esame, brainstorming di concept originali su una nicchia geografica poco presidiata legata a viaggi e curiosità, verifica della fattibilità rispetto ai vincoli tecnici (sorgente dati esterna, API senza chiave e compatibile con CORS, libreria da CDN, almeno 3 pagine accessibili) e creazione della struttura iniziale del progetto.
- **Che cosa è stato usato, modificato o scartato:**
  - *Scartate* le proposte troppo complesse o meno adatte al formato del progetto (diario foto privato per singolo utente con gestione account/storage; archivio insegne storiche locali di Torino).
  - *Scelto* il concept **Atlante dei Confini Assurdi, Enclavi e "Terre di Nessuno"**.
  - *Creati* i file iniziali del sito (`index.html`, `atlante.html`, `tipologie.html`, `css/style.css`, `js/atlante.js`), `.gitignore` e la documentazione base (`README.md`, `dati/SCHEMA.md`, `progettazione/resoconto-ai.md`), inizializzando il repository Git locale (`commit 9c3f554`).
- **Come è stato verificato:** Controllata la struttura dei file nella cartella di lavoro, l'apertura delle 3 pagine e il primo caricamento della repository pubblica su GitHub.
- **Problemi risolti:** Chiariti i requisiti sulle API esterne senza chiave/CORS (evitando servizi con chiave obbligatoria o blocchi CORS dal browser come REST Countries v5) e definita la separazione tra dataset curato su Google Sheets e API esterna (Wikipedia REST API).

## Sessione 2 — 09/12/2026 · Dataset su Google Sheets CSV, Papa Parse e gestione dei 4 stati
- **Che cosa è stato chiesto:** Creazione di un dataset iniziale di anomalie geografiche reali da pubblicare su Google Sheets come CSV e collegamento della pagina `atlante.html` alla sorgente dati esterna.
- **Che cosa è stato usato, modificato o scartato:**
  - *Preparate* 18 anomalie geografiche reali (tra Europa, Africa, America e Asia) con coordinate e titoli esatti delle voci Wikipedia in italiano.
  - *Scartato* l'array statico provvisorio `ANOMALIE_PROVA` in `js/atlante.js`.
  - *Integrata* la libreria **Papa Parse** da CDN in `atlante.html` per il parsing affidabile del CSV pubblicato da Google Sheets.
  - *Implementati* i 4 stati nella sezione elenco (`caricamento`, `dati`, `nessun_dato` con distinzione tra foglio vuoto e filtri senza risultati + tasto *Reimposta filtri*, ed `errore` isolato senza bloccare mappa e API).
  - *Aggiunti* la ricerca testuale libera (`filtro-ricerca`) e le opzioni `Confine insolito` e `Oceania` nei filtri; aggiornati `tipologie.html`, `README.md`, `dati/SCHEMA.md` e `css/style.css` (`commit 6ecb46a`).
- **Come è stato verificato:** Eseguito il push su GitHub e controllata la pagina pubblicata su GitHub Pages; l'ispezione ha fatto emergere un problema sui marker mancanti rispetto alle 18 righe del CSV, affrontato nella sessione successiva.
- **Problemi risolti:** Collegamento dinamico al CSV pubblico di Google Sheets e separazione della gestione errori tra sorgente dati e API Wikipedia.

## Sessione 3 — 09/12/2026 · Diagnosi bug coordinate CSV e passaggio al globo 3D (MapLibre GL JS)
- **Che cosa è stato chiesto:** Verificare perché le anomalie del CSV non comparivano correttamente sul sito pubblicato e sostituire la mappa bidimensionale con un pianeta tridimensionale stile Google Earth interagibile con mouse (PC) e touch (smartphone).
- **Che cosa è stato usato, modificato o scartato:**
  - *Individuato il bug sul CSV:* Google Sheets (con impostazioni locali italiane) aveva convertito automaticamente le coordinate decimali con il punto (es. `51.4436`) in durate orarie (`124.56.00`), rendendo `NaN` tutte le coordinate al parsing e impedendo il posizionamento dei pin.
  - *Scartata* la mappa 2D **Leaflet** e *adottata* la libreria **MapLibre GL JS (v5)** con proiezione `globe`, atmosfera 3D, `flyTo` animato e immagini satellitari gratuite **EOxCloudless** (licenza `CC BY-NC-SA 4.0`).
  - *Aggiornati* `atlante.html`, `css/style.css`, `js/atlante.js` (aggiungendo anche la validazione delle coordinate entro `[-90, 90]` e `[-180, 180]`), `tipologie.html`, `README.md` e `dati/SCHEMA.md` (`commit 68b1f1a`).
- **Come è stato verificato:** Ispezione diretta dell'output CSV pubblico di Google Sheets (che ha confermato la presenza delle 18 righe e il formato alterato `HH.MM.SS` delle coordinate) e verifica dei nuovi controlli su GitHub Pages dopo il ripristino delle coordinate su Google Sheets senza conversione automatica.
- **Problemi risolti:** Risolta l'assenza dei pin dovuta all'alterazione automatica delle coordinate in Google Sheets e introdotto il globo 3D navigabile su desktop e smartphone senza chiavi API.

## Sessione 4 — 09/12/2026 · Migliorie UI/UX tra Home, menu fisso, card interattive e globo fullscreen
- **Che cosa è stato chiesto:** Rendere più ricchi e interattivi i contenuti della Home e dell'Atlante: link diretti dai *Tre casi emblematici* al globo 3D e a Wikipedia, icone nei bottoni principali, effetto di sollevamento con ombra al passaggio/tocco sulle card, menù fisso in alto su tutte le pagine, globo più grande con modalità schermo intero e foto del luogo nei popup dei pin sul globo.
- **Che cosa è stato usato, modificato o scartato:**
  - *Aggiornata* `index.html` con icone SVG nei pulsanti principali e collegamenti diretti (`atlante.html?id=...` + scheda Wikipedia) nei tre casi emblematici.
  - *Impostato* il menù fisso (`.site-header` con `position: sticky`) e `--header-offset` nel CSS condiviso per tutte e tre le pagine, più l'effetto sollevamento `.card-interactive` su mouse, touch e focus da tastiera.
  - *Sostituiti* in `js/atlante.js` i marker HTML sul globo con pin WebGL nativi (`creaIconaPin` + layer GeoJSON `anomalie-pin`) così da muoversi insieme al pianeta senza ritardi e nascondersi sul lato non visibile, affiancati da popup con foto via Wikipedia REST API (`fetchWikiSummary` con cache `wikiCache`) e modalità schermo intero con fallback per browser mobili (`pseudoFullscreen`).
- **Come è stato verificato:** Verifica visiva nell'anteprima locale da VS Code (Live Server) su Home e Atlante: apertura dei popup con foto sui pin del globo, funzionamento dei link dalla Home e modalità schermo intero.
- **Problemi risolti:** Eliminato il disallineamento visivo dei marker durante la rotazione veloce del globo 3D passando a un layer WebGL nativo e garantito lo schermo intero anche su dispositivi senza API Fullscreen standard.

## Sessione 5 — 29/12/2026 · Immagini automatiche nelle card dell'elenco anomalie
- **Che cosa è stato chiesto:** Inserire le immagini dei luoghi all'interno dei singoli contenitori della sezione *Elenco anomalie* in `atlante.html`, modificando direttamente i file locali per l'anteprima immediata da VS Code.
- **Che cosa è stato usato, modificato o scartato:**
  - *Estratto* in `js/atlante.js` l'helper condiviso `creaBloccoFoto`, riutilizzato sia dai popup sul globo 3D sia dalle card di `#lista-anomalie` evitando duplicazioni di codice.
  - *Collegato* il caricamento automatico dell'immagine (usa `immagine_url` del CSV se presente, altrimenti recupera l'anteprima dalla Wikipedia REST API sfruttando `wikiCache` e mostrando fonte e licenza `CC BY-SA`; in assenza di foto rimuove il riquadro).
  - *Aggiornato* `css/style.css` con `.card-media`, `.card-img` e `.card-credit` in formato `16:9`.
- **Come è stato verificato:** Ricaricata l'anteprima da VS Code (Live Server) verificando la comparsa delle immagini e delle relative attribuzioni nelle card di *Elenco anomalie*.
- **Problemi risolti:** Popolate le immagini di tutte le schede senza dover inserire manualmente ogni URL fotografico nel foglio Google Sheets.

## Sessione 6 — 29/12/2026 · Scorrimento a 3 sezioni in Atlante & Mappa e tasto fisso di ritorno
- **Che cosa è stato chiesto:** Riorganizzare `atlante.html` in tre fasi di scorrimento (introduzione iniziale, globo 3D a schermo intero con filtri e pannello Wikipedia, ed elenco anomalie scorrendo verso il basso), uniformare lo stile dei tre pulsanti di scorrimento (`Scorri al globo 3D`, `Elenco`, `Torna al globo 3D`) e rendere fisso sullo schermo il pulsante `Torna al globo 3D`.
- **Che cosa è stato usato, modificato o scartato:**
  - *Riorganizzata* `atlante.html` in tre sezioni (`#sezione-intro`, `#globo`, `#elenco`) con ancore non-sticky dedicate (`#inizio-globo`, `#inizio-elenco`).
  - *Implementato* in `css/style.css` e `js/atlante.js` lo scorrimento a strati sovrapposti (`position: sticky` su desktop `>= 1024px`, flusso naturale scorrevole sotto i `1024px` per evitare tagli su smartphone e tablet), `--header-height` dinamico con `ResizeObserver`, dissolvenza progressiva `--intro-progress` e ingresso con `IntersectionObserver`, nel rispetto di `prefers-reduced-motion`.
  - *Uniformati* i tre pulsanti con la classe condivisa `.btn-scroll` e reso `#btn-torna-globo` fisso in basso a destra (`.btn-scroll-fixed`) quando si consulta l'elenco anomalie.
- **Come è stato verificato:** Testata l'anteprima locale da VS Code verificando il comportamento dello scorrimento tra le tre sezioni, l'uniformità dei tasti e la visibilità fissa di *Torna al globo 3D* durante la consultazione dell'elenco. *(Controlli finali pre-consegna su GitHub Pages — viewport 375/768/1280 px, 5 controlli di accessibilità, 4 stati dati ed errore API simulato — da eseguire al push finale).*
- **Problemi risolti:** Evitato che il globo sticky bloccasse i contenuti su schermi piccoli o lo scorrimento tramite ancora, mantenuto il globo schermo intero sopra l'header fisso (`has-globe-fullscreen`) e reso sempre raggiungibile il ritorno rapido al globo 3D dall'elenco.

## Sessione 7 — 29/12/2026 · Scorrimento a 2 sezioni nella Home e script condiviso
- **Che cosa è stato chiesto:** Suddividere anche `index.html` in due sezioni con la stessa animazione a strati sovrapposti usata in `atlante.html` (introduzione principale nella prima sezione e *Tre casi emblematici per iniziare* nella seconda), mantenendo il menù fisso e aggiungendo un pulsante coerente per tornare direttamente alla sezione precedente.
- **Che cosa è stato usato, modificato o scartato:**
  - *Estratta* da `js/atlante.js` la logica comune di scorrimento, altezza dinamica dell'header e pulsanti fissi di ritorno nel nuovo modulo condiviso `js/scroll-story.js`, riutilizzato sia da `index.html` sia da `atlante.html` senza duplicazione di codice.
  - *Riorganizzata* `index.html` in `#sezione-intro-home` (`.story-intro` con la card hero e il pulsante `.btn-scroll` *Tre casi emblematici*) e `#casi-emblematici` (`.story-list` con i tre casi e il pulsante fisso `.btn-scroll-fixed` *Torna all'inizio*).
  - *Aggiornato* `css/style.css` (spaziatura `.story-intro .hero`) e `README.md` (descrizione della pagina Home).
- **Come è stato verificato:** Da verificare nell'anteprima locale da VS Code (Live Server) controllando la transizione tra le due sezioni nella Home, i tasti *Tre casi emblematici* e *Torna all'inizio* e la responsività ai viewport `375px`, `768px` e `1280px`.
- **Problemi risolti:** Unificata la gestione dello scorrimento e dei pulsanti di navigazione verticale tra Home e Atlante & Mappa in un unico file JavaScript condiviso.

## Sessione 8 — 29/12/2026 · Sezioni scorrevoli e carosello Swiper in Tipologie & Fonti
- **Che cosa è stato chiesto:** Dividere anche `tipologie.html` in due sezioni scorrevoli (introduzione + glossario nella prima, fonti e licenze nella seconda), trasformare il *Glossario delle tipologie* in un carosello Swiper navigabile con frecce mantenendo l'effetto di sollevamento con ombra sulle card, e aggiungere il pulsante fisso per tornare alla prima sezione.
- **Che cosa è stato usato, modificato o scartato:**
  - *Integrata* la libreria **Swiper (v11)** da jsDelivr CDN in `tipologie.html` e inizializzata in `js/tipologie.js` con frecce personalizzate (`#glossary-prev`, `#glossary-next`), paginazione cliccabile, navigazione da tastiera, breakpoint responsive (1 card su mobile, 2 su tablet, 3 su desktop) e fallback a griglia se la CDN non risponde.
  - *Applicata* la stessa struttura a due sezioni sovrapposte tramite `js/scroll-story.js` (`#sezione-intro-tipologie` con pulsante `.btn-scroll` *Fonti e licenze*, `#fonti-licenze` con `.story-list`, e pulsante fisso `#btn-torna-glossario` *Torna al glossario*).
  - *Aggiunto* in `css/style.css` spazio verticale interno a `.glossary-swiper` per non tagliare il sollevamento e l'ombra di `.card-interactive` e impostato `min-width: 0` su `.story-intro-inner`.
- **Come è stato verificato:** Da verificare nell'anteprima locale da VS Code (Live Server) controllando frecce/swipe di Swiper, effetto sollevamento delle card senza tagli, scorrimento tra le due sezioni, pulsante fisso di ritorno e viewport `375px`, `768px` e `1280px`.
- **Problemi risolti:** Evitato il taglio dell'ombra/sollevamento dentro `.swiper` (`overflow: hidden`) tramite padding dedicato e garantito il calcolo corretto della larghezza slide dentro un contenitore flex tramite `min-width: 0`.

## Sessione 9 — 29/12/2026 · Cartelle per continente nell'Elenco anomalie
- **Che cosa è stato chiesto:** Suddividere le anomalie nella sezione *Elenco anomalie* di `atlante.html` in cartelle ordinate per continente (*Europa, Africa, America, Asia*, ecc.) per evitare uno scorrimento troppo lungo e dispersivo.
- **Che cosa è stato usato, modificato o scartato:**
  - *Aggiunto* in `atlante.html` il contenitore `#cartelle-continenti` con linguette a cartella (`#folder-tabs`, `role="tablist"`) e pannello (`#folder-panel`, `role="tabpanel"`).
  - *Implementato* in `js/atlante.js` il raggruppamento automatico per continente (`raggruppaPerContinente`, `renderFolderTabs`, `renderCartellaAttiva`): ogni cartella mostra icona, nome del continente e conteggio delle anomalie, mantenendo tutti i bottoni accessibili via `Tab`, i pin completi sul globo 3D, i 4 stati CSV e la sincronizzazione automatica con la cartella corrispondente quando si clicca un pin sul globo.
  - *Stilizzate* in `css/style.css` le linguette a cartella (`.folder-tabs`, `.folder-tab`, `.folder-panel`) con resa responsiva su smartphone (`375px`) e schede archivio su schermi più ampi (`>= 640px`); aggiornato `README.md`.
- **Come è stato verificato:** Da verificare nell'anteprima locale da VS Code (Live Server) aprendo le diverse cartelle continente, testando i filtri e la navigazione da tastiera (`Tab`) ai viewport `375px`, `768px` e `1280px`.
- **Problemi risolti:** Ridotta drasticamente la lunghezza verticale di *Elenco anomalie* mantenendo tutte le anomalie rapidamente consultabili per area geografica e senza duplicare chiamate Wikipedia grazie a `wikiCache`.
