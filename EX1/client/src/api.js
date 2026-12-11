const BASE = import.meta.env.VITE_API_BASE || '';

export async function fetchReels({ player, stage, signal }) {
  const qs = new URLSearchParams();
  if (player !== 'all') qs.set('player', player);
  if (stage !== 'all') qs.set('stage', stage);
  const res = await fetch(`${BASE}/api/v2/reels?${qs}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  return body.data;
}

/** Trả về { status, endorsements } — status 200 (mới ký) hoặc 409 (đã ký trước đó) */
export async function endorseReel(id, voterId) {
  const res = await fetch(`${BASE}/api/v2/reels/${id}/endorse`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voterId })
  });
  const body = await res.json().catch(() => ({}));
  if (res.status !== 200 && res.status !== 409) throw new Error(body.message || `HTTP ${res.status}`);
  return { status: res.status, endorsements: body.endorsements };
}

export function getVoterId() {
  const KEY = 'hw1.voterId';
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
