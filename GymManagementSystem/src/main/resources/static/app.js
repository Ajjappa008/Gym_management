const state = {
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token'),
  view: 'dashboard',
};

const app = document.getElementById('app');

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  const response = await fetch(`/api${path}`, { ...options, headers });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  const type = response.headers.get('content-type') || '';
  if (type.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

function setAuth(payload) {
  state.token = payload.token;
  state.user = {
    email: payload.email,
    firstName: payload.firstName,
    lastName: payload.lastName,
    role: payload.role,
    userId: payload.userId,
  };
  localStorage.setItem('token', payload.token);
  localStorage.setItem('user', JSON.stringify(state.user));
}

function logout() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  render();
}

function isStaff() {
  return state.user && (state.user.role === 'ADMIN' || state.user.role === 'TRAINER');
}

function renderLogin() {
  app.innerHTML = `
    <div class="login-page">
      <form class="login-card" id="login-form">
        <h1>Gym Management</h1>
        <p>Sign in to manage your gym</p>
        <label class="form-field">
          <span>Email</span>
          <input type="email" name="email" value="admin@gym.com" required />
        </label>
        <label class="form-field">
          <span>Password</span>
          <input type="password" name="password" value="admin123" required />
        </label>
        <button class="btn full" type="submit">Sign in</button>
        <p class="error hidden" id="login-error"></p>
        <p class="hint">Demo: admin@gym.com / admin123 · member@gym.com / member123</p>
      </form>
    </div>
  `;

  document.getElementById('login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const errorEl = document.getElementById('login-error');
    errorEl.classList.add('hidden');
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password'),
        }),
      });
      setAuth(data);
      state.view = isStaff() ? 'dashboard' : 'home';
      render();
    } catch {
      errorEl.textContent = 'Invalid email or password.';
      errorEl.classList.remove('hidden');
    }
  });
}

function shell(contentHtml) {
  const staff = isStaff();
  const nav = staff
    ? `
      <button type="button" data-view="dashboard" class="${state.view === 'dashboard' ? 'active' : ''}">Dashboard</button>
      <button type="button" data-view="members" class="${state.view === 'members' ? 'active' : ''}">Members</button>
    `
    : `<button type="button" data-view="home" class="${state.view === 'home' ? 'active' : ''}">Home</button>`;

  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">Gym Management</div>
        <nav class="nav-links">${nav}
          <button type="button" data-view="announcements" class="${state.view === 'announcements' ? 'active' : ''}">Announcements</button>
        </nav>
        <div>
          <div class="user-meta">${state.user.firstName} ${state.user.lastName}</div>
          <div class="user-meta">${state.user.role}</div>
          <button class="btn secondary full" type="button" id="logout-btn" style="margin-top:0.75rem">Log out</button>
        </div>
      </aside>
      <main class="main" id="main-content">${contentHtml}</main>
    </div>
  `;

  app.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      state.view = button.dataset.view;
      render();
    });
  });
  document.getElementById('logout-btn').addEventListener('click', logout);
}

async function renderDashboard() {
  shell('<p>Loading dashboard...</p>');
  try {
    const stats = await api('/dashboard/stats');
    const cards = [
      ['Total members', stats.totalMembers],
      ['Active members', stats.activeMembers],
      ['Trainers', stats.totalTrainers],
      ['Active subscriptions', stats.activeSubscriptions],
      ['Today attendance', stats.todayAttendance],
      ['Monthly revenue', stats.monthlyRevenue],
      ['Yearly revenue', stats.yearlyRevenue],
      ['Expiring (7 days)', stats.expiringSubscriptions],
      ['New members this month', stats.newMembersThisMonth],
    ];
    document.getElementById('main-content').innerHTML = `
      <header class="page-header"><h1>Dashboard</h1></header>
      <section class="card-grid">
        ${cards
          .map(
            ([label, value]) => `
          <article class="stat-card">
            <span>${label}</span>
            <strong>${value ?? 0}</strong>
          </article>`,
          )
          .join('')}
      </section>
    `;
  } catch {
    document.getElementById('main-content').innerHTML = '<p class="error">Could not load dashboard.</p>';
  }
}

async function renderMembers() {
  shell('<p>Loading members...</p>');
  try {
    const members = await api('/users/members');
    document.getElementById('main-content').innerHTML = `
      <header class="page-header"><h1>Members</h1></header>
      <section class="panel">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th></tr></thead>
          <tbody>
            ${members
              .map(
                (m) => `
              <tr>
                <td>${m.firstName} ${m.lastName}</td>
                <td>${m.email}</td>
                <td>${m.phone || '—'}</td>
                <td><span class="badge ${m.active ? '' : 'inactive'}">${m.active ? 'Active' : 'Inactive'}</span></td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </section>
    `;
  } catch {
    document.getElementById('main-content').innerHTML = '<p class="error">Could not load members.</p>';
  }
}

async function renderAnnouncements() {
  shell('<p>Loading announcements...</p>');
  try {
    const items = await api('/announcements');
    document.getElementById('main-content').innerHTML = `
      <header class="page-header"><h1>Announcements</h1></header>
      <section class="panel">
        ${
          items.length === 0
            ? '<p>No announcements right now.</p>'
            : items
                .map(
                  (item) => `
            <article style="margin-bottom:1rem">
              <h3>${item.title}</h3>
              <p>${item.content}</p>
            </article>`,
                )
                .join('')
        }
      </section>
    `;
  } catch {
    document.getElementById('main-content').innerHTML = '<p class="error">Could not load announcements.</p>';
  }
}

async function renderMemberHome() {
  shell('<p>Loading...</p>');
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <header class="page-header"><h1>Welcome, ${state.user.firstName}</h1></header>
    <section class="panel actions">
      <button class="btn" type="button" id="checkin-btn">Check in</button>
      <button class="btn secondary" type="button" id="checkout-btn">Check out</button>
    </section>
    <p id="member-message"></p>
    <section class="panel" id="attendance-panel">Loading attendance...</section>
  `;

  async function loadAttendance() {
    const records = await api(`/attendance/member/${state.user.userId}`);
    document.getElementById('attendance-panel').innerHTML = `
      <h2 style="margin-bottom:0.75rem">Your attendance</h2>
      <table>
        <thead><tr><th>Date</th><th>Check in</th><th>Check out</th></tr></thead>
        <tbody>
          ${records
            .map(
              (row) => `
            <tr>
              <td>${row.date}</td>
              <td>${row.checkIn || '—'}</td>
              <td>${row.checkOut || '—'}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  document.getElementById('checkin-btn').addEventListener('click', async () => {
    try {
      await api(`/attendance/checkin/${state.user.userId}`, { method: 'POST' });
      document.getElementById('member-message').textContent = 'Checked in successfully.';
      await loadAttendance();
    } catch {
      document.getElementById('member-message').innerHTML = '<span class="error">Check-in failed.</span>';
    }
  });

  document.getElementById('checkout-btn').addEventListener('click', async () => {
    try {
      await api(`/attendance/checkout/${state.user.userId}`, { method: 'PATCH' });
      document.getElementById('member-message').textContent = 'Checked out successfully.';
      await loadAttendance();
    } catch {
      document.getElementById('member-message').innerHTML = '<span class="error">Check-out failed.</span>';
    }
  });

  try {
    await loadAttendance();
  } catch {
    document.getElementById('attendance-panel').innerHTML = '<p class="error">Could not load attendance.</p>';
  }
}

function render() {
  if (!state.user || !state.token) {
    renderLogin();
    return;
  }

  if (state.view === 'dashboard' && isStaff()) {
    renderDashboard();
  } else if (state.view === 'members' && isStaff()) {
    renderMembers();
  } else if (state.view === 'announcements') {
    renderAnnouncements();
  } else if (!isStaff()) {
    renderMemberHome();
  } else {
    state.view = 'dashboard';
    renderDashboard();
  }
}

render();
