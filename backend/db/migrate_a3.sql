-- StudyFlow A3 migration
-- What it does:
--   1. Adds the new "courses" table.
--   2. Creates course c_01, because the task that came from the A2 dump
--      already points at course_id 'c_01' — the foreign key in step 3
--      would fail if that course did not exist yet.
--   3. Links tasks.course_id to courses.id with a real foreign key.

-- 1. New courses table
CREATE TABLE IF NOT EXISTS courses (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id),  -- owner (same pattern as tasks)
  course_code TEXT NOT NULL,
  title       TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. The course the A2 task already refers to (owned by the demo user)
INSERT INTO courses (id, user_id, course_code, title)
VALUES (
  'c_01',
  (SELECT id FROM users WHERE email = 'sidhant@dal.ca'),
  'CSCI 4177',
  'Advanced Topics in Web Development'
)
ON CONFLICT (id) DO NOTHING;

-- 3. Foreign key: every task's course_id must be a real course
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_course_id_fkey;
ALTER TABLE tasks
  ADD CONSTRAINT tasks_course_id_fkey
  FOREIGN KEY (course_id) REFERENCES courses(id);
