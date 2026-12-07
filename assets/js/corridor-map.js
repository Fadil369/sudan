// Lazy-loaded Sudan Sovereign Corridor Atlas (Leaflet 1.9.4 + SRI + Offline SVG Fallback).
import { $, $$, lang, reducedMotion, t } from './core.js';

const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_CSS_SRI = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
const LEAFLET_JS_SRI = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
const GEOJSON_URL = 'assets/data/sudan-corridors.geojson';
const DEFAULT_BRIEF_URL = 'https://fadil369.github.io/sudan/?view=nus';

const TOUR_STOPS = {
  slide_01_macro: { lat: 16.2, lng: 34.5, zoom: 6 },
  slide_02_port_sudan: { lat: 19.6158, lng: 37.2164, zoom: 11 },
  slide_03_khartoum: { lat: 15.5007, lng: 32.5599, zoom: 11 },
  slide_04_wad_madani: { lat: 14.4012, lng: 33.5199, zoom: 11 },
};

const CATEGORY_LABELS = {
  primary_hub: { ar: 'مركز رئيسي', en: 'Primary Hub' },
  sector_node: { ar: 'عقدة قطاعية', en: 'Sector Node' },
  corridor: { ar: 'ممر استراتيجي', en: 'Strategic Corridor' },
  deployment_zone: { ar: 'نطاق انتشار', en: 'Deployment Zone' },
};

const state = {
  initPromise: null,
  geojson: null,
  mode: null, // 'leaflet' | 'svg'
  map: null,
  basemaps: null,
  activeBasemapKey: null,
  layers: null,
  layerControl: null,
  boundsGroup: null,
  featureLayers: new Map(), // id -> { feature, layer }
  visibleLayers: {
    primary_hub: true,
    sector_node: true,
    corridor: true,
    deployment_zone: true,
  },
  activeTour: 'reset',
  themeObserver: null,
  controlsBound: false,
};

function isDarkTheme() {
  return document.documentElement.dataset.theme === 'dark';
}

function safeBriefUrl(raw) {
  return typeof raw === 'string' && raw.startsWith('https://') ? raw : DEFAULT_BRIEF_URL;
}

function propText(props, key) {
  if (!props) return '';
  if (lang === 'ar' && props[`${key}_ar`]) return String(props[`${key}_ar`]);
  return props[key] != null ? String(props[key]) : '';
}

function loadCssOnce(href, integrity) {
  const existing = document.querySelector(`link[data-atlas-css="${href}"]`);
  if (existing) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.integrity = integrity;
    link.crossOrigin = 'anonymous';
    link.dataset.atlasCss = href;
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      reject(new Error(`Failed to load stylesheet: ${href}`));
    };
    document.head.appendChild(link);
  });
}

function loadScriptOnce(src, integrity) {
  if (window.L) return Promise.resolve(window.L);
  const existing = document.querySelector(`script[data-atlas-js="${src}"]`);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(window.L), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load script: ${src}`)), { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.integrity = integrity;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.dataset.atlasJs = src;
    script.onload = () => (window.L ? resolve(window.L) : reject(new Error('Leaflet global missing')));
    script.onerror = () => {
      script.remove();
      reject(new Error(`Failed to load script: ${src}`));
    };
    document.head.appendChild(script);
  });
}

async function fetchGeoJson() {
  if (state.geojson) return state.geojson;
  const res = await fetch(GEOJSON_URL);
  if (!res.ok) throw new Error(`GeoJSON HTTP ${res.status}`);
  const data = await res.json();
  state.geojson = data;
  return data;
}

function buildPopupNode(props) {
  const wrap = document.createElement('div');
  wrap.className = 'vs-leaflet-popup';
  wrap.dir = lang === 'ar' ? 'rtl' : 'ltr';

  const badge = document.createElement('span');
  badge.className = 'vs-popup-badge';
  const cat = CATEGORY_LABELS[props.category];
  badge.textContent = cat ? t(cat.ar, cat.en) : String(props.category || '').replace(/_/g, ' ');
  wrap.appendChild(badge);

  const title = document.createElement('div');
  title.className = 'vs-popup-title';
  title.textContent = propText(props, 'name') || t('عنصر جغرافي', 'Feature');
  wrap.appendChild(title);

  const addMeta = (labelAr, labelEn, value) => {
    if (!value) return;
    const row = document.createElement('div');
    row.className = 'vs-popup-meta';
    const strong = document.createElement('strong');
    strong.textContent = `${t(labelAr, labelEn)}: `;
    row.appendChild(strong);
    row.appendChild(document.createTextNode(value));
    wrap.appendChild(row);
  };

  addMeta('الدور', 'Role', propText(props, 'role'));
  addMeta('القطاع', 'Sector', propText(props, 'sector'));
  addMeta('رمز الممر', 'Corridor', props.corridor_code ? String(props.corridor_code) : '');
  if (props.phase != null) {
    addMeta('المرحلة', 'Phase', `${t('المرحلة', 'Phase')} ${props.phase}`);
  }

  const link = document.createElement('a');
  link.className = 'vs-popup-link';
  link.href = safeBriefUrl(props.brief_url);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = t('افتح الموجز التفاعلي ←', 'Open Interactive Brief →');
  wrap.appendChild(link);

  return wrap;
}

function buildTooltipNode(props) {
  const span = document.createElement('span');
  span.textContent = propText(props, 'name');
  return span;
}

function syncBasemapToTheme() {
  if (!state.map || !state.basemaps) return;
  if (state.activeBasemapKey === 'satellite') return;
  const targetKey = isDarkTheme() ? 'dark' : 'light';
  if (state.activeBasemapKey === targetKey) return;
  const prev = state.basemaps[state.activeBasemapKey];
  const next = state.basemaps[targetKey];
  if (prev && state.map.hasLayer(prev)) state.map.removeLayer(prev);
  if (next && !state.map.hasLayer(next)) next.addTo(state.map);
  state.activeBasemapKey = targetKey;
}

function mountLayerControl(L) {
  if (!state.map || !state.basemaps || !state.layers) return;
  if (state.layerControl) state.layerControl.remove();
  const baseMaps = {
    [t('ورق خفيف (نهاري)', 'Vellum Light')]: state.basemaps.light,
    [t('تكتيكي داكن (ليلي)', 'Dark Tactical')]: state.basemaps.dark,
    [t('صور فضائية (Esri)', 'Satellite (Esri)')]: state.basemaps.satellite,
  };
  const overlayMaps = {
    [t('المراكز الرئيسية', 'Primary Hubs')]: state.layers.primary_hub,
    [t('العقد القطاعية', 'Sector Nodes')]: state.layers.sector_node,
    [t('الممرات الاستراتيجية (A–E)', 'Strategic Corridors (A–E)')]: state.layers.corridor,
    [t('نطاقات الانتشار (1–5)', 'Deployment Zones (1–5)')]: state.layers.deployment_zone,
  };
  state.layerControl = L.control.layers(baseMaps, overlayMaps, { collapsed: true }).addTo(state.map);
}

function initLeafletMap(L, geojson, canvas) {
  canvas.textContent = '';
  const map = L.map(canvas, { zoomControl: true, scrollWheelZoom: false }).setView([16.2, 34.5], 6);

  const light = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    maxZoom: 19,
  });
  const dark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    maxZoom: 19,
  });
  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  });

  state.basemaps = { light, dark, satellite };
  state.activeBasemapKey = isDarkTheme() ? 'dark' : 'light';
  state.basemaps[state.activeBasemapKey].addTo(map);

  map.on('baselayerchange', (ev) => {
    if (ev.layer === light) state.activeBasemapKey = 'light';
    else if (ev.layer === dark) state.activeBasemapKey = 'dark';
    else if (ev.layer === satellite) state.activeBasemapKey = 'satellite';
  });

  const layers = {
    primary_hub: L.layerGroup().addTo(map),
    sector_node: L.layerGroup().addTo(map),
    corridor: L.layerGroup().addTo(map),
    deployment_zone: L.layerGroup().addTo(map),
  };

  state.map = map;
  state.layers = layers;
  state.featureLayers.clear();

  L.geoJSON(geojson, {
    pointToLayer(feature, latlng) {
      const p = feature.properties || {};
      const isPrimary = p.category === 'primary_hub';
      return L.circleMarker(latlng, {
        radius: isPrimary ? 8 : 6.5,
        fillColor: p.color || (isPrimary ? '#00E5FF' : '#F59E0B'),
        color: '#10243f',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95,
      });
    },
    style(feature) {
      const p = feature.properties || {};
      if (feature.geometry.type === 'LineString') {
        return {
          color: p.color || '#38BDF8',
          weight: p.stroke_width || 3.5,
          opacity: 0.9,
        };
      }
      if (feature.geometry.type === 'Polygon') {
        return {
          color: p.fill_color || '#00E5FF',
          weight: 2,
          opacity: 0.9,
          fillColor: p.fill_color || '#00E5FF',
          fillOpacity: p.fill_opacity || 0.25,
        };
      }
      return {};
    },
    onEachFeature(feature, layer) {
      const p = feature.properties || {};
      layer.bindPopup(() => buildPopupNode(p), { className: 'vs-leaflet-popup-wrap' });
      layer.bindTooltip(() => buildTooltipNode(p), { sticky: true, direction: 'top' });

      if (layers[p.category]) layers[p.category].addLayer(layer);
      if (feature.id) state.featureLayers.set(feature.id, { feature, layer });
    },
  });

  mountLayerControl(L);

  const boundsGroup = L.featureGroup(Object.values(layers));
  state.boundsGroup = boundsGroup;
  if (boundsGroup.getLayers().length > 0) {
    map.fitBounds(boundsGroup.getBounds().pad(0.08));
  }

  state.mode = 'leaflet';

  if (!state.themeObserver) {
    state.themeObserver = new MutationObserver(() => syncBasemapToTheme());
    state.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }
}

function projectLonLat([lon, lat]) {
  const minLon = 29.0;
  const maxLon = 38.6;
  const minLat = 11.8;
  const maxLat = 22.6;
  const width = 680;
  const height = 460;
  const pad = 28;
  const x = pad + ((lon - minLon) / (maxLon - minLon)) * (width - pad * 2);
  const y = height - pad - ((lat - minLat) / (maxLat - minLat)) * (height - pad * 2);
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function renderSvgFallback(geojson, canvas) {
  canvas.textContent = '';
  const svgNS = 'http://www.w3.org/2000/svg';

  const wrap = document.createElement('div');
  wrap.className = 'nus-atlas-fallback';

  const note = document.createElement('p');
  note.className = 'fine';
  note.textContent = t(
    'وضع المخطط التفاعلي المحلي (SVG) — يعمل بدون اتصال بشبكة الخرائط الخارجية.',
    'Local interactive SVG schematic mode — works offline without external map tiles.',
  );
  wrap.appendChild(note);

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 680 460');
  svg.setAttribute('class', 'nus-atlas-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', t('مخطط الممرات الاستراتيجية في السودان', 'Sudan Strategic Corridors Schematic'));

  const detailBox = document.createElement('div');
  detailBox.className = 'nus-atlas-detail';

  const showFeatureDetail = (feat) => {
    detailBox.textContent = '';
    detailBox.appendChild(buildPopupNode(feat.properties || {}));
  };

  const groups = {
    deployment_zone: document.createElementNS(svgNS, 'g'),
    corridor: document.createElementNS(svgNS, 'g'),
    sector_node: document.createElementNS(svgNS, 'g'),
    primary_hub: document.createElementNS(svgNS, 'g'),
  };

  for (const [cat, g] of Object.entries(groups)) {
    g.setAttribute('data-svg-layer', cat);
    if (!state.visibleLayers[cat]) g.style.display = 'none';
    svg.appendChild(g);
  }

  for (const feat of geojson.features || []) {
    const p = feat.properties || {};
    const geom = feat.geometry || {};
    const targetGroup = groups[p.category];
    if (!targetGroup) continue;

    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates?.[0])) {
      const pts = geom.coordinates[0].map((c) => projectLonLat(c).join(',')).join(' ');
      const poly = document.createElementNS(svgNS, 'polygon');
      poly.setAttribute('points', pts);
      poly.setAttribute('fill', p.fill_color || '#00E5FF');
      poly.setAttribute('fill-opacity', String(p.fill_opacity || 0.25));
      poly.setAttribute('stroke', p.fill_color || '#00E5FF');
      poly.setAttribute('stroke-width', '1.5');
      poly.setAttribute('tabindex', '0');
      poly.addEventListener('click', () => showFeatureDetail(feat));
      targetGroup.appendChild(poly);
    } else if (geom.type === 'LineString' && Array.isArray(geom.coordinates)) {
      const pts = geom.coordinates.map((c) => projectLonLat(c).join(',')).join(' ');
      const line = document.createElementNS(svgNS, 'polyline');
      line.setAttribute('points', pts);
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', p.color || '#38BDF8');
      line.setAttribute('stroke-width', String(p.stroke_width || 3));
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('stroke-linejoin', 'round');
      line.setAttribute('tabindex', '0');
      line.addEventListener('click', () => showFeatureDetail(feat));
      targetGroup.appendChild(line);
    } else if (geom.type === 'Point' && Array.isArray(geom.coordinates)) {
      const [cx, cy] = projectLonLat(geom.coordinates);
      const isPrimary = p.category === 'primary_hub';
      const circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx', String(cx));
      circle.setAttribute('cy', String(cy));
      circle.setAttribute('r', isPrimary ? '7.5' : '5.5');
      circle.setAttribute('fill', p.color || (isPrimary ? '#00E5FF' : '#F59E0B'));
      circle.setAttribute('stroke', '#10243f');
      circle.setAttribute('stroke-width', '1.8');
      circle.setAttribute('tabindex', '0');
      circle.addEventListener('click', () => showFeatureDetail(feat));
      targetGroup.appendChild(circle);

      if (isPrimary || state.activeTour === feat.id) {
        const label = document.createElementNS(svgNS, 'text');
        label.setAttribute('x', String(cx + 10));
        label.setAttribute('y', String(cy + 4));
        label.setAttribute('class', 'nus-svg-label');
        label.textContent = propText(p, 'name');
        targetGroup.appendChild(label);
      }
    }
  }

  const initialFeat =
    (geojson.features || []).find((f) => f.id === (state.activeTour === 'reset' ? 'slide_01_macro' : state.activeTour)) ||
    (geojson.features || [])[0];
  if (initialFeat) showFeatureDetail(initialFeat);

  wrap.appendChild(svg);
  wrap.appendChild(detailBox);
  canvas.appendChild(wrap);
  state.mode = 'svg';
}

function goToTourStop(stopId) {
  state.activeTour = stopId;
  for (const btn of $$('[data-atlas-tour]')) {
    const active = btn.dataset.atlasTour === stopId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  }

  if (state.mode === 'leaflet' && state.map) {
    if (stopId === 'reset') {
      if (state.boundsGroup && state.boundsGroup.getLayers().length > 0) {
        const bounds = state.boundsGroup.getBounds().pad(0.08);
        if (reducedMotion()) state.map.fitBounds(bounds, { animate: false });
        else state.map.flyToBounds(bounds, { duration: 1.1 });
      }
      return;
    }
    const stop = TOUR_STOPS[stopId];
    if (!stop) return;
    if (reducedMotion()) state.map.setView([stop.lat, stop.lng], stop.zoom, { animate: false });
    else state.map.flyTo([stop.lat, stop.lng], stop.zoom, { duration: 1.3 });

    const entry = state.featureLayers.get(stopId);
    if (entry && entry.layer && state.map.hasLayer(entry.layer)) {
      entry.layer.openPopup();
    }
  } else if (state.mode === 'svg' && state.geojson) {
    const canvas = $('#nusMapCanvas');
    if (canvas) renderSvgFallback(state.geojson, canvas);
  }
}

function toggleLayer(layerKey) {
  if (!(layerKey in state.visibleLayers)) return;
  const next = !state.visibleLayers[layerKey];
  state.visibleLayers[layerKey] = next;

  for (const btn of $$('[data-atlas-layer]')) {
    if (btn.dataset.atlasLayer === layerKey) {
      btn.classList.toggle('active', next);
      btn.setAttribute('aria-pressed', String(next));
    }
  }

  if (state.mode === 'leaflet' && state.map && state.layers?.[layerKey]) {
    const group = state.layers[layerKey];
    if (next && !state.map.hasLayer(group)) group.addTo(state.map);
    else if (!next && state.map.hasLayer(group)) state.map.removeLayer(group);
  } else if (state.mode === 'svg') {
    const svgGroup = $(`[data-svg-layer="${layerKey}"]`);
    if (svgGroup) svgGroup.style.display = next ? '' : 'none';
  }
}

function bindAtlasControls() {
  if (state.controlsBound) return;
  const root = $('#nusAtlas');
  if (!root) return;
  state.controlsBound = true;

  root.addEventListener('click', (event) => {
    const tourBtn = event.target.closest('[data-atlas-tour]');
    if (tourBtn) {
      goToTourStop(tourBtn.dataset.atlasTour);
      return;
    }
    const layerBtn = event.target.closest('[data-atlas-layer]');
    if (layerBtn) {
      toggleLayer(layerBtn.dataset.atlasLayer);
    }
  });
}

export async function initCorridorAtlas() {
  const canvas = $('#nusMapCanvas');
  if (!canvas) return;
  bindAtlasControls();

  if (state.initPromise) {
    await state.initPromise;
    if (state.mode === 'leaflet' && state.map) {
      requestAnimationFrame(() => state.map.invalidateSize());
    }
    return;
  }

  state.initPromise = (async () => {
    const geojson = await fetchGeoJson();
    try {
      await loadCssOnce(LEAFLET_CSS, LEAFLET_CSS_SRI);
      const L = await loadScriptOnce(LEAFLET_JS, LEAFLET_JS_SRI);
      initLeafletMap(L, geojson, canvas);
    } catch {
      renderSvgFallback(geojson, canvas);
    }
  })();

  try {
    await state.initPromise;
  } catch {
    state.initPromise = null;
  }
}

export function refreshCorridorAtlas() {
  if (!state.geojson) return;
  if (state.mode === 'leaflet' && window.L) {
    mountLayerControl(window.L);
    for (const { feature, layer } of state.featureLayers.values()) {
      const p = feature.properties || {};
      if (layer.getPopup()?.isOpen()) {
        layer.setPopupContent(buildPopupNode(p));
      }
      if (layer.getTooltip()) {
        layer.setTooltipContent(buildTooltipNode(p));
      }
    }
  } else if (state.mode === 'svg') {
    const canvas = $('#nusMapCanvas');
    if (canvas) renderSvgFallback(state.geojson, canvas);
  }
}
