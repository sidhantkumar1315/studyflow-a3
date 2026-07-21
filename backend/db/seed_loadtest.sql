-- StudyFlow A3 load-test data
-- Bulk data for the LOAD-TEST account only (arjun@dal.ca).
--
-- Why this file exists:
--   Two of the A3 server optimizations are a database index and an in-memory
--   cache. Those only make a MEASURABLE difference when the tasks table is big.
--   So I gave arjun 10 courses and 20,000 tasks. JMeter logs in as arjun and
--   hammers this data; the demo accounts (Sidhant, Maya) are left untouched.
--
-- Run AFTER seed_a3.sql. Safe to re-run: the ids are fixed and every INSERT
-- ends with ON CONFLICT DO NOTHING, so a second run adds nothing.
--
-- generate_series(1, N) is a built-in Postgres function that just produces the
-- numbers 1,2,3,...,N. Referred from https://www.postgresql.org/docs/current/functions-srf.html

-- ── 10 load-test courses for arjun ─────────────────────────────────────────
INSERT INTO courses (id, user_id, course_code, title)
SELECT
  'c_lt_' || LPAD(g::text, 2, '0'),
  'u_seed_arjun',
  'LOAD ' || g,
  'Load-test course ' || g
FROM generate_series(1, 10) AS g
ON CONFLICT (id) DO NOTHING;

-- ── 20,000 load-test tasks spread evenly across those 10 courses ────────────
INSERT INTO tasks (id, user_id, course_id, title, type, deadline, estimated_hours, priority, status)
SELECT
  't_lt_' || LPAD(i::text, 5, '0'),                         
  'u_seed_arjun',
  'c_lt_' || LPAD((((i - 1) % 10) + 1)::text, 2, '0'),      
  'Load-test task ' || i,
  'assignment',
  NOW() + ((i % 30) * INTERVAL '1 day'),                    
  ((i % 8) + 1),                                            
  (ARRAY['low','medium','high'])[(i % 3) + 1],              
  (ARRAY['not_started','in_progress','complete'])[(i % 3) + 1]
FROM generate_series(1, 20000) AS i
ON CONFLICT (id) DO NOTHING;
