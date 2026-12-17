import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();
const LIST = `SELECT
  a.id,
  a.doctor_id,
  a.status,
  a.patient_name,
  s.starts_at,
  s.ends_at,
  d.full_name AS doctor,
  c.name AS clinic,
  r.id AS review_id,
  r.rating AS review_rating,
  r.comment AS review_comment,
  r.created_at AS review_created_at
  FROM appointments a
  JOIN slots s ON s.id = a.slot_id
  JOIN doctors d ON d.id = a.doctor_id
  JOIN clinics c ON c.id = d.clinic_id
  LEFT JOIN reviews r ON r.appointment_id = a.id`;

// Guest or logged-in booking. Conflict-safe via row lock + partial unique index.
r.post('/', async (req, res, next) => {
  const c = await pool.connect();
  try {
    const optionalText = (max = 500) =>
  z.preprocess(
    (value) => value === '' || value === undefined ? null : value,
    z.string().trim().max(max).nullable()
  );

const optionalNumber = (max) =>
  z.preprocess(
    (value) => value === '' || value === undefined || value === null
      ? null
      : Number(value),
    z.number().positive().max(max).nullable()
  );

const b = z.object({
  slotId: z.number().int(),
  patientName: z.string().trim().min(2),
  phone: z.string().min(7),
  email: z.string().email(),
  patientDateOfBirth: optionalText(10),
  patientGender: optionalText(30),
  patientBloodGroup: optionalText(5),
  patientHeightCm: optionalNumber(300),
  patientWeightKg: optionalNumber(500),
  patientAllergies: optionalText(),
  patientMedicalConditions: optionalText(),
  patientCurrentMedications: optionalText()
}).parse(req.body);
    await c.query('BEGIN');
    const slot = (await c.query('SELECT id, doctor_id, starts_at FROM slots WHERE id=$1 FOR UPDATE', [b.slotId])).rows[0];
    if (!slot || new Date(slot.starts_at) <= new Date()) { await c.query('ROLLBACK'); return res.status(400).json({ ok: false, error: 'Slot unavailable' }); }
    
const a = (await c.query(
  `INSERT INTO appointments
   (
     slot_id, doctor_id, patient_user_id,
     patient_name, phone, email,
     patient_date_of_birth, patient_gender,
     patient_blood_group, patient_height_cm,
     patient_weight_kg, patient_allergies,
     patient_medical_conditions, patient_current_medications
   )
   VALUES (
     $1, $2, $3, $4, $5, $6,
     $7, $8, $9, $10, $11, $12, $13, $14
   )
   RETURNING id, status`,
  [
    slot.id,
    slot.doctor_id,
    req.user?.role === 'patient' ? req.user.id : null,
    b.patientName,
    b.phone,
    b.email,
    b.patientDateOfBirth || null,
    b.patientGender,
    b.patientBloodGroup,
    b.patientHeightCm,
    b.patientWeightKg,
    b.patientAllergies,
    b.patientMedicalConditions,
    b.patientCurrentMedications
  ]
)).rows[0];

// Find the doctor's login account
const doctorAccount = (
  await c.query(
    `SELECT user_id
     FROM doctors
     WHERE id = $1 AND active = true`,
    [slot.doctor_id]
  )
).rows[0];

// Notify the doctor
if (doctorAccount?.user_id) {
  await c.query(
    `INSERT INTO notifications(user_id, message)
     VALUES($1, $2)`,
    [
      doctorAccount.user_id,
      `New appointment request #${a.id} from ${b.patientName}.`
    ]
  );
}

// Notify the clinic owner
const clinicAccount = (
  await c.query(
    `SELECT c.owner_user_id
     FROM clinics c
     JOIN doctors d ON d.clinic_id = c.id
     WHERE d.id = $1`,
    [slot.doctor_id]
  )
).rows[0];

if (clinicAccount?.owner_user_id) {
  await c.query(
    `INSERT INTO notifications(user_id, message)
     VALUES($1, $2)`,
    [
      clinicAccount.owner_user_id,
      `New appointment request #${a.id} from ${b.patientName}.`
    ]
  );
}

await c.query('COMMIT');

    res.status(201).json({ ok: true, data: a });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    if (e.code === '23505') return res.status(409).json({ ok: false, error: 'This slot was just booked. Please pick another.' });
    next(e);
  } finally { c.release(); }
});

r.get('/mine', requireAuth('patient'), async (req, res) =>
  res.json({ ok: true, data: (await pool.query(`${LIST} WHERE a.patient_user_id=$1 ORDER BY s.starts_at DESC`, [req.user.id])).rows }));

r.post('/:id/cancel', requireAuth('patient'), async (req, res) => {
  const { rowCount } = await pool.query(
    "UPDATE appointments SET status='cancelled' WHERE id=$1 AND patient_user_id=$2 AND status IN ('pending','confirmed')", [req.params.id, req.user.id]);
  if (!rowCount) return res.status(404).json({ ok: false, error: 'Appointment not found or not cancellable' });
  res.json({ ok: true });
});

r.post('/:id/reschedule', requireAuth('patient'), async (req, res, next) => {
  const c = await pool.connect();
  try {
    const { slotId } = z.object({ slotId: z.number().int() }).parse(req.body);
    await c.query('BEGIN');
    const a = (await c.query("SELECT id,doctor_id FROM appointments WHERE id=$1 AND patient_user_id=$2 AND status IN ('pending','confirmed') FOR UPDATE", [req.params.id, req.user.id])).rows[0];
    const s = (await c.query('SELECT id FROM slots WHERE id=$1 AND doctor_id=$2 AND starts_at>now() FOR UPDATE', [slotId, a?.doctor_id])).rows[0];
    if (!a || !s) { await c.query('ROLLBACK'); return res.status(400).json({ ok: false, error: 'Cannot reschedule to that slot' }); }
    await c.query("UPDATE appointments SET slot_id=$1, status='pending' WHERE id=$2", [s.id, a.id]);
    await c.query('COMMIT'); res.json({ ok: true });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    if (e.code === '23505') return res.status(409).json({ ok: false, error: 'Slot already taken' });
    next(e);
  } finally { c.release(); }
});
export default r;
