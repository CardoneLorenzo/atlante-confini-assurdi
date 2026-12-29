# Atlante dei Confini Assurdi

## Tema e pubblico di riferimento
**Atlante dei Confini Assurdi** è una guida digitale dedicata ad appassionati di geografia, viaggi insoliti e curiosità geopolitiche. Racconta enclavi, exclavi, condomini internazionali, *terrae nullius*, fusi orari estremi e confini bizzarri sparsi per il mondo.

Chi visita il sito può:
- esplorare le anomalie geografiche su un **globo interattivo 3D** stile Google Earth (usabile con mouse su PC e touch su smartphone, anche a schermo intero) filtrando per testo, tipologia e continente;
- leggere schede sintetiche con foto, accessibilità per i viaggiatori e approfondimenti live caricati dall'API di Wikipedia;
- consultare un glossario chiaro per distinguere le diverse tipologie di confini anomali e verificare fonti e licenze.

## Pagine del sito
- `index.html`: pagina introduttiva in due sezioni scorrevoli (presentazione del progetto nella prima sezione e tre casi emblematici nella seconda, con pulsante rapido di ritorno e collegamenti diretti al globo 3D e alle voci enciclopediche).
- `atlante.html`: pagina strutturata in tre sezioni scorrevoli (introduzione, globo 3D a schermo intero con filtri di ricerca e pannello live Wikipedia, ed elenco anomalie organizzato in cartelle per continente con foto generate dalla sorgente dati esterna e pulsante fisso di ritorno al globo).
- `tipologie.html`: guida in due sezioni scorrevoli al glossario delle tipologie (consultabile tramite carosello interattivo Swiper con frecce e paginazione) e all'elenco completo di fonti e licenze, con pulsante rapido di ritorno.

## Sorgente dei dati e aggiornamento
- **Sorgente:** Google Sheets pubblicato sul web in formato CSV (`pub?gid=0&single=true&output=csv`).
- **Come si aggiornano i dati:** modificando o aggiungendo righe nel foglio Google Sheets collegato; la pagina `atlante.html` scarica e legge il CSV aggiornato all'apertura senza toccare il codice del sito (gestendo i quattro stati: caricamento, dati, nessun dato ed errore).
- **Documentazione tecnica:** vedi [dati/SCHEMA.md](dati/SCHEMA.md).

## API esterna usata
- **Wikipedia REST API** (`https://it.wikipedia.org/api/rest_v1/page/summary/{titolo}`): gratuita, senza chiave API, compatibile con richieste CORS dal browser. Viene interrogata nella pagina `atlante.html` per mostrare il riassunto enciclopedico aggiornato nel pannello laterale e l'anteprima fotografica delle anomalie nei popup del globo e nelle card dell'elenco, con gestione d'errore isolata nella propria sezione.

## Librerie da CDN e motivo della scelta
- **MapLibre GL JS (v5)** (jsDelivr CDN): scelta per visualizzare il pianeta in 3D (proiezione *globe* stile Google Earth) con supporto nativo a mouse su desktop e touch su smartphone, animazioni di volo sui punti di interesse, layer WebGL per i pin e modalità schermo intero.
- **Papa Parse** (jsDelivr CDN): scelta per convertire in modo affidabile il file CSV pubblicato da Google Sheets in oggetti JavaScript gestendo correttamente virgole e virgolette nei testi.
- **Swiper (v11)** (jsDelivr CDN): scelta per trasformare il glossario delle tipologie di confine in un carosello navigabile con frecce, paginazione, scorrimento touch su smartphone e supporto da tastiera.

## Strumenti e modelli AI usati
- **Antigravity** con modello **Gemini**: utilizzato per brainstorming iniziale del concept, progettazione della struttura delle pagine e dello schema dati, scrittura e refactoring di HTML/CSS/JavaScript, diagnostica sul formato CSV e revisione della documentazione.
- Diario dettagliato di tutte le sessioni: vedi [progettazione/resoconto-ai.md](progettazione/resoconto-ai.md).

## Fonti e licenze dei contenuti di altri
- **Caratteri tipografici:** *Fraunces* e *Plus Jakarta Sans* da Google Fonts (licenza SIL Open Font License 1.1).
- **Immagini satellitari del globo 3D:** EOxCloudless by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2020) — licenza CC BY-NC-SA 4.0 (uso non commerciale / didattico).
- **Testi e anteprime fotografiche dell'API esterna:** Wikipedia / Wikimedia Foundation (licenza CC BY-SA 4.0).
- **Cartografia / geodati e codice librerie:** MapLibre GL JS (licenza BSD-3-Clause), Papa Parse (licenza MIT) e Swiper (licenza MIT) via jsDelivr CDN.
