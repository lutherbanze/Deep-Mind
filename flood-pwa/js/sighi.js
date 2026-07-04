// js/sighi.js
// Cliente opcional do backend SIGHI (Sistema de Identificacao Geografica
// Hibrida Inteligente). Liga o app do cidadao a' sala de operacoes:
//   - envia relatos por codigo geografico (inteligencia coletiva -> triangulacao)
//   - le o risco AO VIVO da regiao do cidadao (modelo preditivo)
//   - recebe alertas ativos em tempo real (Socket.IO, com fallback por polling)
//
// TUDO e' gracioso: se o servidor SIGHI nao estiver acessivel, cada funcao
// devolve null / false e o app continua a funcionar em modo local (mock JSON).

// Estado interno ao modulo (mesmo padrao de map.js).
let _base = null;        // URL base do SIGHI ('' = mesma origem) ou null se indisponivel
let _socket = null;
let _poll = null;

// Mapeamento dos niveis do SIGHI para as etiquetas do app do cidadao.
const SIGHI_TO_PWA_RISK = {
  baixo: "Baixo",
  moderado: "Médio",
  elevado: "Alto",
  critico: "Crítico",
};

// Descobre onde esta' o servidor SIGHI. Tenta, por ordem:
//   1. ?sighi=URL  ou  window.SIGHI_URL   (override manual)
//   2. a propria origem (quando servido de /cidadao pelo SIGHI)
//   3. http://localhost:3290              (app aberto isoladamente)
// Devolve true se encontrou um servidor SIGHI acessivel.
async function sighiInit() {
  const override =
    new URLSearchParams(location.search).get("sighi") || window.SIGHI_URL;
  const candidates = [];
  if (override) candidates.push(override.replace(/\/$/, ""));
  if (location.protocol.startsWith("http")) candidates.push(location.origin);
  candidates.push("http://localhost:3290");

  for (const base of candidates) {
    try {
      const res = await fetch(base + "/api/regions", { cache: "no-store" });
      if (res.ok) {
        _base = base === location.origin ? "" : base;
        console.log("[sighi] ligado ao servidor em", base || "(mesma origem)");
        return true;
      }
    } catch (_err) {
      /* tenta o proximo candidato */
    }
  }
  console.warn("[sighi] servidor indisponivel — a funcionar em modo local.");
  return false;
}

function sighiAvailable() {
  return _base !== null;
}

// Converte um nivel do SIGHI (baixo/moderado/elevado/critico) na etiqueta
// do app do cidadao (Baixo/Médio/Alto/Crítico).
function sighiPwaRisk(level) {
  return SIGHI_TO_PWA_RISK[level] || "Médio";
}

// ---- Leituras ----------------------------------------------------------

async function sighiRegions() {
  return getJSON("/api/regions", []);
}

async function sighiResolve(code) {
  return getJSON("/api/resolve/" + encodeURIComponent(code), null);
}

async function sighiIncidents() {
  return getJSON("/api/incidents", []);
}

// Previsao de risco/propagacao para um codigo, sem criar incidente.
async function sighiPredict(code, eventType = "cheia", signals = {}) {
  return postJSON("/api/predict", { code, eventType, signals }, null);
}

// ---- Escrita: relato do cidadao ---------------------------------------

// Envia um relato. Se ja' existir um incidente ABERTO do mesmo tipo na
// mesma provincia, contribui para esse (inteligencia coletiva -> refina a
// posicao por triangulacao). Caso contrario, cria um novo incidente.
// Devolve { mode: 'refino'|'novo', incident, triangulation? } ou null.
async function sighiReport({ code, eventType = "cheia", signals = {} }) {
  if (!sighiAvailable()) return null;
  try {
    const resolved = await sighiResolve(code);
    const province = resolved?.region?.province;

    const incidents = await sighiIncidents();
    const open = incidents.find(
      (i) => i.status !== "resolvido" && i.province === province && i.eventType === eventType
    );

    if (open) {
      const res = await postJSON(`/api/incidents/${open.id}/reports`, {
        code,
        confidence: 0.8,
        source: "cidadao",
      });
      return res ? { mode: "refino", ...res } : null;
    }

    const incident = await postJSON("/api/incidents", {
      code,
      eventType,
      source: "cidadao",
      signals,
    });
    return incident ? { mode: "novo", incident } : null;
  } catch (err) {
    console.error("[sighi] falha ao enviar relato:", err);
    return null;
  }
}

// ---- Tempo real --------------------------------------------------------

// Liga aos updates em tempo real. Tenta Socket.IO (servido pelo SIGHI);
// se nao conseguir, faz polling da lista de incidentes a cada 8s.
function sighiConnectLive({ onIncident, onSnapshot, onStatus }) {
  if (!sighiAvailable()) return;

  loadSocketIo()
    .then((ok) => {
      if (ok && window.io) {
        _socket = window.io(_base || undefined, { transports: ["websocket", "polling"] });
        _socket.on("connect", () => onStatus && onStatus(true));
        _socket.on("disconnect", () => onStatus && onStatus(false));
        _socket.on("snapshot", (snap) => onSnapshot && onSnapshot(snap));
        _socket.on("incident", (inc) => onIncident && onIncident(inc));
      } else {
        startPolling(onSnapshot, onStatus);
      }
    })
    .catch(() => startPolling(onSnapshot, onStatus));
}

function startPolling(onSnapshot, onStatus) {
  if (onStatus) onStatus(true);
  const tick = async () => {
    const incidents = await sighiIncidents();
    if (onSnapshot) onSnapshot({ incidents });
  };
  tick();
  _poll = setInterval(tick, 8000);
}

// Injeta o cliente Socket.IO a partir da origem do SIGHI (uma so vez).
function loadSocketIo() {
  return new Promise((resolve) => {
    if (window.io) return resolve(true);
    const script = document.createElement("script");
    script.src = (_base || "") + "/socket.io/socket.io.js";
    script.async = true;
    const timer = setTimeout(() => resolve(false), 4000);
    script.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    script.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    document.head.appendChild(script);
  });
}

// ---- Utilitarios -------------------------------------------------------

// Encontra o codigo geografico SIGHI mais proximo da posicao do utilizador.
// Reutiliza haversineDistanceKm de js/distance.js (carregado antes deste).
function sighiNearestCode(userLocation, regions) {
  let best = null;
  let bestKm = Infinity;
  for (const r of regions) {
    const km = haversineDistanceKm(userLocation.lat, userLocation.lng, r.lat, r.lng);
    if (km < bestKm) {
      bestKm = km;
      best = r;
    }
  }
  return best ? { region: best, distanceKm: bestKm } : null;
}

async function getJSON(path, fallback) {
  if (!sighiAvailable()) return fallback;
  try {
    const res = await fetch(_base + path, { cache: "no-store" });
    if (!res.ok) return fallback;
    return await res.json();
  } catch (_err) {
    return fallback;
  }
}

async function postJSON(path, body, fallback = null) {
  if (!sighiAvailable()) return fallback;
  try {
    const res = await fetch(_base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return fallback;
    return await res.json();
  } catch (_err) {
    return fallback;
  }
}
