// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Commencer avec true pour le chargement initial
  const [error, setError] = useState(null);

  // Fonction pour extraire les rôles de l'utilisateur
  const extractRoles = useCallback((userData) => {
    if (!userData || !userData.roles) return [];
    
    // Si les rôles sont des chaînes (ex: ["ROLE_ADMIN", "ROLE_USER"])
    if (Array.isArray(userData.roles)) {
      return userData.roles.map(role => {
        if (typeof role === 'string') return role;
        if (typeof role === 'object' && role.name) return role.name;
        return String(role);
      });
    }
    
    return [];
  }, []);

  useEffect(() => {
    const loadUserFromStorage = () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      console.log('=== LOADING USER FROM STORAGE ===');
      console.log('Token exists:', !!token);
      console.log('User data exists:', !!userData);
      
      if (token && userData) {
        try {
          const parsedUser = JSON.parse(userData);
          console.log('Parsed user:', parsedUser);
          console.log('User roles:', parsedUser.roles);
          
          // Normaliser les rôles
          const normalizedUser = {
            ...parsedUser,
            roles: extractRoles(parsedUser)
          };
          
          console.log('Normalized user roles:', normalizedUser.roles);
          setUser(normalizedUser);
        } catch (e) {
          console.error('Error parsing user data:', e);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    loadUserFromStorage();
  }, [extractRoles]);

  const login = async (credentials) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await authService.login(credentials);
      
      // Normaliser les rôles après le login
      const normalizedUser = {
        ...response,
        roles: extractRoles(response)
      };
      
      console.log('=== LOGIN SUCCESS ===');
      console.log('User data:', normalizedUser);
      console.log('Roles:', normalizedUser.roles);
      
      setUser(normalizedUser);
      setLoading(false);
      return normalizedUser;
    } catch (err) {
      const apiError = authService.handleError(err);
      setError(apiError);
      setLoading(false);
      throw apiError;
    }
  };

  const logout = () => {
    console.log('=== LOGOUT ===');
    authService.logout();
    setUser(null);
  };

  const hasRole = useCallback((role) => {
    if (!user || !user.roles || !Array.isArray(user.roles)) {
      return false;
    }
    
    // Vérifier si le rôle existe (avec ou sans préfixe ROLE_)
    const normalizedRole = role.startsWith('ROLE_') ? role : `ROLE_${role}`;
    
    const hasRole = user.roles.includes(role) || user.roles.includes(normalizedRole);
    
    console.log(`Checking role ${role}:`, {
      userRoles: user.roles,
      roleToCheck: role,
      normalizedRole,
      hasRole
    });
    
    return hasRole;
  }, [user]);
  

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    isAuthenticated: !!user,
    hasRole,
    isAdmin: hasRole('ROLE_ADMIN'),
    isVendeur: hasRole('ROLE_VENDEUR'),
    isAcheteur: hasRole('ROLE_ACHETEUR') || hasRole('ROLE_ADMIN'), // Admin peut aussi être acheteur
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
