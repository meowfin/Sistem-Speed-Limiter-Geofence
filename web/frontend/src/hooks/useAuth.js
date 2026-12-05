import { useCallback, useEffect, useState } from 'react';
import api, { getAuthToken, setAuthToken } from '../services/api';

const USER_KEY = 'slg_auth_user';

const readCachedUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCachedUser = (user) => {
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  } catch {
    // Abaikan error akses storage
  }
};

export default function useAuth() {
  const [user, setUser] = useState(() => readCachedUser());
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const clearAuthState = useCallback(() => {
    setAuthToken(null);
    writeCachedUser(null);
    setUser(null);
  }, []);

  const syncUser = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      writeCachedUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const res = await api.getCurrentUser();
      const fetchedUser = res.data?.user ?? res.data ?? null;
      setUser(fetchedUser);
      writeCachedUser(fetchedUser);
      setError(null);
      return fetchedUser;
    } catch {
      clearAuthState();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearAuthState]);

  useEffect(() => {
    syncUser();
  }, [syncUser]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearAuthState();
      setLoading(false);
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, [clearAuthState]);

  const login = useCallback(async ({ email, password }) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.login({ email, password });
      const token = res.data?.token;
      const loggedInUser = res.data?.user ?? null;

      if (!token || !loggedInUser) {
        throw new Error('Respons login tidak lengkap dari server.');
      }

      setAuthToken(token);
      setUser(loggedInUser);
      writeCachedUser(loggedInUser);
      return loggedInUser;
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.email?.[0] ||
        err.message ||
        'Gagal login.';
      setError(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setSubmitting(true);
    setError(null);
    try {
      if (getAuthToken()) {
        await api.logout();
      }
    } catch {
      // Tetap bersihkan sesi lokal walau token sudah tidak berlaku di server
    } finally {
      clearAuthState();
      setSubmitting(false);
    }
  }, [clearAuthState]);

  const role = user?.role ?? null;
  const isAuthenticated = Boolean(user && getAuthToken());

  return {
    user,
    role,
    isAuthenticated,
    isAdmin: role === 'admin',
    isOperator: role === 'operator',
    loading,
    submitting,
    error,
    login,
    logout,
    syncUser,
  };
}