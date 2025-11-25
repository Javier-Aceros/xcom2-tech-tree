# XCOM 2 - Árbol de Tecnologías

Una herramienta interactiva para visualizar y gestionar el árbol de tecnologías de XCOM 2.

## Características

- 📊 Visualización con diagrama Sankey de todas las tecnologías
- 🌐 Soporte bilingüe (Español/Inglés)
- 🎯 8 tipos de tecnologías con códigos de color:
  - Investigaciones (verde)
  - **Autopsias (verde oscuro)** - ¡Nuevo!
  - Instalaciones (rojo)
  - Mejoras de instalación (amarillo)
  - Ingeniería (gris)
  - Campo de Pruebas (azul)
  - Experimentales (morado)
  - Otros (gris oscuro)
- 🎮 Selector de dificultad (Recluta, Veterano, Comandante, Leyenda)
- 💰 Sistema completo de costos con múltiples tipos de recursos:
  - Intel (Datos)
  - Supplies (Suministros)
  - Power (Energía)
  - Elerium (Elerio)
  - Elerium Core (Núcleos de Elerio)
  - Alien Alloys (Aleaciones)
  - Engineers (Ingenieros)
  - Scientists (Científicos)
  - Days (Días)
  - Corpses de enemigos (Sectoid, Viper, Muton, Berserker, Gatekeeper)
- ⚡ Costo de Autopsia Instantánea que varía según dificultad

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

## Tecnologías

- TypeScript
- Apache ECharts (Sankey Diagram)
- Vite
- Express (servidor para guardar datos)
