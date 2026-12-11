import { useState } from 'react';
import { signInWithGoogle } from '../lib/firebase.js';

export default function LoginScreen() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onLogin() {
    setBusy(true);
    setError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') setError('Đăng nhập thất bại, thử lại nhé.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="center login">
      <p className="eyebrow">HW3 · Multi-Room Real-Time Chat</p>
      <h1>Community Appeal Hub</h1>
      <p className="muted">#JusticeForHimassTanVuu &amp; phòng chiến thuật “Hẹn Hò Nhưng Không Yêu”</p>
      <button type="button" className="btn btn--lg" onClick={onLogin} disabled={busy}>
        {busy ? 'Đang mở Google…' : 'Đăng nhập với Google'}
      </button>
      <p role="alert" className="error">{error}</p>
    </main>
  );
}
