// ---------------------------------------------------------------------------
// Servico de notificacao das autoridades
// ---------------------------------------------------------------------------
// Simula o despacho de alertas para a rede de autoridades da provincia
// afetada e a confirmacao de recepcao (ACK), emitindo eventos em tempo real.
// ---------------------------------------------------------------------------

import { getAuthoritiesForProvince } from '../data/authorities.js';

// Dispara notificacoes para todas as autoridades da provincia.
// onUpdate(notification) e' chamado a cada mudanca de estado (enviado -> ack).
export function dispatchNotifications(incident, { emit }) {
  const authorities = getAuthoritiesForProvince(incident.province);
  const notifications = authorities.map((auth) => ({
    id: `${incident.id}:${auth.id}`,
    incidentId: incident.id,
    authorityId: auth.id,
    authority: auth.name,
    role: auth.role,
    channel: auth.channel,
    status: 'enviado',
    sentAt: Date.now()
  }));

  for (const n of notifications) {
    emit('notification', n);
    // Simula o tempo de confirmacao de recepcao de cada canal.
    const ackDelay = ackDelayFor(n.channel);
    setTimeout(() => {
      n.status = 'confirmado';
      n.ackAt = Date.now();
      n.responseTimeMs = n.ackAt - n.sentAt;
      emit('notification', n);
    }, ackDelay);
  }

  return notifications;
}

function ackDelayFor(channel) {
  // Canais automaticos (API) confirmam quase instantaneamente; radio/SMS mais lento.
  if (channel.includes('API')) return 600 + rand(400);
  if (channel.includes('App')) return 1200 + rand(900);
  if (channel.includes('SMS')) return 1800 + rand(1500);
  return 2500 + rand(2500); // Radio
}

// Pseudo-aleatorio deterministico simples para variar tempos sem depender
// de Math.random (mantem a demo reproduzivel entre execucoes).
let seed = 42;
function rand(max) {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return (seed % 1000) / 1000 * max;
}
