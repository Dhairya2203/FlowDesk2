ALTER TABLE appointments
ADD COLUMN IF NOT EXISTS patient_date_of_birth DATE,
ADD COLUMN IF NOT EXISTS patient_gender TEXT,
ADD COLUMN IF NOT EXISTS patient_blood_group TEXT,
ADD COLUMN IF NOT EXISTS patient_height_cm NUMERIC(5,2),
ADD COLUMN IF NOT EXISTS patient_weight_kg NUMERIC(5,2),
ADD COLUMN IF NOT EXISTS patient_allergies TEXT,
ADD COLUMN IF NOT EXISTS patient_medical_conditions TEXT,
ADD COLUMN IF NOT EXISTS patient_current_medications TEXT;