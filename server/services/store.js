// ---------------------------------------------------------------------------
// Motor de incidentes (estado em memoria)
// ---------------------------------------------------------------------------
// Orquestra o ciclo de vida de um incidente:
//   deteccao -> relatos dos cidadaos (triangulacao) -> notificacao ->
//   previsao de propagacao -> resposta no terreno.
// Emite eventos em tempo real via callback `emit` (ligado ao Socket.IO).
// ---------------------------------------------------------------------------

import { resolveCode, triangulate } from './geocode.js';
import { predictSpread, profileFor } from './risk.js';
import { dispatchNotifications } from './notify.js';

export class IncidentEngine {
  constructor(emit) {
    this.emit = emit;                 // (event, payload) => void
    this.incidents = new Map();       // id -> incident
    this.seq = 0;
    this.now = () => Date.now();
  }

  list() {
    return [...this.incidents.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  get(id) {
    return this.incidents.get(id) || null;
  }

  // Cria um incidente a partir de um codigo geografico + tipo de evento.
  // `source` = 'meteorologia' | 'cidadao' | 'protecao-civil' | 'demo'
  createIncident({ code, eventType = 'desconhecido', source = 'cidadao', signals = {}, note = '' }) {
    const resolved = resolveCode(code);
    if (!resolved) {
      return { error: `Codigo geografico "${code}" nao reconhecido.` };
    }
    const region = resolved.region;
    const profile = profileFor(eventType);
    const id = `INC-${String(++this.seq).padStart(4, '0')}`;

    const incident = {
      id,
      eventType,
      eventLabel: profile.label,
      source,
      note,
      province: region.province,
      originCode: region.code,
      originName: region.name,
      signals,
      status: 'detetado',
      createdAt: this.now(),
      updatedAt: this.now(),
      reports: [],           // relatos de cidadaos (codigos proximos)
      notifications: [],
      // Posicao inicial = centro da regiao do codigo; refinada pela triangulacao.
      position: { lat: region.lat, lng: region.lng },
      uncertaintyKm: region.radiusKm,
      confidence: resolved.exact ? 0.55 : 0.4,
      timeline: []
    };

    this._log(incident, `Evento detetado via ${source} no codigo ${region.code} (${region.name}).`);

    // Primeiro relato = a propria deteccao inicial.
    incident.reports.push({ code: region.code, confidence: incident.confidence, at: this.now(), source });

    this._recomputeRisk(incident);
    this.incidents.set(id, incident);
    this.emit('incident', incident);
    return { incident };
  }

  // Cidadao (ou sensor) envia um codigo proximo -> refina a posicao.
  addReport(incidentId, { code, confidence = 0.7, source = 'cidadao' }) {
    const incident = this.incidents.get(incidentId);
    if (!incident) return { error: 'Incidente inexistente.' };
    const resolved = resolveCode(code);
    if (!resolved) return { error: `Codigo "${code}" nao reconhecido.` };

    incident.reports.push({ code: resolved.region.code, confidence, at: this.now(), source });
    incident.updatedAt = this.now();

    // Re-triangula com todos os relatos acumulados (inteligencia coletiva).
    const tri = triangulate(incident.reports);
    if (tri) {
      const before = incident.uncertaintyKm;
      incident.position = tri.estimate;
      incident.uncertaintyKm = tri.uncertaintyKm;
      incident.confidence = tri.confidence;
      this._log(
        incident,
        `Novo relato (${resolved.region.code}). Posicao refinada: incerteza ${before.toFixed(1)}km -> ${tri.uncertaintyKm.toFixed(1)}km, confianca ${(tri.confidence * 100).toFixed(0)}% (${tri.reportCount} relatos).`
      );
    }

    if (incident.status === 'detetado' && incident.reports.length >= 2) {
      incident.status = 'confirmado';
      this._log(incident, 'Incidente CONFIRMADO por inteligencia coletiva (>= 2 relatos concordantes).');
      this._notify(incident);
    }

    this._recomputeRisk(incident);
    this.emit('incident', incident);
    return { incident, triangulation: tri };
  }

  // Forca a confirmacao e o despacho das autoridades (botao do painel).
  confirmAndNotify(incidentId) {
    const incident = this.incidents.get(incidentId);
    if (!incident) return { error: 'Incidente inexistente.' };
    if (incident.status === 'detetado') {
      incident.status = 'confirmado';
      this._log(incident, 'Incidente confirmado manualmente pela sala de operacoes.');
    }
    this._notify(incident);
    this.emit('incident', incident);
    return { incident };
  }

  // Marca a resposta como despachada no terreno.
  dispatchResponse(incidentId) {
    const incident = this.incidents.get(incidentId);
    if (!incident) return { error: 'Incidente inexistente.' };
    incident.status = 'resposta-ativa';
    incident.updatedAt = this.now();
    this._log(incident, 'Rede de resposta ATIVADA no terreno. Meios a caminho do epicentro.');
    this.emit('incident', incident);
    return { incident };
  }

  resolveIncident(incidentId) {
    const incident = this.incidents.get(incidentId);
    if (!incident) return { error: 'Incidente inexistente.' };
    incident.status = 'resolvido';
    incident.updatedAt = this.now();
    this._log(incident, 'Incidente resolvido. Situacao normalizada.');
    this.emit('incident', incident);
    return { incident };
  }

  // ---- internos ----

  _notify(incident) {
    if (incident._notified) return;
    incident._notified = true;
    const notifications = dispatchNotifications(
      { id: incident.id, province: incident.province },
      {
        emit: (evt, notif) => {
          // Atualiza/insere a notificacao no incidente e reemite o incidente.
          const idx = incident.notifications.findIndex((n) => n.id === notif.id);
          if (idx >= 0) incident.notifications[idx] = notif;
          else incident.notifications.push(notif);
          incident.updatedAt = this.now();
          this.emit('incident', incident);
        }
      }
    );
    this._log(incident, `${notifications.length} autoridades notificadas na provincia de ${incident.province}.`);
  }

  _recomputeRisk(incident) {
    const region = resolveCode(incident.originCode)?.region;
    if (!region) return;
    const prediction = predictSpread(region, incident.eventType, incident.signals);
    incident.risk = prediction.epicenter;
    incident.spread = prediction.neighbors;
    incident.updatedAt = this.now();
  }

  _log(incident, message) {
    incident.timeline.push({ at: this.now(), message });
    this.emit('log', { incidentId: incident.id, at: this.now(), message });
  }
}
