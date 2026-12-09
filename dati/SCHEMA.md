# Schema dei dati — Atlante dei Confini Assurdi

## 1. Sorgente e aggiornamento
- **Tecnologia scelta:** Google Sheets pubblicato sul web in formato CSV (`output=csv`).
- **Chi aggiorna i dati e come:** L'autore del sito modifica o aggiunge righe direttamente sul foglio Google Sheets collegato, senza modificare HTML, CSS o JavaScript.
- **Quantità attuale:** 18 anomalie geografiche reali distribuite tra Europa, Africa, America e Asia.
- **Cosa mostra la pagina:** La pagina `atlante.html` scarica il CSV, effettua il parsing tramite Papa Parse, posiziona i punti di interesse sul globo 3D MapLibre GL JS, genera le schede filtrabili per testo, categoria e continente e gestisce i quattro stati (*caricamento*, *dati*, *nessun dato*, *errore*).

## 2. Entità e campi (`anomalie`)

| Campo | Tipo | Chiave / Vincolo | Esempio | Descrizione |
| --- | --- | --- | --- | --- |
| `id` | string | Chiave primaria (slug) | `baarle-hertog` | Identificativo univoco dell'anomalia |
| `nome` | string | Obbligatorio | `Baarle-Hertog / Baarle-Nassau` | Nome del luogo o dell'enclave |
| `paesi` | string | Obbligatorio | `Belgio, Paesi Bassi` | Stati coinvolti nell'anomalia |
| `continente` | string | Obbligatorio | `Europa` | Macro-area geografica per i filtri |
| `categoria` | string | Enum | `enclave` | `enclave`, `condominio`, `terra_nullius`, `fuso_orario`, `confine_insolito` |
| `latitudine` | number | Obbligatorio | `51.4436` | Coordinata geografica per la mappa |
| `longitudine` | number | Obbligatorio | `4.9317` | Coordinata geografica per la mappa |
| `visitabile` | string | Obbligatorio | `Sì, liberamente` | Indicazione pratica per i viaggiatori |
| `descrizione` | string | Obbligatorio | `Cittadina divisa in 26 frammenti...` | Spiegazione sintetica della curiosità |
| `wiki_titolo` | string | Opzionale | `Baarle-Hertog` | Titolo della voce su Wikipedia (usato per l'API esterna) |
| `immagine_url` | string | Opzionale | `https://...` | URL immagine con licenza aperta |
| `immagine_autore` | string | Condizionale | `Nome Autore` | Autore dell'immagine (se presente) |
| `immagine_licenza` | string | Condizionale | `CC BY-SA 4.0` | Licenza d'uso dell'immagine (se presente) |

## 3. Schema visivo (Mermaid)

```mermaid
erDiagram
    ANOMALIA_GEOGRAFICA {
        string id PK
        string nome
        string paesi
        string continente
        string categoria
        float latitudine
        float longitudine
        string visitabile
        string descrizione
        string wiki_titolo
        string immagine_url
        string immagine_autore
        string immagine_licenza
    }

    WIKIPEDIA_API {
        string title PK
        string extract
        string thumbnail_url
        string page_url
    }

    ANOMALIA_GEOGRAFICA ||--o| WIKIPEDIA_API : "arricchita live via wiki_titolo"
```
