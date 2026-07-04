# SIGHI — Sistema de Identificação Geográfica Híbrida Inteligente

> Mapeamento de risco e resposta a emergências para Moçambique, baseado em
> **códigos geográficos**, **dados em tempo real** e **inteligência coletiva**.
> Projeto de hackathon — estrutura completa + demonstração guiada.

Em vez de depender apenas de GPS, o SIGHI usa códigos geográficos (ex.: `3290`
para *Nampula — Namicopo*), enriquecidos por sinais de meteorologia e proteção
civil. Quando ocorre um evento crítico, o sistema **identifica a região
afetada**, **triangula a posição real** a partir de vários relatos de cidadãos,
**notifica automaticamente as autoridades locais** e **prevê a propagação** do
impacto para regiões vizinhas.

---

## Como correr (menos de 1 minuto)

```bash
npm install
npm start
```

Dois pontos de entrada:

- **Sala de operações:** http://localhost:3290 — clique em **▶ Correr Demo**.
- **App do cidadão:** http://localhost:3290/cidadao — o [flood-pwa](flood-pwa/) integrado (mobile).

> Modo apresentação (a demo arranca sozinha): `npm run demo`

**Demo com dois ecrãs:** abra a sala de operações e o app do cidadão lado a lado.
Um alerta enviado no app do cidadão aparece de imediato no mapa de operações e
cada novo relato **refina a posição por triangulação** e **notifica as autoridades**.

---

## O que a demo mostra

Cenário guiado: **um ciclone a aproximar-se de Nampula**.

1. **Deteção** — o INAM deteta a aproximação (sinais de vento/chuva a subir) e cria o incidente no código `3100`.
2. **Inteligência coletiva** — cidadãos enviam códigos próximos (`3290`, `3200`). O sistema **triangula** a posição real e a incerteza cai (ex.: de ±4 km para ±1 km).
3. **Confirmação** — com ≥ 2 relatos concordantes, o incidente é confirmado automaticamente.
4. **Notificação** — a rede de autoridades da província (INGD, INAM, bombeiros, Cruz Vermelha) é notificada, com confirmação de receção (ACK) por canal.
5. **Previsão** — o modelo preditivo projeta a propagação para Nacala, Angoche, etc., com nível de risco e **ETA** estimado.
6. **Resposta** — a sala de operações ativa a rede de resposta no terreno.

Tudo em tempo real via WebSocket — abra várias abas para ver a sincronização.

---

## Arquitetura

```
Deep Mind/
├─ server/
│  ├─ index.js              # Express (REST) + Socket.IO (tempo real)
│  ├─ data/
│  │  ├─ regions.js         # Códigos geográficos de Moçambique (coords + exposição)
│  │  └─ authorities.js     # Rede de autoridades por província
│  ├─ services/
│  │  ├─ geocode.js         # Resolução de códigos + TRIANGULAÇÃO (centroide ponderado)
│  │  ├─ risk.js            # Modelo PREDITIVO de risco e propagação
│  │  ├─ notify.js          # Despacho + ACK das autoridades
│  │  └─ store.js           # Motor de incidentes (ciclo de vida)
│  └─ demo/scenario.js      # Cenário guiado do ciclone
├─ public/                  # Painel da sala de operações (mapa Leaflet + tempo real)
│  ├─ index.html
│  ├─ styles.css
│  └─ app.js
└─ flood-pwa/               # App do cidadão (PWA mobile) — servido em /cidadao
   ├─ index.html            #   risco ao vivo + reportar ocorrência + alertas ativos
   ├─ js/sighi.js           #   cliente que liga a PWA ao backend SIGHI (gracioso)
   └─ ...                    #   (geolocalização, abrigos, mapa/rota — ver flood-pwa/README.md)
```

### Fluxo de integração cidadão ↔ operações

1. O app do cidadão deteta a localização e mapeia-a para o **código SIGHI mais próximo** (ex.: Búzi → `2110`).
2. Mostra o **risco ao vivo** dessa zona (modelo preditivo) e os **alertas ativos** da região em tempo real.
3. Ao **enviar um alerta**, o relato junta-se ao incidente aberto da província (ou cria um novo) → o servidor **re-triangula** a posição e **notifica as autoridades**.
4. A sala de operações vê tudo isto ao vivo via Socket.IO.

### Os 3 pilares (como estão implementados)

| Pilar | Onde | Ideia |
|-------|------|-------|
| **Códigos geográficos** | [regions.js](server/data/regions.js), [geocode.js](server/services/geocode.js) | Cada código → localidade + coordenada + fatores de exposição. Resolução exata ou por prefixo. |
| **Inteligência coletiva** | [`triangulate()`](server/services/geocode.js) | Vários relatos → centroide ponderado pela confiança. Mais relatos concordantes ⇒ menor incerteza, maior confiança. |
| **Dados em tempo real / preditivo** | [risk.js](server/services/risk.js) | Combina tipo de evento × exposição × sinais (chuva/vento) → índice 0–100 e **propagação com ETA** para vizinhos. |

---

## API REST (para integração / testes)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET`  | `/api/regions` | Lista de códigos/regiões |
| `GET`  | `/api/resolve/:code` | Resolve um código → região |
| `POST` | `/api/predict` | Previsão de risco/propagação `{code, eventType, signals}` |
| `POST` | `/api/incidents` | Cria incidente `{code, eventType, signals}` |
| `POST` | `/api/incidents/:id/reports` | Relato de cidadão `{code}` → re-triangula |
| `POST` | `/api/incidents/:id/notify` | Notifica autoridades |
| `POST` | `/api/incidents/:id/dispatch` | Ativa resposta no terreno |
| `POST` | `/api/demo/run` | Dispara o cenário de demonstração |

Exemplo:

```bash
curl -X POST localhost:3290/api/predict \
  -H 'Content-Type: application/json' \
  -d '{"code":"2100","eventType":"ciclone","signals":{"windKmh":160,"rainfallMm":180}}'
```

---

## Notas para o hackathon

- **Dados simulados mas realistas**: coordenadas de cidades reais de Moçambique e
  uma rede de autoridades plausível (INGD, INAM, bombeiros, Cruz Vermelha).
- **Sem base de dados**: estado em memória — reinicia limpo a cada arranque, ideal para demonstrações repetidas.
- **Pontos de evolução**: persistência (PostGIS), integração real com API do INAM,
  envio real de SMS/USSD (funciona sem smartphone), app de cidadão, autenticação de autoridades.

> Códigos e contactos são ilustrativos e destinam-se apenas à demonstração.
