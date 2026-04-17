import React, { useState, useEffect } from 'react';

const HotelForm = ({ hotel, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    nom: '',
    adresse: '',
    ville: '',
    pays: '',
    telephone: '',
    email: '',
    description: '',
    noteMoyenne: '0.00'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (hotel) {
      setFormData({
        nom: hotel.nom || '',
        adresse: hotel.adresse || '',
        ville: hotel.ville || '',
        pays: hotel.pays || '',
        telephone: hotel.telephone || '',
        email: hotel.email || '',
        description: hotel.description || '',
        noteMoyenne: hotel.noteMoyenne ?? '0.00'
      });
    }
  }, [hotel]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.adresse.trim()) newErrors.adresse = "L'adresse est requise";
    if (!formData.ville.trim()) newErrors.ville = 'La ville est requise';
    if (!formData.pays.trim()) newErrors.pays = 'Le pays est requis';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "L'email n'est pas valide";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Préparer le payload envoyé au backend
    const payload = {
      nom: formData.nom.trim(),
      adresse: formData.adresse.trim(),
      ville: formData.ville.trim(),
      pays: formData.pays.trim(),
      telephone: formData.telephone ? formData.telephone.trim() : null,
      email: formData.email ? formData.email.trim() : null,
      description: formData.description ? formData.description.trim() : null,
      noteMoyenne: formData.noteMoyenne ? Number(formData.noteMoyenne).toFixed(2) : '0.00'
    };

    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">{hotel ? `Modifier l'hôtel` : 'Nouvel hôtel'}</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input name="nom" value={formData.nom} onChange={handleChange} required
                     className={`w-full px-3 py-2 border rounded-md ${errors.nom ? 'border-red-300' : 'border-gray-300'}`} />
              {errors.nom && <p className="text-red-600 text-sm mt-1">{errors.nom}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Adresse *</label>
              <textarea name="adresse" value={formData.adresse} onChange={handleChange} required rows={3}
                        className={`w-full px-3 py-2 border rounded-md ${errors.adresse ? 'border-red-300' : 'border-gray-300'}`} />
              {errors.adresse && <p className="text-red-600 text-sm mt-1">{errors.adresse}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Ville *</label>
              <input name="ville" value={formData.ville} onChange={handleChange} required
                     className={`w-full px-3 py-2 border rounded-md ${errors.ville ? 'border-red-300' : 'border-gray-300'}`} />
              {errors.ville && <p className="text-red-600 text-sm mt-1">{errors.ville}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Pays *</label>
              <input name="pays" value={formData.pays} onChange={handleChange} required
                     className={`w-full px-3 py-2 border rounded-md ${errors.pays ? 'border-red-300' : 'border-gray-300'}`} />
              {errors.pays && <p className="text-red-600 text-sm mt-1">{errors.pays}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
              <input name="telephone" value={formData.telephone} onChange={handleChange}
                     className="w-full px-3 py-2 border rounded-md border-gray-300" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input name="email" type="email" value={formData.email} onChange={handleChange}
                     className={`w-full px-3 py-2 border rounded-md ${errors.email ? 'border-red-300' : 'border-gray-300'}`} />
              {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Note moyenne</label>
              <input name="noteMoyenne" type="number" min="0" max="5" step="0.1"
                     value={formData.noteMoyenne} onChange={handleChange}
                     className="w-full px-3 py-2 border rounded-md border-gray-300" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={4}
                        className="w-full px-3 py-2 border rounded-md border-gray-300" />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button type="button" onClick={onCancel} className="px-6 py-2 bg-gray-100 rounded-md">Annuler</button>
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md">{hotel ? 'Modifier' : 'Créer'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HotelForm;
