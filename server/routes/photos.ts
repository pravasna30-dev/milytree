import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { v4 as uuid } from 'uuid';
import * as graph from '../db/graph.js';
import type { Photo } from '../types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, '../../public/uploads');

// Ensure uploads directory exists
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuid()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    cb(null, allowed.includes(file.mimetype));
  },
});

const router = Router();

// POST /api/photos/:personId — upload photo for a person
router.post('/:personId', upload.single('photo'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ success: false, error: 'No file uploaded or invalid file type' });
    return;
  }

  const personId = req.params.personId;
  const person = graph.getPersonById(personId);
  if (!person) {
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);
    res.status(404).json({ success: false, error: 'Person not found' });
    return;
  }

  const isPrimary = req.body.isPrimary === 'true' || req.body.isPrimary === true;
  const photo: Photo = {
    id: uuid(),
    personId,
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    caption: req.body.caption || null,
    isPrimary,
    uploadedAt: new Date().toISOString(),
  };

  graph.createPhoto(photo);

  // If primary, update person's photo_url
  if (isPrimary) {
    graph.updatePerson(personId, { photoUrl: `/uploads/${req.file.filename}` });
  }

  res.status(201).json({ success: true, data: photo });
});

// DELETE /api/photos/:id
router.delete('/:id', (req, res) => {
  const deleted = graph.deletePhoto(req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: 'Photo not found' });
    return;
  }
  res.json({ success: true });
});

export default router;
