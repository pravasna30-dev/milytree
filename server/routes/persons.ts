import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import * as graph from '../db/graph.js';
import type { ApiResponse, Person } from '../types.js';

const router = Router();

// GET /api/persons — list all persons
router.get('/', (_req, res) => {
  const persons = graph.getAllPersons();
  res.json({ success: true, data: persons, meta: { total: persons.length } } satisfies ApiResponse<Person[]>);
});

// GET /api/persons/search?q=...
router.get('/search', (req, res) => {
  const q = (req.query.q as string) || '';
  const persons = graph.searchPersons(q);
  res.json({ success: true, data: persons } satisfies ApiResponse<Person[]>);
});

// GET /api/persons/stats
router.get('/stats', (_req, res) => {
  const stats = graph.getStats();
  res.json({ success: true, data: stats });
});

// GET /api/persons/geo
router.get('/geo', (_req, res) => {
  const clusters = graph.getGeoClusters();
  res.json({ success: true, data: clusters });
});

// GET /api/persons/map
router.get('/map', (_req, res) => {
  const persons = graph.getPersonsWithCoordinates();
  res.json({ success: true, data: persons });
});

// GET /api/persons/:id
router.get('/:id', (req, res) => {
  const person = graph.getPersonById(req.params.id);
  if (!person) {
    res.status(404).json({ success: false, error: 'Person not found' });
    return;
  }
  res.json({ success: true, data: person } satisfies ApiResponse<Person>);
});

// GET /api/persons/:id/tree — family tree rooted at this person
router.get('/:id/tree', (req, res) => {
  const tree = graph.buildFamilyTree(req.params.id);
  if (!tree) {
    res.status(404).json({ success: false, error: 'Person not found' });
    return;
  }
  res.json({ success: true, data: tree });
});

// GET /api/persons/:id/ancestors
router.get('/:id/ancestors', (req, res) => {
  const depth = parseInt(req.query.depth as string) || 10;
  const ancestors = graph.getAncestors(req.params.id, depth);
  res.json({ success: true, data: ancestors });
});

// GET /api/persons/:id/descendants
router.get('/:id/descendants', (req, res) => {
  const depth = parseInt(req.query.depth as string) || 10;
  const descendants = graph.getDescendants(req.params.id, depth);
  res.json({ success: true, data: descendants });
});

// GET /api/persons/:id/relationships
router.get('/:id/relationships', (req, res) => {
  const relationships = graph.getRelationshipsForPerson(req.params.id);
  res.json({ success: true, data: relationships });
});

// GET /api/persons/:id/photos
router.get('/:id/photos', (req, res) => {
  const photos = graph.getPhotosForPerson(req.params.id);
  res.json({ success: true, data: photos });
});

// POST /api/persons — create a new person
router.post('/', (req, res) => {
  const id = uuid();
  const person = graph.createPerson({ ...req.body, id });
  res.status(201).json({ success: true, data: person } satisfies ApiResponse<Person>);
});

// PUT /api/persons/:id — update a person
router.put('/:id', (req, res) => {
  const person = graph.updatePerson(req.params.id, req.body);
  if (!person) {
    res.status(404).json({ success: false, error: 'Person not found' });
    return;
  }
  res.json({ success: true, data: person } satisfies ApiResponse<Person>);
});

// DELETE /api/persons/:id
router.delete('/:id', (req, res) => {
  const deleted = graph.deletePerson(req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: 'Person not found' });
    return;
  }
  res.json({ success: true });
});

// GET /api/persons/:fromId/path/:toId — find relationship path
router.get('/:fromId/path/:toId', (req, res) => {
  const path = graph.findPath(req.params.fromId, req.params.toId);
  if (!path) {
    res.json({ success: true, data: null, error: 'No path found' });
    return;
  }
  res.json({ success: true, data: path });
});

export default router;
