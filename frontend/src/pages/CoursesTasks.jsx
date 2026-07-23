import { useState, useEffect, useMemo } from 'react'
import { getCourses, createCourse, getTasks, createTask } from '../api'

function CoursesTasks() {
  // Data loaded from the backend
  const [courses, setCourses] = useState([])
  const [tasks, setTasks] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('') // '' = all courses
  const [error, setError] = useState('')

  // Add-course form fields
  const [courseCode, setCourseCode] = useState('')
  const [courseTitle, setCourseTitle] = useState('')

  // Add-task form fields
  const [taskCourseId, setTaskCourseId] = useState('')
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDeadline, setTaskDeadline] = useState('')
  const [taskHours, setTaskHours] = useState('')
  const [taskPriority, setTaskPriority] = useState('medium')

  // Load courses once when the page opens
  useEffect(() => {
    getCourses()
      .then(setCourses)
      .catch((err) => setError(err.message))
  }, [])

  // Load tasks on open, and again whenever the course filter changes.
  // This hits GET /api/tasks?courseId=... — the query our DB index will speed up.
  useEffect(() => {
    getTasks(selectedCourse)
      .then(setTasks)
      .catch((err) => setError(err.message))
  }, [selectedCourse])

  async function handleAddCourse(e) {
    e.preventDefault()
    setError('')
    try {
      await createCourse(courseCode, courseTitle)
      setCourseCode('')
      setCourseTitle('')
      setCourses(await getCourses()) // re-fetch so the new course appears
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleAddTask(e) {
    e.preventDefault()
    setError('')
    try {
      await createTask({
        courseId: taskCourseId,
        title: taskTitle,
        deadline: new Date(taskDeadline).toISOString(),
        estimatedHours: Number(taskHours),
        priority: taskPriority,
      })
      setTaskTitle('')
      setTaskDeadline('')
      setTaskHours('')
      setTasks(await getTasks(selectedCourse)) // re-fetch so the new task appears
    } catch (err) {
      setError(err.message)
    }
  }

  // Client optimization #2: memoization (cache frequently accessed data).
  // Build a courseId -> courseCode lookup map ONCE per courses change, instead
  // of scanning the whole courses array for every single task row.
  const courseCodeById = useMemo(() => {
    const map = {}
    for (const c of courses) map[c.id] = c.courseCode
    return map
  }, [courses])

  return (
    <>
      {error && <p className="error-msg">{error}</p>}

      <div className="content-grid">

        {/* ── Left panel: courses ── */}
        <div className="panel">
          <h2 className="panel-title">My Courses</h2>

          {courses.length === 0 && <p className="placeholder-msg">No courses yet.</p>}

          <table className="user-table">
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.courseCode}</strong></td>
                  <td>{c.title}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <form onSubmit={handleAddCourse}>
            <div className="field">
              <label htmlFor="course-code">Course code</label>
              <input
                id="course-code"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="CSCI 4177"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="course-title">Title</label>
              <input
                id="course-title"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Adv. Topics in Web Development"
                required
              />
            </div>
            <button type="submit" className="btn-primary">Add Course</button>
          </form>
        </div>

        {/* ── Right panel: tasks ── */}
        <div className="panel">
          <h2 className="panel-title">Tasks</h2>

          {/* Filter tasks by course */}
          <select
            className="role-select"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            <option value="">All courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.courseCode}</option>
            ))}
          </select>

          {tasks.length === 0 && <p className="placeholder-msg">No tasks found.</p>}

          {tasks.length > 0 && (
            <table className="user-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Course</th>
                  <th>Deadline</th>
                  <th>Hours</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>{courseCodeById[t.courseId] || '—'}</td>
                    <td>{new Date(t.deadline).toLocaleDateString()}</td>
                    <td>{t.estimatedHours}</td>
                    <td>{t.priority}</td>
                    <td>{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <form onSubmit={handleAddTask}>
            <div className="field">
              <label htmlFor="task-course">Course</label>
              <select
                id="task-course"
                className="role-select"
                value={taskCourseId}
                onChange={(e) => setTaskCourseId(e.target.value)}
                required
              >
                <option value="">Select a course…</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.courseCode}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="task-title">Task title</label>
              <input
                id="task-title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Assignment 3 report"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="task-deadline">Deadline</label>
              <input
                id="task-deadline"
                type="datetime-local"
                value={taskDeadline}
                onChange={(e) => setTaskDeadline(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="task-hours">Estimated hours</label>
              <input
                id="task-hours"
                type="number"
                min="0.5"
                step="0.5"
                value={taskHours}
                onChange={(e) => setTaskHours(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                className="role-select"
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value)}
              >
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </div>
            <button type="submit" className="btn-primary">Add Task</button>
          </form>
        </div>

      </div>
    </>
  )
}

export default CoursesTasks
