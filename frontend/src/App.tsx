import { useEffect, useState } from 'react';
import { clearSession, TOKEN_KEY, USER_KEY } from './api/client';
import AuthPage from './pages/AuthPage';
import ShelfPage from './pages/ShelfPage';
import type { User } from './types';

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(() =>
    localStorage.getItem(TOKEN_KEY) ? readStoredUser() : null,
  );

  useEffect(() => {
    document.body.classList.toggle('auth-page', !user);
    return () => document.body.classList.remove('auth-page');
  }, [user]);

  const handleLogout = () => {
    clearSession();
    setUser(null);
  };

  if (!user) {
    return <AuthPage onLoggedIn={setUser} />;
  }
  return <ShelfPage user={user} onLogout={handleLogout} />;
}
