import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .announcements()
      .then(setItems)
      .catch(() => setError('Could not load announcements.'));
  }, []);

  return (
    <>
      <header className="page-header">
        <h1>Announcements</h1>
      </header>
      {error && <p className="error">{error}</p>}
      <section className="panel">
        {items.length === 0 ? (
          <p>No announcements right now.</p>
        ) : (
          items.map((item) => (
            <article key={item.id} style={{ marginBottom: '1rem' }}>
              <h3>{item.title}</h3>
              <p>{item.content}</p>
              {item.targetAudience && (
                <span className="badge" style={{ marginTop: '0.35rem' }}>
                  {item.targetAudience}
                </span>
              )}
            </article>
          ))
        )}
      </section>
    </>
  );
}
