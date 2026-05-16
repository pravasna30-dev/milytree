import { Router } from 'express';
import { requireAuth, requireRole } from '../auth/middleware.js';
import { destroySessionsForUser } from '../auth/session.js';
import {
  countAdmins,
  deleteUser,
  getUserById,
  linkUserToPerson,
  listUsers,
  updateUserRole,
} from '../db/users.js';
import type { UserRole } from '../types.js';

const router = Router();

// All admin routes require authenticated admin.
router.use(requireAuth, requireRole('admin'));

// GET /api/admin/users — list all users.
router.get('/users', (_req, res) => {
  res.json({ success: true, data: listUsers() });
});

// PUT /api/admin/users/:id/role — change a user's role.
router.put('/users/:id/role', (req, res) => {
  const { role } = req.body as { role?: UserRole };
  if (!role || !['admin', 'write', 'read'].includes(role)) {
    res.status(400).json({ success: false, error: 'role must be admin|write|read' });
    return;
  }
  const target = getUserById(req.params.id);
  if (!target) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }
  // Guard: never let the last admin demote themselves.
  if (target.role === 'admin' && role !== 'admin' && countAdmins() <= 1) {
    res.status(400).json({
      success: false,
      error: 'Cannot demote the only admin — promote another user first.',
    });
    return;
  }
  const updated = updateUserRole(req.params.id, role);
  // If we demoted, kill their sessions so the change is enforced immediately.
  if (target.role !== role) destroySessionsForUser(req.params.id);
  res.json({ success: true, data: updated });
});

// PUT /api/admin/users/:id/link — link a user to a person record (or unlink with null).
router.put('/users/:id/link', (req, res) => {
  const { personId } = req.body as { personId?: string | null };
  const updated = linkUserToPerson(req.params.id, personId ?? null);
  if (!updated) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }
  res.json({ success: true, data: updated });
});

// DELETE /api/admin/users/:id — remove a user (cascades sessions).
router.delete('/users/:id', (req, res) => {
  const target = getUserById(req.params.id);
  if (!target) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }
  if (target.role === 'admin' && countAdmins() <= 1) {
    res.status(400).json({
      success: false,
      error: 'Cannot delete the only admin.',
    });
    return;
  }
  if (req.user?.id === req.params.id) {
    res.status(400).json({ success: false, error: 'Cannot delete your own account.' });
    return;
  }
  deleteUser(req.params.id);
  res.json({ success: true });
});

export default router;
