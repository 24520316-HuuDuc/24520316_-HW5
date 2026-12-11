import { getIdToken } from './firebase.js';

export const API_BASE = import.meta.env.VITE_API_BASE || '';

async function request(path, { method = 'GET', body, signal } = {}) {
  const token = await getIdToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    signal,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data.data;
}

export const api = {
  rooms: (signal) => request('/api/rooms', { signal }),
  messages: (roomId, signal) => request(`/api/rooms/${encodeURIComponent(roomId)}/messages`, { signal }),
  send: (roomId, text, clientId) =>
    request(`/api/rooms/${encodeURIComponent(roomId)}/messages`, { method: 'POST', body: { text, clientId } })
};
