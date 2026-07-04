// ---------------------------------------------------------------------------
// Modelo preditivo de risco
// ---------------------------------------------------------------------------
// Combina o tipo de evento, a exposicao da regiao e os sinais em tempo real
// (chuva, vento) para estimar um indice de risco 0..100 e projetar a
// propagacao do impacto para regioes vizinhas.
// ---------------------------------------------------------------------------

import { neighborsWithin } from './geocode.js';

// Peso base de severidade e a que fator de exposicao cada evento responde.
const EVENT_PROFILE = {
  ciclone:    { base: 62, driver: 'wind',  spreadKm: 120, label: 'Ciclone' },
  cheia:      { base: 55, driver: 'flood', spreadKm: 80,  label: 'Cheia / Inundacao' },
  vento_forte:{ base: 45, driver: 'wind',  spreadKm: 70,  label: 'Vento forte' },
  incendio:   { base: 48, driver: 'fire',  spreadKm: 25,  label: 'Incendio' },
  sismo:      { base: 58, driver: 'wind',  spreadKm: 90,  label: 'Sismo' },
  desconhecido:{ base: 40, driver: 'flood', spreadKm: 40, label: 'Evento nao classificado' }
};

export function profileFor(eventType) {
  return EVENT_PROFILE[eventType] || EVENT_PROFILE.desconhecido;
}

// Multiplicador dos sinais em tempo real (0.6 .. 1.6).
function realtimeMultiplier(signals = {}) {
  const rain = clamp01((signals.rainfallMm ?? 0) / 200);   // 200mm/24h = extremo
  const wind = clamp01((signals.windKmh ?? 0) / 180);      // 180km/h = ciclone forte
  const river = clamp01((signals.riverLevel ?? 0));        // 0..1 nivel do rio
  const combined = 0.6 + 0.45 * rain + 0.5 * wind + 0.35 * river;
  return Math.min(1.6, combined);
}

// Calcula o risco no epicentro.
export function scoreRegion(region, eventType, signals) {
  const profile = profileFor(eventType);
  const exposure = region.exposure?.[profile.driver] ?? 0.5;
  const popFactor = 0.8 + 0.4 * clamp01(region.population / 1_000_000);
  const raw = profile.base * (0.5 + exposure) * realtimeMultiplier(signals) * popFactor;
  return {
    score: clamp(Math.round(raw), 0, 100),
    level: levelFor(raw),
    driver: profile.driver,
    exposure
  };
}

// Projeta o impacto para regioes vizinhas com decaimento pela distancia.
export function predictSpread(region, eventType, signals) {
  const profile = profileFor(eventType);
  const epicenter = scoreRegion(region, eventType, signals);
  const neighbors = neighborsWithin(region, profile.spreadKm).map((n) => {
    const decay = 1 - n.distanceKm / (profile.spreadKm * 1.15);
    const nExposure = n.region.exposure?.[profile.driver] ?? 0.5;
    const projected = clamp(
      Math.round(epicenter.score * Math.max(0, decay) * (0.55 + nExposure)),
      0,
      100
    );
    // Tempo estimado de chegada do impacto (velocidade tipica ~25 km/h).
    const etaMin = Math.round((n.distanceKm / 25) * 60);
    return {
      code: n.region.code,
      name: n.region.name,
      province: n.region.province,
      lat: n.region.lat,
      lng: n.region.lng,
      distanceKm: n.distanceKm,
      score: projected,
      level: levelFor(projected),
      etaMin
    };
  }).filter((n) => n.score >= 15)
    .sort((a, b) => b.score - a.score);

  return { epicenter, neighbors, profile };
}

function levelFor(score) {
  if (score >= 75) return 'critico';
  if (score >= 55) return 'elevado';
  if (score >= 35) return 'moderado';
  return 'baixo';
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}
function clamp01(n) {
  return Math.max(0, Math.min(1, n || 0));
}
