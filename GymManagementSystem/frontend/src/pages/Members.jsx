import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Members() {
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .members()
      .then(setMembers)
      .catch(() => setError('Could not load members.'));
  }, []);

  return (
    <>
      <header className="page-header">
        <h1>Members</h1>
      </header>
      {error && <p className="error">{error}</p>}
      <section className="panel">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td>
                  {member.firstName} {member.lastName}
                </td>
                <td>{member.email}</td>
                <td>{member.phone || '—'}</td>
                <td>
                  <span className={`badge ${member.active ? '' : 'inactive'}`}>
                    {member.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
