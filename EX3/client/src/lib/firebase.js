// Firebase v10+ Modular SDK (tree-shakable): chỉ import đúng hàm cần dùng
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export const firebaseConfigured = Boolean(config.apiKey && config.projectId);

const app = firebaseConfigured ? initializeApp(config) : null;
export const auth = app ? getAuth(app) : null;

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = () => signInWithPopup(auth, provider);
export const logout = () => signOut(auth);
export const watchAuth = (cb) => (auth ? onAuthStateChanged(auth, cb) : () => {});

/** Lấy ID token mới nhất (SDK tự refresh khi gần hết hạn) */
export async function getIdToken() {
  const user = auth?.currentUser;
  if (!user) throw new Error('Chưa đăng nhập');
  return user.getIdToken();
}
