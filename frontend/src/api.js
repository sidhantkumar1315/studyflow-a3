const BASE = import.meta.env.VITE_API_URL

// The backend sends errors as { error: { code, message } },

// Protected endpoints need the saved JWT in the Authorization header
function authHeaders() {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// POST /api/auth/login — returns { token, user }
export async function loginUser(email, password) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Login failed')
  return data
}

// POST /api/auth/signup — returns { token, user }
export async function signupUser(fullName, email, password, role) {
  const res = await fetch(`${BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Backend expects role in uppercase: STUDENT, INSTRUCTOR, ADMIN
    body: JSON.stringify({ fullName, email, password, role: role.toUpperCase() }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Signup failed')
  return data
}

// GET /api/courses — returns the logged-in user's courses
export async function getCourses() {
  const res = await fetch(`${BASE}/api/courses`, { headers: authHeaders() })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Could not load courses')
  return data.courses
}

// POST /api/courses — body { courseCode, title }
export async function createCourse(courseCode, title) {
  const res = await fetch(`${BASE}/api/courses`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ courseCode, title }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Could not add course')
  return data
}

// GET /api/tasks — optionally filtered by course (?courseId=...)
export async function getTasks(courseId) {
  let url = `${BASE}/api/tasks`
  if (courseId) url += `?courseId=${courseId}`
  const res = await fetch(url, { headers: authHeaders() })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Could not load tasks')
  return data.tasks
}

// POST /api/tasks — body { courseId, title, deadline, estimatedHours, priority }
export async function createTask(task) {
  const res = await fetch(`${BASE}/api/tasks`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(task),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Could not add task')
  return data
}
