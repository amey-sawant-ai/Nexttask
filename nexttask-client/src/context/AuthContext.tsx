import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../api/client';
import type { User, AuthResponse, UserResponse } from '../types/user';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Load authenticated user profile
  const loadUser = useCallback(async () => {
    try {
      // Headers will be set by interceptor as we set token in localStorage beforehand
      const res = await apiClient.get<UserResponse>('/auth/me');
      if (res.data.success) {
        setUser(res.data.data);
      } else {
        // Clear corrupt token
        handleLogout();
      }
    } catch (err: any) {
      console.error('Failed to load user profile:', err);
      handleLogout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token, loadUser]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await apiClient.post<AuthResponse>('/auth/login', { email, password });
      if (res.data.success) {
        const { user: loggedUser, token: authToken } = res.data.data;
        localStorage.setItem('token', authToken);
        setToken(authToken);
        setUser(loggedUser);
        toast.success(`Welcome back, ${loggedUser.name}!`);
        return true;
      }
      return false;
    } catch (err: any) {
      const errMsg = err.message || 'Login failed';
      toast.error(errMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await apiClient.post<AuthResponse>('/auth/register', { name, email, password });
      if (res.data.success) {
        const { user: registeredUser, token: authToken } = res.data.data;
        localStorage.setItem('token', authToken);
        setToken(authToken);
        setUser(registeredUser);
        toast.success(`Account created! Welcome, ${registeredUser.name}!`);
        return true;
      }
      return false;
    } catch (err: any) {
      const errMsg = err.message || 'Registration failed';
      toast.error(errMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    handleLogout();
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
export default AuthContext;
