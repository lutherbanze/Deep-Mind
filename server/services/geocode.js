// ---------------------------------------------------------------------------
// Servico de geocodificacao hibrida
// ---------------------------------------------------------------------------
// Converte codigos geograficos em posicoes e, quando ha' varios relatos de
// cidadaos (inteligencia coletiva), triangula a posicao mais provavel do
// incidente atraves de um centroide ponderado pela confianca de cada relato.
// ---------------------------------------------------------------------------

import { REGIONS, getRegionByCode } from '../data/regions.js';

const EARTH_RADIUS_KM = 6371;

export function haversineKm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

// Resolve um codigo em regiao. Se o codigo exato nao existir, procura o
// prefixo mais proximo (ex.: "3291" -> regiao "3290").
export function resolveCode(code) {
  const direct = getRegionByCode(code);
  if (direct) return { region: direct, exact: true };

  const norm = String(code || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!norm) return null;

  // Fallback por prefixo: melhor correspondencia pelos primeiros digitos.
  let best = null;
  let bestLen = 0;
  for (const region of REGIONS) {
    const rc = region.code.toUpperCase().replace(/\s+/g, '');
    let common = 0;
    while (common < norm.length && common < rc.length && norm[common] === rc[common]) {
      common++;
    }
    if (common >= 2 && common > bestLen) {
      bestLen = common;
      best = region;
    }
  }
  return best ? { region: best, exact: false } : null;
}

// Triangulacao: combina varios relatos (cada um com um codigo + confianca)
// num unico ponto ponderado. Retorna posicao estimada, raio de incerteza
// e a lista de regioes envolvidas.
export function triangulate(reports) {
  const points = [];
  for (const rep of reports) {
    const resolved = resolveCode(rep.code);
    if (!resolved) continue;
    const weight = (rep.confidence ?? 0.7) * (resolved.exact ? 1 : 0.6);
    points.push({
      lat: resolved.region.lat,
      lng: resolved.region.lng,
      weight,
      region: resolved.region
    });
  }

  if (points.length === 0) return null;

  const totalW = points.reduce((s, p) => s + p.weight, 0);
  const lat = points.reduce((s, p) => s + p.lat * p.weight, 0) / totalW;
  const lng = points.reduce((s, p) => s + p.lng * p.weight, 0) / totalW;
  const estimate = { lat, lng };

  // Raio de incerteza = dispersao dos relatos em torno do centroide.
  // Mais relatos concordantes => raio menor => posicao mais precisa.
  const spread =
    points.reduce((s, p) => s + haversineKm(estimate, p) * p.weight, 0) / totalW;
  const uncertaintyKm = Math.max(0.4, spread / Math.sqrt(points.length));

  // Confianca da triangulacao: cresce (monotonicamente) com o numero de
  // relatos concordantes e e' penalizada pela dispersao entre eles.
  const countFactor = 1 - Math.exp(-points.length / 1.6); // n=2:0.71  n=3:0.85  n=4:0.92
  const concordance = 1 / (1 + spread / 8);
  const confidence = Math.min(0.99, 0.35 + 0.64 * countFactor * concordance);

  const regions = [...new Map(points.map((p) => [p.region.code, p.region])).values()];

  return {
    estimate,
    uncertaintyKm: round(uncertaintyKm, 2),
    confidence: round(confidence, 3),
    reportCount: points.length,
    regions
  };
}

// Regioes vizinhas dentro de um raio (para prever propagacao do impacto).
export function neighborsWithin(region, km) {
  return REGIONS
    .filter((r) => r.code !== region.code)
    .map((r) => ({ region: r, distanceKm: round(haversineKm(region, r), 1) }))
    .filter((x) => x.distanceKm <= km)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

function round(n, d = 2) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}
