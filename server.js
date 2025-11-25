import express from 'express';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Servir el archivo data.json desde la raíz
app.get('/data.json', (req, res) => {
  res.sendFile(join(__dirname, 'data.json'));
});

// API para guardar datos
app.post('/api/save', (req, res) => {
  try {
    const dataPath = join(__dirname, 'data.json');
    writeFileSync(dataPath, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Servir archivos estáticos del build
app.use(express.static('dist'));

// Fallback para SPA
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 Tech tree data stored in: ${join(__dirname, 'data.json')}`);
});
