// Sorgente dati strutturata: Google Sheets pubblicato in formato CSV
const DATA_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vRl6IU9aoK_rG-F9g4lBP_leKXhfqUBXouST3AanYOzUHVMx2G-mQGjqoTq38_Xtiom5nXTE3Yrs9LM/pub?gid=0&single=true&output=csv';

// API esterna (Wikipedia REST API - senza chiave, CORS attivo)
const WIKI_API_BASE = 'https://it.wikipedia.org/api/rest_v1/page/summary/';

const ETICHETTE_CATEGORIA = {
  enclave: 'Enclave / Exclave',
  condominio: 'Condominio',
  terra_nullius: 'Terra nullius',
  fuso_orario: 'Fuso orario anomalo',
  confine_insolito: 'Confine insolito'
};

const statoDatiEl = document.getElementById('stato-dati');
const conteggioEl = document.getElementById('conteggio-anomalie');
const listaEl = document.getElementById('lista-anomalie');
const wikiPanelEl = document.getElementById('wiki-panel');
const filtroRicercaEl = document.getElementById('filtro-ricerca');
const filtroCategoriaEl = document.getElementById('filtro-categoria');
const filtroContinenteEl = document.getElementById('filtro-continente');

let anomalie = [];
let datiCaricati = false;
let map = null;
let markersLayer = null;

function parseCoord(val) {
  if (val === undefined || val === null || val === '') return NaN;
  return Number(String(val).trim().replace(',', '.'));
}

function normalizzaRiga(row) {
  const lat = parseCoord(row.latitudine);
  const lon = parseCoord(row.longitudine);
  return {
    id: (row.id || '').trim(),
    nome: (row.nome || '').trim(),
    paesi: (row.paesi || '').trim(),
    continente: (row.continente || '').trim(),
    categoria: (row.categoria || '').trim(),
    latitudine: lat,
    longitudine: lon,
    visitabile: (row.visitabile || '').trim(),
    descrizione: (row.descrizione || '').trim(),
    wiki_titolo: (row.wiki_titolo || '').trim(),
    immagine_url: (row.immagine_url || '').trim(),
    immagine_autore: (row.immagine_autore || '').trim(),
    immagine_licenza: (row.immagine_licenza || '').trim()
  };
}

function mostraStatoDati(stato, messaggio, mostraReset = false) {
  if (stato === 'dati') {
    statoDatiEl.hidden = true;
    listaEl.hidden = false;
    return;
  }

  listaEl.hidden = true;
  conteggioEl.hidden = true;
  statoDatiEl.hidden = false;
  statoDatiEl.className = stato === 'errore' ? 'state-box state-error' : 'state-box';
  statoDatiEl.innerHTML = '';

  const p = document.createElement('p');
  p.style.margin = '0';
  p.textContent = messaggio;
  statoDatiEl.appendChild(p);

  if (mostraReset) {
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-secondary btn-small';
    resetBtn.textContent = 'Reimposta filtri';
    resetBtn.addEventListener('click', () => {
      filtroRicercaEl.value = '';
      filtroCategoriaEl.value = 'tutte';
      filtroContinenteEl.value = 'tutti';
      applicaFiltri();
    });
    statoDatiEl.appendChild(resetBtn);
  }
}

function initMap() {
  if (typeof L === 'undefined') {
    document.getElementById('map').innerHTML =
      '<div class="state-box state-error">Impossibile caricare la libreria mappa (Leaflet).</div>';
    return;
  }

  map = L.map('map').setView([30, 10], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
}

async function caricaDettaglioWikipedia(titolo) {
  if (!titolo) {
    wikiPanelEl.className = 'state-box';
    wikiPanelEl.textContent = 'Nessuna voce Wikipedia collegata a questa anomalia.';
    return;
  }

  wikiPanelEl.className = 'state-box';
  wikiPanelEl.textContent = 'Caricamento approfondimento da Wikipedia...';

  try {
    const response = await fetch(WIKI_API_BASE + encodeURIComponent(titolo));
    if (!response.ok) {
      throw new Error(`Risposta HTTP ${response.status}`);
    }
    const data = await response.json();

    wikiPanelEl.innerHTML = '';
    const titleEl = document.createElement('h3');
    titleEl.textContent = data.title || titolo;
    wikiPanelEl.appendChild(titleEl);

    if (data.thumbnail && data.thumbnail.source) {
      const img = document.createElement('img');
      img.src = data.thumbnail.source;
      img.alt = `Anteprima di ${data.title || titolo} da Wikipedia`;
      img.style.marginBottom = '0.75rem';
      img.style.borderRadius = '6px';
      wikiPanelEl.appendChild(img);
    }

    const extractEl = document.createElement('p');
    extractEl.textContent = data.extract || 'Nessun riassunto disponibile.';
    wikiPanelEl.appendChild(extractEl);

    if (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) {
      const link = document.createElement('a');
      link.href = data.content_urls.desktop.page;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Leggi la voce completa su Wikipedia';
      wikiPanelEl.appendChild(link);
    }
  } catch (err) {
    // Errore isolato nella sola sezione API, senza bloccare il resto della pagina
    wikiPanelEl.className = 'state-box state-error';
    wikiPanelEl.textContent =
      `Impossibile caricare i dati esterni da Wikipedia (${err.message}). Il resto dell'atlante resta consultabile.`;
  }
}

function creaPopupMarker(item) {
  const box = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = item.nome;
  const br = document.createElement('br');
  const paesi = document.createTextNode(item.paesi);
  box.append(strong, br, paesi);
  return box;
}

function renderAnomalie(items) {
  listaEl.innerHTML = '';
  if (markersLayer) {
    markersLayer.clearLayers();
  }

  if (anomalie.length === 0) {
    mostraStatoDati('nessun_dato', 'La sorgente dati non contiene ancora nessuna anomalia.', false);
    return;
  }

  if (items.length === 0) {
    mostraStatoDati('nessun_dato', 'Nessuna anomalia corrisponde ai filtri selezionati.', true);
    return;
  }

  mostraStatoDati('dati');
  conteggioEl.hidden = false;
  conteggioEl.textContent =
    items.length === 1
      ? '1 anomalia visualizzata.'
      : `${items.length} anomalie visualizzate su ${anomalie.length} totali.`;

  const coordsValide = [];

  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'card';

    if (item.immagine_url) {
      const img = document.createElement('img');
      img.className = 'card-img';
      img.src = item.immagine_url;
      img.alt = `Immagine di ${item.nome}`;
      img.loading = 'lazy';
      card.appendChild(img);
    }

    const badge = document.createElement('span');
    badge.className = 'badge';
    const labelCat = ETICHETTE_CATEGORIA[item.categoria] || item.categoria || 'Anomalia';
    badge.textContent = `${labelCat} · ${item.continente}`;

    const h3 = document.createElement('h3');
    h3.textContent = item.nome;

    const meta = document.createElement('p');
    meta.className = 'meta-note';
    meta.textContent = `${item.paesi} — Visitabilità: ${item.visitabile}`;

    const desc = document.createElement('p');
    desc.textContent = item.descrizione;

    card.append(badge, h3, meta, desc);

    if (item.immagine_url && (item.immagine_autore || item.immagine_licenza)) {
      const credits = document.createElement('p');
      credits.className = 'meta-note';
      credits.textContent = `Foto: ${item.immagine_autore || 'Autore non indicato'} (${item.immagine_licenza || 'licenza da verificare'})`;
      card.appendChild(credits);
    }

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.textContent = 'Zoom & scheda Wikipedia';
    btn.addEventListener('click', () => {
      if (map && Number.isFinite(item.latitudine) && Number.isFinite(item.longitudine)) {
        map.setView([item.latitudine, item.longitudine], 8);
      }
      caricaDettaglioWikipedia(item.wiki_titolo);
    });
    actions.appendChild(btn);
    card.appendChild(actions);

    listaEl.appendChild(card);

    if (map && markersLayer && Number.isFinite(item.latitudine) && Number.isFinite(item.longitudine)) {
      coordsValide.push([item.latitudine, item.longitudine]);
      const marker = L.marker([item.latitudine, item.longitudine]).addTo(markersLayer);
      marker.bindPopup(creaPopupMarker(item));
      marker.on('click', () => caricaDettaglioWikipedia(item.wiki_titolo));
    }
  });

  if (map && coordsValide.length > 0) {
    map.fitBounds(coordsValide, { padding: [30, 30], maxZoom: 6 });
  }
}

function applicaFiltri() {
  if (!datiCaricati) return;

  const query = filtroRicercaEl.value.trim().toLowerCase();
  const cat = filtroCategoriaEl.value;
  const cont = filtroContinenteEl.value;

  const filtrati = anomalie.filter((item) => {
    const matchQuery =
      !query ||
      item.nome.toLowerCase().includes(query) ||
      item.paesi.toLowerCase().includes(query) ||
      item.descrizione.toLowerCase().includes(query);
    const matchCat = cat === 'tutte' || item.categoria === cat;
    const matchCont = cont === 'tutti' || item.continente === cont;
    return matchQuery && matchCat && matchCont;
  });

  renderAnomalie(filtrati);
}

async function caricaAnomalieDaCSV() {
  mostraStatoDati('caricamento', 'Caricamento delle anomalie dal foglio Google Sheets in corso...');

  try {
    if (typeof Papa === 'undefined') {
      throw new Error('Libreria Papa Parse non caricata.');
    }

    const response = await fetch(DATA_CSV_URL);
    if (!response.ok) {
      throw new Error(`Risposta HTTP ${response.status} dalla sorgente dati.`);
    }

    const csvText = await response.text();
    const parsed = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim()
    });

    if (parsed.errors && parsed.errors.length > 0 && (!parsed.data || parsed.data.length === 0)) {
      throw new Error('Formato CSV non valido.');
    }

    anomalie = (parsed.data || [])
      .map(normalizzaRiga)
      .filter((item) => item.nome !== '');

    datiCaricati = true;
    applicaFiltri();
  } catch (err) {
    datiCaricati = false;
    mostraStatoDati(
      'errore',
      `Errore nel caricamento della sorgente dati (${err.message}). La mappa e la guida restano comunque utilizzabili.`
    );
  }
}

initMap();
caricaAnomalieDaCSV();

filtroRicercaEl.addEventListener('input', applicaFiltri);
filtroCategoriaEl.addEventListener('change', applicaFiltri);
filtroContinenteEl.addEventListener('change', applicaFiltri);
