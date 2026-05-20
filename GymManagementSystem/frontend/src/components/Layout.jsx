import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../authContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'TRAINER';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">Gym Management</div>
        <nav className="nav-links">
          {isStaff && (
            <>
              <NavLink to="/" end>
                Dashboard
              </NavLink>
              <NavLink to="/members">Members</NavLink>
            </>
          )}
          {!isStaff && (
            <NavLink to="/" end>
              Home
            </NavLink>
          )}
          <NavLink to="/announcements">Announcements</NavLink>
        </nav>
        <div>
          <div className="user-meta">
            {user?.firstName} {user?.lastName}
          </div>
          <div className="user-meta">{user?.role}</div>
          <button className="btn secondary" style={{ marginTop: '0.75rem', width: '100%' }} onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
