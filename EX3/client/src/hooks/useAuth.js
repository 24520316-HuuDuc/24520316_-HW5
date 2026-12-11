import { useEffect, useState } from 'react';
import { watchAuth } from '../lib/firebase.js';

export function useAuth() {
  const [state, setState] = useState({ user: null, loading: true });
  useEffect(() => watchAuth((user) => setState({ user, loading: false })), []);
  return state;
}
