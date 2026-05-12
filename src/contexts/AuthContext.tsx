import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, userApi, petApi } from '../services/api';

interface User {
  id: string;
  phone: string;
  name: string;
  avatar: string;
  role: 'owner' | 'caregiver' | 'both' | 'admin';
  creditScore: number;
  points: number;
  walletBalance: number;
  addresses: string[];
  caregiverCertified?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  pets: any[];
  login: (phone: string, code: string) => Promise<void>;
  wechatLogin: (openid: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  refreshPets: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [pets, setPets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authApi.getMe();
      setUser(userData);
    } catch (error) {
      setUser(null);
    }
  }, []);

  const refreshPets = useCallback(async () => {
    if (!user) {
      setPets([]);
      return;
    }
    try {
      const petsData = await userApi.getPets(user.id);
      setPets(petsData);
    } catch (error) {
      console.error('Failed to fetch pets:', error);
    }
  }, [user]);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          await refreshUser();
        } catch (error) {
          localStorage.removeItem('token');
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      refreshPets();
    }
  }, [user, refreshPets]);

  const login = async (phone: string, code: string) => {
    const response = await authApi.phoneLogin(phone, code);
    if (response.success && response.token) {
      localStorage.setItem('token', response.token);
      setUser(response.user);
    }
  };

  const wechatLogin = async (openid: string) => {
    const response = await authApi.wechatLogin(openid);
    if (response.success && response.token) {
      localStorage.setItem('token', response.token);
      setUser(response.user);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('petopia_mode');
    setUser(null);
    setPets([]);
  };

  const updateUser = (data: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...data });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        pets,
        login,
        wechatLogin,
        logout,
        updateUser,
        refreshPets,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
