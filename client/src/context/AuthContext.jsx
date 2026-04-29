import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('zwm_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [booting, setBooting] = useState(Boolean(localStorage.getItem('zwm_token')));

  useEffect(() => {
    const token = localStorage.getItem('zwm_token');
    if (!token) return;

    api
      .get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem('zwm_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('zwm_token');
        localStorage.removeItem('zwm_user');
        setUser(null);
      })
      .finally(() => setBooting(false));
  }, []);

  const commitSession = (data) => {
    localStorage.setItem('zwm_token', data.token);
    localStorage.setItem('zwm_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const value = useMemo(
    () => ({
      user,
      booting,
      async login(payload) {
        const { data } = await api.post('/auth/login', payload);
        commitSession(data);
      },
      async register(payload) {
        const { data } = await api.post('/auth/register', payload);
        commitSession(data);
      },
      logout() {
        localStorage.removeItem('zwm_token');
        localStorage.removeItem('zwm_user');
        setUser(null);
      }
    }),
    [user, booting]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
