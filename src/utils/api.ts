const API_BASE = import.meta.env.VITE_API_URL || '';

function authHeaders(): Record<string, string> {
  const token = sessionStorage.getItem('eesha_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchRooms() {
  const response = await fetch(`${API_BASE}/api/rooms`, {
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to load rooms');
  return response.json();
}

export async function sendChatMessage(
  message: string,
  history: { role: 'user' | 'bot'; text: string }[] = []
) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ message, history }),
  });
  if (!response.ok) throw new Error('Failed to send message');
  return response.json();
}

export async function adminLogin(username: string, password: string) {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, password }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Invalid username or password');
  if (data.token) {
    sessionStorage.setItem('eesha_admin_token', data.token);
  }
  return data;
}

export async function adminLogout() {
  sessionStorage.removeItem('eesha_admin_token');
  const response = await fetch(`${API_BASE}/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  return response.json();
}

export async function fetchAdminDashboard() {
  const response = await fetch(`${API_BASE}/api/admin/dashboard`, {
    headers: authHeaders(),
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Unauthorized');
  return response.json();
}

export async function updateRoomAvailability(id: number, available: boolean) {
  const response = await fetch(`${API_BASE}/api/admin/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    credentials: 'include',
    body: JSON.stringify({ id, available }),
  });
  if (!response.ok) throw new Error('Failed to update room status');
  return response.json();
}
