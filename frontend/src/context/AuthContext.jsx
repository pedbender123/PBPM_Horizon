import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
// npm install jwt-decode
import { jwtDecode } from 'jwt-decode'; 

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        // Validação simples de expiração
        if (decoded.exp * 1000 < Date.now()) {
            logout();
        } else {
            setUser(decoded);
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
      } catch (e) {
        logout();
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    // CORREÇÃO: Usamos URLSearchParams para garantir o formato x-www-form-urlencoded
    // que é exigido pelo OAuth2PasswordRequestForm do FastAPI
    const params = new URLSearchParams();
    params.append('username', email); // O backend espera o campo 'username'
    params.append('password', password);

    const { data } = await apiClient.post('/token', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    localStorage.setItem('token', data.access_token);
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.access_token}`;
    setToken(data.access_token);
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete apiClient.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};