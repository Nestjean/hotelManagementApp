// src/services/contactService.js
import api from './api';

class ContactService {
  
  /**
   * Envoie un message de contact
   * @param {Object} contactData - Données du formulaire de contact
   * @param {string} contactData.sujet - Sujet du message
   * @param {string} contactData.message - Contenu du message
   * @param {string} contactData.typeContact - Type de contact (optionnel)
   * @returns {Promise<Object>} Réponse de l'API
   */
  async sendContactMessage(contactData) {
    try {
      console.log('📤 Envoi du message de contact:', contactData);

      // Validation côté client
      if (!contactData.sujet || !contactData.message) {
        throw new Error('Le sujet et le message sont obligatoires');
      }

      if (contactData.sujet.length < 2) {
        throw new Error('Le sujet doit contenir au moins 2 caractères');
      }

      if (contactData.message.length < 10) {
        throw new Error('Le message doit contenir au moins 10 caractères');
      }

      const payload = {
        sujet: contactData.sujet.trim(),
        message: contactData.message.trim(),
        typeContact: contactData.typeContact || 'general'
      };

      const response = await api.post('/api/public/contact/send', payload);

      console.log('✅ Message de contact envoyé avec succès:', response.data);

      return response.data;

    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi du message de contact:', error);

      // Gestion des erreurs spécifiques
      if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error(
          'Impossible de contacter le serveur. Vérifiez votre connexion internet.'
        );
      }

      if (error.response?.status === 401) {
        throw new Error('Vous devez être connecté pour envoyer un message. Veuillez vous connecter.');
      }

      if (error.response?.status === 403) {
        throw new Error('Accès non autorisé. Seuls les clients peuvent envoyer des messages.');
      }

      if (error.response?.status === 400) {
        throw new Error(error.response.data?.error || 'Données du formulaire invalides.');
      }

      if (error.response?.status === 422) {
        const details = error.response.data?.details;
        if (details && Array.isArray(details)) {
          throw new Error('Erreurs de validation: ' + details.join(', '));
        }
        throw new Error(error.response.data?.error || 'Erreur de validation des données.');
      }

      if (error.response?.status === 500) {
        throw new Error('Erreur serveur. Veuillez réessayer plus tard.');
      }

      throw new Error(
        error.response?.data?.error || 
        error.response?.data?.message || 
        error.message || 
        'Erreur lors de l\'envoi du message'
      );
    }
  }

  /**
   * Récupère l'historique des messages de contact de l'utilisateur connecté
   * @returns {Promise<Array>} Liste des messages
   */
  async getUserContactMessages() {
    try {
      console.log('📥 Récupération des messages de contact...');

      const response = await api.get('/api/public/contact/messages');

      console.log('✅ Messages récupérés avec succès:', response.data.messages?.length || 0);

      return response.data;

    } catch (error) {
      console.error('❌ Erreur lors de la récupération des messages:', error);

      if (error.response?.status === 401) {
        throw new Error('Vous devez être connecté pour voir vos messages.');
      }

      if (error.response?.status === 403) {
        throw new Error('Accès non autorisé.');
      }

      throw new Error(
        error.response?.data?.error || 
        error.response?.data?.message || 
        error.message || 
        'Erreur lors de la récupération des messages'
      );
    }
  }

  /**
   * Vérifie si l'utilisateur peut envoyer un message (est connecté et est un client)
   * @returns {boolean}
   */
  canSendMessage() {
    try {
      const userStr = localStorage.getItem('user');
      const userType = localStorage.getItem('userType');
      
      if (!userStr || userType !== 'client') {
        return false;
      }

      const user = JSON.parse(userStr);
      return !!(user && user.email);
    } catch (error) {
      console.error('Erreur vérification permissions contact:', error);
      return false;
    }
  }

  /**
   * Récupère les informations de l'utilisateur connecté pour pré-remplir le formulaire
   * @returns {Object|null} Informations utilisateur
   */
  getUserInfoForForm() {
    try {
      const userStr = localStorage.getItem('user');
      const userType = localStorage.getItem('userType');
      
      if (!userStr || userType !== 'client') {
        return null;
      }

      const user = JSON.parse(userStr);
      return {
        nom: user.nom || '',
        prenom: user.prenom || '',
        email: user.email || '',
        telephone: user.telephone || ''
      };
    } catch (error) {
      console.error('Erreur récupération infos utilisateur:', error);
      return null;
    }
  }
}

export default new ContactService();