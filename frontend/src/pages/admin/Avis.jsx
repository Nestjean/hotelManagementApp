import React, { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import avisAdminService from '../../services/avisAdminService';

/**
 * Composant de gestion des avis clients
 * Permet de modérer et consulter les avis
 */
const Avis = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all'); // all, en_attente, approuve, rejete
  const [expandedComments, setExpandedComments] = useState({});

  // Charger les avis au montage du composant et lors du changement de filtre
  useEffect(() => {
    loadReviews();
  }, [filter]);

  /**
   * Charge les avis depuis l'API avec filtrage
   */
  const loadReviews = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('🔄 Chargement des avis avec filtre:', filter);
      
      const result = await avisAdminService.getAvisByStatus(filter);
      
      if (result && result.data) {
        setReviews(result.data);
        console.log('✅ Avis chargés avec succès', { count: result.data.length });
      } else {
        throw new Error('Aucune donnée reçue du serveur');
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des avis:', error);
      setError(error.message || 'Erreur lors du chargement des avis');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Met à jour le statut d'un avis
   */
  const updateReviewStatus = async (id, status) => {
    try {
      setError('');
      setSuccess('');
      
      console.log('🔄 Mise à jour du statut de l\'avis', { id, status });
      
      await avisAdminService.updateAvisStatus(id, status);
      
      const statusInfo = avisAdminService.getStatusDisplay(status);
      setSuccess(`Avis ${statusInfo.text.toLowerCase()} avec succès`);
      
      // Recharger la liste
      await loadReviews();
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour:', error);
      setError(error.message || 'Erreur lors de la mise à jour de l\'avis');
    }
  };

  /**
   * Supprime un avis
   */
  const deleteReview = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet avis ? Cette action est irréversible.')) {
      return;
    }

    try {
      setError('');
      setSuccess('');
      
      console.log('🗑️ Suppression de l\'avis', { id });
      
      await avisAdminService.deleteAvis(id);
      
      setSuccess('Avis supprimé avec succès');
      
      // Recharger la liste
      await loadReviews();
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('❌ Erreur lors de la suppression:', error);
      setError(error.message || 'Erreur lors de la suppression de l\'avis');
    }
  };

  /**
   * Basculer l'affichage complet du commentaire
   */
  const toggleCommentExpansion = (id) => {
    setExpandedComments(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  /**
   * Retourne la couleur du badge selon le statut
   */
  const getStatusColor = (status) => {
    const statusInfo = avisAdminService.getStatusDisplay(status);
    return statusInfo.color;
  };

  /**
   * Retourne le texte du statut formaté
   */
  const getStatusText = (status) => {
    const statusInfo = avisAdminService.getStatusDisplay(status);
    return statusInfo.text;
  };

  /**
   * Formate la date pour l'affichage
   */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  /**
   * Tronque le commentaire si trop long
   */
  const truncateComment = (comment, maxLength = 100) => {
    if (!comment) return 'Aucun commentaire';
    if (comment.length <= maxLength) return comment;
    return comment.substring(0, maxLength) + '...';
  };

  /**
   * Vérifie si un commentaire doit être tronqué
   */
  const shouldTruncate = (comment, maxLength = 100) => {
    return comment && comment.length > maxLength;
  };

  /**
   * Retourne les classes CSS pour le badge de statut
   */
  const getStatusBadgeClass = (status) => {
    const colors = {
      'en_attente': 'bg-yellow-100 text-yellow-800',
      'approuve': 'bg-green-100 text-green-800',
      'rejete': 'bg-red-100 text-red-800'
    };
    return `inline-flex px-2 py-1 text-xs font-semibold rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Chargement des avis...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Avis</h1>
          <p className="text-gray-600 mt-1">
            {reviews.length} avi{reviews.length > 1 ? 's' : ''} 
            {filter !== 'all' && ` (${getStatusText(filter)})`}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={loadReviews}
            className="flex items-center px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            title="Actualiser les avis"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>
          
          <div className="flex space-x-2">
            <button
              className={`px-4 py-2 rounded transition ${
                filter === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setFilter('all')}
            >
              Tous
            </button>
            <button
              className={`px-4 py-2 rounded transition ${
                filter === 'en_attente' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setFilter('en_attente')}
            >
              En attente
            </button>
            <button
              className={`px-4 py-2 rounded transition ${
                filter === 'approuve' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setFilter('approuve')}
            >
              Approuvés
            </button>
            <button
              className={`px-4 py-2 rounded transition ${
                filter === 'rejete' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setFilter('rejete')}
            >
              Rejetés
            </button>
          </div>
        </div>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">{error}</div>}
      {success && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded">{success}</div>}

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hôtel</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Note</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Commentaire</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {reviews.map((review) => {
              const isExpanded = expandedComments[review.id];
              const shouldShowToggle = shouldTruncate(review.commentaire);
              
              return (
                <tr key={review.id}>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {review.client.nom} {review.client.prenom}
                    </div>
                    <div className="text-sm text-gray-500">{review.client.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{review.hotel.nom}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <span className="text-yellow-500 text-lg mr-2">
                        {avisAdminService.renderRatingStars(review.note)}
                      </span>
                      <span className="text-sm text-gray-600">({review.note}/5)</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="max-w-xs">
                      {!review.commentaire ? (
                        <span className="text-gray-400 italic">Aucun commentaire</span>
                      ) : (
                        <div>
                          <p className="text-sm text-gray-900">
                            {isExpanded 
                              ? review.commentaire 
                              : truncateComment(review.commentaire)
                            }
                          </p>
                          {shouldShowToggle && (
                            <button
                              onClick={() => toggleCommentExpansion(review.id)}
                              className="text-blue-600 hover:text-blue-800 text-xs mt-1 font-medium"
                            >
                              {isExpanded ? 'Voir moins' : 'Voir plus'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-500 whitespace-nowrap">
                      {formatDate(review.dateAvis)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={getStatusBadgeClass(review.statutModeration)}>
                      {getStatusText(review.statutModeration)}
                    </span>
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    {review.statutModeration === 'en_attente' && (
                      <>
                        <button
                          onClick={() => updateReviewStatus(review.id, 'approuve')}
                          className="text-green-600 hover:text-green-800 text-sm font-medium"
                        >
                          Approuver
                        </button>
                        <button
                          onClick={() => updateReviewStatus(review.id, 'rejete')}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Rejeter
                        </button>
                      </>
                    )}
                    {review.statutModeration === 'approuve' && (
                      <button
                        onClick={() => updateReviewStatus(review.id, 'rejete')}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Rejeter
                      </button>
                    )}
                    {review.statutModeration === 'rejete' && (
                      <button
                        onClick={() => updateReviewStatus(review.id, 'approuve')}
                        className="text-green-600 hover:text-green-800 text-sm font-medium"
                      >
                        Approuver
                      </button>
                    )}
                    <button 
                      onClick={() => deleteReview(review.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {reviews.length === 0 && (
          <div className="text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun avis</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filter !== 'all' 
                ? `Aucun avis avec le statut "${getStatusText(filter)}"`
                : 'Aucun avis trouvé dans la base de données'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Avis;