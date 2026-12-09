# Atlante dei Confini Assurdi

> **Nota:** Questo `README.md` è una base iniziale da aggiornare man mano che completi il dataset, la moodboard e i test su GitHub Pages.

## Tema e pubblico di riferimento
**Atlante dei Confini Assurdi** è una guida digitale dedicata ad appassionati di geografia, viaggi insoliti e curiosità geopolitiche. Racconta enclavi, exclavi, condomini internazionali, *terrae nullius* e confini bizzarri sparsi per il mondo.

Chi visita il sito può:
- esplorare le anomalie geografiche su una mappa interattiva filtrando per categoria e continente;
- leggere schede sintetiche su storia, accessibilità per i viaggiatori e curiosità di ogni luogo;
- consultare un glossario visivo per distinguere le diverse tipologie di confini anomali.

## Pagine del sito
- `index.html`: pagina introduttiva con presentazione del progetto, anomalie in evidenza e accesso rapido all'atlante.
- `atlante.html`: mappa interattiva, filtri, elenco delle anomalie generate dalla sorgente dati e pannello di approfondimento live tramite API esterna.
- `tipologie.html`: guida alle tipologie di confini (enclave, exclave, condominio, terra nullius, fusi orari anomali) con fonti e licenze.

## Sorgente dei dati e aggiornamento
- **Sorgente:** Google Sheets pubblicato sul web in formato CSV (`pub?gid=0&single=true&output=csv`).
- **Come si aggiornano i dati:** modificando o aggiungendo righe nel foglio Google Sheets collegato; la pagina `atlante.html` scarica e legge il CSV aggiornato all'apertura senza toccare il codice del sito.
- **Documentazione tecnica:** vedi [dati/SCHEMA.md](dati/SCHEMA.md).

## API esterna usata
- **Wikipedia REST API** (`https://it.wikipedia.org/api/rest_v1/page/summary/{titolo}`): gratuita, senza chiave API, compatibile con richieste CORS dal browser. Viene interrogata nella pagina `atlante.html` per mostrare il riassunto enciclopedico aggiornato e l'eventuale anteprima visiva del luogo selezionato, con gestione d'errore isolata nella propria sezione.

## Librerie da CDN e motivo della scelta
- **MapLibre GL JS (v5)** (jsDelivr CDN): scelta per visualizzare il pianeta in 3D (proiezione *globe* stile Google Earth) con supporto nativo a mouse su desktop e touch su smartphone, animazioni di volo sui punti di interesse e marker accessibili.
- **Papa Parse** (jsDelivr CDN): scelta per convertire in modo affidabile il file CSV pubblicato da Google Sheets in oggetti JavaScript gestendo correttamente virgole e virgolette nei testi.

## Strumenti e modelli AI usati
- **Antigravity** (assistente AI per progettazione, generazione codice e revisione documentazione) — vedi il diario dettagliato in [progettazione/resoconto-ai.md](progettazione/resoconto-ai.md).

## Fonti e licenze dei contenuti di altri
- **Caratteri tipografici:** *Fraunces* e *Plus Jakarta Sans* da Google Fonts (licenza SIL Open Font License 1.1).
- **Immagini satellitari del globo 3D:** EOxCloudless by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2020) — licenza CC BY-NC-SA 4.0 (uso non commerciale / didattico).
- **Testi e anteprime dell'API esterna:** Wikipedia / Wikimedia Foundation (licenza CC BY-SA 4.0).
- *(Aggiungere qui fonti e licenze delle eventuali immagini inserite nel dataset).*
