import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('kgs_super_admin_token');
      if (token) {
        try {
          const { data } = await API.get('/auth/profile');
          setAdmin(data);
        } catch (error) {
          console.error('Auth session check failed:', error);
          localStorage.removeItem('kgs_super_admin_token');
        }
      }
      setLoading(false);
    };
    checkLoggedIn();
  }, []);

  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('kgs_super_admin_token', data.token);
    setAdmin(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('kgs_super_admin_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
