const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchRooms() {
  const response = await fetch(`${API_BASE}/api/rooms`, {
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to load rooms');
  return response.json();
}

export async function sendChatMessage(message: string) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ message }),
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
  if (!response.ok) throw new Error('Login failed');
  return response.json();
}
