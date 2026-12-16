
import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();

r.use(requireAuth('patient'));

const optionalText = (max = 500) =>
  z.preprocess(
    (value) => value === '' ? null : value,
    z.string().trim().max(max).nullable().optional()
  );

const optionalNumber = (max) =>
  z.preprocess(
    (value) => value === '' || value === null || value === undefined
      ? null
      : Number(value),
    z.number().positive().max(max).nullable().optional()
  );

const profileFields = `
  full_name AS "fullName",
  phone,
  date_of_birth AS "dateOfBirth",
  gender,
  blood_group AS "bloodGroup",
  height_cm AS "heightCm",
  weight_kg AS "weightKg",
  allergies,
  medical_conditions AS "medicalConditions",
  current_medications AS "currentMedications",
  emergency_contact_name AS "emergencyContactName",
  emergency_contact_relationship AS "emergencyContactRelationship",
  emergency_contact_phone AS "emergencyContactPhone",
  address,
  city,
  state,
  pincode
`;

r.get('/profile', async (req, res) => {
  const profile = (
    await pool.query(
      `SELECT
        u.id,
        u.email,
        ${profileFields}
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
    phone: optionalText(20),
    dateOfBirth: optionalText(10),
    gender: optionalText(30),
    bloodGroup: optionalText(5),
    heightCm: optionalNumber(300),
    weightKg: optionalNumber(500),
    allergies: optionalText(),
    medicalConditions: optionalText(),
    currentMedications: optionalText(),
    emergencyContactName: optionalText(100),
    emergencyContactRelationship: optionalText(50),
    emergencyContactPhone: optionalText(20),
    address: optionalText(),
    city: optionalText(100),
    state: optionalText(100),
    pincode: optionalText(10)
  }).parse(req.body);

  const result = await pool.query(
    `UPDATE patients SET
      full_name = $2,
      phone = $3,
      date_of_birth = $4,
      gender = $5,
      blood_group = $6,
      height_cm = $7,
      weight_kg = $8,
      allergies = $9,
      medical_conditions = $10,
      current_medications = $11,
      emergency_contact_name = $12,
      emergency_contact_relationship = $13,
      emergency_contact_phone = $14,
      address = $15,
      city = $16,
      state = $17,
      pincode = $18
     WHERE user_id = $1
     RETURNING ${profileFields}`,
    [
      req.user.id,
      body.fullName,
      body.phone ?? null,
      body.dateOfBirth || null,
      body.gender ?? null,
      body.bloodGroup ?? null,
      body.heightCm ?? null,
      body.weightKg ?? null,
      body.allergies ?? null,
      body.medicalConditions ?? null,
      body.currentMedications ?? null,
      body.emergencyContactName ?? null,
      body.emergencyContactRelationship ?? null,
      body.emergencyContactPhone ?? null,
      body.address ?? null,
      body.city ?? null,
      body.state ?? null,
      body.pincode ?? null
    ]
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
