// src/pages/admin/ReservationDetail.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/ui/Button';

/**
 * Page de détail d'une réservation avec informations complètes
 * Affiche les détails de la réservation, le client, la chambre et permet de modifier le statut
 */
const ReservationDetail = () => {
  const { id } = useParams(); // Récupère l'ID de la réservation depuis l'URL
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchReservation();
  }, [id]);

  /**
   * Récupère les détails de la réservation depuis l'API
   */
  const fetchReservation = async () => {
    try {
      const response = await api.get(`/api/admin/reservations/${id}`);
      setReservation(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement de la réservation:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Met à jour le statut de la réservation
   */
  const updateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await api.put(`/api/admin/reservations/${id}/status`, { statut: newStatus });
      await fetchReservation(); // Recharger les données
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    } finally {
      setUpdating(false);
    }
  };

  /**
   * Calcule le nombre de nuits entre deux dates
   */
  const calculateNights = (dateDebut, dateFin) => {
    const start = new Date(dateDebut);
    const end = new Date(dateFin);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

  /**
   * Retourne la classe CSS pour le statut
   */
  const getStatusClass = (status) => {
    switch (status) {
      case 'confirmee': return 'bg-green-100 text-green-800';
      case 'en_attente': return 'bg-yellow-100 text-yellow-800';
      case 'annulee': return 'bg-red-100 text-red-800';
      case 'terminee': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-semibold text-gray-800">Réservation non trouvée</h2>
        <Button 
          onClick={() => navigate('/admin/reservations')}
          className="mt-4"
        >
          Retour aux réservations
        </Button>
      </div>
    );
  }

  const nights = calculateNights(reservation.dateDebut, reservation.dateFin);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Réservation #{reservation.id}
          </h1>
          <p className="text-gray-600">
            Créée le {new Date(reservation.dateCreation).toLocaleDateString('fr-FR')}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/admin/reservations')}
        >
          ← Retour
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations de la réservation */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Informations de la réservation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Période</label>
                <p className="text-sm text-gray-900">
                  {new Date(reservation.dateDebut).toLocaleDateString('fr-FR')} - {new Date(reservation.dateFin).toLocaleDateString('fr-FR')}
                </p>
                <p className="text-xs text-gray-500">{nights} nuit(s)</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Personnes</label>
                <p className="text-sm text-gray-900">
                  {reservation.nombreAdultes} adulte(s), {reservation.nombreEnfants} enfant(s)
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Montant total</label>
                <p className="text-lg font-semibold text-gray-900">
                  {reservation.montantTotal} €
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Statut</label>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(reservation.statut)}`}>
                    {reservation.statut}
                  </span>
                  {updating && <LoadingSpinner size="sm" />}
                </div>
              </div>
            </div>
          </div>

          {/* Actions sur le statut */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Modifier le statut
            </h2>
            <div className="flex flex-wrap gap-2">
              {reservation.statut === 'en_attente' && (
                <>
                  <Button
                    variant="success"
                    onClick={() => updateStatus('confirmee')}
                    disabled={updating}
                  >
                    Confirmer
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => updateStatus('annulee')}
                    disabled={updating}
                  >
                    Refuser
                  </Button>
                </>
              )}
              {reservation.statut === 'confirmee' && (
                <Button
                  variant="danger"
                  onClick={() => updateStatus('annulee')}
                  disabled={updating}
                >
                  Annuler
                </Button>
              )}
              {(reservation.statut === 'confirmee' || reservation.statut === 'annulee') && (
                <Button
                  variant="outline"
                  onClick={() => updateStatus('en_attente')}
                  disabled={updating}
                >
                  Remettre en attente
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-6">
          {/* Informations du client */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Client
            </h2>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0 h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {reservation.clientPrenom[0]}{reservation.clientNom[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {reservation.clientPrenom} {reservation.clientNom}
                  </p>
                  <p className="text-xs text-gray-500">{reservation.clientEmail}</p>
                </div>
              </div>
              {reservation.clientTelephone && (
                <div>
                  <label className="text-xs font-medium text-gray-500">Téléphone</label>
                  <p className="text-sm text-gray-900">{reservation.clientTelephone}</p>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate(`/admin/clients/${reservation.id_client}`)}
              >
                Voir profil client
              </Button>
            </div>
          </div>

          {/* Informations de la chambre */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Chambre
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Chambre {reservation.chambreNumero}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {reservation.chambreType} • Étage {reservation.chambreEtage}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <label className="text-xs font-medium text-gray-500">Capacité</label>
                  <p className="text-gray-900">{reservation.chambreCapacite} pers.</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Prix/nuit</label>
                  <p className="text-gray-900">{reservation.chambrePrixBase} €</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate(`/admin/chambres/${reservation.id_chambre}`)}
              >
                Voir détail chambre
              </Button>
            </div>
          </div>

          {/* Informations de l'hôtel */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Hôtel
            </h2>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-900">
                {reservation.hotelNom}
              </p>
              <p className="text-xs text-gray-500">
                {reservation.hotelVille}, {reservation.hotelPays}
              </p>
              {reservation.hotelTelephone && (
                <p className="text-xs text-gray-500">
                  {reservation.hotelTelephone}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationDetail;