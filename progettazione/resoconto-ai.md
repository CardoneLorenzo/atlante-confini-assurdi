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
