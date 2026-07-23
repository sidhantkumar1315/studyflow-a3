-- Makes the "tasks for one course" query fast.
-- Before this, Postgres scanned all 20k task rows every time and threw away the
-- ~18k that didn't match. This index on (user_id, course_id) lets it jump
-- straight to the matching rows. user_id goes first since every query filters by it.

CREATE INDEX IF NOT EXISTS idx_tasks_user_course ON tasks (user_id, course_id);
