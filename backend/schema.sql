-- StudyFlow — database schema (Assignment 3)
-- Three tables. Order matters: users first, then courses, then tasks,
-- because of the foreign keys.

CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  password    TEXT NOT NULL,          -- bcrypt hash, never plain text
  role        TEXT NOT NULL DEFAULT 'student',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id),  -- owner (access-control scope)
  course_code TEXT NOT NULL,
  title       TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id               TEXT PRIMARY KEY,
  user_id          TEXT NOT NULL REFERENCES users(id),  -- owner (access-control scope)
  course_id        TEXT REFERENCES courses(id),         -- which course the task belongs to
  title            TEXT NOT NULL,
  type             TEXT,
  deadline         TIMESTAMPTZ NOT NULL,
  estimated_hours  NUMERIC NOT NULL,
  priority         TEXT NOT NULL DEFAULT 'medium',
  status           TEXT NOT NULL DEFAULT 'not_started',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
