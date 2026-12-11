import { useAuth } from './hooks/useAuth.js';
import { firebaseConfigured, logout } from './lib/firebase.js';
import { disconnectPusher } from './lib/pusher.js';
import LoginScreen from './components/LoginScreen.jsx';
import ChatShell from './components/ChatShell.jsx';

export default function App() {
  const { user, loading } = useAuth();

  if (!firebaseConfigured) {
    return (
      <main className="center">
        <h1>Chưa cấu hình Firebase</h1>
        <p>Tạo file <code>client/.env.local</code> theo <code>.env.example</code> rồi chạy lại <code>npm run dev</code>.</p>
      </main>
    );
  }
  if (loading) return <main className="center" aria-busy="true"><p>Đang tải…</p></main>;
  if (!user) return <LoginScreen />;

  return (
    <ChatShell
      user={user}
      onLogout={async () => {
        disconnectPusher();
        await logout();
      }}
    />
  );
}
