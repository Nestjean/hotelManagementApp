import React, { useState, useEffect } from 'react';
import reservationAdminService from '../../services/reservationAdminService';
import { useDebounce } from '../../hooks/useDebounce';

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [filteredReservations, setFilteredReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [success, setSuccess] = useState('');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Chargement initial des réservations
  useEffect(() => {
    fetchReservations();
  }, []);

  // Filtrage et recherche
  useEffect(() => {
    let results = reservations;

    // Filtre par statut
    if (filter !== 'all') {
      results = results.filter(reservation => reservation.statut === filter);
    }

    // Recherche
    if (debouncedSearchTerm) {
      const term = debouncedSearchTerm.toLowerCase();
      results = results.filter(reservation => 
        reservation.client?.nom?.toLowerCase().includes(term) ||
        reservation.client?.prenom?.toLowerCase().includes(term) ||
        reservation.chambre?.numero?.toString().includes(term) ||
        reservation.statut?.toLowerCase().includes(term) ||
        reservation.id?.toString().includes(term) ||
        reservation.paiement?.modePaiement?.toLowerCase().includes(term)
      );
    }

    setFilteredReservations(results);
  }, [reservations, filter, debouncedSearchTerm]);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await reservationAdminService.getAllReservations();
      
      if (response.success && response.data) {
        setReservations(response.data);
      } else {
        throw new Error('Format de réponse invalide');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des réservations:', error);
      setError(
        error.response?.data?.error || 
        error.message || 
        'Erreur lors du chargement des réservations. Vérifiez la connexion au serveur.'
      );
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  const updateReservationStatus = async (id, newStatus) => {
    try {
      setError('');
      await reservationAdminService.updateReservationStatus(id, newStatus);
      
      // Mettre à jour localement pour éviter un rechargement complet
      setReservations(prev => 
        prev.map(reservation => 
          reservation.id === id 
            ? { ...reservation, statut: newStatus }
            : reservation
        )
      );
      
      setSuccess(`Statut de la réservation #${id} mis à jour avec succès`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      setError(
        error.response?.data?.error || 
        'Erreur lors de la mise à jour du statut'
      );
    }
  };

  const deleteReservation = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
      return;
    }

    try {
      setError('');
      await reservationAdminService.deleteReservation(id);
      
      // Mettre à jour localement
      setReservations(prev => prev.filter(reservation => reservation.id !== id));
      
      setSuccess('Réservation supprimée avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      setError(
        error.response?.data?.error || 
        'Erreur lors de la suppression de la réservation'
      );
    }
  };

  // --- Nouvelle logique automatique du statut chambre ---
  const getRoomStatus = (reservation) => {
    const today = new Date();
    const startDate = new Date(reservation.dateDebut);
    const endDate = new Date(reservation.dateFin);

    // Si annulée → chambre libre
    if (reservation.statut === 'annulée') return 'libre';

    // Si la date d'arrivée n'est pas encore arrivée → Réservée
    if (today < startDate) return 'réservée';

    // Si aujourd'hui est entre date début et date fin → Occupée
    if (today >= startDate && today < endDate) return 'occupée';

    // Si aujourd'hui est son jour de départ → Libre
    if (today.toDateString() === endDate.toDateString()) return 'libre';

    // Si la date de départ est passée → Libre
    if (today > endDate) return 'libre';

    return 'indéterminé';
  };

  // Fonction pour obtenir la couleur du statut de la chambre
  const getRoomStatusColor = (roomStatus) => {
    switch (roomStatus) {
      case 'occupée': return 'bg-red-100 text-red-800 border-red-200';
      case 'réservée': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'libre': return 'bg-green-100 text-green-800 border-green-200';
      case 'en attente': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmée': return 'bg-green-100 text-green-800 border-green-200';
      case 'en_attente': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'annulée': return 'bg-red-100 text-red-800 border-red-200';
      case 'terminée': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'en cours': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusDisplay = (status) => {
    const statusMap = {
      'confirmée': 'Confirmée',
      'en_attente': 'En attente',
      'annulée': 'Annulée',
      'terminée': 'Terminée',
      'en cours': 'En cours'
    };
    return statusMap[status] || status;
  };

  const getPaymentModeColor = (modePaiement) => {
    switch (modePaiement) {
      case 'carte_credit': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'virement': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'especes': return 'bg-green-100 text-green-800 border-green-200';
      case 'mobile_money': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentModeDisplay = (modePaiement) => {
    const paymentMap = {
      'carte_credit': 'Carte de crédit',
      'virement': 'Virement',
      'especes': 'Espèces',
      'mobile_money': 'Mobile Money'
    };
    return paymentMap[modePaiement] || modePaiement || 'Non payé';
  };

  const getPaymentStatusDisplay = (paiement) => {
    if (!paiement) return 'Non payé';
    
    const statusMap = {
      'reussi': 'Réussi',
      'en_attente': 'En attente',
      'echoue': 'Échoué'
    };
    return statusMap[paiement.statut] || paiement.statut;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MGA'
    }).format(amount).replace('MGA', 'Ar');
  };

  // Affichage du loading
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Chargement des réservations...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Réservations</h1>
          <p className="text-gray-600 mt-1">
            {filteredReservations.length} réservation{filteredReservations.length > 1 ? 's' : ''} trouvée{filteredReservations.length > 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={fetchReservations}
            className="flex items-center px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            title="Actualiser les réservations"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>

          {/* Champ de recherche */}
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Filtre par statut */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Toutes les réservations</option>
            <option value="en_attente">En attente</option>
            <option value="confirmée">Confirmées</option>
            <option value="en cours">En cours</option>
            <option value="terminée">Terminées</option>
            <option value="annulée">Annulées</option>
          </select>
        </div>
      </div>

      {/* Messages d'erreur et de succès */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center">
            <svg className="h-5 w-5 text-red-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
          <div className="flex items-center">
            <svg className="h-5 w-5 text-green-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-green-700">{success}</span>
          </div>
        </div>
      )}

      {/* Tableau des réservations avec défilement horizontal */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chambre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dates
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut Chambre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paiement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut Réservation
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date création
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredReservations.map((reservation) => {
                const roomStatus = getRoomStatus(reservation);
                
                return (
                  <tr key={reservation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{reservation.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {reservation.client?.nom} {reservation.client?.prenom}
                      </div>
                      <div className="text-sm text-gray-500">
                        {reservation.client?.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      Chambre {reservation.chambre?.numero}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="font-medium">{formatDate(reservation.dateDebut)}</div>
                      <div className="text-xs text-gray-400">au {formatDate(reservation.dateFin)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getRoomStatusColor(roomStatus)}`}>
                        {roomStatus.charAt(0).toUpperCase() + roomStatus.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCurrency(reservation.montantTotal)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col space-y-1">
                        {/* Mode de paiement */}
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getPaymentModeColor(reservation.paiement?.modePaiement)}`}>
                          {getPaymentModeDisplay(reservation.paiement?.modePaiement)}
                        </span>
                        {/* Statut du paiement */}
                        {reservation.paiement && (
                          <span className={`inline-flex px-2 py-1 text-xs rounded-full border ${
                            reservation.paiement.statut === 'reussi' 
                              ? 'bg-green-50 text-green-700 border-green-200' 
                              : reservation.paiement.statut === 'echoue'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                          }`}>
                            {getPaymentStatusDisplay(reservation.paiement)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(reservation.statut)}`}>
                        {getStatusDisplay(reservation.statut)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {reservation.dateCreation ? formatDate(reservation.dateCreation) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {/* Actions selon le statut - SUPPRESSION DES BOUTONS "Début séjour" et "Fin séjour" */}
                      {reservation.statut === 'en_attente' && (
                        <>
                          <button
                            onClick={() => updateReservationStatus(reservation.id, 'confirmée')}
                            className="text-green-600 hover:text-green-900 font-medium"
                          >
                            Confirmer
                          </button>
                          <button
                            onClick={() => updateReservationStatus(reservation.id, 'annulée')}
                            className="text-red-600 hover:text-red-900 font-medium"
                          >
                            Refuser
                          </button>
                        </>
                      )}
                      
                      {/* Bouton suppression */}
                      <button 
                        onClick={() => deleteReservation(reservation.id)}
                        className="text-red-600 hover:text-red-900 font-medium"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredReservations.length === 0 && (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune réservation</h3>
              <p className="mt-1 text-sm text-gray-500">
                {reservations.length === 0 
                  ? "Aucune réservation n'a été trouvée dans le système."
                  : "Aucune réservation ne correspond à vos critères de recherche."
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reservations;