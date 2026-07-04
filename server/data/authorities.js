// ---------------------------------------------------------------------------
// Rede de autoridades e parceiros de resposta por provincia.
// Numa versao real, estes contactos viriam de uma API do INGD / INAM.
// Aqui simulamos a rede que e' notificada quando um evento e' confirmado.
// ---------------------------------------------------------------------------

// INGD  = Instituto Nacional de Gestao e Reducao do Risco de Desastres
// INAM  = Instituto Nacional de Meteorologia
// SDMC  = Servico Distrital / Comando Municipal (bombeiros + protecao civil)

export const AUTHORITIES = {
  Nampula: [
    { id: 'ingd-nampula', name: 'INGD Delegacao Nampula', role: 'Protecao Civil', channel: 'SMS+Radio', capacity: 'alta' },
    { id: 'inam-norte',   name: 'INAM Centro Regional Norte', role: 'Meteorologia', channel: 'API', capacity: 'monitoria' },
    { id: 'sdmc-nampula', name: 'Bombeiros Municipais Nampula', role: 'Resposta no terreno', channel: 'Radio', capacity: 'media' },
    { id: 'cvm-nampula',  name: 'Cruz Vermelha — Nucleo Nampula', role: 'Voluntarios/Logistica', channel: 'App', capacity: 'media' }
  ],
  'Cabo Delgado': [
    { id: 'ingd-cd', name: 'INGD Delegacao Cabo Delgado', role: 'Protecao Civil', channel: 'SMS+Radio', capacity: 'media' },
    { id: 'sdmc-pemba', name: 'Bombeiros Pemba', role: 'Resposta no terreno', channel: 'Radio', capacity: 'media' }
  ],
  Niassa: [
    { id: 'ingd-niassa', name: 'INGD Delegacao Niassa', role: 'Protecao Civil', channel: 'SMS', capacity: 'media' }
  ],
  Zambezia: [
    { id: 'ingd-zambezia', name: 'INGD Delegacao Zambezia', role: 'Protecao Civil', channel: 'SMS+Radio', capacity: 'alta' },
    { id: 'sdmc-quelimane', name: 'Bombeiros Quelimane', role: 'Resposta no terreno', channel: 'Radio', capacity: 'media' }
  ],
  Sofala: [
    { id: 'ingd-sofala', name: 'INGD Delegacao Sofala (Beira)', role: 'Protecao Civil', channel: 'SMS+Radio', capacity: 'alta' },
    { id: 'inam-centro', name: 'INAM Centro Regional Centro', role: 'Meteorologia', channel: 'API', capacity: 'monitoria' },
    { id: 'sdmc-beira', name: 'Bombeiros da Beira', role: 'Resposta no terreno', channel: 'Radio', capacity: 'alta' }
  ],
  Manica: [
    { id: 'ingd-manica', name: 'INGD Delegacao Manica', role: 'Protecao Civil', channel: 'SMS', capacity: 'media' }
  ],
  Tete: [
    { id: 'ingd-tete', name: 'INGD Delegacao Tete', role: 'Protecao Civil', channel: 'SMS', capacity: 'media' }
  ],
  Gaza: [
    { id: 'ingd-gaza', name: 'INGD Delegacao Gaza', role: 'Protecao Civil', channel: 'SMS+Radio', capacity: 'alta' }
  ],
  Inhambane: [
    { id: 'ingd-inhambane', name: 'INGD Delegacao Inhambane', role: 'Protecao Civil', channel: 'SMS', capacity: 'media' }
  ],
  Maputo: [
    { id: 'ingd-nacional', name: 'INGD — Sala de Operacoes Nacional', role: 'Coordenacao Nacional', channel: 'API+Radio', capacity: 'alta' },
    { id: 'inam-nacional', name: 'INAM — Sede Nacional', role: 'Meteorologia', channel: 'API', capacity: 'monitoria' },
    { id: 'sdmc-maputo', name: 'Bombeiros de Maputo', role: 'Resposta no terreno', channel: 'Radio', capacity: 'alta' }
  ]
};

export function getAuthoritiesForProvince(province) {
  return AUTHORITIES[province] || AUTHORITIES['Maputo'];
}
