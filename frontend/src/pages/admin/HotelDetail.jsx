// src/pages/admin/HotelDetail.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';

/**
 * Page de détail d'un hôtel avec informations complètes et statistiques
 */
const HotelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [chambres, setChambres] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [statistiques, setStatistiques] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('informations');

  useEffect(() => {
    fetchHotelData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const extractData = (response) => {
    if (!response) return null;
    if (response.data && typeof response.data === 'object') {
      if (response.data.success) return response.data.data;
      return response.data; // fallback
    }
    return response;
  };

  /**
   * Récupère toutes les données de l'hôtel.
   * Utilise Promise.allSettled pour tolérer l'absence de certaines routes (chambres/employes/statistiques)
   */
  const fetchHotelData = async () => {
    try {
      setLoading(true);

      const endpoints = [
        api.get(`/admin/hotels/${id}`),
        api.get(`/admin/hotels/${id}/chambres`),
        api.get(`/admin/hotels/${id}/employes`),
        api.get(`/admin/hotels/${id}/statistiques`)
      ];

      const results = await Promise.allSettled(endpoints);

      // HOTEL
      if (results[0].status === 'fulfilled') {
        const h = extractData(results[0].value);
        setHotel(h);
      } else {
        console.error('Erreur chargement hôtel:', results[0].reason);
        setHotel(null);
      }

      // CHAMBRES
      if (results[1].status === 'fulfilled') {
        const c = extractData(results[1].value);
        setChambres(Array.isArray(c) ? c : (c?.data || c?.chambres || []));
      } else {
        setChambres([]);
        console.warn('Chambres non récupérées:', results[1].reason);
      }

      // EMPLOYES
      if (results[2].status === 'fulfilled') {
        const e = extractData(results[2].value);
        setEmployes(Array.isArray(e) ? e : (e?.data || e?.employes || []));
      } else {
        setEmployes([]);
        console.warn('Employés non récupérés:', results[2].reason);
      }

      // STATISTIQUES
      if (results[3].status === 'fulfilled') {
        const s = extractData(results[3].value);
        setStatistiques(s || null);
      } else {
        setStatistiques(null);
        console.warn('Statistiques non récupérées:', results[3].reason);
      }

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      setHotel(null);
      setChambres([]);
      setEmployes([]);
      setStatistiques(null);
    } finally {
      setLoading(false);
    }
  };

  const chambreColumns = [
    { key: 'numero', title: 'Numéro' },
    { key: 'etage', title: 'Étage' },
    {
      key: 'typeChambre',
      title: 'Type',
      render: (item) => (
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          item.typeChambre === 'suite' ? 'bg-purple-100 text-purple-800' :
          item.typeChambre === 'deluxe' ? 'bg-yellow-100 text-yellow-800' :
          item.typeChambre === 'familiale' ? 'bg-green-100 text-green-800' :
          'bg-blue-100 text-blue-800'
        }`}>
          {item.typeChambre}
        </span>
      )
    },
    { key: 'prixBase', title: 'Prix' },
    { key: 'capacite', title: 'Capacité' },
    {
      key: 'disponible',
      title: 'Statut',
      render: (item) => (
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          item.disponible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {item.disponible ? 'Disponible' : 'Occupée'}
        </span>
      )
    }
  ];

  const employeColumns = [
    {
      key: 'nomComplet',
      title: 'Employé',
      render: (item) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
            {item.prenom?.[0] || ''}{item.nom?.[0] || ''}
          </div>
          <div className="ml-3">
            <div className="text-sm font-medium text-gray-900">
              {item.prenom} {item.nom}
            </div>
            <div className="text-xs text-gray-500">{item.email}</div>
          </div>
        </div>
      )
    },
    { key: 'role', title: 'Rôle' },
    {
      key: 'dateEmbauche',
      title: 'Embauche',
      render: (item) => item.dateEmbauche ? new Date(item.dateEmbauche).toLocaleDateString('fr-FR') : ''
    },
    {
      key: 'anciennete',
      title: 'Ancienneté',
      render: (item) => {
        if (!item.dateEmbauche) return '';
        const embauche = new Date(item.dateEmbauche);
        const aujourdhui = new Date();
        const annees = aujourdhui.getFullYear() - embauche.getFullYear();
        return `${annees} an(s)`;
      }
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-semibold text-gray-800">Hôtel non trouvé</h2>
        <Button
          onClick={() => navigate('/admin/hotels')}
          className="mt-4"
        >
          Retour aux hôtels
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* En-tête avec navigation */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {hotel.nom}
          </h1>
          <p className="text-gray-600">
            {hotel.ville}, {hotel.pays}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/admin/hotels')}
        >
          ← Retour
        </Button>
      </div>

      {/* Navigation par onglets */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['informations', 'chambres', 'employes', 'statistiques'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'informations' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Informations générales
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Adresse</label>
                  <p className="text-sm text-gray-900">{hotel.adresse}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Téléphone</label>
                  <p className="text-sm text-gray-900">{hotel.telephone || 'Non renseigné'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-sm text-gray-900">{hotel.email || 'Non renseigné'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Note moyenne</label>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900 mr-2">
                      {hotel.noteMoyenne}/5
                    </span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`text-sm ${star <= Math.round(hotel.noteMoyenne) ? 'text-yellow-400' : 'text-gray-300'}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {hotel.description && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Description
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {hotel.description}
                </p>
              </div>
            )}
          </div>

          {/* Statistiques rapides */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Aperçu
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Chambres totales</span>
                  <span className="text-sm font-medium text-gray-900">{chambres.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Chambres disponibles</span>
                  <span className="text-sm font-medium text-gray-900">
                    {chambres.filter(c => c.disponible).length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Employés</span>
                  <span className="text-sm font-medium text-gray-900">{employes.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Taux d'occupation</span>
                  <span className="text-sm font-medium text-gray-900">
                    {statistiques?.tauxOccupation || 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Actions
              </h2>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-center"
                  onClick={() => navigate('/admin/chambres')}
                >
                  Gérer les chambres
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-center"
                  onClick={() => navigate('/admin/employes')}
                >
                  Gérer les employés
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-center"
                  onClick={() => navigate(`/admin/hotels`)}
                >
                  Modifier l'hôtel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chambres' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800">
              Chambres de l'hôtel ({chambres.length})
            </h2>
            <Button onClick={() => navigate('/admin/chambres/new')}>
              + Ajouter une chambre
            </Button>
          </div>

          <Table
            columns={chambreColumns}
            data={chambres}
            onRowClick={(chambre) => navigate(`/admin/chambres/${chambre.id}`)}
            emptyMessage="Aucune chambre trouvée"
          />
        </div>
      )}

      {activeTab === 'employes' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800">
              Employés de l'hôtel ({employes.length})
            </h2>
            <Button>
              + Ajouter un employé
            </Button>
          </div>

          <Table
            columns={employeColumns}
            data={employes}
            emptyMessage="Aucun employé trouvé"
          />
        </div>
      )}

      {activeTab === 'statistiques' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statistiques ? (
            <>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-500 text-white mr-4">📊</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Taux d'occupation</p>
                    <p className="text-2xl font-bold text-gray-900">{statistiques.tauxOccupation}%</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-500 text-white mr-4">💰</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Revenu mensuel</p>
                    <p className="text-2xl font-bold text-gray-900">{statistiques.revenuMensuel} €</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-500 text-white mr-4">⭐</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Note moyenne</p>
                    <p className="text-2xl font-bold text-gray-900">{statistiques.noteMoyenne}/5</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-orange-500 text-white mr-4">📅</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Réservations ce mois</p>
                    <p className="text-2xl font-bold text-gray-900">{statistiques.reservationsMois}</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="col-span-4 text-center py-8 text-gray-500">
              Aucune statistique disponible
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HotelDetail;
