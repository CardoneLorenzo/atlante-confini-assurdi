// Base iniziale di test per verificare mappa Leaflet e API Wikipedia.
// Nel passo successivo collegheremo la sorgente dati esterna (Google Sheets CSV o Supabase).

const ANOMALIE_PROVA = [
  {
    id: 'baarle-hertog',
    nome: 'Baarle-Hertog / Baarle-Nassau',
    paesi: 'Belgio, Paesi Bassi',
    continente: 'Europa',
    categoria: 'enclave',
    latitudine: 51.4436,
    longitudine: 4.9317,
    visitabile: 'Sì, liberamente',
    descrizione: 'Cittadina divisa in 26 frammenti territoriali tra Belgio e Paesi Bassi.',
    wiki_titolo: 'Baarle-Hertog'
  },
  {
    id: 'isola-dei-fagiani',
    nome: 'Isola dei Fagiani',
    paesi: 'Francia, Spagna',
    continente: 'Europa',
    categoria: 'condominio',
    latitudine: 43.3428,
    longitudine: -1.7652,
    visitabile: 'Visibile dalla riva (accesso riservato)',
    descrizione: 'Condominio fluviale che cambia amministrazione ogni sei mesi.',
    wiki_titolo: 'Isola dei Fagiani'
  },
  {
    id: 'bir-tawil',
    nome: 'Bir Tawil',
    paesi: 'Egitto, Sudan',
    continente: 'Africa',
    categoria: 'terra_nullius',
    latitudine: 21.8706,
    longitudine: 33.7372,
    visitabile: 'Deserto remoto, accesso complesso',
    descrizione: 'Trapezio di territorio tra Egitto e Sudan non rivendicato da nessuno dei due Stati.',
    wiki_titolo: 'Bir Tawil'
  }
];

// URL dell'API esterna (Wikipedia REST API - senza chiave, CORS attivo)
const WIKI_API_BASE = 'https://it.wikipedia.org/api/rest_v1/page/summary/';

const statoDatiEl = document.getElementById('stato-dati');
const listaEl = document.getElementById('lista-anomalie');
const wikiPanelEl = document.getElementById('wiki-panel');
const filtroCategoriaEl = document.getElementById('filtro-categoria');
const filtroContinenteEl = document.getElementById('filtro-continente');

let map = null;
let markersLayer = null;

function initMap() {
  if (typeof L === 'undefined') {
    document.getElementById('map').innerHTML =
      '<div class="state-box state-error">Impossibile caricare la libreria mappa (Leaflet).</div>';
    return;
  }

  map = L.map('map').setView([35, 12], 3);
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

function renderAnomalie(items) {
  listaEl.innerHTML = '';
  if (markersLayer) {
    markersLayer.clearLayers();
  }

  if (items.length === 0) {
    statoDatiEl.hidden = false;
    statoDatiEl.className = 'state-box';
    statoDatiEl.textContent = 'Nessuna anomalia trovata con i filtri selezionati.';
    listaEl.hidden = true;
    return;
  }

  statoDatiEl.hidden = true;
  listaEl.hidden = false;

  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'card';

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = `${item.categoria} · ${item.continente}`;

    const h3 = document.createElement('h3');
    h3.textContent = item.nome;

    const meta = document.createElement('p');
    meta.className = 'meta-note';
    meta.textContent = `${item.paesi} — Visitabilità: ${item.visitabile}`;

    const desc = document.createElement('p');
    desc.textContent = item.descrizione;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.textContent = 'Zoom & scheda Wikipedia';
    btn.addEventListener('click', () => {
      if (map) {
        map.setView([item.latitudine, item.longitudine], 8);
      }
      caricaDettaglioWikipedia(item.wiki_titolo);
    });

    card.append(badge, h3, meta, desc, btn);
    listaEl.appendChild(card);

    if (map && markersLayer) {
      const marker = L.marker([item.latitudine, item.longitudine]).addTo(markersLayer);
      marker.bindPopup(`<strong>${item.nome}</strong><br>${item.paesi}`);
      marker.on('click', () => caricaDettaglioWikipedia(item.wiki_titolo));
    }
  });
}

function applicaFiltri() {
  const cat = filtroCategoriaEl.value;
  const cont = filtroContinenteEl.value;

  const filtrati = ANOMALIE_PROVA.filter((item) => {
    const matchCat = cat === 'tutte' || item.categoria === cat;
    const matchCont = cont === 'tutti' || item.continente === cont;
    return matchCat && matchCont;
  });

  renderAnomalie(filtrati);
}

initMap();
applicaFiltri();

filtroCategoriaEl.addEventListener('change', applicaFiltri);
filtroContinenteEl.addEventListener('change', applicaFiltri);
