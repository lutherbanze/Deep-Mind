// js/data.js
// Loads the two local mock datasets. Pure data access, no DOM.

async function loadData() {
  try {
    const [sheltersRes, riskRes] = await Promise.all([
      fetch("data/shelters.json"),
      fetch("data/risk.json"),
    ]);

    if (!sheltersRes.ok || !riskRes.ok) {
      throw new Error("Falha ao carregar ficheiros de dados locais.");
    }

    const shelters = await sheltersRes.json();
    const risk = await riskRes.json();

    console.log("[data] abrigos carregados:", shelters);
    console.log("[data] risco carregado:", risk);

    return { shelters, risk };
  } catch (err) {
    console.error("[data] erro ao carregar dados:", err);
    // Fallback so the UI never fully breaks even if fetch fails
    // (e.g. opened via file:// without a local server).
    return {
      shelters: [],
      risk: { zona: "Zona desconhecida", risco: "Médio" },
    };
  }
}
