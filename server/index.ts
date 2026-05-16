import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import personsRouter from './routes/persons.js';
import relationshipsRouter from './routes/relationships.js';
import photosRouter from './routes/photos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files — uploaded photos
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// API Routes
app.use('/api/persons', personsRouter);
app.use('/api/relationships', relationshipsRouter);
app.use('/api/photos', photosRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// In production, serve the built frontend
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n  🌳 MilyTree API running at http://localhost:${PORT}`);
  console.log(`     Routes:`);
  console.log(`       GET    /api/persons`);
  console.log(`       GET    /api/persons/:id`);
  console.log(`       POST   /api/persons`);
  console.log(`       PUT    /api/persons/:id`);
  console.log(`       DELETE /api/persons/:id`);
  console.log(`       GET    /api/persons/:id/tree`);
  console.log(`       GET    /api/persons/:id/relationships`);
  console.log(`       GET    /api/persons/:id/photos`);
  console.log(`       GET    /api/persons/:fromId/path/:toId`);
  console.log(`       GET    /api/persons/search?q=...`);
  console.log(`       GET    /api/persons/stats`);
  console.log(`       GET    /api/persons/geo`);
  console.log(`       GET    /api/persons/map`);
  console.log(`       GET    /api/relationships`);
  console.log(`       POST   /api/relationships`);
  console.log(`       DELETE /api/relationships/:id`);
  console.log(`       POST   /api/photos/:personId`);
  console.log(`       DELETE /api/photos/:id\n`);
});

export default app;
