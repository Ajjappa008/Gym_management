import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './authContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Members from './pages/Members.jsx';
import Announcements from './pages/Announcements.jsx';
import MemberHome from './pages/MemberHome.jsx';

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  const { user } = useAuth();
  const isStaff = user && (user.role === 'ADMIN' || user.role === 'TRAINER');

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            isStaff ? (
              <ProtectedRoute roles={['ADMIN', 'TRAINER']}>
                <Dashboard />
              </ProtectedRoute>
            ) : (
              <MemberHome />
            )
          }
        />
        <Route
          path="members"
          element={
            <ProtectedRoute roles={['ADMIN', 'TRAINER']}>
              <Members />
            </ProtectedRoute>
          }
        />
        <Route path="announcements" element={<Announcements />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
