import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .dashboardStats()
      .then(setStats)
      .catch(() => setError('Could not load dashboard stats.'));
  }, []);

  if (error) {
    return <p className="error">{error}</p>;
  }

  if (!stats) {
    return <p>Loading dashboard...</p>;
  }

  const cards = [
    { label: 'Total members', value: stats.totalMembers },
    { label: 'Active members', value: stats.activeMembers },
    { label: 'Trainers', value: stats.totalTrainers },
    { label: 'Active subscriptions', value: stats.activeSubscriptions },
    { label: 'Today attendance', value: stats.todayAttendance },
    { label: 'Monthly revenue', value: stats.monthlyRevenue },
    { label: 'Yearly revenue', value: stats.yearlyRevenue },
    { label: 'Expiring (7 days)', value: stats.expiringSubscriptions },
    { label: 'New members this month', value: stats.newMembersThisMonth },
  ];

  return (
    <>
      <header className="page-header">
        <h1>Dashboard</h1>
      </header>
      <section className="card-grid">
        {cards.map((card) => (
          <article key={card.label} className="stat-card">
            <span>{card.label}</span>
            <strong>{card.value ?? 0}</strong>
          </article>
        ))}
      </section>
    </>
  );
}
