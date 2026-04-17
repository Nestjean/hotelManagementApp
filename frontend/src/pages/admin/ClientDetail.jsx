// src/pages/admin/ClientDetail.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';

/**
 * Page de détail d'un client avec profil complet et historique des réservations
 */
const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profil');

  useEffect(() => {
    fetchClientData();
  }, [id]);

  /**
   * Récupère les données du client et ses réservations
   */
  const fetchClientData = async () => {
    try {
      const [clientResponse, reservationsResponse] = await Promise.all([
        api.get(`/api/admin/clients/${id}`),
        api.get(`/api/admin/clients/${id}/reservations`)
      ]);
      setClient(clientResponse.data);
      setReservations(reservationsResponse.data);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Retourne la classe CSS pour le niveau de fidélité
   */
  const getFideliteClass = (niveau) => {
    switch (niveau) {
      case 'vip': return 'bg-purple-100 text-purple-800';
      case 'premium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * Retourne la classe CSS pour le statut du compte
   */
  const getStatutClass = (statut) => {
    switch (statut) {
      case 'actif': return 'bg-green-100 text-green-800';
      case 'inactif': return 'bg-gray-100 text-gray-800';
      case 'bloque': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * Colonnes pour le tableau des réservations
   */
  const reservationColumns = [
    { key: 'id', title: 'ID' },
    { key: 'dateDebut', title: 'Date début' },
    { key: 'dateFin', title: 'Date fin' },
    { key: 'chambreNumero', title: 'Chambre' },
    { key: 'montantTotal', title: 'Montant' },
    { 
      key: 'statut', 
      title: 'Statut',
      render: (item) => (
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          item.statut === 'confirmee' ? 'bg-green-100 text-green-800' :
          item.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-800' :
          item.statut === 'annulee' ? 'bg-red-100 text-red-800' :
          'bg-blue-100 text-blue-800'
        }`}>
          {item.statut}
        </span>
      )
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-semibold text-gray-800">Client non trouvé</h2>
        <Button 
          onClick={() => navigate('/admin/clients')}
          className="mt-4"
        >
          Retour aux clients
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 h-16 w-16 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-xl">
              {client.prenom[0]}{client.nom[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {client.prenom} {client.nom}
              </h1>
              <p className="text-gray-600">{client.email}</p>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/admin/clients')}
        >
          ← Retour
        </Button>
      </div>

      {/* Navigation par onglets */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('profil')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'profil'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Profil
          </button>
          <button
            onClick={() => setActiveTab('reservations')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'reservations'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Réservations ({reservations.length})
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'preferences'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Préférences
          </button>
        </nav>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'profil' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Informations personnelles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-sm text-gray-900">{client.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Téléphone</label>
                  <p className="text-sm text-gray-900">{client.telephone || 'Non renseigné'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Date d'inscription</label>
                  <p className="text-sm text-gray-900">
                    {new Date(client.dateInscription).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Dernière connexion</label>
                  <p className="text-sm text-gray-900">
                    {client.derniereConnexion 
                      ? new Date(client.derniereConnexion).toLocaleDateString('fr-FR')
                      : 'Jamais'
                    }
                  </p>
                </div>
                {client.adresse && (
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-500">Adresse</label>
                    <p className="text-sm text-gray-900">{client.adresse}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Statistiques et statuts */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Statuts
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Compte</label>
                  <div className="mt-1">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatutClass(client.statutCompte)}`}>
                      {client.statutCompte}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Fidélité</label>
                  <div className="mt-1">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getFideliteClass(client.niveauFidelite)}`}>
                      {client.niveauFidelite}
                    </span>
                  </div>
                  {client.pointsCumules > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      {client.pointsCumules} points cumulés
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Newsletter</label>
                  <p className="text-sm text-gray-900">
                    {client.newsletterAutorisee ? 'Autorisée' : 'Non autorisée'}
                  </p>
                </div>
              </div>
            </div>

            {/* Statistiques */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Statistiques
              </h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total réservations</span>
                  <span className="text-sm font-medium text-gray-900">{reservations.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Réservations confirmées</span>
                  <span className="text-sm font-medium text-gray-900">
                    {reservations.filter(r => r.statut === 'confirmee').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Dépenses totales</span>
                  <span className="text-sm font-medium text-gray-900">
                    {reservations.reduce((total, r) => total + (parseFloat(r.montantTotal) || 0), 0)} €
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reservations' && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">
              Historique des réservations
            </h2>
          </div>
          <Table
            columns={reservationColumns}
            data={reservations}
            onRowClick={(reservation) => navigate(`/admin/reservations/${reservation.id}`)}
            emptyMessage="Aucune réservation trouvée"
          />
        </div>
      )}

      {activeTab === 'preferences' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Préférences du client
          </h2>
          {client.preferences ? (
            <div className="space-y-4">
              {Object.entries(client.preferences).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </span>
                  <span className="text-sm text-gray-600">
                    {typeof value === 'boolean' ? (value ? 'Oui' : 'Non') : value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Aucune préférence enregistrée</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ClientDetail;