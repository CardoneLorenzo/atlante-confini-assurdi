// Sorgente dati strutturata: Google Sheets pubblicato in formato CSV
const DATA_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vRl6IU9aoK_rG-F9g4lBP_leKXhfqUBXouST3AanYOzUHVMx2G-mQGjqoTq38_Xtiom5nXTE3Yrs9LM/pub?gid=0&single=true&output=csv';

// API esterna (Wikipedia REST API - senza chiave, CORS attivo)
const WIKI_API_BASE = 'https://it.wikipedia.org/api/rest_v1/page/summary/';

const GLOBE_DEFAULT_VIEW = {
  center: [12, 28],
  zoom: 1.5,
  pitch: 0,
  bearing: 0
};

const ETICHETTE_CATEGORIA = {
  enclave: 'Enclave / Exclave',
  condominio: 'Condominio',
  terra_nullius: 'Terra nullius',
  fuso_orario: 'Fuso orario anomalo',
  confine_insolito: 'Confine insolito'
};

const ORDINE_CONTINENTI = ['Europa', 'Africa', 'America', 'Asia', 'Oceania'];

const statoDatiEl = document.getElementById('stato-dati');
const conteggioEl = document.getElementById('conteggio-anomalie');
const cartelleEl = document.getElementById('cartelle-continenti');
const folderTabsEl = document.getElementById('folder-tabs');
const folderPanelEl = document.getElementById('folder-panel');
const listaEl = document.getElementById('lista-anomalie');
const wikiPanelEl = document.getElementById('wiki-panel');
const filtroRicercaEl = document.getElementById('filtro-ricerca');
const filtroCategoriaEl = document.getElementById('filtro-categoria');
const filtroContinenteEl = document.getElementById('filtro-continente');
const btnResetGloboEl = document.getElementById('btn-reset-globo');
const inizioGloboEl = document.getElementById('inizio-globo');
const globoSezioneEl = document.getElementById('globo');
const globeWrapperEl = document.getElementById('globe-wrapper');
const btnFullscreenEl = document.getElementById('btn-fullscreen-globo');
const btnExitFullscreenEl = document.getElementById('btn-exit-fullscreen');

let anomalie = [];
let datiCaricati = false;
let continenteAttivo = null;
let gruppiCorrenti = new Map();
let totaleFiltrateCorrenti = 0;
let markerValidiCorrenti = 0;
let map = null;
let pinVisibili = []; // anomalie con pin attualmente sul globo
let pinLayerPronto = false;
let activePopup = null;
let pseudoFullscreen = false;
const wikiCache = new Map();

function parseCoord(val) {
  if (val === undefined || val === null || val === '') return NaN;
  const parsed = Number(String(val).trim().replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : NaN;
}

function hasValidCoords(item) {
  return (
    Number.isFinite(item.latitudine) &&
    Number.isFinite(item.longitudine) &&
    Math.abs(item.latitudine) <= 90 &&
    Math.abs(item.longitudine) <= 180
  );
}

function normalizzaRiga(row) {
  return {
    id: (row.id || '').trim(),
    nome: (row.nome || '').trim(),
    paesi: (row.paesi || '').trim(),
    continente: (row.continente || '').trim(),
    categoria: (row.categoria || '').trim(),
    latitudine: parseCoord(row.latitudine),
    longitudine: parseCoord(row.longitudine),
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
    if (cartelleEl) cartelleEl.hidden = false;
    return;
  }

  if (cartelleEl) cartelleEl.hidden = true;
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

function initGlobe() {
  if (typeof maplibregl === 'undefined') {
    document.getElementById('map').innerHTML =
      '<div class="state-box state-error">Impossibile caricare la libreria 3D (MapLibre GL JS).</div>';
    return;
  }

  map = new maplibregl.Map({
    container: 'map',
    center: GLOBE_DEFAULT_VIEW.center,
    zoom: GLOBE_DEFAULT_VIEW.zoom,
    pitch: GLOBE_DEFAULT_VIEW.pitch,
    bearing: GLOBE_DEFAULT_VIEW.bearing,
    maxZoom: 16,
    style: {
      version: 8,
      projection: { type: 'globe' },
      sources: {
        satellite: {
          type: 'raster',
          tiles: [
            'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg'
          ],
          tileSize: 256,
          maxzoom: 14,
          attribution: 'EOxCloudless by EOX IT Services GmbH (CC BY-NC-SA 4.0)'
        }
      },
      layers: [
        {
          id: 'satellite-layer',
          type: 'raster',
          source: 'satellite'
        }
      ],
      sky: {
        'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0]
      }
    }
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

  map.on('style.load', () => {
    if (typeof map.setProjection === 'function') {
      map.setProjection({ type: 'globe' });
    }
  });

  map.on('load', inizializzaPinLayer);
}

// ---------- Pin disegnati direttamente nella mappa (WebGL) ----------
// Sono un layer della mappa e non elementi HTML: si muovono insieme al globo
// nello stesso fotogramma, senza ritardi, e quelli sul lato nascosto non si vedono.
function creaIconaPin() {
  const pr = 2; // pixel ratio: icona nitida su schermi ad alta densità
  const w = 40;
  const h = 56;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Goccia con la punta in basso
  ctx.beginPath();
  ctx.moveTo(20, 54);
  ctx.bezierCurveTo(20, 54, 4, 34, 4, 20);
  ctx.arc(20, 20, 16, Math.PI, 0);
  ctx.bezierCurveTo(36, 34, 20, 54, 20, 54);
  ctx.closePath();
  ctx.fillStyle = '#a63428';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Punto bianco al centro
  ctx.beginPath();
  ctx.arc(20, 20, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  return { data: ctx.getImageData(0, 0, w, h), pixelRatio: pr };
}

function pinGeoJSON() {
  return {
    type: 'FeatureCollection',
    features: pinVisibili.map((item, indice) => ({
      type: 'Feature',
      properties: { indice },
      geometry: { type: 'Point', coordinates: [item.longitudine, item.latitudine] }
    }))
  };
}

function aggiornaPinSuGlobo() {
  if (!map || !pinLayerPronto) return;
  map.getSource('anomalie-pin').setData(pinGeoJSON());
}

function inizializzaPinLayer() {
  const icona = creaIconaPin();
  map.addImage('pin-anomalia', icona.data, { pixelRatio: icona.pixelRatio });

  map.addSource('anomalie-pin', { type: 'geojson', data: pinGeoJSON() });
  map.addLayer({
    id: 'anomalie-pin-layer',
    type: 'symbol',
    source: 'anomalie-pin',
    layout: {
      'icon-image': 'pin-anomalia',
      'icon-size': 0.8,
      'icon-anchor': 'bottom',
      'icon-allow-overlap': true,
      'icon-ignore-placement': true
    }
  });
  pinLayerPronto = true;

  map.on('click', 'anomalie-pin-layer', (e) => {
    const feature = e.features && e.features[0];
    if (!feature) return;
    const item = pinVisibili[feature.properties.indice];
    if (item) selezionaAnomalia(item);
  });
  map.on('mouseenter', 'anomalie-pin-layer', () => {
    map.getCanvas().style.cursor = 'pointer';
  });
  map.on('mouseleave', 'anomalie-pin-layer', () => {
    map.getCanvas().style.cursor = '';
  });

  aggiornaPinSuGlobo(); // i dati possono essere arrivati prima della mappa
}

function clearMarkers() {
  pinVisibili = [];
  aggiornaPinSuGlobo();
  if (activePopup) {
    activePopup.remove();
    activePopup = null;
  }
}

// Riassunto Wikipedia con cache: popup e pannello laterale usano la stessa richiesta
function fetchWikiSummary(titolo) {
  if (!wikiCache.has(titolo)) {
    const richiesta = fetch(WIKI_API_BASE + encodeURIComponent(titolo)).then((response) => {
      if (!response.ok) {
        throw new Error(`Risposta HTTP ${response.status}`);
      }
      return response.json();
    });
    richiesta.catch(() => wikiCache.delete(titolo));
    wikiCache.set(titolo, richiesta);
  }
  return wikiCache.get(titolo);
}

// Helper condiviso per popup del globo e card dell'elenco: usa immagine_url o l'anteprima Wikipedia
function creaBloccoFoto(item, { boxClass, imgClass = '', creditClass, onUpdate } = {}) {
  if (!item.immagine_url && !item.wiki_titolo) return null;

  const wrapper = document.createElement('div');
  const photoBox = document.createElement('div');
  photoBox.className = boxClass;
  wrapper.appendChild(photoBox);

  const rimuoviFoto = () => {
    wrapper.remove();
    if (onUpdate) onUpdate();
  };

  const mostraFoto = (src, autore, licenza) => {
    const img = document.createElement('img');
    if (imgClass) img.className = imgClass;
    img.alt = `Foto di ${item.nome}`;
    img.loading = 'lazy';
    img.addEventListener('error', rimuoviFoto);
    img.src = src;
    photoBox.appendChild(img);

    if (autore || licenza) {
      const creditEl = document.createElement('p');
      creditEl.className = creditClass;
      creditEl.textContent = `Foto: ${autore || 'Autore non indicato'}${licenza ? ` (${licenza})` : ''}`;
      wrapper.appendChild(creditEl);
    }
    if (onUpdate) onUpdate();
  };

  if (item.immagine_url) {
    mostraFoto(item.immagine_url, item.immagine_autore, item.immagine_licenza);
  } else {
    fetchWikiSummary(item.wiki_titolo)
      .then((data) => {
        if (!wrapper.isConnected) return;
        const src =
          (data.thumbnail && data.thumbnail.source) ||
          (data.originalimage && data.originalimage.source);
        if (src) {
          mostraFoto(src, 'Wikipedia', 'CC BY-SA, vedi la voce');
        } else {
          rimuoviFoto();
        }
      })
      .catch(() => {
        if (wrapper.isConnected) rimuoviFoto();
      });
  }

  return wrapper;
}

function creaPopupNode(item, popupRef) {
  const box = document.createElement('div');

  const bloccoFoto = creaBloccoFoto(item, {
    boxClass: 'popup-photo',
    creditClass: 'popup-credit',
    onUpdate: () => {
      // Ricalcola la posizione del popup dopo il cambio di altezza
      if (popupRef.current) popupRef.current.setLngLat(popupRef.current.getLngLat());
    }
  });
  if (bloccoFoto) {
    box.appendChild(bloccoFoto);
  }

  const strong = document.createElement('strong');
  strong.className = 'popup-title';
  strong.textContent = item.nome;

  const luogo = document.createElement('p');
  luogo.className = 'popup-place';
  luogo.textContent = item.continente ? `${item.paesi} · ${item.continente}` : item.paesi;

  box.append(strong, luogo);

  if (item.wiki_titolo) {
    const link = document.createElement('a');
    link.className = 'popup-link';
    link.href = `https://it.wikipedia.org/wiki/${encodeURIComponent(item.wiki_titolo.replace(/ /g, '_'))}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Apri su Wikipedia';
    box.appendChild(link);
  }

  return box;
}

function focusSulGlobo(item) {
  if (!map || !hasValidCoords(item)) return;

  map.flyTo({
    center: [item.longitudine, item.latitudine],
    zoom: 9,
    pitch: 40,
    duration: 1600,
    essential: true
  });

  if (activePopup) {
    activePopup.remove();
  }

  const popupRef = { current: null };
  activePopup = new maplibregl.Popup({ offset: 26, maxWidth: '260px' })
    .setLngLat([item.longitudine, item.latitudine])
    .setDOMContent(creaPopupNode(item, popupRef))
    .addTo(map);
  popupRef.current = activePopup;
}

// Selezione di un'anomalia da pin, card o link: globo + approfondimento Wikipedia + cartella continente
function selezionaAnomalia(item, { scroll = false } = {}) {
  const targetScroll = inizioGloboEl || globoSezioneEl;
  if (scroll && targetScroll) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    targetScroll.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }
  if (item.continente && gruppiCorrenti.has(item.continente) && continenteAttivo !== item.continente) {
    continenteAttivo = item.continente;
    renderFolderTabs();
    renderCartellaAttiva();
  }
  focusSulGlobo(item);
  caricaDettaglioWikipedia(item.wiki_titolo);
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
    const data = await fetchWikiSummary(titolo);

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

function raggruppaPerContinente(items) {
  const mappa = new Map();
  items.forEach((item) => {
    const chiave = item.continente || 'Altro';
    if (!mappa.has(chiave)) mappa.set(chiave, []);
    mappa.get(chiave).push(item);
  });

  const ordinati = new Map();
  ORDINE_CONTINENTI.forEach((cont) => {
    if (mappa.has(cont)) {
      ordinati.set(cont, mappa.get(cont));
      mappa.delete(cont);
    }
  });
  Array.from(mappa.keys())
    .sort((a, b) => a.localeCompare(b, 'it'))
    .forEach((cont) => ordinati.set(cont, mappa.get(cont)));

  return ordinati;
}

function creaIconaCartella() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z');
  svg.appendChild(path);
  return svg;
}

function creaCardAnomalia(item) {
  const card = document.createElement('article');
  card.className = 'card card-interactive card-clickable';

  const bloccoFoto = creaBloccoFoto(item, {
    boxClass: 'card-media',
    imgClass: 'card-img',
    creditClass: 'card-credit'
  });
  if (bloccoFoto) {
    card.appendChild(bloccoFoto);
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

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn';
  btn.textContent = 'Vola sul globo & Wikipedia';
  btn.addEventListener('click', () => selezionaAnomalia(item, { scroll: true }));
  actions.appendChild(btn);
  card.appendChild(actions);

  // Tutta la card è cliccabile (il pulsante resta il punto di accesso da tastiera)
  card.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    selezionaAnomalia(item, { scroll: true });
  });

  return card;
}

function renderFolderTabs() {
  if (!folderTabsEl) return;
  folderTabsEl.innerHTML = '';

  gruppiCorrenti.forEach((lista, continente) => {
    const attivo = continente === continenteAttivo;
    const tabId = `tab-${slugify(continente)}`;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = tabId;
    tab.className = 'folder-tab';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(attivo));
    tab.setAttribute('aria-controls', 'folder-panel');

    const nomeSpan = document.createElement('span');
    nomeSpan.textContent = continente;

    const countSpan = document.createElement('span');
    countSpan.className = 'folder-count';
    countSpan.textContent = String(lista.length);

    tab.append(creaIconaCartella(), nomeSpan, countSpan);

    tab.addEventListener('click', () => {
      if (continenteAttivo === continente) return;
      continenteAttivo = continente;
      renderFolderTabs();
      renderCartellaAttiva();
    });

    folderTabsEl.appendChild(tab);
  });
}

function renderCartellaAttiva() {
  listaEl.innerHTML = '';
  const itemsCartella = gruppiCorrenti.get(continenteAttivo) || [];

  if (folderPanelEl && continenteAttivo) {
    folderPanelEl.setAttribute('aria-labelledby', `tab-${slugify(continenteAttivo)}`);
  }

  itemsCartella.forEach((item) => {
    listaEl.appendChild(creaCardAnomalia(item));
  });

  conteggioEl.hidden = false;
  const labelTotale =
    totaleFiltrateCorrenti === 1 ? '1 anomalia trovata' : `${totaleFiltrateCorrenti} anomalie trovate`;
  const labelCartella =
    itemsCartella.length === 1 ? '1 nella cartella' : `${itemsCartella.length} nella cartella`;
  const testoBase = `${labelTotale} (${labelCartella} ${continenteAttivo}).`;

  conteggioEl.textContent =
    markerValidiCorrenti === 0
      ? `${testoBase} (Attenzione: nessuna coordinata valida trovata nel CSV per i pin sul globo.)`
      : testoBase;
}

function renderAnomalie(items) {
  listaEl.innerHTML = '';
  clearMarkers();

  if (anomalie.length === 0) {
    mostraStatoDati('nessun_dato', 'La sorgente dati non contiene ancora nessuna anomalia.', false);
    return;
  }

  if (items.length === 0) {
    mostraStatoDati('nessun_dato', 'Nessuna anomalia corrisponde ai filtri selezionati.', true);
    return;
  }

  mostraStatoDati('dati');

  markerValidiCorrenti = 0;
  items.forEach((item) => {
    if (map && hasValidCoords(item)) {
      markerValidiCorrenti += 1;
      pinVisibili.push(item);
    }
  });
  aggiornaPinSuGlobo();

  totaleFiltrateCorrenti = items.length;
  gruppiCorrenti = raggruppaPerContinente(items);

  if (!continenteAttivo || !gruppiCorrenti.has(continenteAttivo)) {
    continenteAttivo = gruppiCorrenti.keys().next().value || null;
  }

  renderFolderTabs();
  renderCartellaAttiva();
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

function slugify(testo) {
  return String(testo)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Apre direttamente un caso quando si arriva con atlante.html?id=... (es. dalla Home)
function apriAnomaliaDaURL() {
  const richiesto = new URLSearchParams(window.location.search).get('id');
  if (!richiesto) return;

  const chiave = slugify(richiesto);
  const item =
    anomalie.find((a) => a.id === richiesto) ||
    anomalie.find((a) => slugify(a.id) === chiave) ||
    anomalie.find((a) => slugify(a.wiki_titolo) === chiave) ||
    anomalie.find((a) => slugify(a.nome).includes(chiave) || chiave.includes(slugify(a.nome)));

  if (item) {
    selezionaAnomalia(item, { scroll: true });
  }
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
    apriAnomaliaDaURL();
  } catch (err) {
    datiCaricati = false;
    mostraStatoDati(
      'errore',
      `Errore nel caricamento della sorgente dati (${err.message}). Il globo e la guida restano comunque utilizzabili.`
    );
  }
}

initGlobe();
caricaAnomalieDaCSV();

filtroRicercaEl.addEventListener('input', applicaFiltri);
filtroCategoriaEl.addEventListener('change', applicaFiltri);
filtroContinenteEl.addEventListener('change', applicaFiltri);

if (btnResetGloboEl) {
  btnResetGloboEl.addEventListener('click', () => {
    if (!map) return;
    if (activePopup) {
      activePopup.remove();
      activePopup = null;
    }
    map.flyTo({
      center: GLOBE_DEFAULT_VIEW.center,
      zoom: GLOBE_DEFAULT_VIEW.zoom,
      pitch: GLOBE_DEFAULT_VIEW.pitch,
      bearing: GLOBE_DEFAULT_VIEW.bearing,
      duration: 1400,
      essential: true
    });
  });
}

// ---------- Schermo intero del globo ----------
function globoInSchermoIntero() {
  return (
    document.fullscreenElement === globeWrapperEl ||
    document.webkitFullscreenElement === globeWrapperEl ||
    pseudoFullscreen
  );
}

function aggiornaUISchermoIntero() {
  const attivo = globoInSchermoIntero();
  globeWrapperEl.classList.toggle('is-fullscreen', attivo);
  document.body.classList.toggle('has-globe-fullscreen', attivo);
  document.documentElement.classList.toggle('globe-lock', attivo);

  if (btnFullscreenEl) {
    btnFullscreenEl.setAttribute('aria-pressed', String(attivo));
    btnFullscreenEl.textContent = attivo ? 'Esci da schermo intero' : 'Schermo intero';
  }
  if (btnExitFullscreenEl) {
    btnExitFullscreenEl.hidden = !attivo;
  }

  // Il canvas deve adattarsi alle nuove dimensioni del contenitore
  if (map) {
    map.resize();
    setTimeout(() => map && map.resize(), 150);
  }
}

async function entraSchermoIntero() {
  const richiesta = globeWrapperEl.requestFullscreen || globeWrapperEl.webkitRequestFullscreen;
  if (richiesta) {
    try {
      await richiesta.call(globeWrapperEl);
      return;
    } catch (err) {
      // Se il browser rifiuta, si passa alla modalità "a tutta pagina"
    }
  }
  // Alternativa per i browser senza API Fullscreen sugli elementi (es. iPhone)
  pseudoFullscreen = true;
  aggiornaUISchermoIntero();
}

async function esciSchermoIntero() {
  pseudoFullscreen = false;
  const nativo = document.fullscreenElement || document.webkitFullscreenElement;
  if (nativo) {
    const esci = document.exitFullscreen || document.webkitExitFullscreen;
    try {
      await esci.call(document);
    } catch (err) {
      // niente da fare: l'evento fullscreenchange aggiorna comunque l'interfaccia
    }
  }
  aggiornaUISchermoIntero();
}

if (globeWrapperEl && btnFullscreenEl) {
  btnFullscreenEl.addEventListener('click', () => {
    if (globoInSchermoIntero()) {
      esciSchermoIntero();
    } else {
      entraSchermoIntero();
    }
  });

  if (btnExitFullscreenEl) {
    btnExitFullscreenEl.addEventListener('click', esciSchermoIntero);
  }

  document.addEventListener('fullscreenchange', aggiornaUISchermoIntero);
  document.addEventListener('webkitfullscreenchange', aggiornaUISchermoIntero);

  // Esc chiude anche la modalità "a tutta pagina" (quella nativa la gestisce il browser)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pseudoFullscreen) {
      esciSchermoIntero();
    }
  });
}

window.addEventListener('header:resize', () => {
  if (map) map.resize();
});
