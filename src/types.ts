export type TechType =
  | "research" // Investigaciones (verde)
  | "autopsy" // Autopsias (verde oscuro)
  | "construction" // Instalaciones (rojo)
  | "upgrade" // Mejoras de instalaciones (amarillo)
  | "engineering" // Items y armas de ingeniería (gris)
  | "proving_ground" // Proyectos del campo de pruebas (azul)
  | "experimental" // Objetos experimentales (morado)
  | "other"; // Otros (gris oscuro)

export type Difficulty = "rookie" | "veteran" | "commander" | "legend";

export type CostResourceType =
  | "intel" // Datos
  | "supplies" // Suministros
  | "power" // Energía
  | "elerium" // Elerio
  | "elerium_core" // Núcleos de elerio
  | "alien_alloys" // Aleaciones
  | "engineers" // Ingenieros
  | "scientists" // Científicos
  | "days"; // Días

export type CorpseType =
  | "officer" // Oficial
  | "andromedon" // Andromedon
  | "archon" // Arconte
  | "berserker" // Berserker
  | "chryssalid" // Crisálida
  | "faceless" // Sin cara
  | "gatekeeper" // Cerbero
  | "muton" // Mutón
  | "sectoid" // Sectoide
  | "sectopod" // Sectópodo
  | "viper" // Vivora
  | "archon_king" // Rey arconte
  | "berserker_queen" // Reina berserker
  | "viper_king" // Rey vivora
  | "mec" // MEC
  | "shieldbearer" // Escudero
  | "stun_lancer" // Lancero
  | "trooper" // Soldado
  | "turret" // Torreta
  | "spectre" // Spectre (pendiente traducción)
  | "the_lost" // The Lost (pendiente traducción)
  | "priest" // Priest (pendiente traducción)
  | "purifier"; // Purifier (pendiente traducción)

export interface ResourceCost {
  type: CostResourceType;
  amount: number;
}

export interface CorpseCost {
  type: CorpseType;
  amount: number;
}

export interface StandardCost {
  legend: ResourceCost[];
  other: ResourceCost[]; // Para Rookie, Veteran, Commander
  corpse?: CorpseCost; // Solo uno a la vez, no varía por dificultad
}

export interface AutopsyCost {
  // Costo estándar (Legend vs Other)
  legend: ResourceCost[];
  other: ResourceCost[];
  corpse?: CorpseCost; // Costo normal de cuerpo, no varía por dificultad

  // Instant Autopsy Cost - varía en las 4 dificultades
  instantAutopsyCost: {
    rookie: CorpseCost;
    veteran: CorpseCost;
    commander: CorpseCost;
    legend: CorpseCost;
  };
}

export interface TechItem {
  id: string;
  name: {
    es: string;
    en: string;
  };
  type: TechType;
  requirements: string[]; // IDs de items requeridos
  cost: StandardCost | AutopsyCost;
  completed: boolean;
  isExpansion: boolean; // Si pertenece a la expansión War of the Chosen
}

export interface SankeyNode {
  name: string;
  itemStyle?: {
    color: string;
  };
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export type Language = "es" | "en";

// Traducciones para tipos de recursos
export const ResourceTypeTranslations: Record<
  CostResourceType,
  { es: string; en: string }
> = {
  intel: { es: "Datos", en: "Intel" },
  supplies: { es: "Suministros", en: "Supplies" },
  power: { es: "Energía", en: "Power" },
  elerium: { es: "Elerio", en: "Elerium" },
  elerium_core: { es: "Núcleos de Elerio", en: "Elerium Core" },
  alien_alloys: { es: "Aleaciones", en: "Alien Alloys" },
  engineers: { es: "Ingenieros", en: "Engineers" },
  scientists: { es: "Científicos", en: "Scientists" },
  days: { es: "Días", en: "Days" },
};

// Traducciones para tipos de cuerpos
export const CorpseTypeTranslations: Record<
  CorpseType,
  { es: string; en: string }
> = {
  officer: { es: "Oficial", en: "Officer" },
  andromedon: { es: "Andromedon", en: "Andromedon" },
  archon: { es: "Arconte", en: "Archon" },
  berserker: { es: "Berserker", en: "Berserker" },
  chryssalid: { es: "Crisálida", en: "Chryssalid" },
  faceless: { es: "Sin cara", en: "Faceless" },
  gatekeeper: { es: "Cerbero", en: "Gatekeeper" },
  muton: { es: "Mutón", en: "Muton" },
  sectoid: { es: "Sectoide", en: "Sectoid" },
  sectopod: { es: "Sectópodo", en: "Sectopod" },
  viper: { es: "Vivora", en: "Viper" },
  archon_king: { es: "Rey arconte", en: "Archon King" },
  berserker_queen: { es: "Reina berserker", en: "Berserker Queen" },
  viper_king: { es: "Rey vivora", en: "Viper King" },
  mec: { es: "MEC", en: "MEC" },
  shieldbearer: { es: "Escudero", en: "Shieldbearer" },
  stun_lancer: { es: "Lancero", en: "Stun Lancer" },
  trooper: { es: "Soldado", en: "Trooper" },
  turret: { es: "Torreta", en: "Turret" },
  spectre: { es: "Spectre", en: "Spectre" },
  the_lost: { es: "The Lost", en: "The Lost" },
  priest: { es: "Priest", en: "Priest" },
  purifier: { es: "Purifier", en: "Purifier" },
};

// Traducciones para dificultades
export const DifficultyTranslations: Record<
  Difficulty,
  { es: string; en: string }
> = {
  rookie: { es: "Recluta", en: "Rookie" },
  veteran: { es: "Veterano", en: "Veteran" },
  commander: { es: "Comandante", en: "Commander" },
  legend: { es: "Leyenda", en: "Legend" },
};
