import { useState, useEffect, useCallback, useRef } from 'react';
import { authAPI } from '../services/api';
import { AuthContext } from './authContextDef';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Initialize from localStorage
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(() => {
    // Only show loading if we have a token to verify
    return !!localStorage.getItem('token');
  });
  const initialCheckDone = useRef(false);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  useEffect(() => {
    // Only run once on mount
    if (initialCheckDone.current) return;
    initialCheckDone.current = true;

    const token = localStorage.getItem('token');
    
    if (token) {
      // Verify token is still valid
      authAPI.getMe()
        .then((response) => {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        })
        .catch(() => {
          logout();
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [logout]);

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password });
    const { access_token } = response.data;
    
    localStorage.setItem('token', access_token);
    
    // Get user info
    const userResponse = await authAPI.getMe();
    setUser(userResponse.data);
    localStorage.setItem('user', JSON.stringify(userResponse.data));
    
    return userResponse.data;
  };

  const register = async (name, email, password) => {
    await authAPI.register({ name, email, password });
    // Auto login after registration
    return login(email, password);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
