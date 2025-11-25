import * as echarts from "echarts";
import {
  TechItem,
  TechType,
  Language,
  SankeyNode,
  SankeyLink,
  Difficulty,
  ResourceTypeTranslations,
  CorpseTypeTranslations,
  DifficultyTranslations,
  StandardCost,
  AutopsyCost,
  CostResourceType,
  CorpseType,
  ResourceCost,
} from "./types";
import { loadData, saveData } from "./data";

let currentLang: Language = "es";
let currentDifficulty: Difficulty = "legend";
let techData: TechItem[] = [];
let chart: echarts.ECharts;

const typeColors: Record<TechType, string> = {
  research: "#47d147",
  autopsy: "#248f24",
  construction: "#ff0000",
  upgrade: "#ff8c1a",
  engineering: "#9e9e9e",
  proving_ground: "#2196f3",
  experimental: "#9c27b0",
  other: "#424242",
};

// Helper function para determinar si es un costo de autopsia
function isAutopsyCost(cost: StandardCost | AutopsyCost): cost is AutopsyCost {
  return "instantAutopsyCost" in cost;
}

// Helper function para formatear los costos
function formatCosts(item: TechItem): string {
  const cost = item.cost;
  let result = "";

  if (isAutopsyCost(cost)) {
    // Autopsy - mostrar costos estándar basados en dificultad
    const resources =
      currentDifficulty === "legend" ? cost.legend : cost.other;

    if (resources.length > 0) {
      result += resources
        .map(
          (r) =>
            `${ResourceTypeTranslations[r.type][currentLang]}: ${r.amount}`
        )
        .join(", ");
    }

    // Mostrar Instant Autopsy Cost para la dificultad actual
    const instantCost = cost.instantAutopsyCost[currentDifficulty];
    if (instantCost) {
      const label =
        currentLang === "es"
          ? "Costo de Autopsia Instantánea"
          : "Instant Autopsy Cost";
      result += `<br/><strong>${label}:</strong> ${CorpseTypeTranslations[instantCost.type][currentLang]}: ${instantCost.amount}`;
    }
  } else {
    // Standard Cost
    const resources =
      currentDifficulty === "legend" ? cost.legend : cost.other;

    if (resources.length > 0) {
      result += resources
        .map(
          (r) =>
            `${ResourceTypeTranslations[r.type][currentLang]}: ${r.amount}`
        )
        .join(", ");
    }

    // Mostrar corpse si existe
    if (cost.corpse) {
      if (result) result += ", ";
      result += `${CorpseTypeTranslations[cost.corpse.type][currentLang]}: ${cost.corpse.amount}`;
    }
  }

  return result || (currentLang === "es" ? "Sin costo" : "No cost");
}

async function init() {
  techData = await loadData();

  const chartDom = document.getElementById("chart")!;
  chart = echarts.init(chartDom);

  setupEventListeners();
  initializeCostEditor();
  renderChart();
  renderItemList();
}

function setupEventListeners() {
  document
    .getElementById("toggleLang")!
    .addEventListener("click", toggleLanguage);
  document
    .getElementById("difficultySelect")!
    .addEventListener("change", handleDifficultyChange);
  document
    .getElementById("searchInput")!
    .addEventListener("input", handleSearch);
  document
    .getElementById("addItemBtn")!
    .addEventListener("click", () => openModal());
  document.getElementById("cancelBtn")!.addEventListener("click", closeModal);
  document.getElementById("editForm")!.addEventListener("submit", handleSubmit);
  document.getElementById("deleteBtn")!.addEventListener("click", handleDelete);

  // Auto-generate ID from English name
  document.getElementById("nameEn")!.addEventListener("input", handleNameEnChange);

  // ESC key to close modal
  document.addEventListener("keydown", handleEscKey);

  // Click on backdrop to close modal
  document.getElementById("editModal")!.addEventListener("click", handleBackdropClick);

  // Requirements autocomplete
  setupRequirementsAutocomplete();
}

let selectedRequirements: string[] = [];

function setupRequirementsAutocomplete() {
  const input = document.getElementById("requirementsInput") as HTMLInputElement;
  const autocompleteDiv = document.getElementById("requirementsAutocomplete")!;
  const badgesContainer = document.getElementById("requirementsBadges")!;

  // Focus on badges container to focus input
  badgesContainer.addEventListener("click", () => {
    input.focus();
  });

  // Handle input changes
  input.addEventListener("input", (e) => {
    const value = (e.target as HTMLInputElement).value.toLowerCase().trim();

    if (value.length === 0) {
      autocompleteDiv.style.display = "none";
      return;
    }

    // Get current item ID to exclude it from suggestions
    const currentItemId = (document.getElementById("itemId") as HTMLInputElement).value ||
                          (document.getElementById("itemIdInput") as HTMLInputElement).value;

    // Filter available items
    const suggestions = techData
      .filter(item =>
        item.id !== currentItemId && // Don't suggest the current item
        !selectedRequirements.includes(item.id) && // Don't suggest already selected
        item.id.toLowerCase().includes(value)
      )
      .slice(0, 10); // Limit to 10 suggestions

    if (suggestions.length > 0) {
      autocompleteDiv.innerHTML = "";
      suggestions.forEach(item => {
        const div = document.createElement("div");
        div.className = "autocomplete-item";
        div.textContent = `${item.id} - ${item.name[currentLang]}`;
        div.addEventListener("click", () => {
          addRequirement(item.id);
          input.value = "";
          autocompleteDiv.style.display = "none";
        });
        autocompleteDiv.appendChild(div);
      });
      autocompleteDiv.style.display = "block";
    } else {
      autocompleteDiv.style.display = "none";
    }
  });

  // Hide autocomplete when clicking outside
  document.addEventListener("click", (e) => {
    if (!autocompleteDiv.contains(e.target as Node) && e.target !== input) {
      autocompleteDiv.style.display = "none";
    }
  });

  // Handle Enter key to add first suggestion
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const firstSuggestion = autocompleteDiv.querySelector(".autocomplete-item");
      if (firstSuggestion) {
        firstSuggestion.dispatchEvent(new Event("click"));
      }
    }
  });
}

function addRequirement(reqId: string) {
  if (!selectedRequirements.includes(reqId)) {
    selectedRequirements.push(reqId);
    renderRequirementsBadges();
  }
}

function removeRequirement(reqId: string) {
  selectedRequirements = selectedRequirements.filter(id => id !== reqId);
  renderRequirementsBadges();
}

function renderRequirementsBadges() {
  const container = document.getElementById("requirementsBadges")!;
  container.innerHTML = "";

  selectedRequirements.forEach(reqId => {
    const item = techData.find(t => t.id === reqId);
    const badge = document.createElement("div");
    badge.className = "requirement-badge";
    badge.innerHTML = `
      <span>${item ? item.name[currentLang] : reqId}</span>
      <span class="remove-btn">×</span>
    `;

    const removeBtn = badge.querySelector(".remove-btn")!;
    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeRequirement(reqId);
    });

    container.appendChild(badge);
  });
}

function handleNameEnChange(e: Event) {
  const nameEnInput = e.target as HTMLInputElement;
  const itemIdInput = document.getElementById("itemIdInput") as HTMLInputElement;

  // Auto-generate ID (works for both new and edit)
  // Remove content in parentheses, trim, then convert to snake_case
  const snakeCase = nameEnInput.value
    .replace(/\([^)]*\)/g, "") // Remove parentheses and content inside
    .trim() // Remove leading/trailing spaces
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, ""); // Remove leading/trailing underscores
  itemIdInput.value = snakeCase;
}

function handleEscKey(e: KeyboardEvent) {
  if (e.key === "Escape") {
    const modal = document.getElementById("editModal")!;
    if (modal.classList.contains("active")) {
      closeModal();
    }
  }
}

function handleBackdropClick(e: Event) {
  const modal = document.getElementById("editModal")!;
  if (e.target === modal) {
    closeModal();
  }
}

function handleDifficultyChange(e: Event) {
  const select = e.target as HTMLSelectElement;
  currentDifficulty = select.value as Difficulty;
  renderChart();

  // Mantener el filtro actual
  const searchInput = document.getElementById("searchInput") as HTMLInputElement;
  renderItemList(searchInput.value);
}

function toggleLanguage() {
  currentLang = currentLang === "es" ? "en" : "es";
  const btn = document.getElementById("toggleLang")!;
  // When button says "Español", content is in Spanish
  // When button says "English", content is in English
  btn.textContent = currentLang === "es" ? "🌐 Español" : "🌐 English";

  const searchInput = document.getElementById(
    "searchInput"
  ) as HTMLInputElement;
  searchInput.placeholder =
    currentLang === "es" ? "Buscar tecnología..." : "Search technology...";

  updateUILabels();
  renderChart();

  // Mantener el filtro actual
  renderItemList(searchInput.value);
}

function generateSankeyData(): { nodes: SankeyNode[]; links: SankeyLink[] } {
  const nodes: SankeyNode[] = techData.map((item) => ({
    name: item.name[currentLang] || item.id,
    itemStyle: {
      color: typeColors[item.type],
    },
  }));

  const links: SankeyLink[] = [];

  techData.forEach((item) => {
    item.requirements.forEach((reqId) => {
      const reqItem = techData.find((t) => t.id === reqId);
      if (reqItem) {
        links.push({
          source: reqItem.name[currentLang] || reqItem.id,
          target: item.name[currentLang] || item.id,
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
            (t) => (t.name[currentLang] || t.id) === params.name
          );
          if (item) {
            const typeNames = {
              research: currentLang === "es" ? "Investigación" : "Research",
              autopsy: currentLang === "es" ? "Autopsia" : "Autopsy",
              construction: currentLang === "es" ? "Instalación" : "Facility",
              upgrade:
                currentLang === "es"
                  ? "Mejora de instalación"
                  : "Facility upgrade",
              engineering: currentLang === "es" ? "Ingeniería" : "Engineering",
              proving_ground:
                currentLang === "es" ? "Campo de Pruebas" : "Proving Ground",
              experimental:
                currentLang === "es" ? "Experimental" : "Experimental",
              other: currentLang === "es" ? "Otro" : "Other",
            };

            const displayName = item.name[currentLang] || item.id;
            const costString = formatCosts(item);

            return `
              <strong>${displayName}</strong><br/>
              ${currentLang === "es" ? "Tipo" : "Type"}: ${
              typeNames[item.type]
            }<br/>
              ${currentLang === "es" ? "Costo" : "Cost"}: ${costString}<br/>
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
      const item = techData.find(
        (t) => (t.name[currentLang] || t.id) === params.name
      );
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
      autopsy: currentLang === "es" ? "Autopsia" : "Autopsy",
      construction: currentLang === "es" ? "Instalación" : "Facility",
      upgrade:
        currentLang === "es" ? "Mejora de instalación" : "Facility upgrade",
      engineering: currentLang === "es" ? "Ingeniería" : "Engineering",
      proving_ground:
        currentLang === "es" ? "Campo de Pruebas" : "Proving Ground",
      experimental: currentLang === "es" ? "Experimental" : "Experimental",
      other: currentLang === "es" ? "Otro" : "Other",
    };

    const displayName = item.name[currentLang] || item.id;
    const costString = formatCosts(item);

    card.innerHTML = `
      <div class="item-name">${displayName} ${
      item.isExpansion ? "⭐" : ""
    }</div>
      <div class="item-info">${typeNames[item.type]} - ${
      currentLang === "es" ? "Costo" : "Cost"
    }: ${costString}</div>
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

// Funciones helper para el editor de costos
function initializeCostEditor() {
  // Listener para el tipo de item (mostrar/ocultar secciones)
  document.getElementById("itemType")!.addEventListener("change", (e) => {
    const type = (e.target as HTMLSelectElement).value;
    const autopsySection = document.getElementById("autopsyCostSection")!;
    const regularCorpseSection = document.getElementById("regularCorpseCostSection")!;

    if (type === "autopsy") {
      autopsySection.style.display = "block";
      regularCorpseSection.style.display = "none";
    } else {
      autopsySection.style.display = "none";
      regularCorpseSection.style.display = "block";
    }
  });

  // Listener para mostrar/ocultar costo de cuerpo regular
  document.getElementById("hasCorpseCost")!.addEventListener("change", (e) => {
    const checked = (e.target as HTMLInputElement).checked;
    const container = document.getElementById("corpseCostContainer")!;
    container.style.display = checked ? "block" : "none";
  });

  // Poblar selects de tipos de cuerpos
  populateCorpseSelects();

  // Inicializar tabla de costos
  initializeCostsTable();
}

function updateUILabels() {
  // Update modal title if modal is open
  const modal = document.getElementById("editModal")!;
  if (modal.classList.contains("active")) {
    const itemId = (document.getElementById("itemId") as HTMLInputElement).value;
    const modalTitle = document.getElementById("modalTitle")!;
    modalTitle.textContent = itemId
      ? (currentLang === "es" ? "Editar Item" : "Edit Item")
      : (currentLang === "es" ? "Nuevo Item" : "New Item");
  }

  // Update form labels
  updateFormLabels();

  // Update button labels
  const addBtn = document.getElementById("addItemBtn")!;
  addBtn.innerHTML = currentLang === "es" ? "➕ Agregar Item" : "➕ Add Item";

  // Update sidebar title
  const sidebarTitle = document.querySelector(".sidebar h2")!;
  sidebarTitle.textContent = currentLang === "es" ? "Lista de Tecnologías" : "Technology List";

  // Update page title
  const pageTitle = document.querySelector("header h1")!;
  pageTitle.textContent = currentLang === "es" ? "XCOM 2 - Árbol de Tecnologías" : "XCOM 2 - Technology Tree";

  // Update difficulty select
  updateDifficultySelect();

  // Update legend items
  updateLegend();

  // Update costs table headers
  updateCostsTableHeaders();

  // Update corpse selects
  populateCorpseSelects();

  // Update requirements badges
  renderRequirementsBadges();
}

function updateDifficultySelect() {
  const difficultySelect = document.getElementById("difficultySelect") as HTMLSelectElement;
  const currentValue = difficultySelect.value;

  difficultySelect.innerHTML = "";

  const difficulties: Difficulty[] = ["rookie", "veteran", "commander", "legend"];
  difficulties.forEach(diff => {
    const option = document.createElement("option");
    option.value = diff;
    option.textContent = DifficultyTranslations[diff][currentLang];
    option.style.background = "#1a1a2e";
    option.style.color = "white";
    difficultySelect.appendChild(option);
  });

  difficultySelect.value = currentValue;
}

function updateFormLabels() {
  // Update basic labels
  const labelId = document.getElementById("labelId");
  if (labelId) labelId.textContent = "ID:";

  const labelNameEs = document.getElementById("labelNameEs");
  if (labelNameEs) labelNameEs.textContent = currentLang === "es" ? "Nombre (Español):" : "Name (Spanish):";

  const labelNameEn = document.getElementById("labelNameEn");
  if (labelNameEn) labelNameEn.textContent = currentLang === "es" ? "Nombre (Inglés):" : "Name (English):";

  const labelType = document.getElementById("labelType");
  if (labelType) labelType.textContent = currentLang === "es" ? "Tipo:" : "Type:";

  const labelRequirements = document.getElementById("labelRequirements");
  if (labelRequirements) labelRequirements.textContent = currentLang === "es" ? "Requisitos:" : "Requirements:";

  // Update requirements input placeholder
  const requirementsInput = document.getElementById("requirementsInput") as HTMLInputElement;
  if (requirementsInput) {
    requirementsInput.placeholder = currentLang === "es" ? "Escribe para buscar..." : "Type to search...";
  }

  const labelCosts = document.getElementById("labelCosts");
  if (labelCosts) labelCosts.textContent = currentLang === "es" ? "Costos:" : "Costs:";

  // Corpse cost labels
  const labelCorpseRequired = document.getElementById("labelCorpseRequired");
  if (labelCorpseRequired) {
    labelCorpseRequired.childNodes[0].textContent = currentLang === "es" ? "Cuerpo Requerido (opcional): " : "Corpse Required (optional): ";
  }

  const labelCorpseType = document.getElementById("labelCorpseType");
  if (labelCorpseType) labelCorpseType.textContent = currentLang === "es" ? "Tipo de Cuerpo:" : "Corpse Type:";

  const labelCorpseAmount = document.getElementById("labelCorpseAmount");
  if (labelCorpseAmount) labelCorpseAmount.textContent = currentLang === "es" ? "Cantidad:" : "Amount:";

  // Autopsy labels
  const labelAutopsyConfig = document.getElementById("labelAutopsyConfig");
  if (labelAutopsyConfig) labelAutopsyConfig.textContent = currentLang === "es" ? "Configuración de Autopsia:" : "Autopsy Configuration:";

  const labelAutopsyCorpseType = document.getElementById("labelAutopsyCorpseType");
  if (labelAutopsyCorpseType) labelAutopsyCorpseType.textContent = currentLang === "es" ? "Tipo de Cuerpo Requerido:" : "Required Corpse Type:";

  const labelAutopsyCorpseAmount = document.getElementById("labelAutopsyCorpseAmount");
  if (labelAutopsyCorpseAmount) labelAutopsyCorpseAmount.textContent = currentLang === "es" ? "Cantidad de Cuerpo (Autopsia Normal):" : "Corpse Amount (Normal Autopsy):";

  const labelInstantAutopsy = document.getElementById("labelInstantAutopsy");
  if (labelInstantAutopsy) labelInstantAutopsy.textContent = currentLang === "es" ? "Costo de Autopsia Instantánea (cantidad de cuerpos):" : "Instant Autopsy Cost (corpse amount):";

  // Difficulty labels
  const labelDiffRookie = document.getElementById("labelDiffRookie");
  if (labelDiffRookie) labelDiffRookie.textContent = currentLang === "es" ? "Recluta:" : "Rookie:";

  const labelDiffVeteran = document.getElementById("labelDiffVeteran");
  if (labelDiffVeteran) labelDiffVeteran.textContent = currentLang === "es" ? "Veterano:" : "Veteran:";

  const labelDiffCommander = document.getElementById("labelDiffCommander");
  if (labelDiffCommander) labelDiffCommander.textContent = currentLang === "es" ? "Comandante:" : "Commander:";

  const labelDiffLegend = document.getElementById("labelDiffLegend");
  if (labelDiffLegend) labelDiffLegend.textContent = currentLang === "es" ? "Leyenda:" : "Legend:";

  // Checkbox labels
  const labelCompleted = document.getElementById("labelCompleted");
  if (labelCompleted) labelCompleted.textContent = currentLang === "es" ? "Completado" : "Completed";

  const labelExpansion = document.getElementById("labelExpansion");
  if (labelExpansion) labelExpansion.textContent = currentLang === "es" ? "De la Expansión (War of the Chosen)" : "From Expansion (War of the Chosen)";

  // Button labels
  const btnDelete = document.getElementById("btnDelete");
  if (btnDelete) btnDelete.textContent = currentLang === "es" ? "Eliminar" : "Delete";

  const btnCancel = document.getElementById("btnCancel");
  if (btnCancel) btnCancel.textContent = currentLang === "es" ? "Cancelar" : "Cancel";

  const btnSave = document.getElementById("btnSave");
  if (btnSave) btnSave.textContent = currentLang === "es" ? "Guardar" : "Save";

  // Update type select options
  const typeSelect = document.getElementById("itemType") as HTMLSelectElement;
  const typeOptions = [
    { value: "research", es: "Investigación", en: "Research" },
    { value: "autopsy", es: "Autopsia", en: "Autopsy" },
    { value: "construction", es: "Instalación", en: "Facility" },
    { value: "upgrade", es: "Mejora de instalación", en: "Facility Upgrade" },
    { value: "engineering", es: "Ingeniería", en: "Engineering" },
    { value: "proving_ground", es: "Campo de Pruebas", en: "Proving Ground" },
    { value: "experimental", es: "Experimental", en: "Experimental" },
    { value: "other", es: "Otro", en: "Other" }
  ];

  const currentValue = typeSelect.value;
  typeSelect.innerHTML = "";
  typeOptions.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt.value;
    option.textContent = currentLang === "es" ? opt.es : opt.en;
    typeSelect.appendChild(option);
  });
  typeSelect.value = currentValue;
}

function updateLegend() {
  const legendItems = [
    { color: "#47d147", es: "Investigaciones", en: "Research" },
    { color: "#248f24", es: "Autopsias", en: "Autopsies" },
    { color: "#ff0000", es: "Instalación", en: "Facility" },
    { color: "#ff8c1a", es: "Mejora de instalación", en: "Facility Upgrade" },
    { color: "#9e9e9e", es: "Ingeniería", en: "Engineering" },
    { color: "#2196f3", es: "Campo de Pruebas", en: "Proving Ground" },
    { color: "#9c27b0", es: "Experimentales", en: "Experimental" },
    { color: "#424242", es: "Otros", en: "Other" }
  ];

  const legend = document.querySelector(".legend")!;
  legend.innerHTML = "";

  legendItems.forEach(item => {
    const div = document.createElement("div");
    div.className = "legend-item";
    div.innerHTML = `
      <div class="legend-color" style="background: ${item.color}"></div>
      <span>${currentLang === "es" ? item.es : item.en}</span>
    `;
    legend.appendChild(div);
  });
}

function updateCostsTableHeaders() {
  const tableHeaders = document.querySelectorAll("thead th");

  if (tableHeaders.length >= 3) {
    tableHeaders[0].textContent = currentLang === "es" ? "Recurso" : "Resource";
    tableHeaders[1].textContent = currentLang === "es" ? "Otras Dificultades" : "Other Difficulties";
    tableHeaders[2].textContent = currentLang === "es" ? "Leyenda" : "Legend";
  }

  // Update resource names in the table
  document.querySelectorAll("td[data-resource]").forEach((td) => {
    const resourceType = (td as HTMLElement).dataset.resource as CostResourceType;
    td.textContent = ResourceTypeTranslations[resourceType][currentLang];
  });
}

function populateCorpseSelects() {
  const corpseTypes: CorpseType[] = [
    "officer",
    "andromedon",
    "archon",
    "berserker",
    "chryssalid",
    "faceless",
    "gatekeeper",
    "muton",
    "sectoid",
    "sectopod",
    "viper",
    "archon_king",
    "berserker_queen",
    "viper_king",
    "mec",
    "shieldbearer",
    "stun_lancer",
    "trooper",
    "turret",
    "spectre",
    "the_lost",
    "priest",
    "purifier",
  ];

  const selectIds = [
    "corpseType",
    "autopsyCorpseType",
  ];

  selectIds.forEach((selectId) => {
    const select = document.getElementById(selectId) as HTMLSelectElement;
    select.innerHTML = "";
    corpseTypes.forEach((type) => {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = CorpseTypeTranslations[type][currentLang];
      option.style.background = "#1a1a2e";
      option.style.color = "white";
      select.appendChild(option);
    });
  });
}

function initializeCostsTable() {
  const resourceTypes: CostResourceType[] = [
    "intel",
    "supplies",
    "power",
    "elerium",
    "elerium_core",
    "alien_alloys",
    "engineers",
    "scientists",
    "days",
  ];

  const tbody = document.getElementById("costsTableBody")!;
  tbody.innerHTML = "";

  resourceTypes.forEach((type) => {
    const row = document.createElement("tr");
    row.style.borderBottom = "1px solid rgba(255, 255, 255, 0.1)";
    row.innerHTML = `
      <td style="padding: 8px; color: #aaa;" data-resource="${type}">${ResourceTypeTranslations[type][currentLang]}</td>
      <td style="padding: 8px; text-align: center;">
        <input type="number" class="cost-other" data-type="${type}" min="0" value="0" style="width: 80px; padding: 6px; border: 2px solid #667eea; border-radius: 6px; background: rgba(255, 255, 255, 0.1); color: white; text-align: center;">
      </td>
      <td style="padding: 8px; text-align: center;">
        <input type="number" class="cost-legend" data-type="${type}" min="0" value="0" style="width: 80px; padding: 6px; border: 2px solid #667eea; border-radius: 6px; background: rgba(255, 255, 255, 0.1); color: white; text-align: center;">
      </td>
    `;
    tbody.appendChild(row);
  });
}

function loadCostsIntoEditor(item: TechItem) {
  // Limpiar todos los inputs de la tabla
  document.querySelectorAll(".cost-other, .cost-legend").forEach((input) => {
    (input as HTMLInputElement).value = "0";
  });

  // Cargar costos de otras dificultades
  if (item.cost.other && item.cost.other.length > 0) {
    item.cost.other.forEach((cost) => {
      const input = document.querySelector(
        `.cost-other[data-type="${cost.type}"]`
      ) as HTMLInputElement;
      if (input) {
        input.value = cost.amount.toString();
      }
    });
  }

  // Cargar costos de leyenda
  if (item.cost.legend && item.cost.legend.length > 0) {
    item.cost.legend.forEach((cost) => {
      const input = document.querySelector(
        `.cost-legend[data-type="${cost.type}"]`
      ) as HTMLInputElement;
      if (input) {
        input.value = cost.amount.toString();
      }
    });
  }

  // Cargar costos de autopsia instantánea si es autopsia
  if (isAutopsyCost(item.cost)) {
    const instantCost = item.cost.instantAutopsyCost;

    // Las autopsias siempre tienen corpse
    if (item.cost.corpse) {
      (document.getElementById("autopsyCorpseType") as HTMLSelectElement).value =
        item.cost.corpse.type;
      (document.getElementById("autopsyCorpseAmount") as HTMLInputElement).value =
        item.cost.corpse.amount.toString();
    }

    // Solo cargar las cantidades (el tipo es el mismo que corpse)
    (
      document.getElementById("instantCorpseAmountRookie") as HTMLInputElement
    ).value = instantCost.rookie.amount.toString();

    (
      document.getElementById("instantCorpseAmountVeteran") as HTMLInputElement
    ).value = instantCost.veteran.amount.toString();

    (
      document.getElementById(
        "instantCorpseAmountCommander"
      ) as HTMLInputElement
    ).value = instantCost.commander.amount.toString();

    (
      document.getElementById("instantCorpseAmountLegend") as HTMLInputElement
    ).value = instantCost.legend.amount.toString();
  } else {
    // Cargar costo de cuerpo regular si existe (para no-autopsy)
    const hasCorpse = "corpse" in item.cost && item.cost.corpse;
    (document.getElementById("hasCorpseCost") as HTMLInputElement).checked =
      !!hasCorpse;
    document.getElementById("corpseCostContainer")!.style.display = hasCorpse
      ? "block"
      : "none";

    if (hasCorpse && item.cost.corpse) {
      (document.getElementById("corpseType") as HTMLSelectElement).value =
        item.cost.corpse.type;
      (document.getElementById("corpseAmount") as HTMLInputElement).value =
        item.cost.corpse.amount.toString();
    }
  }
}

function openModal(item?: TechItem) {
  const modal = document.getElementById("editModal")!;
  const form = document.getElementById("editForm") as HTMLFormElement;
  const modalTitle = document.getElementById("modalTitle")!;
  const deleteBtn = document.getElementById("deleteBtn")!;

  form.reset();

  // Limpiar la tabla de costos
  document.querySelectorAll(".cost-other, .cost-legend").forEach((input) => {
    (input as HTMLInputElement).value = "0";
  });

  if (item) {
    modalTitle.textContent = currentLang === "es" ? "Editar Item" : "Edit Item";
    deleteBtn.style.display = "block";

    (document.getElementById("itemId") as HTMLInputElement).value = item.id;
    (document.getElementById("itemIdInput") as HTMLInputElement).value =
      item.id;
    (document.getElementById("itemIdInput") as HTMLInputElement).disabled =
      false; // Allow editing ID
    (document.getElementById("nameEs") as HTMLInputElement).value =
      item.name.es;
    (document.getElementById("nameEn") as HTMLInputElement).value =
      item.name.en;
    (document.getElementById("itemType") as HTMLSelectElement).value =
      item.type;

    // Cargar requirements en badges
    selectedRequirements = [...item.requirements];
    renderRequirementsBadges();

    // Mostrar/ocultar secciones según el tipo
    const autopsySection = document.getElementById("autopsyCostSection")!;
    const regularCorpseSection = document.getElementById("regularCorpseCostSection")!;

    if (item.type === "autopsy") {
      autopsySection.style.display = "block";
      regularCorpseSection.style.display = "none";
    } else {
      autopsySection.style.display = "none";
      regularCorpseSection.style.display = "block";
    }

    // Cargar costos en el editor
    loadCostsIntoEditor(item);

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

    // Limpiar requirements
    selectedRequirements = [];
    renderRequirementsBadges();

    // Ocultar sección de autopsia por defecto, mostrar sección regular
    document.getElementById("autopsyCostSection")!.style.display = "none";
    document.getElementById("regularCorpseCostSection")!.style.display = "block";
  }

  modal.classList.add("active");

  // Scroll to top of modal content
  const modalContent = modal.querySelector(".modal-content");
  if (modalContent) {
    modalContent.scrollTop = 0;
  }
}

function closeModal() {
  const modal = document.getElementById("editModal")!;
  modal.classList.remove("active");
}

async function handleSubmit(e: Event) {
  e.preventDefault();

  const itemId = (document.getElementById("itemId") as HTMLInputElement).value;
  const newId = (document.getElementById("itemIdInput") as HTMLInputElement)
    .value.trim();

  // Capitalize only first letter, rest lowercase
  const capitalizeFirst = (str: string) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const nameEs = capitalizeFirst((document.getElementById("nameEs") as HTMLInputElement).value.trim());
  const nameEn = capitalizeFirst((document.getElementById("nameEn") as HTMLInputElement).value.trim());
  const itemType = (document.getElementById("itemType") as HTMLSelectElement)
    .value as TechType;

  // Validate that ID is unique
  if (itemId !== newId) {
    const existingItem = techData.find(t => t.id === newId);
    if (existingItem) {
      const errorMsg = currentLang === "es"
        ? `Ya existe un item con el ID "${newId}". Por favor usa un ID diferente.`
        : `An item with ID "${newId}" already exists. Please use a different ID.`;
      alert(errorMsg);
      return;
    }
  }

  // Get requirements from selected badges
  const requirements = selectedRequirements;

  const completed = (document.getElementById("completed") as HTMLInputElement)
    .checked;
  const isExpansion = (
    document.getElementById("isExpansion") as HTMLInputElement
  ).checked;

  // Recoger costos de la tabla
  const legendCosts: ResourceCost[] = [];
  const otherCosts: ResourceCost[] = [];

  document.querySelectorAll(".cost-legend").forEach((input) => {
    const htmlInput = input as HTMLInputElement;
    const amount = parseInt(htmlInput.value);
    if (amount > 0) {
      legendCosts.push({
        type: htmlInput.dataset.type as CostResourceType,
        amount,
      });
    }
  });

  document.querySelectorAll(".cost-other").forEach((input) => {
    const htmlInput = input as HTMLInputElement;
    const amount = parseInt(htmlInput.value);
    if (amount > 0) {
      otherCosts.push({
        type: htmlInput.dataset.type as CostResourceType,
        amount,
      });
    }
  });

  // Crear el costo en el formato apropiado
  let cost: StandardCost | AutopsyCost;

  if (itemType === "autopsy") {
    // Para autopsias, usar formato AutopsyCost
    // Las autopsias siempre requieren un cuerpo
    const corpseType = (
      document.getElementById("autopsyCorpseType") as HTMLSelectElement
    ).value as CorpseType;
    const corpseAmount = parseInt(
      (document.getElementById("autopsyCorpseAmount") as HTMLInputElement).value
    );

    // El instant autopsy cost usa el mismo tipo de cuerpo para todas las dificultades
    const instantAutopsyCost = {
      rookie: {
        type: corpseType,
        amount: parseInt(
          (
            document.getElementById(
              "instantCorpseAmountRookie"
            ) as HTMLInputElement
          ).value
        ),
      },
      veteran: {
        type: corpseType,
        amount: parseInt(
          (
            document.getElementById(
              "instantCorpseAmountVeteran"
            ) as HTMLInputElement
          ).value
        ),
      },
      commander: {
        type: corpseType,
        amount: parseInt(
          (
            document.getElementById(
              "instantCorpseAmountCommander"
            ) as HTMLInputElement
          ).value
        ),
      },
      legend: {
        type: corpseType,
        amount: parseInt(
          (
            document.getElementById(
              "instantCorpseAmountLegend"
            ) as HTMLInputElement
          ).value
        ),
      },
    };

    cost = {
      legend: legendCosts,
      other: otherCosts,
      corpse: {
        type: corpseType,
        amount: corpseAmount,
      },
      instantAutopsyCost,
    } as AutopsyCost;
  } else {
    // Para otros tipos, usar formato StandardCost
    cost = {
      legend: legendCosts,
      other: otherCosts,
    } as StandardCost;

    // Agregar corpse si existe
    const hasCorpseCost = (
      document.getElementById("hasCorpseCost") as HTMLInputElement
    ).checked;
    if (hasCorpseCost) {
      cost.corpse = {
        type: (document.getElementById("corpseType") as HTMLSelectElement)
          .value as CorpseType,
        amount: parseInt(
          (document.getElementById("corpseAmount") as HTMLInputElement).value
        ),
      };
    }
  }

  const newItem: TechItem = {
    id: newId,
    name: { es: nameEs || newId, en: nameEn || newId },
    type: itemType,
    requirements,
    cost,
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

  // Mantener el filtro actual
  const searchInput = document.getElementById("searchInput") as HTMLInputElement;
  renderItemList(searchInput.value);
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

    // Mantener el filtro actual
    const searchInput = document.getElementById("searchInput") as HTMLInputElement;
    renderItemList(searchInput.value);
  }
}

window.addEventListener("resize", () => {
  chart.resize();
});

init();
