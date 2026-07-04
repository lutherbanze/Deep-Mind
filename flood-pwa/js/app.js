// js/app.js
// Wires data, geolocation, distance ranking, and the map together.

const RISK_LABELS = {
  Baixo: { class: "risk-baixo" },
  Médio: { class: "risk-medio" },
  Alto: { class: "risk-alto" },
  Crítico: { class: "risk-critico" },
};

const TIPO_LABELS = {
  escola: "Escola",
  igreja: "Igreja",
  centro_comunitario: "Centro Comunitário",
};

const EVENT_LABELS = {
  cheia: "Cheia / Inundação",
  vento_forte: "Vento forte",
  ciclone: "Ciclone",
  incendio: "Incêndio",
  sismo: "Sismo",
  desconhecido: "Ocorrência",
};

const state = {
  shelters: [],
  risk: null,
  userLocation: null,
  selectedShelterId: null,
  map: null,
  // Integração SIGHI (rede da sala de operações).
  sighi: {
    on: false,
    regions: [],
    nearest: null,   // { region, distanceKm }
    incidents: new Map(),
  },
};

// `live` (opcional) = { score, level } vindo do modelo preditivo do SIGHI.
function renderRisk(riskValue, zona, live) {
  const card = document.getElementById("risk-card");
  const info = RISK_LABELS[riskValue] || RISK_LABELS["Médio"];

  card.className = "";
  card.classList.add(info.class);

  const liveHtml = live
    ? `<div class="risk-live">Risco ao vivo · rede SIGHI</div>
       <div class="risk-score">Índice preditivo: ${live.score}/100</div>`
    : "";

  card.innerHTML = `
    <div class="risk-zona">${zona}</div>
    <div class="risk-label">
      <span class="risk-dot ${info.class}"></span>
      Risco de Inundação: ${riskValue}
    </div>
    ${liveHtml}
  `;
}

function renderShelterList(shelters) {
  const container = document.getElementById("shelters-list");

  if (!shelters.length) {
    container.innerHTML = `<div class="loading-text">Nenhum abrigo encontrado.</div>`;
    return;
  }

  container.innerHTML = shelters
    .map(
      (s) => `
    <button class="shelter-card" data-id="${s.id}">
      <div class="shelter-main">
        <div class="shelter-name">${s.nome}</div>
        <div class="shelter-meta">${TIPO_LABELS[s.tipo] || s.tipo} · Capacidade: ${s.capacidade}</div>
      </div>
      <div class="shelter-distance">${s.distanceKm.toFixed(1)} km</div>
    </button>
  `
    )
    .join("");

  container.querySelectorAll(".shelter-card").forEach((card) => {
    card.addEventListener("click", () => selectShelter(Number(card.dataset.id)));
  });
}

function selectShelter(shelterId) {
  state.selectedShelterId = shelterId;

  document.querySelectorAll(".shelter-card").forEach((card) => {
    card.classList.toggle("selected", Number(card.dataset.id) === shelterId);
  });

  const shelter = state.shelters.find((s) => s.id === shelterId);
  if (!shelter || !state.map) return;

  document.getElementById("map-hint").textContent =
    `Rota estimada até ${shelter.nome}.`;

  showShelterRoute(state.map, state.userLocation, shelter);
}

function setupDemoRiskSelector() {
  const select = document.getElementById("demo-risk-select");
  select.addEventListener("change", (e) => {
    state.risk.risco = e.target.value;
    renderRisk(state.risk.risco, state.risk.zona);
  });
}

// ---- Integração SIGHI --------------------------------------------------

function setSighiStatus(on) {
  state.sighi.on = on;
  const el = document.getElementById("sighi-status");
  el.className = "sighi-status " + (on ? "online" : "offline");
  el.textContent = on ? "● SIGHI ao vivo" : "● local";
}

// Depois de ter localização e regiões, prepara o formulário de relato e
// tenta obter o risco AO VIVO da zona do cidadão a partir do modelo preditivo.
async function setupSighi() {
  const ok = await sighiInit();
  if (!ok) {
    document.getElementById("report-zone").textContent =
      "Rede SIGHI indisponível — a funcionar em modo local.";
    return;
  }
  setSighiStatus(true);

  const regions = await sighiRegions();
  state.sighi.regions = regions;
  const nearest = sighiNearestCode(state.userLocation, regions);
  state.sighi.nearest = nearest;

  if (nearest) {
    document.getElementById("report-zone").textContent =
      `A sua zona: ${nearest.region.name} (código ${nearest.region.code})`;
    document.getElementById("report-code").value = nearest.region.code;

    // Risco ao vivo para a zona do cidadão (modelo preditivo do SIGHI).
    const prediction = await sighiPredict(nearest.region.code, "cheia", {
      rainfallMm: 90,
      windKmh: 60,
    });
    if (prediction && prediction.epicenter) {
      const level = prediction.epicenter.level;
      state.risk = { zona: nearest.region.name, risco: sighiPwaRisk(level) };
      renderRisk(state.risk.risco, state.risk.zona, prediction.epicenter);
    }
  }

  const btn = document.getElementById("report-btn");
  btn.disabled = false;
  btn.addEventListener("click", sendReport);

  document.getElementById("alerts-section").hidden = false;
  sighiConnectLive({
    onSnapshot: (snap) => {
      (snap.incidents || []).forEach((i) => state.sighi.incidents.set(i.id, i));
      renderAlerts();
    },
    onIncident: (inc) => {
      state.sighi.incidents.set(inc.id, inc);
      renderAlerts();
    },
    onStatus: setSighiStatus,
  });
}

async function sendReport() {
  const btn = document.getElementById("report-btn");
  const result = document.getElementById("report-result");
  const code = document.getElementById("report-code").value.trim() ||
    (state.sighi.nearest && state.sighi.nearest.region.code);
  const eventType = document.getElementById("report-type").value;

  if (!code) {
    result.className = "report-result err";
    result.textContent = "Sem código de zona para enviar.";
    return;
  }

  btn.disabled = true;
  result.className = "report-result";
  result.textContent = "A enviar alerta…";

  const res = await sighiReport({ code, eventType, signals: { rainfallMm: 110, windKmh: 90 } });
  btn.disabled = false;

  if (!res) {
    result.className = "report-result err";
    result.textContent = "Não foi possível enviar. Tente novamente.";
    return;
  }

  result.className = "report-result ok";
  if (res.mode === "refino" && res.triangulation) {
    const t = res.triangulation;
    result.innerHTML =
      `✓ Alerta enviado. O seu relato ajudou a refinar a posição para ` +
      `<strong>±${t.uncertaintyKm.toFixed(1)} km</strong> ` +
      `(confiança ${Math.round(t.confidence * 100)}%, ${t.reportCount} relatos).`;
  } else {
    result.innerHTML =
      "✓ Alerta enviado às autoridades. Obrigado por ajudar a proteger a sua comunidade.";
  }
}

function renderAlerts() {
  const container = document.getElementById("alerts-list");
  const items = [...state.sighi.incidents.values()]
    .filter((i) => i.status !== "resolvido")
    .sort((a, b) => (b.risk?.score || 0) - (a.risk?.score || 0));

  if (!items.length) {
    container.innerHTML =
      `<div class="loading-text">Sem alertas ativos na sua região.</div>`;
    return;
  }

  container.innerHTML = items
    .map((inc) => {
      const cls = RISK_LABELS[sighiPwaRisk(inc.risk?.level)]?.class || "risk-medio";
      const dist = distanceToIncident(inc);
      const distTxt = dist != null ? ` · a ${dist.toFixed(0)} km` : "";
      return `
      <div class="alert-card ${cls}">
        <div class="alert-top">
          <span class="alert-title">${EVENT_LABELS[inc.eventType] || inc.eventLabel || "Ocorrência"}</span>
          <span class="alert-badge ${cls}">Risco ${inc.risk?.score ?? "—"}</span>
        </div>
        <div class="alert-meta">${inc.originName} · ${inc.province}${distTxt}</div>
        <div class="alert-status">${statusText(inc.status)}</div>
      </div>`;
    })
    .join("");
}

function statusText(status) {
  return {
    detetado: "Em verificação",
    confirmado: "Confirmado — autoridades notificadas",
    "resposta-ativa": "Resposta ativa no terreno",
    resolvido: "Resolvido",
  }[status] || status;
}

function distanceToIncident(inc) {
  if (!state.userLocation || !inc.position) return null;
  return haversineDistanceKm(
    state.userLocation.lat,
    state.userLocation.lng,
    inc.position.lat,
    inc.position.lng
  );
}

async function init() {
  document.getElementById("risk-card").innerHTML =
    `<div class="loading-text">A obter localização e nível de risco...</div>`;
  document.getElementById("shelters-list").innerHTML =
    `<div class="loading-text">A carregar abrigos...</div>`;

  const [{ shelters, risk }, userLocation] = await Promise.all([
    loadData(),
    getUserLocation(),
  ]);

  state.shelters = shelters;
  state.risk = risk;
  state.userLocation = userLocation;

  renderRisk(risk.risco, risk.zona);
  setupDemoRiskSelector();

  const ranked = nearestShelters(userLocation, shelters, 5);
  state.shelters = ranked; // keep distanceKm attached for later lookup
  renderShelterList(ranked);

  state.map = initMap("map", userLocation);
  showUserMarker(state.map, userLocation);

  if (userLocation.isFallback) {
    document.getElementById("map-hint").textContent =
      "Localização aproximada (permissão de GPS não concedida). Selecione um abrigo para ver a rota.";
  } else {
    document.getElementById("map-hint").textContent =
      "Selecione um abrigo para ver a rota.";
  }

  // Integração opcional com a rede SIGHI (não bloqueia o fluxo local).
  setupSighi();
}

document.addEventListener("DOMContentLoaded", init);
