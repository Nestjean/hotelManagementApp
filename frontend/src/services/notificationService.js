// src/services/notificationService.js
import api from './api';

class NotificationService {
  /**
   * Récupère les notifications non lues
   */
  async getNotifications() {
    try {
      // CORRECTION : Utiliser la route correcte avec /api/
      const response = await api.get('/api/admin/notifications');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération notifications:', error);
      throw error;
    }
  }

  /**
   * Marque toutes les notifications comme lues
   */
  async markAllAsRead() {
    try {
      // CORRECTION : Utiliser la route correcte avec /api/
      const response = await api.patch('/api/admin/notifications/mark-as-read');
      return response.data;
    } catch (error) {
      console.error('Erreur marquage notifications comme lues:', error);
      throw error;
    }
  }

  /**
   * Marque une notification spécifique comme lue
   */
  async markAsRead(notificationId) {
    try {
      // CORRECTION : Utiliser la route correcte avec /api/
      const response = await api.patch(`/api/admin/notifications/mark-as-read/${notificationId}`);
      return response.data;
    } catch (error) {
      console.error('Erreur marquage notification comme lue:', error);
      throw error;
    }
  }
}

export default new NotificationService();