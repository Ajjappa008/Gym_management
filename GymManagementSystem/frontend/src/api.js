const API_BASE = '/api';

function authHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

export const api = {
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  dashboardStats: () => request('/dashboard/stats'),
  members: () => request('/users/members'),
  announcements: () => request('/announcements'),
  checkIn: (memberId) => request(`/attendance/checkin/${memberId}`, { method: 'POST' }),
  checkOut: (memberId) => request(`/attendance/checkout/${memberId}`, { method: 'PATCH' }),
  memberAttendance: (memberId) => request(`/attendance/member/${memberId}`),
};
