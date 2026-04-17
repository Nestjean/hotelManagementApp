// src/pages/public/ModifyReservationPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import reservationService from '../../services/reservationService';
import chambreService from '../../services/chambreService';
import authService from '../../services/authService';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ModifyReservationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { reservation, hotelId } = location.state || {};

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [room, setRoom] = useState(null);
  
  // Nouvel état pour suivre si les dates ont changé
  const [datesChanged, setDatesChanged] = useState(false);
  
  // Références pour éviter la vérification initiale
  const initialLoadRef = useRef(true);
  const initialDatesRef = useRef({
    dateArrivee: '',
    dateDepart: ''
  });

  const [formData, setFormData] = useState({
    dateArrivee: '',
    dateDepart: '',
    nombreAdultes: 1,
    nombreEnfants: 0
  });

  useEffect(() => {
    const initializePage = async () => {
      if (!reservation) {
        setError('Aucune réservation sélectionnée');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Charger les détails de la chambre
        const roomDetails = await chambreService.getPublicRoomById(
          hotelId || '9', 
          reservation.chambre.id
        );
        setRoom(roomDetails);

        // Pré-remplir le formulaire avec les données actuelles
        const initialData = {
          dateArrivee: reservation.dates.arrivee,
          dateDepart: reservation.dates.depart,
          nombreAdultes: reservation.details.adultes,
          nombreEnfants: reservation.details.enfants
        };
        
        setFormData(initialData);
        
        // Sauvegarder les dates initiales pour comparaison
        initialDatesRef.current = {
          dateArrivee: reservation.dates.arrivee,
          dateDepart: reservation.dates.depart
        };

        setLoading(false);
      } catch (err) {
        console.error('Erreur initialisation page:', err);
        setError('Erreur lors du chargement des données');
        setLoading(false);
      }
    };

    initializePage();
  }, [reservation, hotelId]);

  // Vérifier si les dates ont changé
  useEffect(() => {
    const hasDatesChanged = 
      formData.dateArrivee !== initialDatesRef.current.dateArrivee ||
      formData.dateDepart !== initialDatesRef.current.dateDepart;
    
    setDatesChanged(hasDatesChanged);
  }, [formData.dateArrivee, formData.dateDepart]);

  // Vérifier la disponibilité quand les dates changent
  useEffect(() => {
    const checkAvailability = async () => {
      // Ne pas vérifier la disponibilité lors du chargement initial
      if (initialLoadRef.current) {
        initialLoadRef.current = false;
        return;
      }

      // Ne vérifier la disponibilité que si les deux dates sont sélectionnées
      if (formData.dateArrivee && formData.dateDepart && room?.id) {
        try {
          // Vérifier si les dates ont changé par rapport à la réservation originale
          const isSameDates = 
            formData.dateArrivee === initialDatesRef.current.dateArrivee &&
            formData.dateDepart === initialDatesRef.current.dateDepart;
          
          // Si ce sont les mêmes dates que la réservation originale, 
          // on considère que la chambre est disponible
          if (isSameDates) {
            setAvailability({ 
              disponible: true, 
              success: true,
              message: 'Dates originales de la réservation'
            });
            setAvailabilityChecked(true);
            return;
          }

          // Pour les nouvelles dates, vérifier la disponibilité
          const result = await reservationService.checkChambreAvailability(
            room.id,
            formData.dateArrivee,
            formData.dateDepart,
            reservation.id // Exclure la réservation actuelle
          );
          
          setAvailability(result);
          setAvailabilityChecked(true);
        } catch (err) {
          console.error('Erreur vérification disponibilité:', err);
          setAvailability({ 
            disponible: false, 
            error: 'Erreur de vérification de disponibilité' 
          });
          setAvailabilityChecked(true);
        }
      } else {
        // Réinitialiser l'état de disponibilité si les dates ne sont pas complètes
        setAvailability(null);
        setAvailabilityChecked(false);
      }
    };

    const timeoutId = setTimeout(checkAvailability, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.dateArrivee, formData.dateDepart, room, reservation?.id]);

  const handleInputChange = (field, value) => {
    if (field === 'nombreAdultes' || field === 'nombreEnfants') {
      value = parseInt(value) || 0;
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      setError(null);
      setSuccess(null);

      // Validation
      if (!formData.dateArrivee || !formData.dateDepart) {
        setError('Les dates sont obligatoires');
        setSubmitting(false);
        return;
      }

      // Vérifier si les dates ont changé
      const hasDatesChanged = 
        formData.dateArrivee !== initialDatesRef.current.dateArrivee ||
        formData.dateDepart !== initialDatesRef.current.dateDepart;
      
      // Si les dates ont changé, vérifier la disponibilité
      if (hasDatesChanged) {
        if (!availabilityChecked) {
          setError('Veuillez vérifier la disponibilité');
          setSubmitting(false);
          return;
        }

        if (!availability?.disponible) {
          setError('La chambre n\'est pas disponible pour les nouvelles dates');
          setSubmitting(false);
          return;
        }
      }

      // Préparer les données de mise à jour
      const updateData = {
        dateArrivee: formData.dateArrivee,
        dateDepart: formData.dateDepart,
        nombreAdultes: formData.nombreAdultes,
        nombreEnfants: formData.nombreEnfants,
        chambreId: room.id
      };

      // Mettre à jour la réservation
      const result = await reservationService.updateReservation(reservation.id, updateData);

      setSuccess('Réservation modifiée avec succès');
      
      // Rediriger vers la page des réservations après un délai
      setTimeout(() => {
        navigate('/my-reservations');
      }, 2000);

    } catch (err) {
      console.error('Erreur modification réservation:', err);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/my-reservations');
  };

  const getAvailabilityMessage = () => {
    // Si les dates n'ont pas été modifiées, afficher un message neutre
    if (!datesChanged) {
      return { 
        message: 'Sélectionnez de nouvelles dates pour vérifier la disponibilité', 
        type: 'info' 
      };
    }
    
    if (!availabilityChecked) {
      return { 
        message: 'Vérification de disponibilité en cours...', 
        type: 'info' 
      };
    }
    
    if (availability?.disponible) {
      return { 
        message: 'Chambre disponible pour ces dates', 
        type: 'success' 
      };
    } else {
      return { 
        message: 'Chambre non disponible pour ces dates', 
        type: 'error' 
      };
    }
  };

  const calculateTotal = () => {
    if (!room || !formData.dateArrivee || !formData.dateDepart) return 0;
    
    try {
      const total = reservationService.calculateTotalPrice(
        room.prix_base || 0,
        formData.dateArrivee,
        formData.dateDepart
      );
      return isNaN(total) ? 0 : total;
    } catch (error) {
      console.error('Erreur calcul prix total:', error);
      return 0;
    }
  };

  const getNights = () => {
    if (!formData.dateArrivee || !formData.dateDepart) return 0;
    
    try {
      const arrivee = new Date(formData.dateArrivee);
      const depart = new Date(formData.dateDepart);
      const nights = Math.ceil((depart - arrivee) / (1000 * 60 * 60 * 24));
      return isNaN(nights) ? 0 : nights;
    } catch (error) {
      console.error('Erreur calcul nuits:', error);
      return 0;
    }
  };

  const formatPrice = (price) => {
    const numericPrice = isNaN(price) ? 0 : price;
    return numericPrice.toLocaleString() + ' Ar';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-6">
          <div className="flex justify-center py-20">
            <LoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Réservation non trouvée</h1>
          <p className="text-gray-600 mb-6">
            Nous n'avons pas pu trouver les informations de la réservation.
          </p>
          <button 
            onClick={() => navigate('/my-reservations')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg"
          >
            Retour à mes réservations
          </button>
        </div>
      </div>
    );
  }

  const nights = getNights();
  const totalPrice = calculateTotal();
  const prixBase = room?.prix_base || 0;
  const availabilityInfo = getAvailabilityMessage();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* En-tête */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Modifier la réservation
            </h1>
            <p className="text-xl text-gray-600">
              Ajustez les détails de votre séjour
            </p>
          </motion.div>

          {/* Messages d'alerte */}
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
            >
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-800">{error}</p>
              </div>
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6"
            >
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-green-800">{success}</p>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulaire de modification */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  Modifier les détails
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nouvelle date d'arrivée *
                      </label>
                      <input
                        type="date"
                        value={formData.dateArrivee}
                        onChange={(e) => handleInputChange('dateArrivee', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nouvelle date de départ *
                      </label>
                      <input
                        type="date"
                        value={formData.dateDepart}
                        onChange={(e) => handleInputChange('dateDepart', e.target.value)}
                        min={formData.dateArrivee || new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  {/* Indicateur de disponibilité */}
                  <div className={`p-4 rounded-lg ${
                    availabilityInfo.type === 'success' 
                      ? 'bg-green-50 border border-green-200' 
                      : availabilityInfo.type === 'error'
                      ? 'bg-red-50 border border-red-200'
                      : 'bg-blue-50 border border-blue-200'
                  }`}>
                    <div className="flex items-center">
                      <svg className={`w-5 h-5 mr-2 ${
                        availabilityInfo.type === 'success' 
                          ? 'text-green-600' 
                          : availabilityInfo.type === 'error'
                          ? 'text-red-600'
                          : 'text-blue-600'
                      }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {availabilityInfo.type === 'success' ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        ) : availabilityInfo.type === 'error' ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        )}
                      </svg>
                      <span className={
                        availabilityInfo.type === 'success' 
                          ? 'text-green-800' 
                          : availabilityInfo.type === 'error'
                          ? 'text-red-800'
                          : 'text-blue-800'
                      }>
                        {availabilityInfo.message}
                      </span>
                    </div>
                    {!datesChanged && (
                      <p className="text-sm text-gray-600 mt-2 ml-7">
                        
                      </p>
                    )}
                  </div>

                  {/* Nombre de personnes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre d'adultes *
                      </label>
                      <select
                        value={formData.nombreAdultes}
                        onChange={(e) => handleInputChange('nombreAdultes', parseInt(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {[1, 2, 3, 4].map(num => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? 'adulte' : 'adultes'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre d'enfants
                      </label>
                      <select
                        value={formData.nombreEnfants}
                        onChange={(e) => handleInputChange('nombreEnfants', parseInt(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {[0, 1, 2, 3, 4].map(num => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? 'enfant' : 'enfants'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Boutons d'action */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold transition duration-200"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || (datesChanged && availabilityChecked && !availability?.disponible)}
                      className={`flex-1 py-3 px-6 rounded-lg font-semibold text-lg transition duration-200 ${
                        submitting || (datesChanged && availabilityChecked && !availability?.disponible)
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 transform hover:scale-105'
                      } text-white`}
                    >
                      {submitting ? (
                        <div className="flex items-center justify-center">
                          <LoadingSpinner size="small" />
                          <span className="ml-2">Modification en cours...</span>
                        </div>
                      ) : (
                        'Confirmer les modifications'
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>

            {/* Récapitulatif */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl shadow-lg p-6 sticky top-6"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  Récapitulatif
                </h2>

                {/* Chambre */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">Votre chambre</h3>
                  <div className="flex items-center space-x-4">
                    <img
                      src={room?.image_principale || room?.image}
                      alt={room?.type_chambre || room?.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-semibold text-gray-800">
                        {chambreService.getRoomTypeLabel(room?.type_chambre) || room?.name}
                      </p>
                      <p className="text-sm text-gray-600">Chambre {room?.numero || 'N/A'}</p>
                      <p className="text-sm text-gray-600">{room?.capacite || 2} personnes max</p>
                    </div>
                  </div>
                </div>

                {/* Dates */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">Votre séjour</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Arrivée</span>
                      <span className="font-semibold">
                        {formData.dateArrivee || 'Non sélectionnée'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Départ</span>
                      <span className="font-semibold">
                        {formData.dateDepart || 'Non sélectionnée'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Nuits</span>
                      <span className="font-semibold">{nights}</span>
                    </div>
                    {datesChanged && (
                      <div className="flex justify-between border-t border-gray-200 pt-2">
                        <span className="text-xs text-amber-600">
                          ⚠️ Dates modifiées
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Personnes */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">Voyageurs</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Adultes</span>
                      <span className="font-semibold">{formData.nombreAdultes}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Enfants</span>
                      <span className="font-semibold">{formData.nombreEnfants}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-2">
                      <span className="text-gray-600 font-semibold">Total</span>
                      <span className="font-semibold">
                        {formData.nombreAdultes + formData.nombreEnfants} personne{(formData.nombreAdultes + formData.nombreEnfants) > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Prix */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {nights} nuit{nights > 1 ? 's' : ''} × {formatPrice(prixBase)}
                      </span>
                      <span className="font-semibold">{formatPrice(prixBase * nights)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                      <span>Total</span>
                      <span className="text-blue-600">{formatPrice(totalPrice)}</span>
                    </div>
                    <p className="text-sm text-gray-500 text-center mt-2">
                      Taxes et frais inclus
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}