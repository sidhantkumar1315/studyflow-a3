-- StudyFlow A3 seed data
-- Run AFTER migrate_a3.sql. Every INSERT ends with ON CONFLICT DO NOTHING,
-- so running this file more than once does no harm.
--
-- Kept intentionally small (only what the demo needs):
--   users:   3 total  (adds Maya + Arjun; all passwords are "S3cure!Pass")
--   courses: 3 total  (2 for Sidhant, 1 for Maya; Arjun stays empty)
--   tasks:   8 total  (this file adds 7: 5 for Sidhant, 2 for Maya; the 8th
--                      is the task that came in with the A2 dump)

-- ── users ────────────────────────────────────────────────────────────────
INSERT INTO users (id, name, email, password, role) VALUES
  ('u_seed_maya',  'Maya Thompson', 'maya@dal.ca',  '$2a$10$TM/kELawB/n6U3mHVsCH.uGmQZbO3YL7dBWo8Xe9KMDxMtnBpP9hS', 'student'),
  ('u_seed_arjun', 'Arjun Patel',   'arjun@dal.ca', '$2a$10$TM/kELawB/n6U3mHVsCH.uGmQZbO3YL7dBWo8Xe9KMDxMtnBpP9hS', 'student')
ON CONFLICT (id) DO NOTHING;

-- ── courses ──────────────────────────────────────────────────────────────
INSERT INTO courses (id, user_id, course_code, title) VALUES
  ('c_02', 'u_42e44db06da0', 'CSCI 5409', 'Advanced Cloud Computing'),
  ('c_05', 'u_seed_maya',    'CSCI 2170', 'Server-Side Scripting')
ON CONFLICT (id) DO NOTHING;

-- ── tasks ────────────────────────────────────────────────────────────────
INSERT INTO tasks (id, user_id, course_id, title, type, deadline, estimated_hours, priority, status) VALUES
  
  ('t_a3_001', 'u_42e44db06da0', 'c_01', 'A3 JMeter baseline run',      'assignment', '2026-07-22 23:59:00+00', 3,   'high',   'in_progress'),
  ('t_a3_002', 'u_42e44db06da0', 'c_01', 'A3 report draft',             'assignment', '2026-07-23 23:59:00+00', 4,   'high',   'not_started'),
  ('t_a3_003', 'u_42e44db06da0', 'c_01', 'Read caching lecture slides', 'reading',    '2026-07-21 17:00:00+00', 1.5, 'medium', 'complete'),
  
  ('t_a3_009', 'u_42e44db06da0', 'c_02', 'Terraform assignment',        'assignment', '2026-07-24 23:59:00+00', 6,   'high',   'in_progress'),
  ('t_a3_011', 'u_42e44db06da0', 'c_02', 'Cloud midterm review',        'exam',       '2026-07-30 09:00:00+00', 8,   'high',   'not_started'),
  
  ('t_a3_025', 'u_seed_maya',    'c_05', 'Assignment 4',                'assignment', '2026-07-25 23:59:00+00', 4,   'medium', 'not_started'),
  ('t_a3_026', 'u_seed_maya',    'c_05', 'Weekly reading',              'reading',    '2026-07-22 17:00:00+00', 1,   'low',    'complete')
ON CONFLICT (id) DO NOTHING;
