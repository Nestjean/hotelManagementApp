// src/components/forms/EmployeeForm.jsx
import React, { useState, useEffect } from 'react';
import employerService from '../../services/employerService';

/**
 * Formulaire de création et modification d'employé
 */
const EmployeeForm = ({ employee, hotels, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    role: '',
    date_embauche: '',
    hotel_id: ''
  });

  const [roles, setRoles] = useState([]);

  // CORRECTION : Fonctions pour gérer correctement id_hotel
  const getHotelId = (hotel) => {
    // Priorité à id_hotel, puis id
    return hotel.id_hotel || hotel.id;
  };

  const getHotelName = (hotel) => {
    return hotel.nom || hotel.name || 'Hôtel sans nom';
  };

  const getHotelDisplay = (hotel) => {
    const name = getHotelName(hotel);
    const ville = hotel.ville || '';
    const etoiles = hotel.etoiles ? ` (${hotel.etoiles}★)` : '';
    
    return `${name}${ville ? ` - ${ville}` : ''}${etoiles}`;
  };

  // Initialise le formulaire avec les données de l'employé si en mode édition
  useEffect(() => {
    // Charger les rôles disponibles
    setRoles(employerService.getAvailableRoles());

    if (employee) {
      // CORRECTION : Extraction robuste de l'ID hôtel avec support de id_hotel
      let hotelId = '';
      
      // Essayer différentes sources pour l'ID hôtel
      if (employee.hotel_id) {
        hotelId = String(employee.hotel_id);
      } else if (employee.hotel && employee.hotel.id_hotel) {
        // CORRECTION : Priorité à id_hotel
        hotelId = String(employee.hotel.id_hotel);
      } else if (employee.hotel && employee.hotel.id) {
        hotelId = String(employee.hotel.id);
      }

      setFormData({
        nom: employee.nom || '',
        prenom: employee.prenom || '',
        email: employee.email || '',
        role: employee.role || '',
        date_embauche: employee.date_embauche || new Date().toISOString().split('T')[0],
        hotel_id: hotelId
      });
    } else {
      // Réinitialiser le formulaire pour un nouvel employé
      setFormData({
        nom: '',
        prenom: '',
        email: '',
        role: '',
        date_embauche: new Date().toISOString().split('T')[0],
        hotel_id: ''
      });
    }
  }, [employee, hotels]);

  /**
   * Gère le changement des champs
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: value 
    }));
  };

  /**
   * Soumet le formulaire
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.hotel_id) {
      alert('Veuillez sélectionner un hôtel');
      return;
    }
    
    if (!formData.role) {
      alert('Veuillez sélectionner un rôle');
      return;
    }

    // CORRECTION : S'assurer que hotel_id est un nombre
    const submitData = {
      ...formData,
      hotel_id: parseInt(formData.hotel_id, 10)
    };
    
    onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded shadow w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4">
          {employee ? 'Modifier' : 'Ajouter'} un employé
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
              <input 
                type="text" 
                name="nom" 
                value={formData.nom} 
                onChange={handleChange} 
                required 
                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Entrez le nom"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
              <input 
                type="text" 
                name="prenom" 
                value={formData.prenom} 
                onChange={handleChange} 
                required 
                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Entrez le prénom"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="email@exemple.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle *</label>
            <select 
              name="role" 
              value={formData.role} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Choisir un rôle --</option>
              {roles.map(role => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date d'embauche</label>
            <input 
              type="date" 
              name="date_embauche" 
              value={formData.date_embauche} 
              onChange={handleChange} 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hôtel *</label>
            <select 
              name="hotel_id" 
              value={formData.hotel_id} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Choisir un hôtel --</option>
              {hotels.map(hotel => {
                const hotelId = getHotelId(hotel);
                const displayName = getHotelDisplay(hotel);
                return (
                  <option key={hotelId} value={String(hotelId)}>
                    {displayName}
                  </option>
                );
              })}
            </select>
            <div className="text-xs text-gray-500 mt-1">
              {hotels.length === 0 ? (
                <span className="text-red-500">Aucun hôtel disponible</span>
              ) : formData.hotel_id ? (
                <span>
                  Hôtel sélectionné: {
                    getHotelDisplay(
                      hotels.find(h => String(getHotelId(h)) === formData.hotel_id)
                    )
                  }
                </span>
              ) : (
                <span>{hotels.length} hôtel{hotels.length > 1 ? 's' : ''} disponible{hotels.length > 1 ? 's' : ''}</span>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <button 
              type="button" 
              onClick={onCancel} 
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
            >
              Annuler
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              disabled={hotels.length === 0}
            >
              {employee ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;