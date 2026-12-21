const receitas = [
  // Cerveja e champanhe
  { nome: "Imperial", categoria: "cerveja-champanhe", producao: 2, custoLote: 15360, ingredientes: { "Cerveja à Pressão": 1 } },
  { nome: "Flute de Champanhe", categoria: "cerveja-champanhe", producao: 4, custoLote: 30720, ingredientes: { "Champanhe": 1 } },

  // Destilados
  { nome: "Shot de Tequila", categoria: "destilados", producao: 3, custoLote: 38520, ingredientes: { "Sal": 1, "Tequila": 1, "Lima": 1 } },
  { nome: "Whisky com Gelo", categoria: "destilados", producao: 1, custoLote: 38400, ingredientes: { "Whisky": 1, "Gelo": 1 } },

  // Cocktails
  { nome: "Cosmopolitan", categoria: "cocktails", producao: 1, custoLote: 46200, ingredientes: { "Sumo de Arando": 1, "Vodka": 1, "Lima": 1 } },
  { nome: "Gin Tónico", categoria: "cocktails", producao: 1, custoLote: 46200, ingredientes: { "Água Tónica": 1, "Gin": 1, "Gelo": 1, "Lima": 1 } },
  { nome: "Mojito", categoria: "cocktails", producao: 1, custoLote: 46320, ingredientes: { "Açúcar": 1, "Rum": 1, "Hortelã": 1, "Lima": 1 } },
  { nome: "Daiquiri de Morango", categoria: "cocktails", producao: 1, custoLote: 46320, ingredientes: { "Gelo": 1, "Rum": 1, "Morangos": 1, "Lima": 1 } },
  { nome: "Piña Colada", categoria: "cocktails", producao: 1, custoLote: 61440, ingredientes: { "Sumo de Ananás": 1, "Rum": 1, "Gelo": 1, "Leite de Coco": 1 } },
  { nome: "Blue Lagoon", categoria: "cocktails", producao: 1, custoLote: 61560, ingredientes: { "Lima": 1, "Gelo": 1, "Vodka": 1, "Licor Blue Curaçau": 1 } }
];

const formatarEuro = (centimos) =>
  new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(centimos / 100);

function clampQtd(value) {
  const parsed = parseInt(value, 10);
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(9999, Math.max(0, parsed));
}

function syncStepper(input, qtd) {
  input.value = String(qtd);
  const minus = input.parentElement?.querySelector('[data-delta="-1"]');
  const plus = input.parentElement?.querySelector('[data-delta="1"]');
  if (minus) minus.disabled = qtd <= 0;
  if (plus) plus.disabled = qtd >= 9999;
}

function initFabricacao() {
  const corposTabela = {
    "cerveja-champanhe": document.getElementById("tabela-cerveja-champanhe"),
    destilados: document.getElementById("tabela-destilados"),
    cocktails: document.getElementById("tabela-cocktails")
  };
  const tabelaTotais = document.getElementById("tabela-totais");
  const resumoCraft = document.getElementById("resumo-craft");
  const custoTotalEl = document.getElementById("custo-total");
  const btnLimpar = document.getElementById("btn-limpar");

  receitas.forEach((r, i) => {
    const tbody = corposTabela[r.categoria];
    if (!tbody) return;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <strong>${r.nome}</strong>
        <span class="meta-rend">Lote: ${r.producao}x · ${formatarEuro(r.custoLote)}</span>
      </td>
      <td>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-delta="-1" data-index="${i}" aria-label="Diminuir ${r.nome}" disabled>−</button>
          <input type="number" min="0" max="9999" step="1" inputmode="numeric" value="0" data-index="${i}" class="input-qtd" aria-label="Unidades de ${r.nome}">
          <button type="button" class="qty-btn" data-delta="1" data-index="${i}" aria-label="Aumentar ${r.nome}">+</button>
        </div>
      </td>
      <td id="res-${i}">-</td>
    `;
    tbody.appendChild(tr);
  });

  Object.values(corposTabela).forEach((tbody) => {
    if (!tbody) return;

    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest(".qty-btn");
      if (!btn) return;
      const index = Number(btn.dataset.index);
      const input = tbody.querySelector(`.input-qtd[data-index="${index}"]`);
      if (!input) return;

      const next = clampQtd(clampQtd(input.value) + Number(btn.dataset.delta));
      syncStepper(input, next);
      atualizarLinhaReceita(index, next);
      atualizarTotais();
    });

    tbody.addEventListener("input", (e) => {
      if (!e.target.classList.contains("input-qtd")) return;
      const index = Number(e.target.dataset.index);
      const qtd = clampQtd(e.target.value);
      if (e.target.value !== "") syncStepper(e.target, qtd);
      atualizarLinhaReceita(index, qtd);
      atualizarTotais();
    });
  });

  function atualizarLinhaReceita(index, qtdDesejada) {
    const tdResultado = document.getElementById(`res-${index}`);
    if (!tdResultado) return;

    if (qtdDesejada <= 0) {
      tdResultado.innerHTML = "-";
      return;
    }

    const receita = receitas[index];
    const lotes = Math.ceil(qtdDesejada / receita.producao);

    tdResultado.innerHTML = Object.entries(receita.ingredientes)
      .map(([ing, qtdBase]) => `<span class="ingredient-badge">${lotes * qtdBase}x ${ing}</span>`)
      .join(" ");
  }

  function atualizarTotais() {
    if (!tabelaTotais) return;

    const totais = {};
    let unidadesPedidas = 0;
    let unidadesProduzidas = 0;
    let totalLotes = 0;
    let custoTotal = 0;

    document.querySelectorAll(".input-qtd").forEach((input) => {
      const quantidade = clampQtd(input.value);
      if (quantidade <= 0) return;

      const receita = receitas[Number(input.dataset.index)];
      if (!receita) return;

      const lotes = Math.ceil(quantidade / receita.producao);
      unidadesPedidas += quantidade;
      unidadesProduzidas += lotes * receita.producao;
      totalLotes += lotes;
      custoTotal += lotes * receita.custoLote;

      for (const [ingrediente, qtdBase] of Object.entries(receita.ingredientes)) {
        totais[ingrediente] = (totais[ingrediente] || 0) + (lotes * qtdBase);
      }
    });

    if (resumoCraft) {
      resumoCraft.textContent = unidadesPedidas
        ? `${unidadesPedidas} un. pedidas · ${totalLotes} ${totalLotes === 1 ? "lote" : "lotes"} (${unidadesProduzidas} produzidas)`
        : "Insere as unidades desejadas em cada bebida.";
    }

    if (custoTotalEl) {
      custoTotalEl.textContent = formatarEuro(custoTotal);
    }

    tabelaTotais.innerHTML = "";
    const listaTotais = Object.entries(totais).sort((a, b) => a[0].localeCompare(b[0], "pt"));

    if (listaTotais.length === 0) {
      tabelaTotais.innerHTML = '<tr><td colspan="2" class="empty-msg">Nenhuma bebida selecionada</td></tr>';
      return;
    }

    listaTotais.forEach(([ingrediente, qtd]) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${ingrediente}</td>
        <td><strong class="total-highlight">${qtd}x</strong></td>
      `;
      tabelaTotais.appendChild(tr);
    });
  }

  if (btnLimpar) {
    btnLimpar.addEventListener("click", () => {
      document.querySelectorAll(".input-qtd").forEach((input) => {
        syncStepper(input, 0);
      });
      receitas.forEach((_, i) => {
        const td = document.getElementById(`res-${i}`);
        if (td) td.innerHTML = "-";
      });
      atualizarTotais();
    });
  }

  atualizarTotais();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initFabricacao);
} else {
  initFabricacao();
}
