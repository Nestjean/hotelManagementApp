// src/services/authService.js
import api from './api';

class AuthService {
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  // ==================== INSCRIPTION CLIENT ====================
  async register(email, password, nom, prenom, telephone = null, adresse = null) {
    try {
      // Validation simple côté client
      if (!email || !password || !nom || !prenom) {
        throw new Error('Tous les champs (email, mot de passe, nom, prénom) sont requis.');
      }
      if (!this.isValidEmail(email)) {
        throw new Error('Adresse email invalide.');
      }
      if (password.length < 6) {
        throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
      }

      const payload = {
        email: email.trim(),
        password,
        nom: nom.trim(),
        prenom: prenom.trim(),
        telephone: telephone?.trim() || null,
        adresse: adresse?.trim() || null
      };

      console.log('📤 Envoi de la requête d\'inscription client:', payload);

      const response = await api.post('/api/client/register', payload);

      console.log('📥 Réponse du serveur:', response.data);

      const data = response.data || {};

      return data;

    } catch (error) {
      console.error('❌ Erreur dans authService.register:', error);
      
      if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error(
          'Impossible de contacter le serveur Symfony. Assurez-vous que :\n' +
          '- Symfony est démarré (symfony server:start)\n' +
          '- Le serveur écoute sur http://localhost:8000\n' +
          '- La configuration CORS est correcte'
        );
      }

      if (error.response) {
        const resp = error.response;
        console.error('❌ Erreur serveur détaillée:', resp.data);
        
        if (resp.data) {
          if (resp.data.details && Array.isArray(resp.data.details)) {
            const messages = resp.data.details.join(', ');
            throw new Error(messages);
          }
          if (resp.data.error) {
            throw new Error(resp.data.error + (resp.data.details ? ': ' + resp.data.details : ''));
          }
          if (resp.data.message) {
            throw new Error(resp.data.message);
          }
          throw new Error(JSON.stringify(resp.data));
        }
        throw new Error(`Erreur serveur (${resp.status}).`);
      }

      if (error.message) throw new Error(error.message);
      throw error;
    }
  }

  // ==================== CONNEXION ADMIN ====================
  async login(email, password) {
    try {
      console.log('🔐 Tentative de connexion admin:', email);
      
      const response = await api.post('/api/admin/login', {
        email: email.trim(),
        password,
      });

      console.log('✅ Réponse connexion admin:', response.data);

      const data = response.data || {};
      if (data.token) {
        localStorage.setItem('adminToken', data.token);
        if (data.user) localStorage.setItem('adminUser', JSON.stringify(data.user));
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      }
      return data;
    } catch (error) {
      console.error('❌ Erreur connexion admin:', error);
      
      if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error(
          'Impossible de contacter le serveur. Vérifiez que :\n' +
          '- Le serveur Symfony est démarré\n' +
          '- Le port 8000 est accessible\n' +
          '- La configuration CORS est correcte'
        );
      }
      
      if (error.response?.status === 500) {
        const serverError = error.response.data;
        console.error('❌ Erreur serveur détaillée (admin):', serverError);
        
        if (serverError && typeof serverError === 'object') {
          if (serverError.details) {
            throw new Error(`Erreur serveur: ${serverError.details}`);
          }
          if (serverError.error) {
            throw new Error(`Erreur serveur: ${serverError.error}`);
          }
          if (serverError.message) {
            throw new Error(`Erreur serveur: ${serverError.message}`);
          }
        }
        throw new Error('Erreur interne du serveur. Veuillez réessayer plus tard.');
      }
      
      if (error.response?.status === 401) {
        throw new Error('Email ou mot de passe incorrect.');
      }
      
      if (error.response?.status === 403) {
        throw new Error(error.response.data?.error || 'Accès non autorisé.');
      }
      
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.error || 'Données invalides.');
      }
      
      throw new Error(
        error.response?.data?.error || 
        error.response?.data?.message || 
        error.message || 
        'Erreur lors de la connexion'
      );
    }
  }

  // ==================== CONNEXION CLIENT ====================
  async clientLogin(email, password) {
    try {
      console.log('🔐 Tentative de connexion client:', email);
      
      const response = await api.post('/api/client/login', {
        email: email.trim(),
        password,
      });

      console.log('✅ Réponse connexion client:', response.data);

      const data = response.data || {};
      if (data.token) {
        localStorage.setItem('clientToken', data.token);
        if (data.user) localStorage.setItem('clientUser', JSON.stringify(data.user));
        api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      }
      return data;
    } catch (error) {
      console.error('❌ Erreur connexion client:', error);
      
      if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error(
          'Impossible de contacter le serveur. Vérifiez que :\n' +
          '- Le serveur Symfony est démarré (symfony server:start)\n' +
          '- Le port 8000 est accessible\n' +
          '- La configuration CORS est correcte'
        );
      }
      
      // Gestion spécifique des erreurs 500
      if (error.response?.status === 500) {
        const serverError = error.response.data;
        console.error('❌ Erreur serveur détaillée (client):', serverError);
        
        if (serverError && typeof serverError === 'object') {
          if (serverError.details) {
            throw new Error(`Erreur serveur: ${serverError.details}`);
          }
          if (serverError.error) {
            throw new Error(`Erreur serveur: ${serverError.error}`);
          }
          if (serverError.message) {
            throw new Error(`Erreur serveur: ${serverError.message}`);
          }
        }
        throw new Error('Erreur interne du serveur. Veuillez réessayer plus tard.');
      }
      
      if (error.response?.status === 401) {
        throw new Error('Email ou mot de passe incorrect.');
      }
      
      if (error.response?.status === 403) {
        throw new Error(error.response.data?.error || 'Accès réservé aux clients. Si vous êtes administrateur, utilisez le portail admin.');
      }
      
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.error || 'Données invalides.');
      }
      
      throw new Error(
        error.response?.data?.error || 
        error.response?.data?.message || 
        error.message || 
        'Erreur lors de la connexion'
      );
    }
  }

  // ==================== DÉCONNEXION ====================
  logout(userType = null) {
    console.log('🔒 Déconnexion de l\'utilisateur');
    
    if (userType === 'admin') {
      // Supprimer uniquement les données admin
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
    } else if (userType === 'client') {
      // Supprimer uniquement les données client
      localStorage.removeItem('clientToken');
      localStorage.removeItem('clientUser');
    } else {
      // Déconnexion complète (par défaut)
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('clientToken');
      localStorage.removeItem('clientUser');
      delete api.defaults.headers.common['Authorization'];
    }
  }

  // ==================== GESTION DU TOKEN ET UTILISATEUR ====================
  getCurrentUser() {
    try {
      // Vérifier d'abord le contexte client
      const clientUserStr = localStorage.getItem('clientUser');
      if (clientUserStr && clientUserStr !== 'undefined' && clientUserStr !== 'null') {
        const clientUser = JSON.parse(clientUserStr);
        return { ...clientUser, type: 'client' };
      }
      
      // Ensuite seulement vérifier admin
      const adminUserStr = localStorage.getItem('adminUser');
      if (adminUserStr && adminUserStr !== 'undefined' && adminUserStr !== 'null') {
        const adminUser = JSON.parse(adminUserStr);
        return { ...adminUser, type: 'admin' };
      }
      
      return null;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', error);
      return null;
    }
  }

  getToken() {
    // Essayer d'abord admin, puis client
    return localStorage.getItem('adminToken') || localStorage.getItem('clientToken');
  }

  isAuthenticated() {
    const adminToken = localStorage.getItem('adminToken');
    const clientToken = localStorage.getItem('clientToken');
    return !!(adminToken || clientToken);
  }

  // ==================== VALIDATION DU TOKEN ====================
  async validateToken() {
    if (!this.isAuthenticated()) {
      return false;
    }

    try {
      // Essayer d'abord le profil admin, puis client
      try {
        const response = await api.get('/api/admin/profile');
        return response.status === 200;
      } catch (adminError) {
        console.log('Profil admin non disponible, tentative client...');
        const response = await api.get('/api/client/profile');
        return response.status === 200;
      }
    } catch (error) {
      console.error('Erreur validation token:', error);
      if (error.response?.status === 401) {
        this.logout();
      }
      return false;
    }
  }

  // ==================== RÉINITIALISATION DE L'AUTH ====================
  clearAuth() {
    this.logout();
  }

  // ==================== GESTION DES RÔLES ====================
  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.type === 'admin';
  }

  isClient() {
    const user = this.getCurrentUser();
    return user && user.type === 'client';
  }

  // ==================== MISE À JOUR DU PROFIL ====================
  async updateProfile(profileData) {
    try {
      let response;
      if (this.isAdmin()) {
        response = await api.patch('/api/admin/profile', profileData);
      } else {
        response = await api.patch('/api/client/profile', profileData);
      }
      
      if (response.data && response.data.data) {
        const updatedUser = response.data.data;
        if (this.isAdmin()) {
          localStorage.setItem('adminUser', JSON.stringify(updatedUser));
        } else {
          localStorage.setItem('clientUser', JSON.stringify(updatedUser));
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('Erreur mise à jour profil:', error);
      throw error;
    }
  }

  // ==================== CHANGEMENT DE MOT DE PASSE ====================
  async changePassword(currentPassword, newPassword) {
    try {
      const payload = {
        currentPassword,
        newPassword
      };

      let response;
      if (this.isAdmin()) {
        response = await api.post('/api/admin/change-password', payload);
      } else {
        response = await api.post('/api/client/change-password', payload);
      }

      return response.data;
    } catch (error) {
      console.error('Erreur changement mot de passe:', error);
      throw error;
    }
  }

  // ==================== RÉINITIALISATION MOT DE PASSE OUBLIÉ ====================
  async forgotPassword(email) {
    try {
      const response = await api.post('/api/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      console.error('Erreur mot de passe oublié:', error);
      throw error;
    }
  }

  async resetPassword(token, newPassword) {
    try {
      const response = await api.post('/api/auth/reset-password', {
        token,
        newPassword
      });
      return response.data;
    } catch (error) {
      console.error('Erreur réinitialisation mot de passe:', error);
      throw error;
    }
  }

  // ==================== MÉTHODES SPÉCIFIQUES POUR RÉCUPÉRATION ====================
  getAdminToken() {
    return localStorage.getItem('adminToken');
  }

  getClientToken() {
    return localStorage.getItem('clientToken');
  }

  getAdminUser() {
    try {
      const adminUserStr = localStorage.getItem('adminUser');
      return adminUserStr && adminUserStr !== 'undefined' && adminUserStr !== 'null' 
        ? JSON.parse(adminUserStr) 
        : null;
    } catch (error) {
      console.error('Erreur récupération admin:', error);
      return null;
    }
  }

  getClientUser() {
    try {
      const clientUserStr = localStorage.getItem('clientUser');
      return clientUserStr && clientUserStr !== 'undefined' && clientUserStr !== 'null' 
        ? JSON.parse(clientUserStr) 
        : null;
    } catch (error) {
      console.error('Erreur récupération client:', error);
      return null;
    }
  }
}

export default new AuthService();