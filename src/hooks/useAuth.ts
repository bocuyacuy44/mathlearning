import { useState, useEffect } from 'react';
import apiClient from '../lib/api';

export interface User {
  id: string;
  email: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      const { data, error } = await apiClient.getProfile();
      if (data && !error) {
        setUser({ id: data.id, email: data.email });
        setProfile(data);
      } else {
        // Token might be expired
        apiClient.clearToken();
      }
    }
    setLoading(false);
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await apiClient.register(email, password, fullName);
    return { data, error };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await apiClient.login(email, password);
    
    if (data && !error) {
      // Get user profile after successful login
      const profileResponse = await apiClient.getProfile();
      if (profileResponse.data) {
        setUser({ id: profileResponse.data.id, email: profileResponse.data.email });
        setProfile(profileResponse.data);
      }
    }
    
    return { data, error };
  };

  const signOut = async () => {
    await apiClient.logout();
    setUser(null);
    setProfile(null);
    return { error: null };
  };

  const resetPassword = async (email: string) => {
    // This would need to be implemented in the backend
    // For now, return a placeholder
    return { data: null, error: "Password reset not yet implemented" };
  };

  return {
    user,
    profile,
    session: user ? { user } : null,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    isAdmin: profile?.role === 'admin',
  };
}