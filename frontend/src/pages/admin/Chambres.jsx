import React, { useState, useEffect } from 'react';
import ChambreForm from '../../components/forms/ChambreForm';
import PhotoUpload from '../../components/photos/PhotoUpload';
import PhotoGallery from '../../components/photos/PhotoGallery';
import api from '../../services/api';

const Chambres = () => {
  const [chambres, setChambres] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingChambre, setEditingChambre] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [galleryVisible, setGalleryVisible] = useState(false);
  const [galleryChambre, setGalleryChambre] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      // CORRECTION : Utiliser adminToken au lieu de token ou access_token
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('Non authentifié — veuillez vous connecter.');
        setChambres([]);
        setHotels([]);
        setLoading(false);
        return;
      }

      const [chambresRes, hotelsRes] = await Promise.all([
        api.get('/api/admin/chambres'),
        api.get('/api/admin/hotels')
      ]);

      setChambres(chambresRes?.data?.data ?? []);
      setHotels(hotelsRes?.data?.data ?? []);
    } catch (err) {
      console.error('Erreur chargement chambres/hotels', err);
      
      // CORRECTION : Gestion améliorée des erreurs d'authentification
      if (err?.response?.status === 401) {
        setError('Session expirée — veuillez vous reconnecter.');
        // Optionnel : rediriger vers la page de connexion
        // window.location.href = '/admin/login';
      } else {
        setError(err?.response?.data?.error || err.message || 'Erreur serveur');
      }
      
      setChambres([]);
      setHotels([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (formData) => {
    try {
      setError('');
      setSuccess('');

      // CORRECTION : Utiliser adminToken ici aussi
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('Vous devez être connecté pour créer/modifier une chambre.');
        return;
      }

      // Vérifier que hotel_id est bien sélectionné
      if (!formData.hotel_id || formData.hotel_id === '') {
        setError('Vous devez sélectionner un hôtel.');
        return;
      }

      // Convertir en nombres
      const hotelId = parseInt(formData.hotel_id, 10);
      const prixBase = parseFloat(formData.prix_base);
      const etage = parseInt(formData.etage, 10);
      const capacite = parseInt(formData.capacite, 10);

      if (isNaN(hotelId)) {
        setError('ID hôtel invalide.');
        return;
      }

      const isEditing = !!(editingChambre && editingChambre.id);

      const payload = {
        numero: String(formData.numero ?? ''),
        etage: etage,
        type_chambre: String(formData.type_chambre ?? 'standard'),
        prix_base: prixBase.toFixed(2),
        capacite: capacite,
        description: formData.description || null,
        hotel_id: hotelId
      };

      if (isEditing) {
        const idToUpdate = editingChambre.id;
        const res = await api.put(`/api/admin/chambres/${idToUpdate}`, payload);
        const updated = res?.data?.data ?? null;
        const resolvedId = updated?.id ?? idToUpdate;
        setChambres(prev => prev.map(c => (String(c.id) === String(resolvedId) ? (updated ?? { ...c, ...payload }) : c)));
        setSuccess('Chambre modifiée');
      } else {
        const res = await api.post('/api/admin/chambres', payload);
        const created = res?.data?.data ?? null;
        if (created) {
          setChambres(prev => {
            const exists = prev.some(c => String(c.id) === String(created.id));
            if (exists) return prev.map(c => (String(c.id) === String(created.id) ? created : c));
            return [created, ...prev];
          });
        } else {
          await fetchData();
        }
        setSuccess('Chambre créée');
      }

      setShowForm(false);
      setEditingChambre(null);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erreur sauvegarde chambre', err);
      
      // CORRECTION : Gestion spécifique des erreurs 401
      if (err?.response?.status === 401) {
        setError('Session expirée — veuillez vous reconnecter.');
      } else {
        setError(err?.response?.data?.error || err?.message || 'Erreur lors de la sauvegarde');
      }
    }
  };

  const handleEdit = (chambre) => {
    setEditingChambre(chambre);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirmer la suppression ?')) return;
    try {
      await api.delete(`/api/admin/chambres/${id}`);
      setChambres(prev => prev.filter(c => String(c.id) !== String(id)));
      setSuccess('Chambre supprimée');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erreur suppression chambre', err);
      
      // CORRECTION : Gestion spécifique des erreurs 401
      if (err?.response?.status === 401) {
        setError('Session expirée — veuillez vous reconnecter.');
      } else {
        setError(err?.response?.data?.error || err.message || 'Erreur suppression');
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingChambre(null);
    setError('');
  };

  const openGallery = (chambre) => {
    setGalleryChambre(chambre);
    setGalleryVisible(true);
  };

  const closeGallery = () => {
    setGalleryVisible(false);
    setGalleryChambre(null);
    fetchData();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Chargement des chambres...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Chambres</h1>
          <p className="text-gray-600 mt-1">{chambres.length} chambre{chambres.length > 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={fetchData}
            className="flex items-center px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
            title="Actualiser les chambres"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>
          <button 
            onClick={() => { setEditingChambre(null); setShowForm(true); }} 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Ajouter une chambre
          </button>
        </div>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">{error}</div>}
      {success && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded">{success}</div>}

      {showForm && (
        <ChambreForm
          chambre={editingChambre}
          hotels={hotels}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {galleryVisible && galleryChambre && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center p-6 z-50 overflow-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <div>
                <h3 className="text-lg font-medium">Photos - Chambre {galleryChambre.numero}</h3>
                <div className="text-sm text-gray-500">Hôtel: {galleryChambre.hotel?.nom ?? '—'}</div>
              </div>
              <button onClick={closeGallery} className="text-gray-600 hover:text-gray-800">Fermer</button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Uploader une photo</h4>
                  <PhotoUpload
                    chambreId={galleryChambre.id}
                    onUploaded={() => {
                      setGalleryVisible(false);
                      setTimeout(() => {
                        setGalleryChambre(galleryChambre);
                        setGalleryVisible(true);
                      }, 150);
                    }}
                  />
                </div>
                <div>
                  <h4 className="font-medium mb-2">Galerie</h4>
                  <PhotoGallery chambreId={galleryChambre.id} onClose={closeGallery} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chambre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hôtel</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacité</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Photos</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {chambres.map((chambre) => (
              <tr key={chambre.id}>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">Chambre {chambre.numero}</div>
                  <div className="text-sm text-gray-500">Étage {chambre.etage ?? '—'}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">{chambre.hotel?.nom ?? chambre.hotelNom ?? '—'}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    {chambre.type_chambre ?? '—'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{chambre.capacite ?? '—'} personnes</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{chambre.prix_base ?? '—'} Ar</td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => openGallery(chambre)} 
                    className="text-green-600 hover:text-green-800"
                  >
                    Photos
                  </button>
                </td>
                <td className="px-6 py-4 space-x-2">
                  <button 
                    onClick={() => handleEdit(chambre)} 
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Modifier
                  </button>
                  <button 
                    onClick={() => handleDelete(chambre.id)} 
                    className="text-red-600 hover:text-red-800"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Chambres;