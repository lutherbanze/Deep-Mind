// ---------------------------------------------------------------------------
// Cenario de demonstracao para o hackathon
// ---------------------------------------------------------------------------
// Simula, passo a passo, um ciclone a aproximar-se de Nampula:
//   1. INAM deteta a aproximacao (sinais de vento/chuva a subir).
//   2. Cidadaos enviam codigos proximos -> o sistema triangula a posicao.
//   3. Confirmacao por inteligencia coletiva -> autoridades notificadas.
//   4. Modelo preditivo projeta a propagacao para regioes vizinhas.
//   5. Rede de resposta ativada no terreno.
// ---------------------------------------------------------------------------

export function runScenario(engine, { emit, log }) {
  const steps = [
    {
      delay: 500,
      run: () => {
        log('INAM: sistema depressionario a intensificar-se no Canal de Mocambique.');
        const { incident } = engine.createIncident({
          code: '3100',
          eventType: 'ciclone',
          source: 'meteorologia',
          signals: { rainfallMm: 60, windKmh: 90 },
          note: 'Ciclone tropical a aproximar-se da costa norte.'
        });
        state.incidentId = incident.id;
      }
    },
    {
      delay: 2600,
      run: () => {
        log('Cidadao em Namicopo reporta ventos fortes e telhados a levantar.');
        engine.addReport(state.incidentId, { code: '3290', confidence: 0.8, source: 'cidadao' });
      }
    },
    {
      delay: 2600,
      run: () => {
        log('Segundo relato: cidadao em Muahivire confirma queda de arvores.');
        engine.addReport(state.incidentId, { code: '3200', confidence: 0.75, source: 'cidadao' });
      }
    },
    {
      delay: 2800,
      run: () => {
        log('Sinais em tempo real a agravar: vento 135 km/h, chuva 120 mm/24h.');
        const inc = engine.get(state.incidentId);
        if (inc) {
          inc.signals = { rainfallMm: 120, windKmh: 135, riverLevel: 0.5 };
          engine._recomputeRisk(inc);
          emit('incident', inc);
        }
      }
    },
    {
      delay: 2600,
      run: () => {
        log('Terceiro relato de voluntario da Cruz Vermelha (Namicopo).');
        engine.addReport(state.incidentId, { code: '3290', confidence: 0.9, source: 'protecao-civil' });
      }
    },
    {
      delay: 3000,
      run: () => {
        log('Modelo preditivo projeta propagacao para Nacala e Angoche nas proximas horas.');
        engine.confirmAndNotify(state.incidentId);
      }
    },
    {
      delay: 3200,
      run: () => {
        log('Sala de operacoes ativa a rede de resposta no terreno.');
        engine.dispatchResponse(state.incidentId);
      }
    },
    {
      delay: 1500,
      run: () => {
        log('DEMO concluida. Incidente sob resposta ativa e coordenacao logistica em curso.');
      }
    }
  ];

  const state = { incidentId: null };
  let acc = 0;
  const timers = [];
  for (const step of steps) {
    acc += step.delay;
    timers.push(setTimeout(step.run, acc));
  }
  return () => timers.forEach(clearTimeout); // cancelador
}
