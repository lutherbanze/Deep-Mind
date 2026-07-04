// ---------------------------------------------------------------------------
// Base de codigos geograficos hibridos de Mocambique
// ---------------------------------------------------------------------------
// Cada codigo mapeia para uma localidade real com coordenadas aproximadas.
// Os codigos seguem uma logica hierarquica:  PPLL
//   PP  -> prefixo da provincia/cidade principal
//   LL  -> localidade / bairro dentro dessa cidade
//
// exposure: susceptibilidade 0..1 por tipo de ameaca (usado no modelo preditivo)
//   flood  -> cheias / inundacoes
//   wind   -> ciclones / ventos fortes
//   fire   -> incendios
// ---------------------------------------------------------------------------

export const REGIONS = [
  // ---- Nampula (norte) — zona-alvo da demo ----
  { code: '3100', name: 'Nampula — Centro',        province: 'Nampula',       lat: -15.1165, lng: 39.2666, radiusKm: 4, population: 750000, exposure: { flood: 0.6, wind: 0.85, fire: 0.3 } },
  { code: '3200', name: 'Nampula — Muahivire',     province: 'Nampula',       lat: -15.1402, lng: 39.2510, radiusKm: 3, population: 120000, exposure: { flood: 0.7, wind: 0.8,  fire: 0.35 } },
  { code: '3290', name: 'Nampula — Namicopo',      province: 'Nampula',       lat: -15.0951, lng: 39.2879, radiusKm: 3, population: 95000,  exposure: { flood: 0.75, wind: 0.82, fire: 0.3 } },
  { code: '3310', name: 'Nacala-Porto',            province: 'Nampula',       lat: -14.5428, lng: 40.6728, radiusKm: 5, population: 225000, exposure: { flood: 0.65, wind: 0.9,  fire: 0.25 } },
  { code: '3400', name: 'Angoche',                 province: 'Nampula',       lat: -16.2325, lng: 39.9086, radiusKm: 4, population: 90000,  exposure: { flood: 0.8,  wind: 0.88, fire: 0.2 } },

  // ---- Cabo Delgado (extremo norte) ----
  { code: '3200-P', name: 'Pemba — Baixa',         province: 'Cabo Delgado',  lat: -12.9740, lng: 40.5178, radiusKm: 4, population: 200000, exposure: { flood: 0.6,  wind: 0.9,  fire: 0.3 } },
  { code: '3600',  name: 'Montepuez',              province: 'Cabo Delgado',  lat: -13.1256, lng: 38.9997, radiusKm: 4, population: 90000,  exposure: { flood: 0.5,  wind: 0.7,  fire: 0.45 } },

  // ---- Niassa ----
  { code: '3800', name: 'Lichinga',                province: 'Niassa',        lat: -13.3128, lng: 35.2406, radiusKm: 5, population: 240000, exposure: { flood: 0.45, wind: 0.5,  fire: 0.55 } },

  // ---- Zambezia (centro-norte, muito vulneravel a cheias) ----
  { code: '2900', name: 'Quelimane',               province: 'Zambezia',      lat: -17.8786, lng: 36.8883, radiusKm: 5, population: 350000, exposure: { flood: 0.9,  wind: 0.8,  fire: 0.2 } },
  { code: '2950', name: 'Mocuba',                  province: 'Zambezia',      lat: -16.8399, lng: 36.9856, radiusKm: 4, population: 140000, exposure: { flood: 0.95, wind: 0.65, fire: 0.25 } },

  // ---- Sofala (Beira — a mais exposta a ciclones) ----
  { code: '2100', name: 'Beira — Centro',          province: 'Sofala',        lat: -19.8436, lng: 34.8389, radiusKm: 5, population: 530000, exposure: { flood: 0.95, wind: 0.95, fire: 0.2 } },
  { code: '2150', name: 'Beira — Munhava',         province: 'Sofala',        lat: -19.8010, lng: 34.8520, radiusKm: 3, population: 160000, exposure: { flood: 0.98, wind: 0.9,  fire: 0.2 } },
  { code: '2200', name: 'Dondo',                   province: 'Sofala',        lat: -19.6094, lng: 34.7431, radiusKm: 4, population: 85000,  exposure: { flood: 0.9,  wind: 0.85, fire: 0.25 } },
  { code: '2110', name: 'Búzi',                    province: 'Sofala',        lat: -19.8300, lng: 34.9500, radiusKm: 6, population: 30000,  exposure: { flood: 0.97, wind: 0.85, fire: 0.15 } },

  // ---- Manica ----
  { code: '2200-C', name: 'Chimoio',               province: 'Manica',        lat: -19.1164, lng: 33.4833, radiusKm: 4, population: 370000, exposure: { flood: 0.55, wind: 0.6,  fire: 0.5 } },

  // ---- Tete ----
  { code: '2300', name: 'Tete — Cidade',           province: 'Tete',          lat: -16.1564, lng: 33.5867, radiusKm: 4, population: 310000, exposure: { flood: 0.7,  wind: 0.55, fire: 0.6 } },

  // ---- Gaza / Inhambane (sul) ----
  { code: '1200', name: 'Xai-Xai',                 province: 'Gaza',          lat: -25.0519, lng: 33.6442, radiusKm: 4, population: 130000, exposure: { flood: 0.85, wind: 0.7,  fire: 0.35 } },
  { code: '1300', name: 'Inhambane',               province: 'Inhambane',     lat: -23.8650, lng: 35.3833, radiusKm: 4, population: 82000,  exposure: { flood: 0.7,  wind: 0.75, fire: 0.3 } },
  { code: '1320', name: 'Maxixe',                  province: 'Inhambane',     lat: -23.8597, lng: 35.3472, radiusKm: 3, population: 120000, exposure: { flood: 0.72, wind: 0.75, fire: 0.3 } },

  // ---- Maputo (capital, sul) ----
  { code: '1100', name: 'Maputo — Baixa',          province: 'Maputo',        lat: -25.9653, lng: 32.5892, radiusKm: 4, population: 1100000, exposure: { flood: 0.6,  wind: 0.6,  fire: 0.35 } },
  { code: '1110', name: 'Matola',                  province: 'Maputo',        lat: -25.9622, lng: 32.4589, radiusKm: 5, population: 1030000, exposure: { flood: 0.65, wind: 0.55, fire: 0.4 } },
  { code: '1120', name: 'Maputo — KaMavota',       province: 'Maputo',        lat: -25.9080, lng: 32.6050, radiusKm: 3, population: 350000,  exposure: { flood: 0.7,  wind: 0.55, fire: 0.4 } }
];

// Indice rapido por codigo (normaliza para maiusculas e remove espacos).
export const REGION_INDEX = new Map(
  REGIONS.map((r) => [normalizeCode(r.code), r])
);

export function normalizeCode(code) {
  return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
}

export function getRegionByCode(code) {
  return REGION_INDEX.get(normalizeCode(code)) || null;
}
