// src/components/admin/Employes.jsx
import React, { useState, useEffect } from 'react';
import employerService from '../../services/employerService';
import { useApi } from '../../hooks/useApi';
import EmployeeForm from '../../components/forms/EmployeeForm';

/**
 * Composant de gestion des employés
 * Affiche la liste des employés et permet leur gestion
 */
const Employes = () => {
  const [employees, setEmployees] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { get } = useApi();

  // Charger la liste des employés et des hôtels au montage du composant
  useEffect(() => {
    loadData();
  }, []);

  /**
   * Charge les données nécessaires
   */
  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      console.log('🔄 Chargement des données employés et hôtels...');

      // CORRECTION : Charger d'abord les hôtels (qui fonctionnent)
      const hotelsRes = await get('/api/admin/hotels');
      console.log('✅ Hôtels chargés:', hotelsRes?.data);

      // CORRECTION : Structure différente selon le contrôleur
      const hotelsData = hotelsRes?.data?.data || hotelsRes?.data || [];
      setHotels(hotelsData);

      // Ensuite charger les employés
      console.log('🔄 Chargement des employés...');
      const employeesRes = await get('/api/admin/employes');
      console.log('✅ Employés chargés:', employeesRes?.data);

      // CORRECTION : Gérer la structure de réponse différente
      const employeesData = employeesRes?.data?.data || employeesRes?.data || [];
      setEmployees(employeesData);

    } catch (err) {
      console.error('❌ Erreur chargement employés/hôtels', err);
      
      // CORRECTION : Gestion spécifique des erreurs de redirection
      if (err.code === 'ERR_TOO_MANY_REDIRECTS') {
        setError('Erreur de configuration serveur. Vérifiez que la route /api/admin/employes existe.');
      } else if (err.response?.status === 404) {
        setError('Route non trouvée. Vérifiez que le contrôleur employés est bien configuré.');
      } else if (!err.response) {
        setError('Serveur inaccessible. Vérifiez que Symfony est démarré.');
      } else {
        setError(err?.response?.data?.error || err.message || 'Erreur lors du chargement des données');
      }
      
      setEmployees([]);
      setHotels([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Gère la création d'un nouvel employé
   */
  const handleCreate = () => {
    setSelectedEmployee(null);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  /**
   * Gère l'édition d'un employé
   */
  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  /**
   * Gère la suppression d'un employé
   */
  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet employé ?')) {
      return;
    }

    try {
      await employerService.delete(id);
      setSuccess('Employé supprimé avec succès');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erreur suppression employé:', err);
      setError(err?.response?.data?.error || 'Erreur lors de la suppression');
    }
  };

  /**
   * Soumet le formulaire d'employé
   */
  const handleSubmit = async (formData) => {
    try {
      setError('');
      setSuccess('');

      if (selectedEmployee) {
        // Modification
        await employerService.update(selectedEmployee.id, formData);
        setSuccess('Employé modifié avec succès');
      } else {
        // Création
        await employerService.create(formData);
        setSuccess('Employé créé avec succès');
      }

      setShowForm(false);
      setSelectedEmployee(null);
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erreur sauvegarde employé:', err);
      setError(err?.response?.data?.error || 'Erreur lors de la sauvegarde');
    }
  };

  /**
   * Annule l'édition/création
   */
  const handleCancel = () => {
    setShowForm(false);
    setSelectedEmployee(null);
    setError('');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Chargement des employés...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Employés</h1>
          <p className="text-gray-600 mt-1">
            {employees.length} employé{employees.length > 1 ? 's' : ''} • 
            {hotels.length} hôtel{hotels.length > 1 ? 's' : ''} disponible{hotels.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={loadData}
            className="flex items-center px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            title="Actualiser la liste des employés"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>
          <button 
            onClick={handleCreate} 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            disabled={hotels.length === 0}
          >
            {hotels.length === 0 ? 'Aucun hôtel disponible' : 'Ajouter un employé'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">
          <div className="font-semibold">Erreur</div>
          <div className="text-sm mt-1">{error}</div>
          <button 
            onClick={loadData}
            className="mt-2 text-sm bg-red-100 hover:bg-red-200 px-2 py-1 rounded"
          >
            Réessayer
          </button>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-50 text-green-700 rounded">
          {success}
        </div>
      )}

      {hotels.length === 0 && (
        <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 rounded">
          ⚠️ Aucun hôtel disponible. Vous devez d'abord créer des hôtels pour pouvoir ajouter des employés.
        </div>
      )}

      {showForm && (
        <EmployeeForm
          employee={selectedEmployee}
          hotels={hotels}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employé</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rôle</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hôtel</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date d'embauche</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">
                    {employee.prenom} {employee.nom}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {employee.email}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    {employee.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {employee.hotel?.nom ?? '—'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {employee.date_embauche ? new Date(employee.date_embauche).toLocaleDateString('fr-FR') : '—'}
                </td>
                <td className="px-6 py-4 space-x-2">
                  <button 
                    onClick={() => handleEdit(employee)} 
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Modifier
                  </button>
                  <button 
                    onClick={() => handleDelete(employee.id)} 
                    className="text-red-600 hover:text-red-800"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {employees.length === 0 && !error && (
          <div className="text-center py-8 text-gray-500">
            Aucun employé trouvé
          </div>
        )}
      </div>
    </div>
  );
};

export default Employes;