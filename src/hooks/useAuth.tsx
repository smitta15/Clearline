import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Profile } from '../types/database';
import { getCurrentProfile, loginWithEmailOrId, logoutUser, registerStudent } from '../lib/api';

interface AuthContextType {
  user: Profile | null;
  loading: boolean;
  login: (identifier: string, password?: string) => Promise<{ success: boolean; error?: string; profile?: Profile }>;
  register: Parameters<typeof registerStudent>[0] extends infer T ? (input: T) => ReturnType<typeof registerStudent> : never;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await getCurrentProfile();
      setUser(profile);
    } catch (err) {
      console.error('Failed to load profile', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();

    const handleUpdate = (e: any) => {
      if (e.detail?.type === 'auth_state_changed') {
        setUser(e.detail.payload || null);
      }
    };

    window.addEventListener('clearance_update', handleUpdate);
    return () => window.removeEventListener('clearance_update', handleUpdate);
  }, [refreshProfile]);

  const login = async (identifier: string, password?: string) => {
    setLoading(true);
    try {
      const result = await loginWithEmailOrId(identifier, password);
      if (result.error) {
        setLoading(false);
        return { success: false, error: result.error };
      }
      setUser(result.profile);
      setLoading(false);
      return { success: true, profile: result.profile || undefined };
    } catch (err: any) {
      setLoading(false);
      return { success: false, error: err.message || 'An unexpected error occurred during login.' };
    }
  };

  const register = async (input: Parameters<typeof registerStudent>[0]) => {
    setLoading(true);
    try {
      const result = await registerStudent(input);
      if (result.profile) setUser(result.profile);
      return result;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    await logoutUser();
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
