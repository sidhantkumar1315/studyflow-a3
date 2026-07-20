import { useState } from 'react'
import CoursesTasks from './CoursesTasks'

const navItems = ['Dashboard', 'Courses & Tasks', 'Availability', 'Calendar', 'Kanban', 'AI Schedule', 'Reflection']

function StudentDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('Dashboard')
  const [showPopup, setShowPopup] = useState(false)

  // Logged-in user was saved to localStorage by the Login page
  const user = JSON.parse(localStorage.getItem('user')) || { name: 'Student' }
  const firstName = user.name.split(' ')[0]
  // Initials for the avatar circle, e.g. "Sidhant Kumar" -> "SK"
  const initials = user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="dashboard">

      {/* ── Left sidebar ── */}
      <aside className="sidebar">

        <div className="sidebar-logo">
          <span>StudyFlow</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item}
              className={`nav-item ${activePage === item ? 'active' : ''}`}
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        {/* Profile section at the bottom */}
        <div className="sidebar-bottom">

          {/* Popup menu — appears above the profile when clicked */}
          {showPopup && (
            <div className="profile-popup">
              <button className="popup-item" onClick={() => setShowPopup(false)}>Profile</button>
              <button className="popup-item" onClick={() => setShowPopup(false)}>Settings</button>
              <hr className="popup-divider" />
              <button className="popup-item danger" onClick={onLogout}>Sign out</button>
            </div>
          )}

          {/* Clicking the user row toggles the popup */}
          <div className="sidebar-user" onClick={() => setShowPopup(!showPopup)}>
            <div className="user-avatar">{initials}</div>
            <div>
              <p className="user-name">{user.name}</p>
              <p className="user-role">Student</p>
            </div>
          </div>

        </div>

      </aside>

      {/* ── Main content ── */}
      <main className="main-area" onClick={() => setShowPopup(false)}>

        <p className="greeting">Welcome, {firstName}</p>
        <p className="greeting-sub">{activePage}</p>

        {/* Courses & Tasks is a real page; every other nav item shows the placeholder dashboard */}
        {activePage === 'Courses & Tasks' ? (
          <CoursesTasks />
        ) : (
          <>
            <div className="stats-row">
              <div className="stat-card orange-accent">
                <span className="stat-value">—</span>
                <span className="stat-label">Deadlines this week</span>
              </div>
              <div className="stat-card blue-accent">
                <span className="stat-value">—</span>
                <span className="stat-label">Study time planned</span>
              </div>
              <div className="stat-card green-accent">
                <span className="stat-value">—</span>
                <span className="stat-label">On-time completion</span>
              </div>
            </div>

            <div className="content-grid">
              <div className="panel">
                <h2 className="panel-title">Today's plan</h2>
                <p className="placeholder-msg">No tasks scheduled yet.</p>
              </div>
              <div className="panel">
                <h2 className="panel-title">Upcoming deadlines</h2>
                <p className="placeholder-msg">No upcoming deadlines.</p>
                <button className="btn-generate">✦ Generate this week's schedule</button>
              </div>
            </div>
          </>
        )}

      </main>

    </div>
  )
}

export default StudentDashboard
