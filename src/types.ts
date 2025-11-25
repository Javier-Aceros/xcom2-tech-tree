export type TechType =
  | 'research'           // Investigaciones (verde)
  | 'construction'       // Construcciones (rojo)
  | 'upgrade'           // Mejoras de construcciones (amarillo)
  | 'engineering'       // Items y armas de ingeniería (gris)
  | 'proving_ground'    // Proyectos del campo de pruebas (azul)
  | 'experimental'      // Objetos experimentales (morado)
  | 'other';            // Otros (gris oscuro)

export interface TechItem {
  id: string;
  name: {
    es: string;
    en: string;
  };
  type: TechType;
  requirements: string[];  // IDs de items requeridos
  cost: {
    legendary: number;
    normal: number;
  };
  completed: boolean;
  isExpansion: boolean;  // Si pertenece a la expansión War of the Chosen
}

export interface SankeyNode {
  name: string;
  itemColor?: string;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export type Language = 'es' | 'en';
