import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthChange, getIdToken } from '../services/firebase.service';
import { authAPI } from '../services/api.service';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (fbUser) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        try {
          const token = await getIdToken();
          const response = await authAPI.sync({
            firebaseToken: token,
            name: fbUser.displayName,
            phone: fbUser.phoneNumber,
            email: fbUser.email,
          });
          setDbUser(response.user);
        } catch (error) {
          console.error('Failed to sync user:', error);
          setDbUser(null);
        }
      } else {
        setDbUser(null);
      }

      setLoading(false);
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  const refreshUser = async () => {
    if (!firebaseUser) return;
    try {
      const token = await getIdToken();
      const response = await authAPI.sync({
        firebaseToken: token,
        name: firebaseUser.displayName,
        phone: firebaseUser.phoneNumber,
        email: firebaseUser.email,
      });
      setDbUser(response.user);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const updateDbUser = (updates) => {
    setDbUser(prev => prev ? { ...prev, ...updates } : null);
  };

  const value = {
    firebaseUser,
    dbUser,
    loading,
    initializing,
    refreshUser,
    updateDbUser,
    isAuthenticated: !!firebaseUser,
    hasRole: !!dbUser?.role,
    role: dbUser?.role,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
