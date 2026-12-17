ALTER TABLE reviews
ADD COLUMN IF NOT EXISTS patient_user_id INT
REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE reviews
ADD COLUMN IF NOT EXISTS appointment_id INT
REFERENCES appointments(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS
idx_reviews_unique_appointment
ON reviews(appointment_id)
WHERE appointment_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS
idx_reviews_doctor
ON reviews(doctor_id, created_at DESC);