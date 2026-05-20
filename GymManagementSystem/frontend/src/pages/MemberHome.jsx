import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../authContext.jsx';

export default function MemberHome() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadAttendance() {
    const records = await api.memberAttendance(user.userId);
    setAttendance(records);
  }

  useEffect(() => {
    loadAttendance().catch(() => setError('Could not load attendance.'));
  }, [user.userId]);

  async function handleCheckIn() {
    setMessage('');
    setError('');
    try {
      await api.checkIn(user.userId);
      setMessage('Checked in successfully.');
      await loadAttendance();
    } catch {
      setError('Check-in failed. You may already be checked in today.');
    }
  }

  async function handleCheckOut() {
    setMessage('');
    setError('');
    try {
      await api.checkOut(user.userId);
      setMessage('Checked out successfully.');
      await loadAttendance();
    } catch {
      setError('Check-out failed.');
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Welcome, {user.firstName}</h1>
      </header>
      <section className="panel actions">
        <button className="btn" type="button" onClick={handleCheckIn}>
          Check in
        </button>
        <button className="btn secondary" type="button" onClick={handleCheckOut}>
          Check out
        </button>
      </section>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}
      <section className="panel">
        <h2 style={{ marginBottom: '0.75rem' }}>Your attendance</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Check in</th>
              <th>Check out</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map((row) => (
              <tr key={row.id}>
                <td>{row.date}</td>
                <td>{row.checkIn || '—'}</td>
                <td>{row.checkOut || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
