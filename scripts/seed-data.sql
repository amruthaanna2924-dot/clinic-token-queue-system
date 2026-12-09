BEGIN;

-- Enable PostgreSQL password hashing functions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Sample receptionist and doctor accounts

INSERT INTO users (name, email, password_hash, role)
VALUES
    (
        'Clinic Receptionist',
        'receptionist@clinic.com',
        crypt('Reception123!', gen_salt('bf', 10)),
        'RECEPTIONIST'
    ),
    (
        'Dr. Anjali',
        'doctor@clinic.com',
        crypt('Doctor123!', gen_salt('bf', 10)),
        'DOCTOR'
    ),
    (
        'Dr. John Mathew',
        'john@clinic.com',
        crypt('Doctor123!', gen_salt('bf', 10)),
        'DOCTOR'
    )
    ON CONFLICT (email) DO NOTHING;


-- Sample patients

INSERT INTO patients (name, phone)
SELECT sample.name, sample.phone
FROM (
         VALUES
             ('Rahul Kumar', '9000000001'),
             ('Meera Joseph', '9000000002'),
             ('Arun Thomas', '9000000003'),
             ('Priya Nair', '9000000004'),
             ('Anjali Menon', '9000000005')
     ) AS sample(name, phone)
WHERE NOT EXISTS (
    SELECT 1
    FROM patients p
    WHERE p.phone = sample.phone
);


COMMIT;