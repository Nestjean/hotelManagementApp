// src/pages/admin/ChambreDetail.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

/**
 * Page de détail d'une chambre avec photos, équipements et historique
 */
const ChambreDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [chambre, setChambre] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [equipements, setEquipements] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    fetchChambreData();
  }, [id]);

  /**
   * Récupère toutes les données de la chambre
   */
  const fetchChambreData = async () => {
    try {
      setLoading(true);
      const [chambreResponse, photosResponse, equipementsResponse, reservationsResponse] = await Promise.all([
        api.get(`/api/admin/chambres/${id}`),
        api.get(`/api/admin/chambres/${id}/photos`),
        api.get(`/api/admin/chambres/${id}/equipements`),
        api.get(`/api/admin/chambres/${id}/reservations`)
      ]);
      
      setChambre(chambreResponse.data);
      setPhotos(photosResponse.data);
      setEquipements(equipementsResponse.data);
      setReservations(reservationsResponse.data);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Ouvre la modal de visualisation d'une photo
   */
  const openPhotoModal = (photo) => {
    setSelectedPhoto(photo);
    setShowPhotoModal(true);
  };

  /**
   * Retourne la classe CSS pour le type de chambre
   */
  const getTypeClass = (type) => {
    switch (type) {
      case 'suite': return 'bg-purple-100 text-purple-800';
      case 'deluxe': return 'bg-yellow-100 text-yellow-800';
      case 'familiale': return 'bg-green-100 text-green-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!chambre) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-semibold text-gray-800">Chambre non trouvée</h2>
        <Button 
          onClick={() => navigate('/admin/chambres')}
          className="mt-4"
        >
          Retour aux chambres
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Chambre {chambre.numero}
          </h1>
          <p className="text-gray-600">
            {chambre.hotelNom} • Étage {chambre.etage}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/admin/chambres')}
        >
          ← Retour
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Photos */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Photos</h2>
              <Button size="sm" variant="outline">
                + Ajouter des photos
              </Button>
            </div>
            
            {photos.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="relative aspect-video bg-gray-200 rounded-lg overflow-hidden cursor-pointer group"
                    onClick={() => openPhotoModal(photo)}
                  >
                    <img
                      src={photo.urlPhoto}
                      alt={photo.legende || `Photo ${index + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    {photo.estPrincipale && (
                      <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded text-xs">
                        Principale
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">📸</div>
                <p>Aucune photo disponible</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                >
                  Ajouter la première photo
                </Button>
              </div>
            )}
          </div>

          {/* Description et équipements */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Description et équipements
            </h2>
            
            {chambre.description && (
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-500 block mb-2">
                  Description
                </label>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {chambre.description}
                </p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-500 block mb-2">
                Équipements ({equipements.length})
              </label>
              {equipements.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {equipements.map((equipement) => (
                    <span
                      key={equipement.id}
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {equipement.libelle}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Aucun équipement</p>
              )}
            </div>
          </div>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-6">
          {/* Informations principales */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Informations
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Type</label>
                <div className="mt-1">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeClass(chambre.typeChambre)}`}>
                    {chambre.typeChambre}
                  </span>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500">Prix de base</label>
                <p className="text-lg font-semibold text-gray-900">
                  {chambre.prixBase} €
                </p>
                <p className="text-xs text-gray-500">par nuit</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500">Capacité</label>
                <p className="text-sm text-gray-900">
                  {chambre.capacite} personne(s)
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500">Statut</label>
                <div className="mt-1">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    chambre.disponible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {chambre.disponible ? 'Disponible' : 'Occupée'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Hôtel */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Hôtel
            </h2>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-900">
                {chambre.hotelNom}
              </p>
              <p className="text-xs text-gray-500">
                {chambre.hotelVille}, {chambre.hotelPays}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate(`/admin/hotels/${chambre.id_hotel}`)}
              >
                Voir l'hôtel
              </Button>
            </div>
          </div>

          {/* Statistiques */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Statistiques
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Réservations totales</span>
                <span className="text-sm font-medium text-gray-900">
                  {reservations.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Taux d'occupation</span>
                <span className="text-sm font-medium text-gray-900">
                  {Math.round((reservations.filter(r => r.statut === 'terminee').length / Math.max(reservations.length, 1)) * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Revenu total</span>
                <span className="text-sm font-medium text-gray-900">
                  {reservations.reduce((total, r) => total + (parseFloat(r.montantTotal) || 0), 0)} €
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Actions
            </h2>
            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-center"
              >
                Modifier la chambre
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-center"
              >
                Gérer les équipements
              </Button>
              <Button
                variant="danger"
                size="sm"
                className="w-full justify-center"
              >
                Supprimer la chambre
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de visualisation de photo */}
      <Modal
        isOpen={showPhotoModal}
        onClose={() => setShowPhotoModal(false)}
        size="lg"
      >
        {selectedPhoto && (
          <div className="text-center">
            <img
              src={selectedPhoto.urlPhoto}
              alt={selectedPhoto.legende || 'Photo de la chambre'}
              className="w-full h-auto max-h-96 object-contain rounded-lg"
            />
            {selectedPhoto.legende && (
              <p className="mt-4 text-sm text-gray-600">
                {selectedPhoto.legende}
              </p>
            )}
            <div className="mt-6 flex justify-center space-x-2">
              <Button
                variant="danger"
                size="sm"
              >
                Supprimer
              </Button>
              {!selectedPhoto.estPrincipale && (
                <Button
                  size="sm"
                >
                  Définir comme principale
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ChambreDetail;