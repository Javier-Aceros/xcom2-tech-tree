import * as echarts from "echarts";
import { TechItem, TechType, Language, SankeyNode, SankeyLink } from "./types";
import { loadData, saveData } from "./data";

let currentLang: Language = "es";
let techData: TechItem[] = [];
let chart: echarts.ECharts;

const typeColors: Record<TechType, string> = {
  research: "#4caf50",
  construction: "#f44336",
  upgrade: "#ffeb3b",
  engineering: "#9e9e9e",
  proving_ground: "#2196f3",
  experimental: "#9c27b0",
  other: "#424242",
};

async function init() {
  techData = await loadData();

  const chartDom = document.getElementById("chart")!;
  chart = echarts.init(chartDom);

  setupEventListeners();
  renderChart();
  renderItemList();
}

function setupEventListeners() {
  document
    .getElementById("toggleLang")!
    .addEventListener("click", toggleLanguage);
  document
    .getElementById("searchInput")!
    .addEventListener("input", handleSearch);
  document
    .getElementById("addItemBtn")!
    .addEventListener("click", () => openModal());
  document.getElementById("cancelBtn")!.addEventListener("click", closeModal);
  document.getElementById("editForm")!.addEventListener("submit", handleSubmit);
  document.getElementById("deleteBtn")!.addEventListener("click", handleDelete);
}

function toggleLanguage() {
  currentLang = currentLang === "es" ? "en" : "es";
  const btn = document.getElementById("toggleLang")!;
  btn.textContent = currentLang === "es" ? "🌐 English" : "🌐 Español";

  const searchInput = document.getElementById(
    "searchInput"
  ) as HTMLInputElement;
  searchInput.placeholder =
    currentLang === "es" ? "Buscar tecnología..." : "Search technology...";

  renderChart();
  renderItemList();
}

function generateSankeyData(): { nodes: SankeyNode[]; links: SankeyLink[] } {
  const nodes: SankeyNode[] = techData.map((item) => ({
    name: item.name[currentLang],
    itemColor: typeColors[item.type],
  }));

  const links: SankeyLink[] = [];

  techData.forEach((item) => {
    item.requirements.forEach((reqId) => {
      const reqItem = techData.find((t) => t.id === reqId);
      if (reqItem) {
        links.push({
          source: reqItem.name[currentLang],
          target: item.name[currentLang],
          value: 1,
        });
      }
    });
  });

  return { nodes, links };
}

function renderChart() {
  const { nodes, links } = generateSankeyData();

  const option: echarts.EChartsOption = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      triggerOn: "mousemove",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "#667eea",
      borderWidth: 1,
      textStyle: {
        color: "#fff",
      },
      formatter: (params: any) => {
        if (params.dataType === "node") {
          const item = techData.find(
            (t) => t.name[currentLang] === params.name
          );
          if (item) {
            const typeNames = {
              research: currentLang === "es" ? "Investigación" : "Research",
              construction:
                currentLang === "es" ? "Construcción" : "Construction",
              upgrade: currentLang === "es" ? "Mejora" : "Upgrade",
              engineering: currentLang === "es" ? "Ingeniería" : "Engineering",
              proving_ground:
                currentLang === "es" ? "Campo de Pruebas" : "Proving Ground",
              experimental:
                currentLang === "es" ? "Experimental" : "Experimental",
              other: currentLang === "es" ? "Otro" : "Other",
            };

            return `
              <strong>${item.name[currentLang]}</strong><br/>
              ${currentLang === "es" ? "Tipo" : "Type"}: ${
              typeNames[item.type]
            }<br/>
              ${
                currentLang === "es" ? "Costo Legendario" : "Legendary Cost"
              }: ${item.cost.legendary}<br/>
              ${currentLang === "es" ? "Costo Normal" : "Normal Cost"}: ${
              item.cost.normal
            }<br/>
              ${currentLang === "es" ? "Estado" : "Status"}: ${
              item.completed
                ? currentLang === "es"
                  ? "Completado"
                  : "Completed"
                : currentLang === "es"
                ? "Pendiente"
                : "Pending"
            }<br/>
              ${
                item.isExpansion
                  ? "⭐ " + (currentLang === "es" ? "Expansión" : "Expansion")
                  : ""
              }
            `;
          }
        }
        return params.name;
      },
    },
    series: [
      {
        type: "sankey",
        data: nodes,
        links: links,
        emphasis: {
          focus: "adjacency",
        },
        nodeAlign: "left",
        lineStyle: {
          color: "gradient",
          curveness: 0.5,
          opacity: 0.3,
        },
        label: {
          color: "#fff",
          fontSize: 12,
          fontWeight: "bold",
          textBorderColor: "#000",
          textBorderWidth: 2,
        },
        itemStyle: {
          borderWidth: 2,
          borderColor: "#000",
        },
        layoutIterations: 32,
        nodeGap: 1,
        nodeWidth: 20,
      },
    ],
  };

  chart.setOption(option);

  chart.off("click");
  chart.on("click", (params: any) => {
    if (params.dataType === "node") {
      const item = techData.find((t) => t.name[currentLang] === params.name);
      if (item) {
        openModal(item);
      }
    }
  });
}

function renderItemList(filter: string = "") {
  const listContainer = document.getElementById("itemList")!;
  listContainer.innerHTML = "";

  const filteredItems = techData.filter((item) => {
    if (!filter) return true;
    const searchLower = filter.toLowerCase();
    return (
      item.name.es.toLowerCase().includes(searchLower) ||
      item.name.en.toLowerCase().includes(searchLower)
    );
  });

  filteredItems.forEach((item) => {
    const card = document.createElement("div");
    card.className = `item-card ${item.completed ? "completed" : ""}`;
    card.style.borderLeftColor = typeColors[item.type];

    const typeNames = {
      research: currentLang === "es" ? "Investigación" : "Research",
      construction: currentLang === "es" ? "Construcción" : "Construction",
      upgrade: currentLang === "es" ? "Mejora" : "Upgrade",
      engineering: currentLang === "es" ? "Ingeniería" : "Engineering",
      proving_ground:
        currentLang === "es" ? "Campo de Pruebas" : "Proving Ground",
      experimental: currentLang === "es" ? "Experimental" : "Experimental",
      other: currentLang === "es" ? "Otro" : "Other",
    };

    card.innerHTML = `
      <div class="item-name">${item.name[currentLang]} ${
      item.isExpansion ? "⭐" : ""
    }</div>
      <div class="item-info">${typeNames[item.type]} - ${
      currentLang === "es" ? "Costo" : "Cost"
    }: ${item.cost.legendary}/${item.cost.normal}</div>
      <div class="item-status">${
        item.completed
          ? currentLang === "es"
            ? "✓ Completado"
            : "✓ Completed"
          : currentLang === "es"
          ? "○ Pendiente"
          : "○ Pending"
      }</div>
    `;

    card.addEventListener("click", () => openModal(item));
    listContainer.appendChild(card);
  });
}

function handleSearch(e: Event) {
  const input = e.target as HTMLInputElement;
  renderItemList(input.value);
}

function openModal(item?: TechItem) {
  const modal = document.getElementById("editModal")!;
  const form = document.getElementById("editForm") as HTMLFormElement;
  const modalTitle = document.getElementById("modalTitle")!;
  const deleteBtn = document.getElementById("deleteBtn")!;

  form.reset();

  if (item) {
    modalTitle.textContent = currentLang === "es" ? "Editar Item" : "Edit Item";
    deleteBtn.style.display = "block";

    (document.getElementById("itemId") as HTMLInputElement).value = item.id;
    (document.getElementById("itemIdInput") as HTMLInputElement).value =
      item.id;
    (document.getElementById("itemIdInput") as HTMLInputElement).disabled =
      true;
    (document.getElementById("nameEs") as HTMLInputElement).value =
      item.name.es;
    (document.getElementById("nameEn") as HTMLInputElement).value =
      item.name.en;
    (document.getElementById("itemType") as HTMLSelectElement).value =
      item.type;
    (document.getElementById("requirements") as HTMLInputElement).value =
      item.requirements.join(", ");
    (document.getElementById("costLegendary") as HTMLInputElement).value =
      item.cost.legendary.toString();
    (document.getElementById("costNormal") as HTMLInputElement).value =
      item.cost.normal.toString();
    (document.getElementById("completed") as HTMLInputElement).checked =
      item.completed;
    (document.getElementById("isExpansion") as HTMLInputElement).checked =
      item.isExpansion;
  } else {
    modalTitle.textContent = currentLang === "es" ? "Nuevo Item" : "New Item";
    deleteBtn.style.display = "none";
    (document.getElementById("itemId") as HTMLInputElement).value = "";
    (document.getElementById("itemIdInput") as HTMLInputElement).disabled =
      false;
  }

  modal.classList.add("active");
}

function closeModal() {
  const modal = document.getElementById("editModal")!;
  modal.classList.remove("active");
}

async function handleSubmit(e: Event) {
  e.preventDefault();

  const itemId = (document.getElementById("itemId") as HTMLInputElement).value;
  const newId = (document.getElementById("itemIdInput") as HTMLInputElement)
    .value;
  const nameEs = (document.getElementById("nameEs") as HTMLInputElement).value;
  const nameEn = (document.getElementById("nameEn") as HTMLInputElement).value;
  const itemType = (document.getElementById("itemType") as HTMLSelectElement)
    .value as TechType;
  const requirements = (
    document.getElementById("requirements") as HTMLInputElement
  ).value
    .split(",")
    .map((r) => r.trim())
    .filter((r) => r);
  const costLegendary = parseInt(
    (document.getElementById("costLegendary") as HTMLInputElement).value
  );
  const costNormal = parseInt(
    (document.getElementById("costNormal") as HTMLInputElement).value
  );
  const completed = (document.getElementById("completed") as HTMLInputElement)
    .checked;
  const isExpansion = (
    document.getElementById("isExpansion") as HTMLInputElement
  ).checked;

  const newItem: TechItem = {
    id: newId,
    name: { es: nameEs, en: nameEn },
    type: itemType,
    requirements,
    cost: { legendary: costLegendary, normal: costNormal },
    completed,
    isExpansion,
  };

  if (itemId) {
    const index = techData.findIndex((t) => t.id === itemId);
    if (index !== -1) {
      if (itemId !== newId) {
        techData.forEach((item) => {
          item.requirements = item.requirements.map((r) =>
            r === itemId ? newId : r
          );
        });
      }
      techData[index] = newItem;
    }
  } else {
    techData.push(newItem);
  }

  await saveData(techData);
  closeModal();
  renderChart();
  renderItemList();
}

async function handleDelete() {
  const itemId = (document.getElementById("itemId") as HTMLInputElement).value;

  if (!itemId) return;

  const confirmMsg =
    currentLang === "es"
      ? "¿Está seguro de que desea eliminar este item?"
      : "Are you sure you want to delete this item?";

  if (confirm(confirmMsg)) {
    techData = techData.filter((t) => t.id !== itemId);

    techData.forEach((item) => {
      item.requirements = item.requirements.filter((r) => r !== itemId);
    });

    await saveData(techData);
    closeModal();
    renderChart();
    renderItemList();
  }
}

window.addEventListener("resize", () => {
  chart.resize();
});

init();
