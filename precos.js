const bebidas = [
  { nome: "Imperial", categoria: "Cerveja e champanhe", precoUnidade: 1000000 },
  { nome: "Flute de Champanhe", categoria: "Cerveja e champanhe", precoUnidade: 1000000 },
  { nome: "Shot de Tequila", categoria: "Destilados", precoUnidade: 1300000 },
  { nome: "Whisky com Gelo", categoria: "Destilados", precoUnidade: 1800000 },
  { nome: "Cosmopolitan", categoria: "Cocktails", precoUnidade: 2200000 },
  { nome: "Gin Tónico", categoria: "Cocktails", precoUnidade: 2200000 },
  { nome: "Mojito", categoria: "Cocktails", precoUnidade: 2200000 },
  { nome: "Daiquiri de Morango", categoria: "Cocktails", precoUnidade: 2200000 },
  { nome: "Piña Colada", categoria: "Cocktails", precoUnidade: 3000000 },
  { nome: "Blue Lagoon", categoria: "Cocktails", precoUnidade: 3000000 }
];

const formatarEuro = (centimos) =>
  new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(centimos / 100);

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

function initPrecos() {
  const tbody = document.getElementById("tabela-precos");
  const totalUnidadesEl = document.getElementById("total-unidades");
  const precoTotalFinalEl = document.getElementById("preco-total-final");
  const resumoPrecosEl = document.getElementById("resumo-precos");
  const btnLimpar = document.getElementById("btn-limpar-precos");
  if (!tbody) return;

  tbody.innerHTML = bebidas
    .map((b, i) => `
      <tr>
        <td>
          <strong>${b.nome}</strong>
          <span class="meta-rend">${b.categoria}</span>
        </td>
        <td>${formatarEuro(b.precoUnidade)}</td>
        <td>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-delta="-1" data-index="${i}" aria-label="Diminuir ${b.nome}" disabled>−</button>
            <input
              type="number"
              min="0"
              max="9999"
              step="1"
              inputmode="numeric"
              value="0"
              data-index="${i}"
              class="input-qtd-preco"
              aria-label="Quantidade de ${b.nome}"
            >
            <button type="button" class="qty-btn" data-delta="1" data-index="${i}" aria-label="Aumentar ${b.nome}">+</button>
          </div>
        </td>
        <td><strong id="final-${i}" class="total-highlight">${formatarEuro(0)}</strong></td>
      </tr>
    `)
    .join("");

  function atualizarCalculo() {
    let totalUnidades = 0;
    let totalFinal = 0;
    let itensAtivos = 0;

    tbody.querySelectorAll(".input-qtd-preco").forEach((input) => {
      const idx = Number(input.dataset.index);
      const bebida = bebidas[idx];
      if (!bebida) return;

      const qtd = clampQtd(input.value);
      const subtotal = qtd * bebida.precoUnidade;

      const cell = document.getElementById(`final-${idx}`);
      if (cell) cell.textContent = formatarEuro(subtotal);

      if (qtd > 0) itensAtivos += 1;
      totalUnidades += qtd;
      totalFinal += subtotal;
    });

    if (totalUnidadesEl) totalUnidadesEl.textContent = String(totalUnidades);
    if (precoTotalFinalEl) precoTotalFinalEl.textContent = formatarEuro(totalFinal);
    if (resumoPrecosEl) {
      resumoPrecosEl.textContent = totalUnidades
        ? `${itensAtivos} ${itensAtivos === 1 ? "bebida selecionada" : "bebidas selecionadas"}`
        : "Nenhuma bebida selecionada.";
    }
  }

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest(".qty-btn");
    if (!btn) return;
    const idx = Number(btn.dataset.index);
    const input = tbody.querySelector(`.input-qtd-preco[data-index="${idx}"]`);
    if (!input) return;

    const next = clampQtd(clampQtd(input.value) + Number(btn.dataset.delta));
    syncStepper(input, next);
    atualizarCalculo();
  });

  tbody.addEventListener("input", (e) => {
    if (!e.target.classList.contains("input-qtd-preco")) return;
    const qtd = clampQtd(e.target.value);
    if (e.target.value !== "") syncStepper(e.target, qtd);
    atualizarCalculo();
  });

  if (btnLimpar) {
    btnLimpar.addEventListener("click", () => {
      tbody.querySelectorAll(".input-qtd-preco").forEach((input) => {
        syncStepper(input, 0);
      });
      atualizarCalculo();
    });
  }

  atualizarCalculo();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPrecos);
} else {
  initPrecos();
}
