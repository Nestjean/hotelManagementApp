// src/contexts/AdminAuthContext.jsx
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import authService from '../services/authService'
import api from '../services/api'

const AdminAuthContext = createContext()

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // AJOUT: Méthode register pour l'inscription admin
  const register = async (email, password, nom, prenom) => {
    setLoading(true)
    try {
      console.log('🔄 Tentative d\'inscription admin...', { email, nom, prenom })
      
      // Utiliser directement l'API pour l'inscription admin
      const response = await api.post('/api/admin/register', {
        email: email.trim(),
        password,
        nom: nom.trim(),
        prenom: prenom.trim()
      })

      console.log('✅ Inscription admin réussie:', response.data)

      // Retourner les données pour le composant Login
      return response.data

    } catch (error) {
      console.error('❌ Erreur inscription admin:', error)
      
      if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error(
          'Impossible de contacter le serveur. Vérifiez que :\n' +
          '- Le serveur Symfony est démarré\n' +
          '- Le port 8000 est accessible\n' +
          '- La configuration CORS est correcte'
        )
      }
      
      if (error.response?.status === 500) {
        const serverError = error.response.data
        console.error('❌ Erreur serveur détaillée (register):', serverError)
        
        if (serverError && typeof serverError === 'object') {
          if (serverError.details) {
            throw new Error(`Erreur serveur: ${serverError.details}`)
          }
          if (serverError.error) {
            throw new Error(`Erreur serveur: ${serverError.error}`)
          }
          if (serverError.message) {
            throw new Error(`Erreur serveur: ${serverError.message}`)
          }
        }
        throw new Error('Erreur interne du serveur. Veuillez réessayer plus tard.')
      }
      
      if (error.response?.status === 409) {
        throw new Error(error.response.data?.details || 'Cet email est déjà utilisé.')
      }
      
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.details || 'Données invalides.')
      }
      
      throw new Error(
        error.response?.data?.error || 
        error.response?.data?.message || 
        error.response?.data?.details || 
        error.message || 
        'Erreur lors de l\'inscription'
      )
    } finally {
      setLoading(false)
    }
  }

  const logout = useCallback(() => {
    console.log('Admin logging out...')
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
    
    const currentToken = api.defaults.headers.common['Authorization'];
    const adminToken = localStorage.getItem('adminToken');
    if (currentToken && currentToken.includes(adminToken)) {
      delete api.defaults.headers.common['Authorization'];
    }
    
    setAdmin(null)
    setIsAuthenticated(false)
    setLoading(false)
  }, [])

  const initializeAuth = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const rawUser = localStorage.getItem('adminUser');

      if (!token || token === 'undefined' || !rawUser || rawUser === 'undefined') {
        console.log('❌ Données admin manquantes');
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      try {
        const profileResponse = await api.get('/api/admin/profile');
        if (profileResponse.data) {
          const userData = profileResponse.data.data;
          setAdmin(userData);
          setIsAuthenticated(true);
          localStorage.setItem('adminUser', JSON.stringify(userData));
          localStorage.setItem('adminToken', token);
        }
      } catch (profileError) {
        console.error('❌ Erreur chargement profil admin:', profileError);
        if (profileError.response?.status === 401) {
          logout();
          return;
        }
        try {
          const userData = JSON.parse(rawUser);
          if (userData && userData.email) {
            setAdmin(userData);
            setIsAuthenticated(true);
          } else {
            throw new Error('Données admin invalides');
          }
        } catch (parseError) {
          console.error('❌ Données admin corrompues:', parseError);
          logout();
        }
      }
    } catch (error) {
      console.error('❌ Erreur initialisation auth admin:', error);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  const login = async (email, password) => {
    setLoading(true)
    try {
      console.log('Admin logging in...')
      const data = await authService.login(email, password)
      
      if (data?.token) {
        localStorage.setItem('adminToken', data.token)
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        setIsAuthenticated(true)
      }
      
      if (data?.user) {
        localStorage.setItem('adminUser', JSON.stringify(data.user))
        setAdmin(data.user)
      } else {
        try {
          const response = await api.get('/api/admin/profile')
          if (response.data) {
            setAdmin(response.data)
            localStorage.setItem('adminUser', JSON.stringify(response.data))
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

  useEffect(() => {
    console.log('AdminAuthProvider mounted, initializing auth...')
    initializeAuth()
  }, [initializeAuth])

  const value = {
    admin,
    user: admin,
    loading,
    isAuthenticated,
    login,
    register, // AJOUT: Exposer la méthode register
    logout,
    checkAuth: initializeAuth,
  }

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider')
  }
  return context
}