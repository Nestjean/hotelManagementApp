// src/components/photos/PhotoUpload.jsx
import React, { useState, useRef } from 'react';
import ChambreService from '../../services/chambreService';

const PhotoUpload = ({ chambreId, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [legende, setLegende] = useState('');
  const [estPrincipale, setEstPrincipale] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    // Validation du fichier
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(selectedFile.type)) {
      setError('Format de fichier non supporté. Utilisez JPEG, PNG, GIF ou WebP.');
      setFile(null);
      return;
    }

    if (selectedFile.size > maxSize) {
      setError('Le fichier est trop volumineux. Taille maximale: 5MB.');
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!file) {
      setError('Veuillez sélectionner une photo');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // CORRECTION : Attendre la complétion de l'upload
      const result = await ChambreService.uploadRoomPhoto(
        chambreId, 
        file, 
        { 
          legende: legende.trim(), 
          estPrincipale 
        }
      );

      console.log('Upload réussi:', result); // Debug
      
      setSuccess('Photo uploadée avec succès !');
      
      // Réinitialiser le formulaire
      setFile(null);
      setLegende('');
      setEstPrincipale(false);
      
      // Réinitialiser l'input file
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // CORRECTION : Attendre un peu avant d'appeler le callback
      setTimeout(() => {
        if (onUploadSuccess) {
          onUploadSuccess(result);
        }
      }, 500);

    } catch (err) {
      console.error('Erreur lors de l\'upload:', err);
      setError(err.message || 'Une erreur est survenue lors de l\'upload de la photo');
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile) {
      const inputEvent = {
        target: {
          files: [droppedFile]
        }
      };
      handleFileChange(inputEvent);
    }
  };

  const clearForm = () => {
    setFile(null);
    setLegende('');
    setEstPrincipale(false);
    setError('');
    setSuccess('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Ajouter une photo</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Zone de drag & drop */}
        <div 
          className={`border-2 border-dashed rounded-lg p-6 text-center transition duration-200 ${
            file 
              ? 'border-green-400 bg-green-50' 
              : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
          }`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input 
            ref={fileInputRef}
            type="file" 
            accept="image/jpeg, image/jpg, image/png, image/gif, image/webp"
            onChange={handleFileChange}
            className="hidden" 
            id="photo-upload"
          />
          
          <label htmlFor="photo-upload" className="cursor-pointer">
            <div className="flex flex-col items-center justify-center space-y-3">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              
              <div>
                <p className="text-sm text-gray-600">
                  {file ? 'Fichier sélectionné:' : 'Cliquez pour sélectionner ou glissez-déposez une image'}
                </p>
                {file && (
                  <p className="text-sm font-medium text-green-600 mt-1">
                    {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>
              
              <span className="text-xs text-gray-500">
                Formats supportés: JPEG, PNG, GIF, WebP (max. 5MB)
              </span>
            </div>
          </label>
        </div>

        {/* Légende */}
        <div>
          <label htmlFor="legende" className="block text-sm font-medium text-gray-700 mb-1">
            Légende (optionnelle)
          </label>
          <input 
            type="text" 
            id="legende"
            placeholder="Description de la photo..." 
            value={legende} 
            onChange={(e) => setLegende(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
          />
        </div>

        {/* Photo principale */}
        <div className="flex items-center space-x-3">
          <input 
            id="estPrincipale" 
            type="checkbox" 
            checked={estPrincipale} 
            onChange={(e) => setEstPrincipale(e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="estPrincipale" className="text-sm text-gray-700">
            Définir comme photo principale de la chambre
          </label>
        </div>

        {/* Messages d'état */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-green-700 text-sm">{success}</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between items-center pt-2">
          <button 
            type="button"
            onClick={clearForm}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition duration-200"
          >
            Annuler
          </button>
          
          <div className="flex space-x-3">
            <button 
              type="submit" 
              disabled={loading || !file}
              className={`px-6 py-2 rounded-lg font-medium transition duration-200 ${
                loading || !file
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Upload en cours...</span>
                </div>
              ) : (
                'Uploader la photo'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PhotoUpload;