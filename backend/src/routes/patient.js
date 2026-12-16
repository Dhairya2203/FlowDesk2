
import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();

r.use(requireAuth('patient'));

r.get('/profile', async (req, res) => {
  const profile = (
    await pool.query(
      `SELECT
        u.id,
        u.email,
        p.full_name AS "fullName",
        p.phone
       FROM users u
       JOIN patients p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    )
  ).rows[0];

  if (!profile) {
    return res.status(404).json({
      ok: false,
      error: 'Patient profile not found'
    });
  }

  res.json({ ok: true, data: profile });
});

r.put('/profile', async (req, res) => {
  const body = z.object({
    fullName: z.string().trim().min(2).max(100),
    phone: z.string().trim().max(20).optional().nullable()
  }).parse(req.body);

  const result = await pool.query(
    `UPDATE patients
     SET full_name = $2, phone = $3
     WHERE user_id = $1
     RETURNING full_name AS "fullName", phone`,
    [req.user.id, body.fullName, body.phone || null]
  );

  if (!result.rowCount) {
    return res.status(404).json({
      ok: false,
      error: 'Patient profile not found'
    });
  }

  res.json({
    ok: true,
    data: result.rows[0]
  });
});

export default r;
