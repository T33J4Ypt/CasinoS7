const bebidas = [
  { nome: "Imperial", categoria: "Cerveja e champanhe", producao: 2, precoUnidade: 1000000 },
  { nome: "Flute de Champanhe", categoria: "Cerveja e champanhe", producao: 4, precoUnidade: 1000000 },
  { nome: "Shot de Tequila", categoria: "Destilados", producao: 3, precoUnidade: 1300000 },
  { nome: "Whisky com Gelo", categoria: "Destilados", producao: 1, precoUnidade: 1800000 },
  { nome: "Cosmopolitan", categoria: "Cocktails", producao: 1, precoUnidade: 2200000 },
  { nome: "Gin Tónico", categoria: "Cocktails", producao: 1, precoUnidade: 2200000 },
  { nome: "Mojito", categoria: "Cocktails", producao: 1, precoUnidade: 2200000 },
  { nome: "Daiquiri de Morango", categoria: "Cocktails", producao: 1, precoUnidade: 2200000 },
  { nome: "Piña Colada", categoria: "Cocktails", producao: 1, precoUnidade: 3000000 },
  { nome: "Blue Lagoon", categoria: "Cocktails", producao: 1, precoUnidade: 3000000 }
];

const formatarEuro = (centimos) =>
  new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(centimos / 100);

function initPrecos() {
  const tbody = document.getElementById("tabela-precos");
  if (!tbody) return;

  tbody.innerHTML = bebidas
    .map((b) => `
      <tr>
        <td><strong>${b.nome}</strong></td>
        <td>${b.categoria}</td>
        <td><strong class="total-highlight">${formatarEuro(b.precoUnidade)}</strong></td>
      </tr>
    `)
    .join("");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPrecos);
} else {
  initPrecos();
}
