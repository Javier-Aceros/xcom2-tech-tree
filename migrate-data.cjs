// Script de migración para convertir data.json al nuevo formato
const fs = require('fs');
const path = require('path');

// Leer el archivo data.json actual
const dataPath = path.join(__dirname, 'data.json');
const oldData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

// Función para migrar un item
function migrateItem(item) {
  const newItem = { ...item };

  // Si el item tiene el formato antiguo de cost
  if (item.cost && typeof item.cost.legendary === 'number') {
    const isAutopsy = item.type === 'research' &&
                      (item.id.includes('autopsy') || item.id.includes('breakdown'));

    // Cambiar el tipo a autopsy si es una autopsia
    if (isAutopsy) {
      newItem.type = 'autopsy';
    }

    if (isAutopsy) {
      // Formato AutopsyCost
      newItem.cost = {
        legend: item.cost.legendary > 0 ? [{ type: 'intel', amount: item.cost.legendary }] : [],
        other: item.cost.normal > 0 ? [{ type: 'intel', amount: item.cost.normal }] : [],
        instantAutopsyCost: {
          rookie: { type: 'sectoid', amount: 1 },
          veteran: { type: 'sectoid', amount: 1 },
          commander: { type: 'sectoid', amount: 1 },
          legend: { type: 'sectoid', amount: 1 },
        }
      };
    } else {
      // Formato StandardCost
      newItem.cost = {
        legend: item.cost.legendary > 0 ? [{ type: 'supplies', amount: item.cost.legendary }] : [],
        other: item.cost.normal > 0 ? [{ type: 'supplies', amount: item.cost.normal }] : [],
      };
    }
  }

  return newItem;
}

// Migrar todos los items
const newData = oldData.map(migrateItem);

// Guardar el resultado
fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2));

console.log('Migración completada exitosamente!');
console.log(`Se migraron ${newData.length} items.`);

// Contar autopsias
const autopsyCount = newData.filter(item => item.type === 'autopsy').length;
console.log(`Se encontraron ${autopsyCount} autopsias.`);
