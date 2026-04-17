// src/components/photos/PhotoGallery.jsx
import React, { useEffect, useState } from 'react';
import ChambreService from '../../services/chambreService';

const PhotoGallery = ({ chambreId, onClose }) => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPhotos = async () => {
    try {
      console.log('🔄 Début du chargement des photos pour chambre:', chambreId);
      setLoading(true);
      setError('');
      
      const data = await ChambreService.getRoomPhotos(chambreId);
      
      console.log('📸 Données reçues du service:', data);
      
      // CORRECTION : Le backend retourne maintenant l'URL complète
      const cleanedPhotos = data.map(photo => {
        console.log(`🔗 Traitement photo ${photo.id}:`, {
          urlPhoto: photo.urlPhoto,
          displayUrl: photo.displayUrl
        });
        
        return {
          ...photo,
          // Le backend retourne déjà l'URL complète, on l'utilise directement
          displayUrl: photo.urlPhoto,
          originalUrl: photo.urlPhoto
        };
      });
      
      console.log('✅ Photos finales:', cleanedPhotos);
      setPhotos(cleanedPhotos);
      
    } catch (err) {
      console.error('❌ Erreur chargement photos:', err);
      setError(err.message || 'Erreur lors du chargement des photos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (chambreId) {
      loadPhotos();
    }
  }, [chambreId]);

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette photo ?')) return;
    
    try {
      await ChambreService.deleteRoomPhoto(photoId);
      setPhotos(prev => prev.filter(photo => photo.id !== photoId));
    } catch (err) {
      console.error('Erreur suppression photo:', err);
      setError(err.message || 'Erreur lors de la suppression');
    }
  };

  const handleSetPrimaryPhoto = async (photoId) => {
    try {
      await ChambreService.setPrimaryPhoto(photoId);
      await loadPhotos();
    } catch (err) {
      console.error('Erreur mise à jour photo principale:', err);
      setError(err.message || 'Erreur lors de la mise à jour de la photo principale');
    }
  };

  const handleRetry = () => {
    loadPhotos();
  };

  // Fonction pour gérer les erreurs de chargement d'image
  const handleImageError = (event, photoId) => {
    console.error(`❌ Erreur de chargement de l'image ${photoId}`);
    console.log('🔗 URL qui a échoué:', event.target.src);
    
    // Trouver la photo concernée
    const photo = photos.find(p => p.id === photoId);
    if (photo) {
      console.log('📋 Données complètes de la photo:', photo);
    }
    
    // Utiliser l'image par défaut
    console.log('📦 Utilisation image par défaut');
    event.target.src = ChambreService.getDefaultImage();
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Chargement des photos...</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Galerie des photos</h3>
        <button 
          onClick={onClose} 
          className="text-gray-500 hover:text-gray-700 transition duration-200"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Statut debug */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm text-blue-700">
            {photos.length} photo(s) chargée(s)
          </span>
          <button 
            onClick={() => {
              console.log('🐛 Debug complet des photos:', photos);
            }}
            className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition duration-200"
          >
            🐛 Debug Photos
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="text-red-700 text-sm">
              {error}
            </div>
            <button 
              onClick={handleRetry} 
              className="ml-3 px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200 transition duration-200"
            >
              Réessayer
            </button>
          </div>
        </div>
      )}
      
      {photos.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-gray-500">Aucune photo disponible pour cette chambre</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map(photo => (
            <div 
              key={photo.id} 
              className={`border rounded-lg overflow-hidden shadow-sm transition-all duration-200 hover:shadow-md ${
                photo.estPrincipale ? 'ring-2 ring-yellow-400 border-yellow-400' : 'border-gray-200'
              }`}
            >
              <div className="relative group">
                <img 
                  src={photo.displayUrl} 
                  alt={photo.legende || 'Photo de la chambre'} 
                  className="w-full h-48 object-cover"
                  onError={(e) => handleImageError(e, photo.id)}
                  onLoad={() => console.log(`✅ Photo ${photo.id} chargée avec succès`)}
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => {
                        console.log('🔍 Ouverture image:', photo.displayUrl);
                        window.open(photo.displayUrl, '_blank');
                      }}
                      className="p-2 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition duration-200"
                      title="Voir en grand"
                    >
                      <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                      </svg>
                    </button>
                  </div>
                </div>
                {photo.estPrincipale && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
                    ⭐ Principale
                  </div>
                )}
              </div>
              
              <div className="p-3">
                <div className="text-sm text-gray-700 mb-2 truncate" title={photo.legende}>
                  {photo.legende || 'Aucune légende'}
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    {!photo.estPrincipale && (
                      <button 
                        onClick={() => handleSetPrimaryPhoto(photo.id)} 
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition duration-200"
                        title="Définir comme photo principale"
                      >
                        Principale
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeletePhoto(photo.id)} 
                      className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 transition duration-200"
                      title="Supprimer la photo"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex justify-end">
          <button 
            onClick={onClose} 
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition duration-200 font-medium"
          >
            Fermer la galerie
          </button>
        </div>
      </div>
    </div>
  );
};

export default PhotoGallery;