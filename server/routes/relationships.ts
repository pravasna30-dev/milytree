import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import * as graph from '../db/graph.js';
import { TAMIL_RELATIONSHIP_NAMES, INVERSE_RELATIONSHIPS } from '../types.js';
import type { ApiResponse, Relationship, RelationshipType } from '../types.js';

const router = Router();

// GET /api/relationships — list all
router.get('/', (_req, res) => {
  const rels = graph.getAllRelationships();
  res.json({ success: true, data: rels } satisfies ApiResponse<Relationship[]>);
});

// POST /api/relationships — create with auto-reverse
router.post('/', (req, res) => {
  const { fromPersonId, toPersonId, type, typeTamil, customLabel, startDate, endDate, notes } = req.body;

  if (!fromPersonId || !toPersonId || !type) {
    res.status(400).json({ success: false, error: 'fromPersonId, toPersonId, and type are required' });
    return;
  }

  // Use default Tamil name if not provided
  const tamilName = typeTamil || TAMIL_RELATIONSHIP_NAMES[type] || null;

  const rel: Relationship = {
    id: uuid(),
    fromPersonId,
    toPersonId,
    type,
    typeTamil: tamilName,
    customLabel: customLabel || null,
    startDate: startDate || null,
    endDate: endDate || null,
    notes: notes || null,
    createdAt: new Date().toISOString(),
  };

  graph.createRelationship(rel);

  // Auto-create inverse relationship if one exists
  const inverseType = INVERSE_RELATIONSHIPS[type as RelationshipType];
  if (inverseType) {
    // Adjust inverse based on gender of the target person
    const toPerson = graph.getPersonById(toPersonId);
    let adjustedInverse = inverseType;

    // Gender-adjust common inverse relationships
    if (type === 'FATHER' || type === 'MOTHER') {
      adjustedInverse = toPerson?.gender === 'female' ? 'DAUGHTER' : 'SON';
    }
    if (type === 'SON' || type === 'DAUGHTER') {
      const fromPerson = graph.getPersonById(fromPersonId);
      adjustedInverse = fromPerson?.gender === 'female' ? 'MOTHER' : 'FATHER';
    }

    const inverseTamil = TAMIL_RELATIONSHIP_NAMES[adjustedInverse] || null;

    try {
      graph.createRelationship({
        id: uuid(),
        fromPersonId: toPersonId,
        toPersonId: fromPersonId,
        type: adjustedInverse,
        typeTamil: inverseTamil,
        customLabel: null,
        startDate: startDate || null,
        endDate: endDate || null,
        notes: null,
        createdAt: new Date().toISOString(),
      });
    } catch {
      // Inverse may already exist — that's fine
    }
  }

  res.status(201).json({ success: true, data: rel } satisfies ApiResponse<Relationship>);
});

// DELETE /api/relationships/:id
router.delete('/:id', (req, res) => {
  const deleted = graph.deleteRelationship(req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: 'Relationship not found' });
    return;
  }
  res.json({ success: true });
});

export default router;
