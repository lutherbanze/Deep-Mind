# Alerta de Cheias — Abrigos Seguros

PWA mobile-first, em Português, para ajudar comunidades moçambicanas a saber o nível de risco de inundação da sua zona, encontrar os abrigos mais próximos e ver uma rota até lá. Construída sem backend, sem chaves de API e sem passo de build — pronta a correr localmente ou a publicar como site estático.

> **App do cidadão do SIGHI.** Esta PWA é o braço no terreno do
> [SIGHI — Sistema de Identificação Geográfica Híbrida Inteligente](../README.md).
> Continua a funcionar 100% offline (modo local com dados mock); **quando o
> servidor SIGHI está acessível**, liga-se automaticamente e passa a: (1) mostrar
> o **risco ao vivo** da zona do cidadão, (2) deixar o cidadão **enviar alertas
> por código geográfico** que alimentam a triangulação por inteligência coletiva,
> e (3) mostrar os **alertas ativos** da região em tempo real.

## Construído (real)

- Pedido de permissão de geolocalização (`navigator.geolocation`), com localização de recurso caso o utilizador recuse ou o browser não suporte.
- Ecrã de nível de risco (Baixo/Médio/Alto/Crítico) com cor correspondente, lido de um ficheiro local.
- Lista dos 5 abrigos mais próximos, calculada com a fórmula de Haversine real a partir da localização do utilizador.
- Mapa Leaflet + OpenStreetMap com a localização do utilizador, o abrigo selecionado, e uma rota (linha reta) entre ambos.
- Interface totalmente em Português, mobile-first, com botões grandes e estados de carregamento visíveis (nunca fica em ecrã branco).

## Simulado (mock)

- **Nível de risco**: vem de `data/risk.json`, um ficheiro estático — não há integração real com dados meteorológicos.
- **Lista de abrigos**: vem de `data/shelters.json`, 10 abrigos fictícios com coordenadas reais e plausíveis na zona do Búzi, Moçambique.
- **Seletor de risco (demonstração)**: no fundo da página, existe um controlo escondido ("Opções de demonstração") que permite mudar o nível de risco ao vivo, só para efeitos de apresentação.

## Fora de alcance (não implementado, nem como mock)

- Qualquer interface, simulador ou lógica de SMS/USSD (ex: Africa's Talking, Twilio). Ficaria como trabalho futuro: um canal de SMS para zonas sem smartphone/internet, com respostas simples ("1" para ver abrigos, "2" para nível de risco).
- Integração real com dados do INAM ou qualquer scraping de dados meteorológicos.
- Modelo de machine learning ou previsão governamental de cheias.
- Painel administrativo para ONGs ou municípios geriram abrigos e dados em tempo real.

## Integração com o SIGHI (modo ao vivo)

O ficheiro `js/sighi.js` liga esta PWA ao servidor SIGHI de forma **graciosa**:
descobre automaticamente onde está o servidor e, se não o encontrar, o app
continua exatamente igual em modo local. O indicador no cabeçalho mostra o estado
(`● SIGHI ao vivo` / `● local`).

**Forma recomendada de correr (integrado):** arranque o servidor SIGHI (na raiz
do repositório) e abra o app do cidadão que ele já serve:

```bash
npm install && npm start          # a partir da raiz do repositório
# App do cidadão:   http://localhost:3290/cidadao
# Sala de operações: http://localhost:3290
```

Abra os dois lado a lado: um alerta enviado no telemóvel (app do cidadão) aparece
de imediato no mapa da sala de operações, e cada novo relato **refina a posição**
(a incerteza baixa, a confiança sobe) e **notifica as autoridades**.

O app deteta o servidor por esta ordem: `?sighi=URL` ou `window.SIGHI_URL` →
mesma origem → `http://localhost:3290`.

## Como correr localmente (modo local, sem SIGHI)

Não é necessário instalar dependências nem fazer build. Basta servir a pasta como ficheiros estáticos:

```bash
# Opção 1 — Node
npx serve .

# Opção 2 — Python
python3 -m http.server 8080
```

Depois abra o URL indicado (ex: `http://localhost:8080`) no browser do telemóvel ou computador.

> Nota: abrir `index.html` diretamente com duplo-clique (`file://`) pode bloquear os pedidos `fetch()` aos ficheiros JSON em alguns browsers — recomenda-se sempre usar um servidor local simples como acima.

## Publicar (deploy)

Qualquer serviço de hosting estático funciona sem configuração: Vercel, Netlify ou GitHub Pages — basta apontar para a raiz do projeto.

## Estrutura do Projeto

```
index.html
css/styles.css
js/data.js          — carregamento dos dados mock
js/geolocation.js   — localização do utilizador
js/distance.js      — cálculo de distância (Haversine)
js/sighi.js         — cliente opcional do backend SIGHI (risco ao vivo, relatos, alertas)
js/map.js           — mapa Leaflet e rota
js/app.js           — liga tudo
data/shelters.json  — abrigos (mock)
data/risk.json      — nível de risco (mock)
context/            — documentação de arquitetura e specs (metodologia de 6 ficheiros)
```
