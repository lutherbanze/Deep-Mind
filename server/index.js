// ---------------------------------------------------------------------------
// SIGHI — Sistema de Identificacao Geografica Hibrida Inteligente
// Servidor: Express (REST + estaticos) + Socket.IO (tempo real)
// ---------------------------------------------------------------------------

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import path from 'path';

import { REGIONS } from './data/regions.js';
import { AUTHORITIES } from './data/authorities.js';
import { IncidentEngine } from './services/store.js';
import { resolveCode } from './services/geocode.js';
import { predictSpread } from './services/risk.js';
import { runScenario } from './demo/scenario.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3290; // 3290 = codigo de Nampula, homenagem a demo :)

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());

// CORS permissivo (apenas para a demo) — permite que o app do cidadao
// (flood-pwa) chegue a esta API mesmo quando servido de outra origem.
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Painel da sala de operacoes.
app.use(express.static(path.join(__dirname, '..', 'public')));
// App do cidadao (flood-pwa) — servido pelo proprio SIGHI para partilhar
// origem (Socket.IO em tempo real, sem problemas de CORS).
app.use('/cidadao', express.static(path.join(__dirname, '..', 'flood-pwa')));

// Emite para todos os clientes ligados.
const emit = (event, payload) => io.emit(event, payload);
const engine = new IncidentEngine(emit);
const log = (message) => emit('system-log', { at: Date.now(), message });

// ---------------------------------------------------------------------------
// API REST
// ---------------------------------------------------------------------------

app.get('/api/regions', (_req, res) => {
  res.json(REGIONS);
});

app.get('/api/authorities', (_req, res) => {
  res.json(AUTHORITIES);
});

app.get('/api/incidents', (_req, res) => {
  res.json(engine.list());
});

app.get('/api/incidents/:id', (req, res) => {
  const inc = engine.get(req.params.id);
  if (!inc) return res.status(404).json({ error: 'nao encontrado' });
  res.json(inc);
});

// Resolve um codigo -> regiao (util para validacao no cliente).
app.get('/api/resolve/:code', (req, res) => {
  const r = resolveCode(req.params.code);
  if (!r) return res.status(404).json({ error: 'codigo nao reconhecido' });
  res.json({ exact: r.exact, region: r.region });
});

// Previsao de risco/propagacao para um codigo + tipo de evento (sem criar incidente).
app.post('/api/predict', (req, res) => {
  const { code, eventType = 'ciclone', signals = {} } = req.body || {};
  const r = resolveCode(code);
  if (!r) return res.status(400).json({ error: 'codigo nao reconhecido' });
  res.json(predictSpread(r.region, eventType, signals));
});

// Cria um novo incidente.
app.post('/api/incidents', (req, res) => {
  const result = engine.createIncident(req.body || {});
  if (result.error) return res.status(400).json(result);
  res.status(201).json(result.incident);
});

// Adiciona um relato de cidadao (codigo proximo) -> refina posicao.
app.post('/api/incidents/:id/reports', (req, res) => {
  const result = engine.addReport(req.params.id, req.body || {});
  if (result.error) return res.status(400).json(result);
  res.json(result);
});

app.post('/api/incidents/:id/notify', (req, res) => {
  const result = engine.confirmAndNotify(req.params.id);
  if (result.error) return res.status(400).json(result);
  res.json(result.incident);
});

app.post('/api/incidents/:id/dispatch', (req, res) => {
  const result = engine.dispatchResponse(req.params.id);
  if (result.error) return res.status(400).json(result);
  res.json(result.incident);
});

app.post('/api/incidents/:id/resolve', (req, res) => {
  const result = engine.resolveIncident(req.params.id);
  if (result.error) return res.status(400).json(result);
  res.json(result.incident);
});

// Dispara o cenario de demonstracao.
let cancelDemo = null;
app.post('/api/demo/run', (_req, res) => {
  if (cancelDemo) cancelDemo();
  log('=== A iniciar cenario de demonstracao: Ciclone em Nampula ===');
  cancelDemo = runScenario(engine, { emit, log });
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Tempo real
// ---------------------------------------------------------------------------

io.on('connection', (socket) => {
  // Envia o estado atual ao cliente que acabou de ligar.
  socket.emit('snapshot', {
    regions: REGIONS,
    incidents: engine.list()
  });
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════════════════════╗');
  console.log('  ║   SIGHI — Identificacao Geografica Hibrida Inteligente    ║');
  console.log('  ╚══════════════════════════════════════════════════════════╝');
  console.log(`  ▶  Sala de operacoes:  http://localhost:${PORT}`);
  console.log(`  ▶  App do cidadao:     http://localhost:${PORT}/cidadao`);
  console.log(`  ▶  Regioes carregadas: ${REGIONS.length}`);
  console.log('  ▶  Dica: abra os dois separadores lado a lado e clique em "Correr Demo".');
  console.log('');

  if (process.env.AUTO_DEMO) {
    setTimeout(() => {
      log('=== AUTO_DEMO: cenario de demonstracao iniciado ===');
      cancelDemo = runScenario(engine, { emit, log });
    }, 1500);
  }
});
