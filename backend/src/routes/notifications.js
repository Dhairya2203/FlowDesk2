
import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();

r.use(requireAuth());

// Get notifications for the logged-in user
r.get('/', async (req, res) => {
  const result = await pool.query(
    `SELECT id, message, read, created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [req.user.id]
  );

  const unreadCount = result.rows.filter(n => !n.read).length;

  res.json({
    ok: true,
    data: {
      notifications: result.rows,
      unreadCount
    }
  });
});

// Mark one notification as read
r.patch('/:id/read', async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);

  const result = await pool.query(
    `UPDATE notifications
     SET read = true
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [id, req.user.id]
  );

  if (!result.rowCount) {
    return res.status(404).json({
      ok: false,
      error: 'Notification not found'
    });
  }

  res.json({ ok: true });
});

// Mark all notifications as read
r.patch('/read-all', async (req, res) => {
  await pool.query(
    `UPDATE notifications
     SET read = true
     WHERE user_id = $1 AND read = false`,
    [req.user.id]
  );

  res.json({ ok: true });
});

export default r;
