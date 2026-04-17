// src/services/employerService.js
import api from './api';

class EmployerService {
  /**
   * Récupère tous les employés
   */
  async getAll() {
    try {
      const response = await api.get('/api/admin/employes'); // CORRECTION : ajout de /api
      return response.data;
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  }

  /**
   * Récupère un employé par son ID
   */
  async getById(id) {
    try {
      const response = await api.get(`/api/admin/employes/${id}`); // CORRECTION : ajout de /api
      return response.data;
    } catch (error) {
      console.error(`Error fetching employee ${id}:`, error);
      throw error;
    }
  }

  /**
   * Crée un nouvel employé
   */
  async create(employeeData) {
    try {
      const response = await api.post('/api/admin/employes', employeeData); // CORRECTION : ajout de /api
      return response.data;
    } catch (error) {
      console.error('Error creating employee:', error);
      throw error;
    }
  }

  /**
   * Met à jour un employé
   */
  async update(id, employeeData) {
    try {
      const response = await api.put(`/api/admin/employes/${id}`, employeeData); // CORRECTION : ajout de /api
      return response.data;
    } catch (error) {
      console.error(`Error updating employee ${id}:`, error);
      throw error;
    }
  }

  /**
   * Supprime un employé
   */
  async delete(id) {
    try {
      const response = await api.delete(`/api/admin/employes/${id}`); // CORRECTION : ajout de /api
      return response.data;
    } catch (error) {
      console.error(`Error deleting employee ${id}:`, error);
      throw error;
    }
  }

  /**
   * Récupère les rôles disponibles
   */
  getAvailableRoles() {
    return [
      { value: 'receptionniste', label: 'Réceptionniste' },
      { value: 'gestionnaire', label: 'Gestionnaire' },
      { value: 'menage', label: 'Agent de ménage' },
      { value: 'maintenance', label: 'Maintenance' },
      { value: 'cuisine', label: 'Cuisine' },
      { value: 'direction', label: 'Direction' },
      { value: 'administratif', label: 'Administratif' }
    ];
  }
}

export default new EmployerService();