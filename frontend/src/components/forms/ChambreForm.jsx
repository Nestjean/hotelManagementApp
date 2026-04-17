import React, { useState, useEffect } from 'react';

const ChambreForm = ({ chambre, hotels, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    numero: '',
    etage: 0,
    type_chambre: 'standard',
    prix_base: 0,
    capacite: 1,
    description: '',
    hotel_id: ''
  });

  useEffect(() => {
    if (chambre) {
      setFormData({
        numero: chambre.numero ?? '',
        etage: chambre.etage ?? 0,
        type_chambre: chambre.type_chambre ?? 'standard',
        prix_base: chambre.prix_base ?? 0,
        capacite: chambre.capacite ?? 1,
        description: chambre.description ?? '',
        hotel_id: chambre.hotel_id ? String(chambre.hotel_id) : (chambre.hotel?.id_hotel ? String(chambre.hotel.id_hotel) : '')
      });
    } else {
      // Réinitialiser le formulaire pour une nouvelle chambre
      setFormData({
        numero: '',
        etage: 0,
        type_chambre: 'standard',
        prix_base: 0,
        capacite: 1,
        description: '',
        hotel_id: ''
      });
    }
  }, [chambre]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value === '' ? '' : (name === 'prix_base' ? parseFloat(value) : parseInt(value, 10))
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.hotel_id) {
      alert('Veuillez sélectionner un hôtel');
      return;
    }
    
    onSubmit(formData);
  };

  // Fonction pour obtenir l'ID de l'hôtel de manière cohérente
  const getHotelId = (hotel) => {
    return hotel.id_hotel || hotel.id;
  };

  // Fonction pour obtenir le nom de l'hôtel de manière cohérente
  const getHotelName = (hotel) => {
    return hotel.nom || hotel.name;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded shadow w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4">{chambre ? 'Modifier' : 'Ajouter'} une chambre</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Numéro *</label>
            <input 
              type="text" 
              name="numero" 
              value={formData.numero} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Étage *</label>
            <input 
              type="number" 
              name="etage" 
              value={formData.etage} 
              onChange={handleChange} 
              required 
              min="0"
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de chambre *</label>
            <select 
              name="type_chambre" 
              value={formData.type_chambre} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              
              <option value="double">Double</option>
              <option value="double - vue sur mer">Double - Vue sur Mer</option>
              <option value="double familiale">Double Familiale</option>
              <option value="suite supérieure - sue sur mer">Suite Supérieure - Vue sur Mer</option>
              <option value="deluxe">Deluxe</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prix (Ar) *</label>
            <input 
              type="number" 
              name="prix_base" 
              value={formData.prix_base} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
              min="0" 
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Capacité *</label>
            <input 
              type="number" 
              name="capacite" 
              value={formData.capacite} 
              onChange={handleChange} 
              required 
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              rows="3"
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
              {hotels.map(hotel => (
                <option 
                  key={getHotelId(hotel)} 
                  value={String(getHotelId(hotel))}
                >
                  {getHotelName(hotel)}
                </option>
              ))}
            </select>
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
            >
              {chambre ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChambreForm;