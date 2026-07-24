// StudyFlow API - CSCI 4177 Assignment 3 (extends my Assignment 2 backend)
// Implements: POST /api/auth/login,
//             GET /api/courses, POST /api/courses,
//             GET /api/tasks (optional ?courseId= filter), POST /api/tasks
// Security: bcrypt password hashing, JWT auth, Zod validation, parameterized
// SQL queries (injection-safe), and per-user ownership scoping (access control).

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const client = require("prom-client");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const crypto = require("crypto");

const app = express();
// Security fix #1: helmet sets safe HTTP headers (Content-Security-Policy,
// X-Frame-Options, X-Content-Type-Options, ...) and hides "X-Powered-By: Express".
//referred from : https://helmet.js.org/
app.use(helmet());
// Security fix #2: scoped CORS — only allow our frontend origin, not "*".
app.use(cors({ origin: "http://localhost:4173" }));
app.use(express.json());

// Monitoring: Prometheus metrics (prom-client)
//referred from https://github.com/prometheus/client_js
client.collectDefaultMetrics();

const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
});

// Time each request; record it when the response finishes.
app.use((req, res, next) => {
  const done = httpDuration.startTimer();
  res.on("finish", () => done({ method: req.method, route: req.path, status_code: res.statusCode }));
  next();
});

// Endpoint Prometheus scrapes.
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

// Neon requires SSL
const useSsl = process.env.DATABASE_SSL !== "false";
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
});

const genId = (prefix) => `${prefix}_${crypto.randomBytes(6).toString("hex")}`;

// Server-side optimization #2: simple in-memory cache for GET responses.
// Key = user id + the request URL, so "/api/tasks" and "/api/tasks?courseId=X" are stored as separate entries.
const cache = new Map();

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function formatCourse(r) {
  return {
    id: r.id,
    courseCode: r.course_code,
    title: r.title,
    createdAt: r.created_at,
  };
}

function formatTask(r) {
  return {
    id: r.id,
    courseId: r.course_id,
    title: r.title,
    type: r.type,
    deadline: r.deadline,
    estimatedHours: Number(r.estimated_hours),
    priority: r.priority,
    status: r.status,
    createdAt: r.created_at,
  };
}


async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL UNIQUE,
      password    TEXT NOT NULL,
      role        TEXT NOT NULL DEFAULT 'student',
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS courses (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id),
      course_code TEXT NOT NULL,
      title       TEXT NOT NULL,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id               TEXT PRIMARY KEY,
      user_id          TEXT NOT NULL REFERENCES users(id),
      course_id        TEXT REFERENCES courses(id),
      title            TEXT NOT NULL,
      type             TEXT,
      deadline         TIMESTAMPTZ NOT NULL,
      estimated_hours  NUMERIC NOT NULL,
      priority         TEXT NOT NULL DEFAULT 'medium',
      status           TEXT NOT NULL DEFAULT 'not_started',
      created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  //demo login account
  const email = "sidhant@dal.ca";
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows.length === 0) {
    const hash = bcrypt.hashSync("S3cure!Pass", 10);
    await pool.query(
      "INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, $5)",
      [genId("u"), "Sidhant Kumar", email, hash, "student"]
    );
    console.log("Seeded demo user:", email, "(password: S3cure!Pass)");
  }
}

//JWT auth middleware
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return sendError(res, 401, "UNAUTHORIZED", "Missing or invalid JWT");
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return sendError(res, 401, "UNAUTHORIZED", "Missing or invalid JWT");
  }
}

// POST /api/auth/login
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

app.post("/api/auth/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, "VALIDATION_ERROR", "email and password are required");
  }
  const { email, password } = parsed.data;
  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    // Same message for unknown email and wrong password (don't reveal which accounts exist).
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return sendError(res, 401, "UNAUTHORIZED", "Incorrect email or password");
    }
    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "2h" }
    );
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e) {
    console.error(e);
    return sendError(res, 500, "SERVER_ERROR", "Unexpected backend failure");
  }
});

//GET /api/courses (protected) — list the logged-in user's courses
app.get("/api/courses", auth, async (req, res) => {
  // Cache: return the saved copy of this exact request if we have one.
  const cacheKey = req.user.sub + ":" + req.originalUrl;
  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);
  try {
    const result = await pool.query(
      "SELECT * FROM courses WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.sub]
    );
    const payload = { courses: result.rows.map(formatCourse) };
    cache.set(cacheKey, payload); // save for next time
    res.json(payload);
  } catch (e) {
    console.error(e);
    return sendError(res, 500, "SERVER_ERROR", "Unexpected backend failure");
  }
});

//POST /api/courses (protected)
const courseSchema = z.object({
  courseCode: z.string().min(1),
  title: z.string().min(1),
});

app.post("/api/courses", auth, async (req, res) => {
  const parsed = courseSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, "VALIDATION_ERROR", "courseCode and title are required");
  }
  const d = parsed.data;
  try {
    const result = await pool.query(
      `INSERT INTO courses (id, user_id, course_code, title)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [genId("c"), req.user.sub, d.courseCode, d.title]
    );
    cache.clear(); // a new course changes what GET returns — drop stale cache
    res.status(201).json(formatCourse(result.rows[0]));
  } catch (e) {
    console.error(e);
    return sendError(res, 500, "SERVER_ERROR", "Unexpected backend failure");
  }
});

//POST /api/tasks (protected)
const taskSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(1),
  type: z.enum(["assignment", "reading", "exam", "presentation", "project"]).optional(),
  deadline: z.string().min(1), // ISO datetime string, e.g. "2026-06-27T23:59:00Z reffred from https://stackoverflow.com/questions/75157299/how-can-zod-date-type-accept-iso-date-strings"
  
  estimatedHours: z.number(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

app.post("/api/tasks", auth, async (req, res) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    return sendError(res, 400, "VALIDATION_ERROR", "Missing or invalid task fields: " + fields);
  }
  const d = parsed.data;
  try {
    // course_id is a foreign key now, so make sure the course exists AND belongs
    // to this user — otherwise the INSERT would fail with a 500.
    const course = await pool.query(
      "SELECT id FROM courses WHERE id = $1 AND user_id = $2",
      [d.courseId, req.user.sub]
    );
    if (course.rows.length === 0) {
      return sendError(res, 400, "VALIDATION_ERROR", "courseId does not match one of your courses");
    }
    const result = await pool.query(
      `INSERT INTO tasks (id, user_id, course_id, title, type, deadline, estimated_hours, priority)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [genId("t"), req.user.sub, d.courseId, d.title, d.type || null, d.deadline, d.estimatedHours, d.priority || "medium"]
    );
    cache.clear(); // a new task changes what GET returns — drop stale cache
    res.status(201).json(formatTask(result.rows[0]));
  } catch (e) {
    console.error(e);
    return sendError(res, 500, "SERVER_ERROR", "Unexpected backend failure");
  }
});

//GET /api/tasks (protected)
app.get("/api/tasks", auth, async (req, res) => {
  // Cache: return the saved copy of this exact request (same user + URL) if we
  // have one, instead of querying the database again.
  const cacheKey = req.user.sub + ":" + req.originalUrl;
  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  const { courseId, status, sort } = req.query;
  const params = [req.user.sub];
  let sql = "SELECT * FROM tasks WHERE user_id = $1";
  if (courseId) {
    params.push(courseId);
    sql += ` AND course_id = $${params.length}`;
  }
  if (status) {
    params.push(status);
    sql += ` AND status = $${params.length}`;
  }
  if (sort === "deadline_asc") sql += " ORDER BY deadline ASC";
  else if (sort === "deadline_desc") sql += " ORDER BY deadline DESC";
  else sql += " ORDER BY created_at DESC";

  try {
    const result = await pool.query(sql, params);
    const payload = { tasks: result.rows.map(formatTask) };
    cache.set(cacheKey, payload); // save for next time
    res.json(payload);
  } catch (e) {
    console.error(e);
    return sendError(res, 500, "SERVER_ERROR", "Unexpected backend failure");
  }
});

// Catch-all 404: send our own JSON response so Express's built-in handler
// doesn't overwrite helmet's security headers (keeps the full CSP on 404s too).
app.use((req, res) => {
  sendError(res, 404, "NOT_FOUND", "Route not found");
});

const PORT = process.env.PORT || 3000;
init()
  .then(() => app.listen(PORT, () => console.log(`StudyFlow API listening on port ${PORT}`)))
  .catch((e) => {
    console.error("Startup failed:", e);
    process.exit(1);
  });
