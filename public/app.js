// ---------------------------------------------------------------------------
// Cliente do painel SIGHI — mapa (Leaflet) + tempo real (Socket.IO)
// ---------------------------------------------------------------------------

const socket = io();
const $ = (id) => document.getElementById(id);

const state = {
  regions: [],
  incidents: new Map(),
  selectedId: null,
  layers: new Map()   // incidentId -> { marker, circle, spread:[], lines:[] }
};

const LEVEL_COLOR = { critico: '#ef4444', elevado: '#f97316', moderado: '#eab308', baixo: '#22c55e' };
const LEVEL_CLASS = { critico: 'crit', elevado: 'high', moderado: 'mod', baixo: 'low' };

// ---- Mapa ---------------------------------------------------------------
const map = L.map('map', { zoomControl: true, attributionControl: false }).setView([-17.5, 35.5], 6);
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  maxZoom: 19
}).addTo(map);

const regionLayer = L.layerGroup().addTo(map);

function drawRegions(regions) {
  regionLayer.clearLayers();
  regions.forEach((r) => {
    L.circleMarker([r.lat, r.lng], {
      radius: 4, color: '#38bdf8', weight: 1, fillColor: '#38bdf8', fillOpacity: 0.5
    })
      .bindTooltip(`<b>${r.code}</b> · ${r.name}`, { direction: 'top' })
      .addTo(regionLayer);
  });
}

// ---- Socket -------------------------------------------------------------
socket.on('connect', () => setConn(true));
socket.on('disconnect', () => setConn(false));

socket.on('snapshot', ({ regions, incidents }) => {
  state.regions = regions;
  drawRegions(regions);
  fillCodeList(regions);
  incidents.forEach(upsertIncident);
  renderIncidentList();
});

socket.on('incident', (inc) => {
  upsertIncident(inc);
  renderIncidentList();
  if (state.selectedId === inc.id) renderDetail(inc);
});

socket.on('log', ({ message, at }) => addLog(message, at));
socket.on('system-log', ({ message, at }) => addLog(message, at, true));

function setConn(on) {
  const el = $('conn');
  el.className = 'conn ' + (on ? 'on' : 'off');
  el.innerHTML = `<span class="dot"></span> ${on ? 'ligado · tempo real' : 'desligado'}`;
}

// ---- Incidentes ---------------------------------------------------------
function upsertIncident(inc) {
  state.incidents.set(inc.id, inc);
  drawIncidentOnMap(inc);
  updateStats();
}

function drawIncidentOnMap(inc) {
  // Remove camadas antigas deste incidente.
  const old = state.layers.get(inc.id);
  if (old) {
    old.marker && map.removeLayer(old.marker);
    old.circle && map.removeLayer(old.circle);
    old.spread.forEach((l) => map.removeLayer(l));
    old.lines.forEach((l) => map.removeLayer(l));
  }

  const level = inc.risk?.level || 'moderado';
  const color = LEVEL_COLOR[level] || '#eab308';
  const size = 16 + (inc.risk?.score || 40) / 6;

  const icon = L.divIcon({
    className: '',
    html: `<div class="pulse-marker" style="width:${size}px;height:${size}px;background:${color};border:2px solid #fff;"></div>`,
    iconSize: [size, size], iconAnchor: [size / 2, size / 2]
  });

  const marker = L.marker([inc.position.lat, inc.position.lng], { icon, zIndexOffset: 1000 })
    .bindPopup(popupHtml(inc))
    .on('click', () => selectIncident(inc.id))
    .addTo(map);

  // Circulo de incerteza (raio de triangulacao).
  const circle = L.circle([inc.position.lat, inc.position.lng], {
    radius: (inc.uncertaintyKm || 3) * 1000,
    color, weight: 1, fillColor: color, fillOpacity: 0.08, dashArray: '5,6'
  }).addTo(map);

  // Projecao de propagacao para vizinhos.
  const spread = [];
  const lines = [];
  (inc.spread || []).slice(0, 6).forEach((n) => {
    const c = LEVEL_COLOR[n.level] || '#eab308';
    spread.push(L.circleMarker([n.lat, n.lng], {
      radius: 5 + n.score / 15, color: c, weight: 1, fillColor: c, fillOpacity: 0.25
    }).bindTooltip(`${n.name} · risco ${n.score} · ETA ${n.etaMin}min`, { direction: 'top' }).addTo(map));
    lines.push(L.polyline([[inc.position.lat, inc.position.lng], [n.lat, n.lng]], {
      color: c, weight: 1, opacity: 0.25, dashArray: '2,8'
    }).addTo(map));
  });

  state.layers.set(inc.id, { marker, circle, spread, lines });
}

function popupHtml(inc) {
  return `<b>${inc.id}</b> · ${inc.eventLabel}<br>${inc.originName}<br>
    Risco <b style="color:${LEVEL_COLOR[inc.risk?.level]}">${inc.risk?.score ?? '—'}</b>
    · confiança ${(inc.confidence * 100).toFixed(0)}%`;
}

function renderIncidentList() {
  const list = $('inc-list');
  const items = [...state.incidents.values()].sort((a, b) => b.createdAt - a.createdAt);
  $('inc-count').textContent = items.filter((i) => i.status !== 'resolvido').length;

  if (!items.length) {
    list.innerHTML = '<p class="muted small">Sem incidentes. Corra a demo ou registe um evento.</p>';
    return;
  }
  list.innerHTML = items.map((inc) => {
    const lvl = LEVEL_CLASS[inc.risk?.level] || 'mod';
    const active = inc.id === state.selectedId ? 'active' : '';
    return `<div class="inc-item ${lvl} ${active}" data-id="${inc.id}">
      <div class="h">
        <span class="id">${inc.id}</span>
        <span class="status-pill ${inc.status}">${statusLabel(inc.status)}</span>
      </div>
      <div class="title">${inc.eventLabel}</div>
      <div class="meta">${inc.originName} · ${inc.province}</div>
      <div class="h" style="margin-top:6px">
        <span class="badge ${lvl}">Risco ${inc.risk?.score ?? '—'}</span>
        <span class="meta">${inc.reports.length} relatos · ±${(inc.uncertaintyKm||0).toFixed(1)}km</span>
      </div>
    </div>`;
  }).join('');

  list.querySelectorAll('.inc-item').forEach((el) =>
    el.addEventListener('click', () => selectIncident(el.dataset.id)));
}

function selectIncident(id) {
  state.selectedId = id;
  const inc = state.incidents.get(id);
  if (!inc) return;
  map.flyTo([inc.position.lat, inc.position.lng], 9, { duration: 0.8 });
  $('btn-report').disabled = false;
  renderIncidentList();
  renderDetail(inc);
}

function renderDetail(inc) {
  const card = $('detail');
  card.hidden = false;
  const lvl = LEVEL_CLASS[inc.risk?.level] || 'mod';
  const color = LEVEL_COLOR[inc.risk?.level] || '#eab308';

  const notifs = (inc.notifications || []).map((n) =>
    `<div class="notif-item"><span>${n.authority}<br><span class="meta">${n.role} · ${n.channel}</span></span>
     <span class="st ${n.status}">${n.status === 'confirmado' ? '✓ confirmado' : '⋯ enviado'}${n.responseTimeMs ? ` (${(n.responseTimeMs/1000).toFixed(1)}s)` : ''}</span></div>`
  ).join('') || '<p class="muted small">Ainda sem notificações.</p>';

  const spread = (inc.spread || []).slice(0, 6).map((n) =>
    `<div class="spread-item"><span>${n.name} <span class="meta">· ${n.distanceKm}km · ETA ${n.etaMin}min</span></span>
     <span class="badge ${LEVEL_CLASS[n.level]}">${n.score}</span></div>`
  ).join('') || '<p class="muted small">Sem propagação prevista.</p>';

  const timeline = (inc.timeline || []).slice(-8).reverse().map((t) =>
    `<div class="tl-item"><span class="t">${fmtTime(t.at)}</span>${t.message}</div>`
  ).join('');

  card.innerHTML = `<div id="detail-body">
    <div class="h" style="display:flex;justify-content:space-between;align-items:center">
      <span class="id meta">${inc.id}</span>
      <span class="status-pill ${inc.status}">${statusLabel(inc.status)}</span>
    </div>
    <h3>${inc.eventLabel}</h3>
    <div class="meta">${inc.originName} · ${inc.province} · origem: ${sourceLabel(inc.source)}</div>

    <div class="risk-gauge">
      <div class="gauge-ring" style="background:conic-gradient(${color} ${(inc.risk?.score||0)*3.6}deg, #22344d 0);">
        <div style="width:52px;height:52px;border-radius:50%;background:var(--card);display:grid;place-items:center;color:${color}">${inc.risk?.score ?? '—'}</div>
      </div>
      <div>
        <div class="badge ${lvl}">Nível ${inc.risk?.level ?? '—'}</div>
        <div class="kv" style="margin-top:6px">
          <span class="k">Confiança</span><span>${(inc.confidence*100).toFixed(0)}%</span>
          <span class="k">Incerteza</span><span>±${(inc.uncertaintyKm||0).toFixed(1)} km</span>
          <span class="k">Relatos</span><span>${inc.reports.length}</span>
        </div>
      </div>
    </div>

    <div class="section-t">Autoridades notificadas</div>
    ${notifs}

    <div class="section-t">Propagação prevista (modelo preditivo)</div>
    ${spread}

    <div class="section-t">Cronologia</div>
    ${timeline}

    <div class="actions">
      ${inc.status === 'detetado' || inc.status === 'confirmado'
        ? `<button class="btn btn-primary" onclick="act('${inc.id}','notify')">Notificar autoridades</button>` : ''}
      ${inc.status !== 'resposta-ativa' && inc.status !== 'resolvido'
        ? `<button class="btn" onclick="act('${inc.id}','dispatch')">Ativar resposta</button>` : ''}
      ${inc.status !== 'resolvido'
        ? `<button class="btn" onclick="act('${inc.id}','resolve')">Resolver</button>` : ''}
    </div>
  </div>`;
}

window.act = async (id, action) => {
  await fetch(`/api/incidents/${id}/${action}`, { method: 'POST' });
};

// ---- Formularios --------------------------------------------------------
$('btn-create').addEventListener('click', async () => {
  const code = $('in-code').value.trim();
  if (!code) return flashHint('Introduza um código.', true);
  const body = {
    code,
    eventType: $('in-type').value,
    source: 'protecao-civil',
    signals: { rainfallMm: +$('in-rain').value || 0, windKmh: +$('in-wind').value || 0 }
  };
  const res = await fetch('/api/incidents', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const data = await res.json();
  if (data.error) return flashHint(data.error, true);
  flashHint('Incidente registado.', false);
  selectIncident(data.id);
  $('in-code').value = '';
});

$('btn-report').addEventListener('click', async () => {
  if (!state.selectedId) return;
  const code = $('in-report').value.trim();
  if (!code) return;
  const res = await fetch(`/api/incidents/${state.selectedId}/reports`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, confidence: 0.8, source: 'cidadao' })
  });
  const data = await res.json();
  if (data.error) return flashHint(data.error, true);
  $('in-report').value = '';
});

$('btn-demo').addEventListener('click', async () => {
  await fetch('/api/demo/run', { method: 'POST' });
});

// Validacao do codigo em tempo real.
$('in-code').addEventListener('input', debounce(async (e) => {
  const code = e.target.value.trim();
  const hint = $('code-hint');
  if (!code) { hint.textContent = ''; hint.className = 'hint'; return; }
  const res = await fetch('/api/resolve/' + encodeURIComponent(code));
  if (res.ok) {
    const d = await res.json();
    hint.textContent = `✓ ${d.region.name} (${d.region.province})${d.exact ? '' : ' — aproximado'}`;
    hint.className = 'hint ok';
  } else {
    hint.textContent = '✗ código não reconhecido';
    hint.className = 'hint err';
  }
}, 250));

function fillCodeList(regions) {
  $('codes').innerHTML = regions.map((r) => `<option value="${r.code}">${r.name}</option>`).join('');
}

// ---- Stats + log --------------------------------------------------------
function updateStats() {
  const incs = [...state.incidents.values()];
  const active = incs.filter((i) => i.status !== 'resolvido');
  const critical = active.filter((i) => i.risk?.level === 'critico').length;
  const reports = incs.reduce((s, i) => s + i.reports.length, 0);
  $('stats').innerHTML = `
    <div class="stat"><div class="v">${active.length}</div><div class="k">Ativos</div></div>
    <div class="stat"><div class="v" style="color:var(--crit)">${critical}</div><div class="k">Críticos</div></div>
    <div class="stat"><div class="v" style="color:var(--accent)">${reports}</div><div class="k">Relatos</div></div>`;
}

function addLog(message, at, system = false) {
  const el = $('syslog');
  const line = document.createElement('div');
  line.className = 'line';
  line.innerHTML = `<span class="t">${fmtTime(at)}</span>${system ? '<b>■ </b>' : ''}${message}`;
  el.prepend(line);
  while (el.children.length > 60) el.removeChild(el.lastChild);
}

// ---- Utils --------------------------------------------------------------
function statusLabel(s) {
  return { detetado: 'Detetado', confirmado: 'Confirmado', 'resposta-ativa': 'Resposta ativa', resolvido: 'Resolvido' }[s] || s;
}
function sourceLabel(s) {
  return { meteorologia: 'Meteorologia (INAM)', cidadao: 'Cidadão', 'protecao-civil': 'Proteção Civil', demo: 'Demo' }[s] || s;
}
function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
function flashHint(msg, isErr) {
  const h = $('code-hint');
  h.textContent = msg;
  h.className = 'hint ' + (isErr ? 'err' : 'ok');
}
function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
