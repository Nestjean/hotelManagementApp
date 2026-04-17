// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import authService from '../services/authService'
import api from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userType, setUserType] = useState(null) // 'admin' ou 'client'

  // ==================== MÉTHODES DE VÉRIFICATION DE RÔLE ====================
  
  // Vérifier si l'utilisateur est un administrateur
  const isAdmin = useCallback(() => {
    return userType === 'admin' || user?.type === 'admin' || user?.roles?.includes('ROLE_ADMIN')
  }, [userType, user])

  // Vérifier si l'utilisateur est un client
  const isClient = useCallback(() => {
    return userType === 'client' || user?.type === 'client' || user?.roles?.includes('ROLE_CLIENT')
  }, [userType, user])

  // Vérifier un rôle spécifique
  const hasRole = useCallback((role) => {
    if (role === 'admin') return isAdmin()
    if (role === 'client') return isClient()
    return false
  }, [isAdmin, isClient])

  // Obtenir le rôle de l'utilisateur
  const getUserRole = useCallback(() => {
    return userType || user?.type
  }, [userType, user])

  // Obtenir l'email de l'utilisateur
  const getUserEmail = useCallback(() => {
    return user?.email || user?.data?.email
  }, [user])

  // Obtenir le nom complet de l'utilisateur
  const getUserName = useCallback(() => {
    if (user?.prenom && user?.nom) {
      return `${user.prenom} ${user.nom}`
    }
    if (user?.data?.prenom && user?.data?.nom) {
      return `${user.data.prenom} ${user.data.nom}`
    }
    return user?.email || 'Utilisateur'
  }, [user])

  // ==================== MÉTHODES D'AUTHENTIFICATION ====================

  const logout = useCallback(() => {
    console.log('Logging out...')
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('userType')
    localStorage.removeItem('access_token')
    localStorage.removeItem('authToken')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
    setIsAuthenticated(false)
    setUserType(null)
    setLoading(false)
  }, [])

  // Fonction pour initialiser l'authentification - VERSION CORRIGÉE
  const initializeAuth = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const storedUserType = localStorage.getItem('userType');
      const rawUser = localStorage.getItem('user');

      console.log('🔄 Initialisation auth - Données stockées:', {
        hasToken: !!token,
        userType: storedUserType,
        hasUser: !!rawUser
      });

      // Vérification basique des données
      if (!token || token === 'undefined' || !storedUserType || !rawUser || rawUser === 'undefined') {
        console.log('❌ Données d\'auth manquantes ou invalides');
        logout();
        return;
      }

      // Réinitialiser le token dans axios
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUserType(storedUserType);

      try {
        // Essayer de récupérer le profil utilisateur
        let profileResponse;
        if (storedUserType === 'admin') {
          profileResponse = await api.get('/api/admin/profile');
        } else if (storedUserType === 'client') {
          profileResponse = await api.get('/api/client/profile');
        } else {
          console.log('❌ Type d\'utilisateur inconnu:', storedUserType);
          logout();
          return;
        }

        if (profileResponse.data) {
          console.log('✅ Profil chargé avec succès');
          setUser(profileResponse.data);
          setIsAuthenticated(true);
          
          // Mettre à jour les données dans localStorage
          localStorage.setItem('user', JSON.stringify(profileResponse.data));
          localStorage.setItem('userType', storedUserType);
          localStorage.setItem('token', token);
        }
      } catch (profileError) {
        console.error('❌ Erreur chargement profil:', profileError);
        
        // Si erreur 401, le token est invalide
        if (profileError.response?.status === 401) {
          console.log('🔒 Token invalide - déconnexion');
          logout();
          return;
        }
        
        // Pour d'autres erreurs, on peut tenter d'utiliser les données stockées
        try {
          const userData = JSON.parse(rawUser);
          if (userData && userData.email) {
            console.log('⚠️ Utilisation des données utilisateur stockées (fallback)');
            setUser(userData);
            setIsAuthenticated(true);
          } else {
            throw new Error('Données utilisateur invalides');
          }
        } catch (parseError) {
          console.error('❌ Données utilisateur corrompues:', parseError);
          logout();
        }
      }
    } catch (error) {
      console.error('❌ Erreur initialisation auth:', error);
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]); // Ajouter logout comme dépendance

  // ==================== CONNEXION ADMIN ====================
  const login = async (email, password) => {
    setLoading(true)
    try {
      console.log('Admin logging in...')
      const data = await authService.login(email, password)
      console.log('Admin login response:', data)
      
      if (data?.token) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('userType', 'admin') // Stocker le type d'utilisateur
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        setIsAuthenticated(true)
        setUserType('admin')
      }
      
      if (data?.user) {
        localStorage.setItem('user', JSON.stringify(data.user))
        setUser(data.user)
      } else {
        // Si le backend ne renvoie pas user, essayer de récupérer le profil
        try {
          const response = await api.get('/api/admin/profile')
          if (response.data) {
            setUser(response.data)
            localStorage.setItem('user', JSON.stringify(response.data))
          }
        } catch (error) {
          console.log('Could not fetch admin profile after login:', error.message)
        }
      }
      return data
    } catch (error) {
      console.error('Admin login error:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  // ==================== CONNEXION CLIENT ====================
  const clientLogin = async (email, password) => {
    setLoading(true)
    try {
      console.log('Client logging in...')
      const data = await authService.clientLogin(email, password)
      console.log('Client login response:', data)
      
      if (data?.token) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('userType', 'client') // Stocker le type d'utilisateur
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        setIsAuthenticated(true)
        setUserType('client')
      }
      
      if (data?.user) {
        localStorage.setItem('user', JSON.stringify(data.user))
        setUser(data.user)
      } else {
        // Si le backend ne renvoie pas user, essayer de récupérer le profil
        try {
          const response = await api.get('/api/client/profile')
          if (response.data) {
            setUser(response.data)
            localStorage.setItem('user', JSON.stringify(response.data))
          }
        } catch (error) {
          console.log('Could not fetch client profile after login:', error.message)
        }
      }
      return data
    } catch (error) {
      console.error('Client login error:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  // ==================== INSCRIPTION CLIENT ====================
  const register = async (email, password, nom, prenom, telephone = null, adresse = null) => {
    setLoading(true)
    try {
      console.log('Registering new client...', { email, nom, prenom, telephone, adresse })
      
      const res = await authService.register(email, password, nom, prenom, telephone, adresse)
      console.log('Registration response:', res)
      
      if (res.success) {
        console.log('Client registration successful:', {
          user: res.user,
          client: res.client
        })
        
        // Optionnel : Connecter automatiquement l'utilisateur après l'inscription
        // Si vous voulez connecter automatiquement, décommentez ces lignes :
        /*
        if (res.token) {
          localStorage.setItem('token', res.token)
          localStorage.setItem('userType', 'client')
          api.defaults.headers.common['Authorization'] = `Bearer ${res.token}`
          setIsAuthenticated(true)
          setUserType('client')
        }
        if (res.user) {
          localStorage.setItem('user', JSON.stringify(res.user))
          setUser(res.user)
        }
        */
      }
      
      return res
    } catch (error) {
      console.error('Registration error:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  // ==================== MISE À JOUR DU PROFIL ====================
  
  const updateUserProfile = useCallback((userData) => {
    setUser(prev => {
      const updatedUser = { ...prev, ...userData }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      return updatedUser
    })
  }, [])

  // ==================== VALIDATION DE TOKEN ====================
  
  const validateToken = async () => {
    try {
      const token = localStorage.getItem('token')
      const userType = localStorage.getItem('userType')
      
      if (!token || !userType) {
        return false
      }

      // Vérifier le token avec le backend
      if (userType === 'admin') {
        await api.get('/api/admin/profile')
      } else if (userType === 'client') {
        await api.get('/api/client/profile')
      }
      
      return true
    } catch (error) {
      console.error('Token validation failed:', error)
      logout()
      return false
    }
  }

  // Initialiser l'authentification au montage du composant
  useEffect(() => {
    console.log('AuthProvider mounted, initializing auth...')
    initializeAuth()
  }, [initializeAuth])

  const value = {
    // États
    user,
    setUser,
    loading,
    isAuthenticated,
    userType,
    
    // Méthodes d'authentification
    login,           // Pour admin
    clientLogin,     // Pour client
    logout,
    register,
    checkAuth: initializeAuth,
    
    // Méthodes de vérification de rôle (NOUVELLES)
    isAdmin: isAdmin(),
    isClient: isClient(),
    hasRole,
    getUserRole,
    getUserEmail,
    getUserName,
    
    // Utilitaires (NOUVEAU)
    updateUserProfile,
    validateToken
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext