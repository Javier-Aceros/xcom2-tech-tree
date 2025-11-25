# XCOM 2 - Árbol de Tecnologías

Gestor interactivo de árbol de tecnologías para XCOM 2 usando TypeScript y Apache ECharts.

## Características

- **Visualización Sankey**: Árbol de tecnologías interactivo que muestra las dependencias
- **Multiidioma**: Soporte para Español e Inglés con cambio en vivo
- **Filtrado**: Búsqueda de tecnologías por nombre en ambos idiomas
- **Estados**: Marca tecnologías como completadas o pendientes
- **Tipos de Items**: Codificación por colores según el tipo:
  - 🟢 Verde: Investigaciones
  - 🔴 Rojo: Construcciones
  - 🟡 Amarillo: Mejoras de construcciones
  - ⚪ Gris: Items y armas de ingeniería
  - 🔵 Azul: Proyectos del campo de pruebas
  - 🟣 Morado: Objetos experimentales
  - ⚫ Gris oscuro: Otros
- **Editor**: Crea y modifica items con todos sus atributos
- **Expansión**: Marca items que pertenecen a War of the Chosen
- **Persistencia**: Los datos se guardan en `data.json`
- **Auto-recarga**: La gráfica se actualiza automáticamente al modificar datos

## Instalación

```bash
npm install
```

## Uso

### Modo Desarrollo (solo visualización)

```bash
npm run dev
```

Abre http://localhost:5173 en tu navegador.

**⚠️ Nota**: En modo dev, los cambios NO se guardarán en el archivo JSON.

### Modo Producción (con guardado)

**Opción 1: Build y ejecutar en un solo comando**
```bash
npm start
```

**Opción 2: Build y ejecutar por separado**
```bash
npm run build   # Compila TypeScript y genera dist/
npm run server  # Ejecuta el servidor
```

El servidor se ejecuta en http://localhost:3000 y todos los cambios se guardan en `data.json`.

## Estructura de Datos

Cada item en `data.json` tiene la siguiente estructura:

```json
{
  "id": "modular_weapons",
  "name": {
    "es": "Armas Modulares",
    "en": "Modular Weapons"
  },
  "type": "research",
  "requirements": ["start"],
  "cost": {
    "legendary": 50,
    "normal": 40
  },
  "completed": false,
  "isExpansion": false
}
```

### Tipos de Items

- `research`: Investigaciones
- `construction`: Construcciones
- `upgrade`: Mejoras de construcciones
- `engineering`: Items y armas de ingeniería
- `proving_ground`: Proyectos del campo de pruebas
- `experimental`: Objetos experimentales
- `other`: Otros

## Controles

- **Botón de Idioma**: Alterna entre Español e Inglés
- **Búsqueda**: Filtra items por nombre en cualquier idioma
- **Agregar Item**: Crea un nuevo item
- **Click en Gráfica**: Edita el item seleccionado
- **Click en Lista**: Edita el item seleccionado

## Tecnologías

- TypeScript
- Apache ECharts (Sankey Diagram)
- Vite
- Express (servidor para guardar datos)
