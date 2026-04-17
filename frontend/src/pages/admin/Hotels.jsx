// frontend/src/pages/admin/Hotels.jsx
// Listing + création / modification / suppression d'hôtels
import React, { useState, useEffect } from 'react';
import HotelForm from '../../components/forms/HotelForm';
import api from '../../services/api';

const Hotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchHotels = async () => {
    try {
      setLoading(true);
      setError('');
      console.debug('fetchHotels: requesting /api/admin/hotels');
      const response = await api.get('/api/admin/hotels');
      console.debug('fetchHotels response:', response?.data);
      
      if (response?.data?.success) {
        setHotels(response.data.data || []);
      } else {
        // si backend renvoie success=false on le gère proprement
        setHotels(response?.data?.data || response?.data || []);
        if (!response?.data?.success) {
          setError(response?.data?.error || 'Erreur récupération hôtels');
        }
      }
    } catch (err) {
      console.error('Erreur chargement hôtels', err);
      if (err?.code === 'UNAUTHORIZED' || (err?.response?.status === 401)) {
        setError('Non authentifié / token invalide. Veuillez vous reconnecter.');
      } else if (err?.code === 'TIMEOUT') {
        setError('Le backend ne répond pas (timeout). Vérifie qu\'il est démarré.');
      } else if (err?.response?.status === 404) {
        setError('Service hôtels non disponible. Le backend est-il configuré ?');
      } else if (err?.response?.data?.message) {
        // message envoyé par le backend
        setError(err.response.data.message);
      } else {
        setError(err?.message || 'Erreur serveur');
      }
      setHotels([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const handleSubmit = async (formData) => {
    try {
      setError('');
      setSuccess('');

      const isEditing = !!(editingHotel && (editingHotel.id !== undefined && editingHotel.id !== null));

      if (isEditing) {
        const idToUpdate = editingHotel.id;
        console.debug('PUT /api/admin/hotels/', idToUpdate, formData);
        const res = await api.put(`/api/admin/hotels/${idToUpdate}`, formData);
        console.debug('PUT response:', res?.data ?? res);
        const updated = res?.data?.data ?? null;

        const resolvedId = updated?.id ?? idToUpdate;
        setHotels(prev => prev.map(h => (String(h.id) === String(resolvedId) ? (updated ?? { ...h, ...formData }) : h)));
        setSuccess('Hôtel modifié');
      } else {
        console.debug('POST /api/admin/hotels', formData);
        const res = await api.post('/api/admin/hotels', formData);
        console.debug('POST response:', res?.data ?? res);
        const created = res?.data?.data || null;

        if (created) {
          setHotels(prev => {
            const exists = prev.some(h => String(h.id) === String(created.id));
            if (exists) {
              return prev.map(h => (String(h.id) === String(created.id) ? created : h));
            }
            return [created, ...prev];
          });
        } else {
          // fallback : refetch
          await fetchHotels();
        }
        setSuccess('Hôtel créé');
      }

      setShowForm(false);
      setEditingHotel(null);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erreur sauvegarde', err);

      if (err?.code === 'UNAUTHORIZED' || (err?.response?.status === 401)) {
        setError('Non authentifié / token invalide. Veuillez vous reconnecter.');
      } else if (err?.response?.status === 404) {
        setError('Service hôtels non disponible.');
      } else if (err?.response?.data?.details) {
        const details = Array.isArray(err.response.data.details) ? err.response.data.details : [err.response.data.details];
        setError(details.join(' ; '));
      } else if (err?.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError(err?.message || 'Erreur lors de la sauvegarde');
      }
    }
  };

  const handleEdit = (hotel) => {
    setEditingHotel(hotel);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirmer la suppression ?')) return;
    try {
      await api.delete(`/api/admin/hotels/${id}`);
      setHotels(prev => prev.filter(h => String(h.id) !== String(id)));
      setSuccess('Hôtel supprimé');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erreur suppression', err);
      if (err?.code === 'UNAUTHORIZED' || (err?.response?.status === 401)) {
        setError('Non authentifié / token invalide. Veuillez vous reconnecter.');
      } else if (err?.response?.status === 404) {
        setError('Service hôtels non disponible.');
      } else {
        setError(err?.response?.data?.error || err.message || 'Erreur suppression');
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingHotel(null);
    setError('');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Chargement d'hôtel...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Hôtel</h1>
          <p className="text-gray-600 mt-1">{hotels.length} hôtel{hotels.length > 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={fetchHotels}
            className="flex items-center px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
            title="Actualiser la liste des hôtels"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>
          <button 
            onClick={() => { setEditingHotel(null); setShowForm(true); }} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition duration-200"
          >
            Ajouter un hôtel
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="text-red-700">{error}</div>
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
          <div className="text-green-700">{success}</div>
        </div>
      )}

      {showForm && <HotelForm hotel={editingHotel} onSubmit={handleSubmit} onCancel={handleCancel} />}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {hotels.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2 2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun hôtel</h3>
            <p className="mt-1 text-sm text-gray-500">Commencez par ajouter votre premier hôtel.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hôtel</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Localisation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {hotels.map(hotel => (
                <tr key={hotel.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{hotel.nom}</div>
                    <div className="text-sm text-gray-500">{hotel.adresse}</div>
                  </td>
                  <td className="px-6 py-4">
                    {hotel.ville}, {hotel.pays}
                    {hotel.etoiles && (
                      <div className="text-sm text-yellow-500">
                        {'★'.repeat(hotel.etoiles)}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {hotel.telephone || '—'}
                    <div className="text-sm text-gray-500">{hotel.email || '—'}</div>
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    <button 
                      onClick={() => handleEdit(hotel)}
                      className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                    >
                      Modifier
                    </button>
                    <button 
                      onClick={() => handleDelete(hotel.id)}
                      className="text-red-600 hover:text-red-900 text-sm font-medium"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Hotels;