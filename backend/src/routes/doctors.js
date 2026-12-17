
import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();

const normalizeText = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

function editDistance(a, b) {
  const dp = Array.from(
    { length: a.length + 1 },
    () => Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  return dp[a.length][b.length];
}


function getSpecialtyAliases(name) {
  const normalized = normalizeText(name);
  const aliases = new Set([normalized]);

  if (normalized.endsWith('ology')) {
    aliases.add(normalized.slice(0, -5) + 'ologist');
  }

  if (normalized.endsWith('ologist')) {
    aliases.add(normalized.slice(0, -7) + 'ology');
  }

  if (normalized.endsWith('ics')) {
    aliases.add(normalized.slice(0, -3) + 'ist');
  }

  const synonymGroups = [
    ['generalmedicine', 'generalphysician', 'internalmedicine'],
    ['paediatrics', 'pediatrics', 'pediatrician'],
    ['gynaecology', 'gynecology', 'gynaecologist', 'gynecologist'],
    ['orthopedics', 'orthopaedics', 'orthopedist', 'orthopaedic'],
    ['ent', 'otorhinolaryngology', 'otorhinolaryngologist']
  ];

  for (const group of synonymGroups) {
    if (group.includes(normalized)) {
      group.forEach(alias => aliases.add(alias));
    }
  }

  return [...aliases];
}


function matchesSpecialty(searchTerm, specialty) {
  const search = normalizeText(searchTerm);
  const aliases = getSpecialtyAliases(specialty);

  if (!search) return false;

  return aliases.some(alias => {
    if (search === alias) return true;

    if (search.length >= 5 && alias.includes(search)) return true;
    if (alias.length >= 5 && search.includes(alias)) return true;

    const distance = editDistance(search, alias);
    const threshold = Math.max(search.length, alias.length) >= 10 ? 2 : 1;

    return distance <= threshold;
  });
}

function matchesCity(searchTerm, city) {
  const search = normalizeText(searchTerm);
  const normalizedCity = normalizeText(city);

  if (!search || !normalizedCity) return false;

  if (search === normalizedCity) return true;

  if (search.length >= 5 && normalizedCity.includes(search)) return true;
  if (normalizedCity.length >= 5 && search.includes(normalizedCity)) return true;

  const distance = editDistance(search, normalizedCity);
  const threshold = Math.max(search.length, normalizedCity.length) >= 8 ? 2 : 1;

  return distance <= threshold;
}

const SELECT = `
  SELECT d.id, d.full_name, d.qualifications, d.experience_years, d.fee, d.bio, d.photo_url,
         d.rating, d.review_count, d.verified, d.is_demo,
         c.id AS clinic_id, c.name AS clinic_name, c.address, c.city, c.lat, c.lng,
         COALESCE(array_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '{}') AS specialties
  FROM doctors d
  JOIN clinics c ON c.id = d.clinic_id AND c.status = 'approved'
  JOIN users cu ON cu.id = c.owner_user_id AND cu.status = 'active'
  LEFT JOIN doctor_specialties ds ON ds.doctor_id = d.id
  LEFT JOIN specialties s ON s.id = ds.specialty_id
  WHERE d.active`;

r.get('/specialties', async (_q, res) =>
  res.json({
    ok: true,
    data: (await pool.query('SELECT * FROM specialties ORDER BY name')).rows
  })
);

// Lightweight doctor list for the landing page
r.get('/featured', async (_q, res, next) => {
  try {
    const rows = (
      await pool.query(
        `${SELECT}
         GROUP BY d.id, c.id
         ORDER BY d.rating DESC, d.id
         LIMIT 6`
      )
    ).rows;

    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});

r.get('/', async (req, res, next) => {
  try {
    const q = z.object({
      q: z.string().optional(),
      specialty: z.string().optional(),
      location: z.string().optional(),
      minRating: z.coerce.number().optional(),
      maxFee: z.coerce.number().optional(),
      minExp: z.coerce.number().optional(),
      verified: z.enum(['true']).optional()
    }).parse(req.query);

    const p = [];
    let w = '';

    const add = (sql, v) => {
      p.push(v);
      w += ` AND ${sql.replaceAll('$?', () => '$' + p.length)}`;
    };

    if (q.q?.trim()) {
      const searchTerm = q.q.trim();

      const [specialtyRows, cityRows] = await Promise.all([
        pool.query('SELECT name FROM specialties'),
        pool.query(`
          SELECT DISTINCT city
          FROM clinics
          WHERE city IS NOT NULL AND city <> ''
        `)
      ]);

      const matchedSpecialties = specialtyRows.rows
        .map(row => row.name)
        .filter(name => matchesSpecialty(searchTerm, name));

      const matchedCities = cityRows.rows
        .map(row => row.city)
        .filter(city => matchesCity(searchTerm, city));

      const searchParam = p.length + 1;
      const specialtyParam = p.length + 2;
      const cityParam = p.length + 3;

      w += ` AND (
         d.full_name ILIKE $${searchParam}
         OR c.name ILIKE $${searchParam}
         OR c.city ILIKE $${searchParam}
        OR EXISTS (
          SELECT 1
          FROM doctor_specialties x
          JOIN specialties y ON y.id = x.specialty_id
          WHERE x.doctor_id = d.id
            AND (
              y.name ILIKE $${searchParam}
              OR y.name = ANY($${specialtyParam})
            )
        )
        OR c.city = ANY($${cityParam})
      )`;

      p.push(
        `%${searchTerm}%`,
        matchedSpecialties,
        matchedCities
      );
    }

    if (q.specialty) add(
      'EXISTS (SELECT 1 FROM doctor_specialties x JOIN specialties y ON y.id=x.specialty_id WHERE x.doctor_id=d.id AND y.name=$?)',
      q.specialty
    );

    if (q.location?.trim()) {
      const locationTerm = q.location.trim();

      const cityRows = await pool.query(`
        SELECT DISTINCT city
        FROM clinics
        WHERE city IS NOT NULL AND city <> ''
      `);

      const matchedCities = cityRows.rows
        .map(row => row.city)
        .filter(city => matchesCity(locationTerm, city));

      const cityParam = p.length + 1;
      const locationParam = p.length + 2;

      w += ` AND (
        c.city = ANY($${cityParam})
        OR c.city ILIKE $${locationParam}
        OR c.address ILIKE $${locationParam}
      )`;

      p.push(matchedCities, `%${locationTerm}%`);
    }

    if (q.minRating) add('d.rating >= $?', q.minRating);
    if (q.maxFee) add('d.fee <= $?', q.maxFee);
    if (q.minExp) add('d.experience_years >= $?', q.minExp);
    if (q.verified) w += ' AND d.verified';

    const rows = (await pool.query(
      `${SELECT}${w} GROUP BY d.id, c.id ORDER BY d.rating DESC, d.id LIMIT 100`,
      p
    )).rows;

    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});

r.get('/:id', async (req, res, next) => {
  try {
    const id = z.coerce.number().int().parse(req.params.id);

    const d = (await pool.query(
      `${SELECT} AND d.id=$1 GROUP BY d.id, c.id`,
      [id]
    )).rows[0];

    if (!d) {
      return res.status(404).json({
        ok: false,
        error: 'Doctor not found'
      });
    }

    const clinic = (await pool.query(
      `SELECT
         c.id,
         c.name,
         c.category,
         c.address,
         c.city,
         c.state,
         c.pincode,
         c.phone,
         c.email,
         c.website,
         c.description,
         c.photos,
         c.lat,
         c.lng,
         COALESCE(
           (SELECT array_agg(f.facility ORDER BY f.facility)
            FROM clinic_facilities f
            WHERE f.clinic_id = c.id),
           '{}'
         ) AS facilities
       FROM clinics c
       WHERE c.id = $1`,
      [d.clinic_id]
    )).rows[0];

    const reviews = (await pool.query(
      `SELECT patient_name, rating, comment, is_demo, created_at
       FROM reviews
       WHERE doctor_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [id]
    )).rows;

    res.json({
      ok: true,
      data: {
        ...d,
        clinic,
        reviews
      }
    });
  } catch (e) {
    next(e);
  }
});

// Free (unbooked, future) slots for a doctor on a date (YYYY-MM-DD)
r.get('/:id/slots', async (req, res, next) => {
  try {
    const id = z.coerce.number().int().parse(req.params.id);
    const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).parse(req.query.date);

    const rows = (await pool.query(
      `SELECT s.id, s.starts_at, s.ends_at FROM slots s
       WHERE s.doctor_id=$1
         AND (s.starts_at AT TIME ZONE 'Asia/Kolkata')::date=$2::date
         AND s.starts_at > now()
         AND NOT EXISTS (
           SELECT 1 FROM appointments a
           WHERE a.slot_id=s.id AND a.status<>'cancelled'
         )
       ORDER BY s.starts_at`,
      [id, date]
    )).rows;

    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});


// Submit a verified patient review
r.post('/:id/reviews', requireAuth('patient'), async (req, res, next) => {
  const c = await pool.connect();

  try {
    const doctorId = z.coerce.number().int().positive().parse(req.params.id);

    const { appointmentId, rating, comment } = z.object({
      appointmentId: z.number().int().positive(),
      rating: z.number().int().min(1).max(5),
      comment: z.string().trim().min(5).max(1000)
    }).parse(req.body);

    await c.query('BEGIN');

    // Verify that this is the patient's own completed appointment
    const appointment = (
      await c.query(
        `SELECT a.id, a.patient_name, a.patient_user_id,
            d.id AS doctor_id, d.full_name AS doctor_name,
            d.user_id AS doctor_user_id,
            cl.owner_user_id
         FROM appointments a
         JOIN doctors d ON d.id = a.doctor_id
         JOIN clinics cl ON cl.id = d.clinic_id
         WHERE a.id = $1
           AND a.doctor_id = $2
           AND a.patient_user_id = $3
           AND a.status = 'completed'
         FOR UPDATE OF a`,
        [appointmentId, doctorId, req.user.id]
      )
    ).rows[0];

    if (!appointment) {
      await c.query('ROLLBACK');
      return res.status(400).json({
        ok: false,
        error: 'You can only review a doctor after completing your appointment.'
      });
    }

    // Save the review
    const review = (
      await c.query(
        `INSERT INTO reviews
         (doctor_id, patient_user_id, appointment_id,
          patient_name, rating, comment, is_demo)
         VALUES ($1, $2, $3, $4, $5, $6, false)
         RETURNING id, patient_name, rating, comment, created_at`,
        [
          doctorId,
          req.user.id,
          appointmentId,
          appointment.patient_name,
          rating,
          comment
        ]
      )
    ).rows[0];

    // Recalculate the doctor's average rating and review count
    await c.query(
      `UPDATE doctors
       SET rating = (
         SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0)
         FROM reviews
         WHERE doctor_id = $1
       ),
       review_count = (
         SELECT COUNT(*)::int
         FROM reviews
         WHERE doctor_id = $1
       )
       WHERE id = $1`,
      [doctorId]
    );

    // Notify the doctor
    if (appointment.doctor_user_id) {
      await c.query(
        `INSERT INTO notifications(user_id, message)
         VALUES($1, $2)`,
        [
          appointment.doctor_user_id,
          `New ${rating}-star review received from ${appointment.patient_name}.`
        ]
      );
    }

    // Notify the clinic owner
    if (
      appointment.owner_user_id &&
      appointment.owner_user_id !== appointment.doctor_user_id
    ) {
      await c.query(
        `INSERT INTO notifications(user_id, message)
         VALUES($1, $2)`,
        [
          appointment.owner_user_id,
          `A new ${rating}-star review was submitted for ${appointment.doctor_name} by ${appointment.patient_name}.`
        ]
      );
    }

    await c.query('COMMIT');

    res.status(201).json({
      ok: true,
      message: 'Review submitted successfully.',
      data: review
    });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});

    if (e.code === '23505') {
      return res.status(409).json({
        ok: false,
        error: 'You have already reviewed this appointment.'
      });
    }

    next(e);
  } finally {
    c.release();
  }
});

// Get completed appointments eligible for a review
r.get('/:id/review-eligibility', requireAuth('patient'), async (req, res, next) => {
  try {
    const doctorId = z.coerce.number().int().positive().parse(req.params.id);

    const appointments = (
      await pool.query(
        `SELECT a.id, s.starts_at
         FROM appointments a
         JOIN slots s ON s.id = a.slot_id
         LEFT JOIN reviews r ON r.appointment_id = a.id
         WHERE a.doctor_id = $1
           AND a.patient_user_id = $2
           AND a.status = 'completed'
           AND r.appointment_id IS NULL
         ORDER BY s.starts_at DESC`,
        [doctorId, req.user.id]
      )
    ).rows;

    res.json({
      ok: true,
      data: appointments
    });
  } catch (e) {
    next(e);
  }
});


export default r;
