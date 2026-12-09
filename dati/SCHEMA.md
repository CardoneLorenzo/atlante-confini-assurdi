# Schema dei dati — Atlante dei Confini Assurdi

> **Stato:** Bozza iniziale da completare una volta creato il foglio Google Sheets (pubblicato come CSV) o la tabella su Supabase.

## 1. Sorgente e aggiornamento
- **Tecnologia scelta:** Google Sheets pubblicato sul web come CSV *(oppure Supabase)*.
- **Chi aggiorna i dati e come:** L'autore del sito modifica o aggiunge righe direttamente dal foglio di calcolo (o dalla dashboard Supabase), senza modificare HTML, CSS o JavaScript.
- **Quantità prevista:** 15–20 anomalie geografiche reali distribuite in diversi continenti.
- **Cosa mostra la pagina:** La pagina `atlante.html` legge l'elenco completo, popola i marker sulla mappa Leaflet, genera le schede filtrabili per categoria/continente e gestisce i quattro stati (*caricamento*, *dati*, *nessun dato*, *errore*).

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
