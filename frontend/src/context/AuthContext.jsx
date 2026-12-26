import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const readUser = () => {
  try {
    return localStorage.getItem('token') ? JSON.parse(localStorage.getItem('user')) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  // True right after signup, so the profile photo step is shown once.
  const [isNew, setIsNew] = useState(false);
  const finishWelcome = useCallback(() => setIsNew(false), []);

  const signIn = useCallback(({ token, user }, { isNew = false } = {}) => {
    setIsNew(isNew);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  }, []);

  /** Replaces the stored user, e.g. after a new profile photo. */
  const updateUser = useCallback((next) => {
    if (!localStorage.getItem('token')) return;
    localStorage.setItem('user', JSON.stringify(next));
    setUser(next);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener('auth:expired', signOut);
    // Verify a stored session once on load and pick up changes made on other devices; a 401 triggers auth:expired.
    if (localStorage.getItem('token')) api.me().then((data) => updateUser(data.user)).catch(() => {});
    return () => window.removeEventListener('auth:expired', signOut);
  }, [signOut, updateUser]);

  const value = useMemo(() => ({ user, isNew, signIn, signOut, updateUser, finishWelcome }),
    [user, isNew, signIn, signOut, updateUser, finishWelcome]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
