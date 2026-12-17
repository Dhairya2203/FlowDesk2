
import { Router } from 'express';
import { z } from 'zod';
import { photo } from '../utils/files.js';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import {
  generateSlots,
  clearFutureFreeSlots
} from '../services/slots.js';

const r = Router();

r.use(requireAuth('doctor'));

r.use(async (req, res, next) => {
  try {
    req.doctor = (
      await pool.query(
        `SELECT d.*, c.name AS clinic_name, c.address AS clinic_address,
                c.city AS clinic_city
         FROM doctors d
         JOIN clinics c ON c.id = d.clinic_id
         WHERE d.user_id = $1 AND d.active = true`,
        [req.user.id]
      )
    ).rows[0];

    if (!req.doctor) {
      return res.status(404).json({
        ok: false,
        error: 'Doctor profile not found or inactive'
      });
    }

    next();
  } catch (e) {
    next(e);
  }
});

const TZ = "(s.starts_at AT TIME ZONE 'Asia/Kolkata')";

const doctorProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  qualifications: z.string().max(200).default(''),
  experienceYears: z.coerce.number().int().min(0).max(70),
  fee: z.coerce.number().int().min(0).max(100000),
  bio: z.string().max(1000).default(''),
  photoUrl: z.string().optional(),
  specialties: z.array(z.string()).min(1).max(4)
    .refine(names => new Set(names).size === names.length)
});

// Update doctor profile
r.put('/profile', async (req, res, next) => {
  const client = await pool.connect();

  try {
    const b = doctorProfileSchema.parse(req.body);
    const p = Object.prototype.hasOwnProperty.call(b, 'photoUrl')
  ? (b.photoUrl ? photo(b.photoUrl) : null)
  : req.doctor.photo_url;

    await client.query('BEGIN');

    const specialties = await client.query(
      `SELECT id
       FROM specialties
       WHERE name = ANY($1)`,
      [b.specialties]
    );

    if (specialties.rows.length !== b.specialties.length) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        ok: false,
        error: 'One or more selected specialties are invalid'
      });
    }

    await client.query(
      `UPDATE doctors
       SET full_name = $2,
           qualifications = $3,
           experience_years = $4,
           fee = $5,
           bio = $6,
           photo_url = $7
       WHERE id = $1`,
      [
        req.doctor.id,
        b.fullName,
        b.qualifications,
        b.experienceYears,
        b.fee,
        b.bio,
        p
      ]
    );

    await client.query(
      'DELETE FROM doctor_specialties WHERE doctor_id = $1',
      [req.doctor.id]
    );

    await client.query(
      `INSERT INTO doctor_specialties (doctor_id, specialty_id)
       SELECT $1, id
       FROM specialties
       WHERE name = ANY($2)`,
      [req.doctor.id, b.specialties]
    );

    await client.query('COMMIT');

    res.json({
      ok: true,
      message: 'Profile updated successfully'
    });
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    next(e);
  } finally {
    client.release();
  }
});

// Doctor profile
r.get('/me', async (req, res) => {
  const specialties = (
    await pool.query(
      `SELECT s.name
       FROM doctor_specialties ds
       JOIN specialties s ON s.id = ds.specialty_id
       WHERE ds.doctor_id = $1
       ORDER BY s.name`,
      [req.doctor.id]
    )
  ).rows.map(x => x.name);

  const {
    id, full_name, qualifications, experience_years,
    fee, bio, photo_url, rating, review_count,
    clinic_name, clinic_address, clinic_city
  } = req.doctor;

  res.json({
    ok: true,
    data: {
      id,
      fullName: full_name,
      qualifications,
      experienceYears: experience_years,
      fee,
      bio,
      photoUrl: photo_url,
      rating,
      reviewCount: review_count,
      specialties,
      clinic: {
        name: clinic_name,
        address: clinic_address,
        city: clinic_city
      }
    }
  });
});

// Dashboard statistics
r.get('/dashboard', async (req, res) => {
  const stats = (
    await pool.query(
      `SELECT
        count(*)::int AS total,
        count(*) FILTER (
          WHERE ${TZ}::date =
            (now() AT TIME ZONE 'Asia/Kolkata')::date
          AND a.status <> 'cancelled'
        )::int AS today,
        count(*) FILTER (
          WHERE s.starts_at > now()
          AND a.status IN ('pending', 'confirmed')
        )::int AS upcoming,
        count(*) FILTER (
          WHERE a.status = 'completed'
        )::int AS completed,
        count(*) FILTER (
          WHERE a.status = 'pending'
        )::int AS pending,
        count(*) FILTER (
          WHERE a.status = 'cancelled'
        )::int AS cancelled,
        COALESCE(
          sum(d.fee) FILTER (WHERE a.status = 'completed'),
          0
        )::int AS revenue
       FROM appointments a
       JOIN slots s ON s.id = a.slot_id
       JOIN doctors d ON d.id = a.doctor_id
       WHERE d.id = $1`,
      [req.doctor.id]
    )
  ).rows[0];

  res.json({ ok: true, data: stats });
});


// Doctor's appointments and patient details
r.get('/appointments', async (req, res) => {
  const rows = (
    await pool.query(
      `SELECT
        a.id,
        a.status,
        a.patient_name,
        a.phone,
        a.email,
        a.created_at,
        r.id AS review_id,
        r.rating AS review_rating,
        r.comment AS review_comment,
        r.created_at AS review_created_at,
        s.starts_at,
        s.ends_at,
        COALESCE(a.patient_date_of_birth, p.date_of_birth) AS patient_date_of_birth,
        COALESCE(a.patient_gender, p.gender) AS patient_gender,
        COALESCE(a.patient_blood_group, p.blood_group) AS patient_blood_group,
        COALESCE(a.patient_height_cm, p.height_cm) AS patient_height_cm,
        COALESCE(a.patient_weight_kg, p.weight_kg) AS patient_weight_kg,
        COALESCE(a.patient_allergies, p.allergies) AS patient_allergies,
        COALESCE(a.patient_medical_conditions, p.medical_conditions) AS patient_medical_conditions,
        COALESCE(a.patient_current_medications, p.current_medications) AS patient_current_medications
       FROM appointments a
       JOIN slots s ON s.id = a.slot_id
       LEFT JOIN patients p ON p.user_id = a.patient_user_id
       LEFT JOIN reviews r ON r.appointment_id = a.id
       WHERE a.doctor_id = $1
       ORDER BY s.starts_at DESC`,
      [req.doctor.id]
    )
  ).rows;

  res.json({ ok: true, data: rows });
});


// Doctor's patient directory with appointment history
r.get('/patients', async (req, res, next) => {
  try {
    const patients = (
      await pool.query(
        `
SELECT
  a.patient_name AS name,
  a.phone,
  a.email,
  COUNT(*)::int AS total_appointments,
  MAX(s.starts_at) AS last_appointment,
  COUNT(*) FILTER (
    WHERE a.status = 'completed'
  )::int AS completed_appointments,

  (array_agg(COALESCE(a.patient_date_of_birth, p.date_of_birth)
    ORDER BY s.starts_at DESC))[1] AS patient_date_of_birth,
  (array_agg(COALESCE(a.patient_gender, p.gender)
    ORDER BY s.starts_at DESC))[1] AS patient_gender,
  (array_agg(COALESCE(a.patient_blood_group, p.blood_group)
    ORDER BY s.starts_at DESC))[1] AS patient_blood_group,
  (array_agg(COALESCE(a.patient_height_cm, p.height_cm)
    ORDER BY s.starts_at DESC))[1] AS patient_height_cm,
  (array_agg(COALESCE(a.patient_weight_kg, p.weight_kg)
    ORDER BY s.starts_at DESC))[1] AS patient_weight_kg,
  (array_agg(COALESCE(a.patient_allergies, p.allergies)
    ORDER BY s.starts_at DESC))[1] AS patient_allergies,
  (array_agg(COALESCE(a.patient_medical_conditions, p.medical_conditions)
    ORDER BY s.starts_at DESC))[1] AS patient_medical_conditions,
  (array_agg(COALESCE(a.patient_current_medications, p.current_medications)
    ORDER BY s.starts_at DESC))[1] AS patient_current_medications,

  COALESCE(
    json_agg(
      json_build_object(
        'id', a.id,
        'status', a.status,
        'date', s.starts_at,
        'created_at', a.created_at
      )
      ORDER BY s.starts_at DESC
    ),
    '[]'::json
  ) AS appointment_history

FROM appointments a
JOIN slots s ON s.id = a.slot_id
LEFT JOIN patients p ON p.user_id = a.patient_user_id
WHERE a.doctor_id = $1
GROUP BY a.patient_name, a.phone, a.email
ORDER BY MAX(s.starts_at) DESC
`,
        [req.doctor.id]
      )
    ).rows;

    res.json({ ok: true, data: patients });
  } catch (e) {
    next(e);
  }
});

// Get available slots for rescheduling an appointment
r.get('/appointments/:id/available-slots', async (req, res, next) => {
  try {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    const date = z.string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .parse(req.query.date);

    const appointment = (
      await pool.query(
        `SELECT id, status
         FROM appointments
         WHERE id = $1 AND doctor_id = $2`,
        [id, req.doctor.id]
      )
    ).rows[0];

    if (!appointment || !['pending', 'confirmed'].includes(appointment.status)) {
      return res.status(400).json({
        ok: false,
        error: 'This appointment cannot be rescheduled'
      });
    }

    const slots = (
      await pool.query(
        `SELECT s.id, s.starts_at, s.ends_at
         FROM slots s
         WHERE s.doctor_id = $1
           AND (s.starts_at AT TIME ZONE 'Asia/Kolkata')::date = $2::date
           AND s.starts_at > now()
           AND NOT EXISTS (
             SELECT 1
             FROM appointments a
             WHERE a.slot_id = s.id
               AND a.id <> $3
               AND a.status <> 'cancelled'
           )
         ORDER BY s.starts_at`,
        [req.doctor.id, date, id]
      )
    ).rows;

    res.json({ ok: true, data: slots });
  } catch (e) {
    next(e);
  }
});

// Reschedule an appointment
r.patch('/appointments/:id/reschedule', async (req, res, next) => {
  const c = await pool.connect();

  try {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    const { slotId } = z.object({
      slotId: z.number().int().positive()
    }).parse(req.body);

    await c.query('BEGIN');

    const appointment = (
      await c.query(
        `SELECT id, status, patient_user_id
         FROM appointments
         WHERE id = $1 AND doctor_id = $2
         FOR UPDATE`,
        [id, req.doctor.id]
      )
    ).rows[0];

    if (!appointment || !['pending', 'confirmed'].includes(appointment.status)) {
      await c.query('ROLLBACK');
      return res.status(400).json({
        ok: false,
        error: 'This appointment cannot be rescheduled'
      });
    }

    const slot = (
      await c.query(
        `SELECT id, starts_at
         FROM slots
         WHERE id = $1 AND doctor_id = $2
         FOR UPDATE`,
        [slotId, req.doctor.id]
      )
    ).rows[0];

    if (!slot || new Date(slot.starts_at) <= new Date()) {
      await c.query('ROLLBACK');
      return res.status(400).json({
        ok: false,
        error: 'Selected slot is unavailable'
      });
    }

    const occupied = (
      await c.query(
        `SELECT id
         FROM appointments
         WHERE slot_id = $1
           AND id <> $2
           AND status <> 'cancelled'
         FOR UPDATE`,
        [slotId, id]
      )
    ).rows[0];

    if (occupied) {
      await c.query('ROLLBACK');
      return res.status(409).json({
        ok: false,
        error: 'This slot has already been booked'
      });
    }

    await c.query(
      `UPDATE appointments
       SET slot_id = $1, status = 'confirmed'
       WHERE id = $2`,
      [slotId, id]
    );

    if (appointment.patient_user_id) {
      await c.query(
        `INSERT INTO notifications(user_id, message)
         VALUES($1, $2)`,
        [
          appointment.patient_user_id,
          `Your appointment #${id} has been rescheduled. Please check the new date and time.`
        ]
      );
    }

    await c.query('COMMIT');
    res.json({ ok: true });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});

    if (e.code === '23505') {
      return res.status(409).json({
        ok: false,
        error: 'This slot has already been booked'
      });
    }

    next(e);
  } finally {
    c.release();
  }
});

// Update appointment status
r.patch('/appointments/:id', async (req, res, next) => {
  try {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    const { status } = z.object({
      status: z.enum(['confirmed', 'completed', 'cancelled'])
    }).parse(req.body);

    const appointment = (
      await pool.query(
        `SELECT id, status, patient_user_id
         FROM appointments
         WHERE id = $1 AND doctor_id = $2`,
        [id, req.doctor.id]
      )
    ).rows[0];

    if (!appointment) {
      return res.status(404).json({
        ok: false,
        error: 'Appointment not found'
      });
    }

    const allowed = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['completed', 'cancelled']
    };

    if (!allowed[appointment.status]?.includes(status)) {
      return res.status(400).json({
        ok: false,
        error: `Cannot change a ${appointment.status} appointment to ${status}`
      });
    }

    await pool.query(
      'UPDATE appointments SET status = $2 WHERE id = $1',
      [id, status]
    );

    if (appointment.patient_user_id) {
      await pool.query(
        `INSERT INTO notifications(user_id, message)
         VALUES($1, $2)`,
        [
          appointment.patient_user_id,
          `Your appointment #${id} is now ${status}.`
        ]
      );
    }

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

// View weekly availability and unavailable dates
r.get('/availability', async (req, res) => {
  const rules = (
    await pool.query(
      `SELECT
        weekday,
        to_char(open_time, 'HH24:MI') AS open,
        to_char(close_time, 'HH24:MI') AS close,
        slot_minutes AS minutes
       FROM doctor_availability
       WHERE doctor_id = $1
       ORDER BY weekday`,
      [req.doctor.id]
    )
  ).rows;

  const unavailable = (
    await pool.query(
      `SELECT to_char(day, 'YYYY-MM-DD') AS day
       FROM unavailable_dates
       WHERE doctor_id = $1 AND day >= current_date
       ORDER BY day`,
      [req.doctor.id]
    )
  ).rows.map(x => x.day);

  res.json({
    ok: true,
    data: { rules, unavailable }
  });
});

// Update weekly availability
r.put('/availability', async (req, res, next) => {
  const c = await pool.connect();

  try {
    const { rules } = z.object({
      rules: z.array(
        z.object({
          weekday: z.number().int().min(0).max(6),
          open: z.string().regex(/^\d{2}:\d{2}$/),
          close: z.string().regex(/^\d{2}:\d{2}$/),
          minutes: z.number().int().min(10).max(120)
        })
      ).max(7)
    }).parse(req.body);

    const weekdays = rules.map(x => x.weekday);

    if (new Set(weekdays).size !== weekdays.length) {
      return res.status(400).json({
        ok: false,
        error: 'Each weekday can only be added once'
      });
    }

    if (rules.some(x => x.open >= x.close)) {
      return res.status(400).json({
        ok: false,
        error: 'Closing time must be after opening time'
      });
    }

    await c.query('BEGIN');

    await c.query(
      'DELETE FROM doctor_availability WHERE doctor_id = $1',
      [req.doctor.id]
    );

    for (const rule of rules) {
      await c.query(
        `INSERT INTO doctor_availability
         (doctor_id, weekday, open_time, close_time, slot_minutes)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          req.doctor.id,
          rule.weekday,
          rule.open,
          rule.close,
          rule.minutes
        ]
      );
    }

    await clearFutureFreeSlots(c, req.doctor.id);
    await generateSlots(c, req.doctor.id);

    await c.query('COMMIT');

    res.json({ ok: true });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    next(e);
  } finally {
    c.release();
  }
});

export default r;
