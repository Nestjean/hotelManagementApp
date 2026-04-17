// src/contexts/ClientAuthContext.jsx
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import authService from '../services/authService'
import api from '../services/api'

const ClientAuthContext = createContext()

export const ClientAuthProvider = ({ children }) => {
  const [client, setClient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // AJOUT: Fonction d'inscription
  const register = async (email, password, nom, prenom, telephone = null, adresse = null) => {
    setLoading(true)
    try {
      console.log('📝 Inscription client en cours...')
      const data = await authService.register(email, password, nom, prenom, telephone, adresse)
      
      console.log('✅ Réponse inscription:', data)
      
      // Si l'inscription réussit, connecter automatiquement l'utilisateur
      if (data.token) {
        localStorage.setItem('clientToken', data.token)
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        setIsAuthenticated(true)
        
        // Stocker les données utilisateur
        if (data.user) {
          localStorage.setItem('clientUser', JSON.stringify(data.user))
          setClient(data.user)
        } else {
          // Récupérer le profil si non fourni dans la réponse
          try {
            const response = await api.get('/api/client/profile')
            if (response.data) {
              setClient(response.data)
              localStorage.setItem('clientUser', JSON.stringify(response.data))
            }
          } catch (profileError) {
            console.log('Profil non récupéré après inscription:', profileError.message)
          }
        }
      }
      
      return data
    } catch (error) {
      console.error('❌ Erreur inscription client:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const logout = useCallback(() => {
    console.log('Client logging out...')
    // Supprimer UNIQUEMENT les données client
    localStorage.removeItem('clientToken')
    localStorage.removeItem('clientUser')
    
    // Ne supprimer le header que si c'est un token client
    const currentToken = api.defaults.headers.common['Authorization'];
    const clientToken = localStorage.getItem('clientToken');
    if (currentToken && currentToken.includes(clientToken)) {
      delete api.defaults.headers.common['Authorization'];
    }
    
    setClient(null)
    setIsAuthenticated(false)
    setLoading(false)
  }, [])

  const initializeAuth = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('clientToken');
      const rawUser = localStorage.getItem('clientUser');

      if (!token || token === 'undefined' || !rawUser || rawUser === 'undefined') {
        console.log('❌ Données client manquantes');
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      // Configurer le token client dans les headers
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      try {
        const profileResponse = await api.get('/api/client/profile');
        if (profileResponse.data) {
          setClient(profileResponse.data.data);
          setIsAuthenticated(true);
          localStorage.setItem('clientUser', JSON.stringify(profileResponse.data));
          localStorage.setItem('clientToken', token);
        }
      } catch (profileError) {
        console.error('❌ Erreur chargement profil client:', profileError);
        if (profileError.response?.status === 401) {
          logout();
          return;
        }
        // Fallback aux données stockées
        try {
          const userData = JSON.parse(rawUser);
          if (userData && userData.email) {
            setClient(userData);
            setIsAuthenticated(true);
          } else {
            throw new Error('Données client invalides');
          }
        } catch (parseError) {
          console.error('❌ Données client corrompues:', parseError);
          logout();
        }
      }
    } catch (error) {
      console.error('❌ Erreur initialisation auth client:', error);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  const login = async (email, password) => {
    setLoading(true)
    try {
      console.log('Client logging in...')
      const data = await authService.clientLogin(email, password)
      
      if (data?.token) {
        localStorage.setItem('clientToken', data.token)
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        setIsAuthenticated(true)
      }
      
      if (data?.user) {
        localStorage.setItem('clientUser', JSON.stringify(data.user))
        setClient(data.user)
      } else {
        try {
          const response = await api.get('/api/client/profile')
          if (response.data) {
            setClient(response.data)
            localStorage.setItem('clientUser', JSON.stringify(response.data))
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

  useEffect(() => {
    console.log('ClientAuthProvider mounted, initializing auth...')
    initializeAuth()
  }, [initializeAuth])

  const value = {
    client,
    user: client,
    loading,
    isAuthenticated,
    login,
    register, // AJOUT: Exposer la fonction register
    logout,
    checkAuth: initializeAuth,
  }

  return <ClientAuthContext.Provider value={value}>{children}</ClientAuthContext.Provider>
}

export const useClientAuth = () => {
  const context = useContext(ClientAuthContext)
  if (!context) {
    throw new Error('useClientAuth must be used within an ClientAuthProvider')
  }
  return context
}