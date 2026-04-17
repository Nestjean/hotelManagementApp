// src/pages/public/BookingPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import reservationService from '../../services/reservationService';
import chambreService from '../../services/chambreService';
import paiementService from '../../services/paiementService';
import authService from '../../services/authService';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function BookingPage() {
  const { hotelId, roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Références pour les timeouts
  const availabilityTimeoutRef = useRef(null);
  const checkTimeoutRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const [room, setRoom] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [user, setUser] = useState(null);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [reservationCreated, setReservationCreated] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  
  // État pour le modal de connexion
  const [showLoginModal, setShowLoginModal] = useState(false);

  // État pour suivre la session en cours
  const [currentSessionId, setCurrentSessionId] = useState(null);

  // Données du formulaire
  const [formData, setFormData] = useState({
    email: '',
    dateArrivee: '',
    dateDepart: '',
    nombreAdultes: 1,
    nombreEnfants: 0
  });

  const navigationState = location.state || {};

  // Nettoyer les timeouts
  const clearTimeouts = useCallback(() => {
    if (availabilityTimeoutRef.current) {
      clearTimeout(availabilityTimeoutRef.current);
      availabilityTimeoutRef.current = null;
    }
    if (checkTimeoutRef.current) {
      clearTimeout(checkTimeoutRef.current);
      checkTimeoutRef.current = null;
    }
  }, []);

  // Effet pour nettoyer les timeouts
  useEffect(() => {
    return () => {
      clearTimeouts();
    };
  }, [clearTimeouts]);

  // Fonction pour gérer le retour en arrière
  const handleBack = async () => {
    // Nettoyer toute réservation en attente
    if (reservationCreated) {
      await cleanupAbandonedReservation(reservationCreated.id);
    }
    
    navigate(-1);
  };

  // Fonction pour annuler une réservation créée mais abandonnée
  const cleanupAbandonedReservation = useCallback(async (reservationId) => {
    if (!reservationId) return true;
    
    try {
      console.log('🧹 Nettoyage réservation abandonnée:', reservationId);
      
      // Vérifier d'abord si la réservation peut être annulée
      const canCancel = await reservationService.canCancelReservationImmediately(reservationId);
      
      if (!canCancel.canCancel) {
        console.log('⚠️ Réservation non annulable:', canCancel.reason || canCancel.status);
        
        // Si la réservation est déjà annulée ou n'existe plus, c'est OK
        if (canCancel.reason === 'Réservation non trouvée' || 
          canCancel.status === 'annulee' || 
          canCancel.status === 'cancelled') {
          console.log('✅ Réservation déjà nettoyée');
          return true;
        }
        
        return false;
      }
      
      // Annuler la réservation
      const result = await reservationService.cancelNewReservation(reservationId);
      
      if (result.success) {
        console.log('✅ Réservation nettoyée avec succès');
        setReservationCreated(null);
        return true;
      } else {
        console.warn('⚠️ Nettoyage partiellement réussi:', result.message || result.error);
        // Même si l'annulation a échoué, on considère que c'est traité
        // pour ne pas bloquer l'utilisateur
        return true;
      }
    } catch (err) {
      console.warn('⚠️ Impossible de nettoyer la réservation abandonnée:', err);
      // Ne pas bloquer le flux en cas d'erreur d'annulation
      return true;
    }
  }, []);

  // Fonction pour réinitialiser l'état de réservation
  const resetReservationState = useCallback(async () => {
    // Nettoyer la réservation si elle existe
    if (reservationCreated) {
      await cleanupAbandonedReservation(reservationCreated.id);
    }
    
    setReservationCreated(null);
    setShowPaymentOptions(false);
    setShowPaymentModal(false);
    setSelectedPaymentMethod('');
    setProcessingPayment(false);
  }, [reservationCreated, cleanupAbandonedReservation]);

  // Fonction pour gérer l'annulation des options de paiement
  const handleCancelPaymentOptions = async () => {
    setShowPaymentOptions(false);
    setSubmitting(false);
  };

  // Fonction pour gérer l'annulation du modal de paiement
  const handleCancelPaymentModal = async () => {
    setShowPaymentModal(false);
    setSelectedPaymentMethod('');
    setSubmitting(false);
  };

  // Effet pour gérer les événements du navigateur
  useEffect(() => {
    const handleBeforeUnload = async (event) => {
      // Nettoyer les réservations en attente avant de quitter
      if (reservationCreated) {
        console.log('🚪 Nettoyage réservation avant fermeture...');
        await cleanupAbandonedReservation(reservationCreated.id);
      }
    };

    const handlePopState = async () => {
      // Nettoyer les réservations en attente lors du retour en arrière
      if (reservationCreated) {
        console.log('🔙 Nettoyage réservation lors du retour en arrière...');
        await cleanupAbandonedReservation(reservationCreated.id);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [reservationCreated, cleanupAbandonedReservation]);

  // Effet pour initialiser la page
  useEffect(() => {
    const initializePage = async () => {
      try {
        setLoading(true);
        setError(null);
        setCurrentSessionId(reservationService.getSessionId());
        
        console.log('🏁 Initialisation BookingPage avec:', {
          hotelId,
          roomId,
          navigationState,
          sessionId: currentSessionId
        });

        const currentUser = authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setFormData(prev => ({
            ...prev,
            email: currentUser.email
          }));
        }

        if (navigationState.room) {
          console.log('✅ Utilisation chambre depuis state:', navigationState.room);
          setRoom(navigationState.room);
        } else if (roomId && hotelId) {
          console.log('🔄 Chargement chambre depuis API:', { hotelId, roomId });
          try {
            const roomDetails = await chambreService.getPublicRoomById(hotelId, roomId);
            console.log('✅ Chambre chargée depuis API:', roomDetails);
            
            const transformedRoom = {
              ...roomDetails,
              prix_base: roomDetails.prix_base || roomDetails.price || 0
            };
            setRoom(transformedRoom);
          } catch (apiError) {
            console.error('❌ Erreur chargement chambre API:', apiError);
            setError('Erreur lors du chargement de la chambre');
          }
        } else {
          console.error('❌ Paramètres manquants:', { hotelId, roomId });
          setError('Informations de réservation incomplètes');
        }

        let searchData = {};
        
        if (navigationState.searchData) {
          searchData = navigationState.searchData;
          console.log('📊 Utilisation searchData depuis navigation:', searchData);
        } else {
          try {
            const savedData = localStorage.getItem('searchData');
            if (savedData) {
              searchData = JSON.parse(savedData);
              console.log('📊 Utilisation searchData depuis localStorage:', searchData);
            }
          } catch (err) {
            console.error('❌ Erreur parsing localStorage searchData:', err);
          }
        }

        setFormData(prev => ({
          ...prev,
          dateArrivee: searchData.dateArrivee || '',
          dateDepart: searchData.dateDepart || '',
          nombreAdultes: parseInt(searchData.nombreAdultes) || 1,
          nombreEnfants: parseInt(searchData.nombreEnfants) || 0
        }));

        setLoading(false);
      } catch (err) {
        console.error('Erreur initialisation page:', err);
        setError('Erreur lors du chargement des données');
        setLoading(false);
      }
    };

    initializePage();
  }, [hotelId, roomId, navigationState]);

  // Effet pour vérifier la disponibilité (optimisé avec debounce)
  useEffect(() => {
    const checkAvailability = async () => {
      if (formData.dateArrivee && formData.dateDepart && room?.id && hotelId) {
        try {
          console.log('🔍 Vérification disponibilité:', {
            hotelId,
            roomId: room.id,
            dateArrivee: formData.dateArrivee,
            dateDepart: formData.dateDepart,
            sessionId: currentSessionId
          });
          
          const result = await reservationService.checkChambreAvailability(
            room.id,
            formData.dateArrivee, 
            formData.dateDepart
          );
          
          console.log('📊 Résultat disponibilité reçu:', result);
          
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
        setAvailability(null);
        setAvailabilityChecked(false);
      }
    };

    // Clear previous timeout
    clearTimeouts();
    
    // Set new timeout with debounce
    availabilityTimeoutRef.current = setTimeout(checkAvailability, 500);
    
    return () => {
      if (availabilityTimeoutRef.current) {
        clearTimeout(availabilityTimeoutRef.current);
      }
    };
  }, [formData.dateArrivee, formData.dateDepart, hotelId, room, clearTimeouts]);

  // Gestionnaire de changement de champ
  const handleInputChange = (field, value) => {
    if (field === 'nombreAdultes' || field === 'nombreEnfants') {
      value = parseInt(value) || 0;
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Fonction pour gérer la connexion
  const handleLogin = () => {
    setShowLoginModal(false);
    navigate('/client/login', { 
      state: { 
        returnTo: location.pathname,
        formData: formData 
      } 
    });
  };

  // Fonction pour créer une réservation sans paiement
  const handleCreateReservationWithoutPayment = async () => {
    try {
      setSubmitting(true);
      setError(null);

      if (!room || !room.id) {
        setError('Erreur: Informations de chambre manquantes');
        setSubmitting(false);
        return;
      }

      if (!hotelId) {
        setError('Erreur: Hôtel non spécifié');
        setSubmitting(false);
        return;
      }

      if (!formData.email && !user?.email) {
        setError('L\'email est requis');
        setSubmitting(false);
        return;
      }

      const validationData = {
        ...formData,
        chambreId: room.id,
        emailClient: user?.email || formData.email
      };

      console.log('📋 Données de validation:', validationData);

      const validationErrors = reservationService.validateReservationData(validationData);

      if (validationErrors.length > 0) {
        setError(validationErrors.join(', '));
        setSubmitting(false);
        return;
      }

      if (!availabilityChecked) {
        setError('Veuillez vérifier la disponibilité en sélectionnant des dates');
        setSubmitting(false);
        return;
      }

      if (availability?.disponible === false) {
        setError('La chambre n\'est plus disponible pour les dates sélectionnées');
        setSubmitting(false);
        return;
      }

      // Double vérification de disponibilité avant création
      const finalCheck = await reservationService.quickAvailabilityCheck(
        room.id,
        formData.dateArrivee,
        formData.dateDepart
      );

      if (!finalCheck) {
        setError('La chambre n\'est plus disponible. Veuillez actualiser la page.');
        setSubmitting(false);
        return;
      }

      const reservationData = reservationService.formatReservationData(formData, room, user);
      reservationData.sessionId = currentSessionId;
      
      console.log('📤 Création réservation avec données:', reservationData);

      const result = await reservationService.createReservation(reservationData);

      if (result.success) {
        setReservationCreated(result.data);
        localStorage.removeItem('searchData');
        
        navigate('/reservation-confirmation', { 
          state: { 
            reservation: result.data,
            paiement: null,
            showPaymentButton: true,
            sessionId: currentSessionId
          } 
        });
      } else {
        throw new Error(result.error || 'Échec de la création de réservation');
      }

    } catch (err) {
      console.error('Erreur création réservation:', err);
      
      // Messages d'erreur spécifiques
      let errorMessage = err.message;
      if (err.message && err.message.includes("Chambre ou client non trouvé")) {
        errorMessage = "Une erreur est survenue lors de la création de la réservation. Veuillez réessayer.";
      } else if (err.message && err.message.includes("La chambre n'est plus disponible")) {
        errorMessage = "La chambre n'est plus disponible. Veuillez actualiser la page.";
      }
      
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Fonction principale pour vérifier les informations et montrer les options de paiement
  const handleCheckReservation = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      setError(null);
      setSuccess(null);

      // Validation : si l'utilisateur n'est pas connecté ET qu'il a saisi un email manuellement
      if (!user && formData.email) {
        setShowLoginModal(true);
        setSubmitting(false);
        return;
      }

      if (!room || !room.id) {
        setError('Erreur: Informations de chambre manquantes');
        setSubmitting(false);
        return;
      }

      if (!hotelId) {
        setError('Erreur: Hôtel non spécifié');
        setSubmitting(false);
        return;
      }

      if (!formData.email && !user?.email) {
        setError('L\'email est requis');
        setSubmitting(false);
        return;
      }

      const validationData = {
        ...formData,
        chambreId: room.id,
        emailClient: user?.email || formData.email
      };

      console.log('📋 Données de validation:', validationData);

      const validationErrors = reservationService.validateReservationData(validationData);

      if (validationErrors.length > 0) {
        setError(validationErrors.join(', '));
        setSubmitting(false);
        return;
      }

      if (!availabilityChecked) {
        setError('Veuillez vérifier la disponibilité en sélectionnant des dates');
        setSubmitting(false);
        return;
      }

      if (availability?.disponible === false) {
        setError('La chambre n\'est plus disponible pour les dates sélectionnées');
        setSubmitting(false);
        return;
      }

      // Double vérification de disponibilité avant création
      const finalCheck = await reservationService.quickAvailabilityCheck(
        room.id,
        formData.dateArrivee,
        formData.dateDepart
      );

      if (!finalCheck) {
        setError('La chambre n\'est plus disponible. Veuillez actualiser la page.');
        setSubmitting(false);
        return;
      }

      // Montrer les options de paiement
      setShowPaymentOptions(true);

    } catch (err) {
      console.error('Erreur vérification réservation:', err);
      
      // Messages d'erreur spécifiques
      let errorMessage = err.message;
      if (err.message && err.message.includes("Chambre ou client non trouvé")) {
        errorMessage = "Une erreur est survenue lors de la vérification. Veuillez réessayer.";
      } else if (err.message && err.message.includes("La chambre n'est plus disponible")) {
        errorMessage = "La chambre n'est plus disponible. Veuillez actualiser la page.";
      }
      
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Fonction pour créer une réservation avec paiement
  const handleCreateReservationWithPayment = async () => {
    try {
      setSubmitting(true);
      setError(null);

      if (!room || !room.id) {
        setError('Erreur: Informations de chambre manquantes');
        setSubmitting(false);
        return;
      }

      if (!hotelId) {
        setError('Erreur: Hôtel non spécifié');
        setSubmitting(false);
        return;
      }

      const reservationData = reservationService.formatReservationData(formData, room, user);
      reservationData.sessionId = currentSessionId;
      
      console.log('📤 Création réservation avec paiement:', reservationData);

      const result = await reservationService.createReservation(reservationData);

      if (result.success) {
        setReservationCreated(result.data);
        setShowPaymentOptions(false);
        setShowPaymentModal(true);
      } else {
        throw new Error(result.error || 'Échec de la création de réservation');
      }

    } catch (err) {
      console.error('Erreur création réservation avec paiement:', err);
      setError(err.message);
      setSubmitting(false);
    }
  };

  // Gestionnaire de paiement
  const handlePayment = async () => {
    if (!selectedPaymentMethod) {
      setError('Veuillez sélectionner un mode de paiement');
      return;
    }

    try {
      setProcessingPayment(true);
      setError(null);

      console.log('💳 Début du processus de paiement:', {
        reservation: reservationCreated,
        modePaiement: selectedPaymentMethod,
        sessionId: currentSessionId
      });

      const paiementData = paiementService.formatPaiementData(
        formData, 
        reservationCreated, 
        selectedPaymentMethod
      );

      const validationErrors = paiementService.validatePaiementData(paiementData);
      if (validationErrors.length > 0) {
        setError(validationErrors.join(', '));
        setProcessingPayment(false);
        return;
      }

      console.log('🔄 Simulation du paiement en cours...');
      
      const result = await paiementService.simulerPaiement(
        paiementData.reservationId,
        paiementData.montant,
        paiementData.modePaiement
      );

      console.log('✅ Résultat paiement:', result);

      if (result.success) {
        localStorage.removeItem('searchData');
        
        // Rediriger vers la confirmation avec les données de paiement
        navigate('/reservation-confirmation', { 
          state: { 
            reservation: reservationCreated,
            paiement: result.data.paiement,
            isPaid: true,
            sessionId: currentSessionId
          } 
        });
      } else {
        setError('Le paiement a échoué. Veuillez réessayer avec un autre moyen de paiement.');
      }

    } catch (err) {
      console.error('❌ Erreur lors du paiement:', err);
      setError(err.message);
      
      // Nettoyer la réservation si le paiement échoue
      if (reservationCreated) {
        await cleanupAbandonedReservation(reservationCreated.id);
      }
      
      setReservationCreated(null);
    } finally {
      setProcessingPayment(false);
    }
  };

  // Fonction pour gérer le choix de l'option de paiement
  const handlePaymentChoice = async (choice) => {
    if (choice === 'pay_now') {
      // Créer la réservation puis montrer le modal de paiement
      await handleCreateReservationWithPayment();
    } else if (choice === 'pay_later') {
      // Créer la réservation sans paiement et rediriger
      await handleCreateReservationWithoutPayment();
      setShowPaymentOptions(false);
    }
  };

  // Calcul du prix total
  const calculateTotal = () => {
    if (!room || !formData.dateArrivee || !formData.dateDepart) {
      return room?.prix_base || room?.price || 0;
    }
    
    try {
      const prixBase = room.prix_base || room.price || 0;
      const total = reservationService.calculateTotalPrice(
        prixBase,
        formData.dateArrivee,
        formData.dateDepart
      );
      return isNaN(total) ? prixBase : total;
    } catch (error) {
      console.error('Erreur calcul prix total:', error);
      return room?.prix_base || room?.price || 0;
    }
  };

  // Calcul du nombre de nuits
  const getNights = () => {
    if (!formData.dateArrivee || !formData.dateDepart) return 1;
    
    try {
      const arrivee = new Date(formData.dateArrivee);
      const depart = new Date(formData.dateDepart);
      
      if (isNaN(arrivee.getTime()) || isNaN(depart.getTime())) {
        return 1;
      }
      
      const nights = Math.ceil((depart - arrivee) / (1000 * 60 * 60 * 24));
      return isNaN(nights) || nights <= 0 ? 1 : nights;
    } catch (error) {
      console.error('Erreur calcul nuits:', error);
      return 1;
    }
  };

  // Message de disponibilité
  const getAvailabilityMessage = () => {
    if (!availabilityChecked) {
      return { message: 'Sélectionnez des dates pour vérifier la disponibilité', type: 'info' };
    }
    
    if (availability?.disponible) {
      return { message: 'Chambre disponible pour ces dates', type: 'success' };
    } else {
      return { message: 'Chambre non disponible pour ces dates', type: 'error' };
    }
  };

  const availabilityInfo = getAvailabilityMessage();

  // Formatage du prix
  const formatPrice = (price) => {
    const numericPrice = isNaN(price) ? 0 : price;
    return numericPrice.toLocaleString() + ' Ar';
  };

  // Obtention du prix de base
  const getPrixBase = () => {
    return room?.prix_base || room?.price || 0;
  };

  // Méthodes de paiement disponibles
  const paymentMethods = [
    { id: 'carte_credit', name: 'Carte de crédit', icon: '💳', description: 'Paiement sécurisé par carte' },
    { id: 'mobile_money', name: 'Mobile Money', icon: '📱', description: 'Orange Money, Airtel Money, etc.' },
    { id: 'virement', name: 'Virement bancaire', icon: '🏦', description: 'Virement vers notre compte' },
    { id: 'especes', name: 'Espèces', icon: '💵', description: 'Paiement à l\'arrivée' }
  ];

  // Écran de chargement
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <LoadingSpinner />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 text-gray-600 font-medium"
          >
            Chargement de votre réservation...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  // Écran si chambre non trouvée
  if (!room) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="container mx-auto px-6 text-center"
        >
          <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-md mx-auto">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.6 }}
              className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Chambre introuvable</h1>
            <p className="text-gray-600 mb-8">
              Nous n'avons pas pu trouver les informations de la chambre sélectionnée.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(-1)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
            >
              Retour à la recherche
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  const nights = getNights();
  const totalPrice = calculateTotal();
  const prixBase = getPrixBase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          {/* Bouton Retour */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleBack}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Retour à la recherche
            </motion.button>
          </motion.div>

          {/* En-tête avec animation */}
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="inline-block mb-4"
            >
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                Étape finale
              </div>
            </motion.div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Finalisez votre réservation
            </h1>
            <p className="text-xl text-gray-600">
              Plus que quelques détails pour confirmer votre séjour de rêve
            </p>
          </motion.div>

          {/* Messages d'alerte animés */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className="max-w-4xl mx-auto mb-6"
              >
                <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-xl p-5 shadow-lg">
                  <div className="flex items-start">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 0.5 }}
                    >
                      <svg className="w-6 h-6 text-red-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </motion.div>
                    <div>
                      <h3 className="font-semibold text-red-800 mb-1">Une erreur est survenue</h3>
                      <p className="text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulaire de réservation */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
                <div className="flex items-center mb-8">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-4"
                  >
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </motion.div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-800">Vos informations</h2>
                    <p className="text-gray-500">Complétez vos coordonnées</p>
                  </div>
                </div>

                <form onSubmit={handleCheckReservation} className="space-y-6">
                  {/* Champ email */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Adresse email *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="votre@email.com"
                        required
                        disabled={!!user}
                      />
                    </div>
                    {user && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-sm text-blue-600 mt-2 flex items-center"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Connecté en tant que {user.email}
                      </motion.p>
                    )}
                  </motion.div>

                  {/* Champs de date */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Date d'arrivée *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <input
                          type="date"
                          value={formData.dateArrivee}
                          onChange={(e) => handleInputChange('dateArrivee', e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Date de départ *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <input
                          type="date"
                          value={formData.dateDepart}
                          onChange={(e) => handleInputChange('dateDepart', e.target.value)}
                          min={formData.dateArrivee || new Date().toISOString().split('T')[0]}
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                  </motion.div>

                  {/* Indicateur de disponibilité */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={availabilityInfo.type}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`p-5 rounded-xl ${
                        availabilityInfo.type === 'success' 
                          ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200' 
                          : availabilityInfo.type === 'error'
                          ? 'bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200'
                          : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200'
                      }`}
                    >
                      <div className="flex items-center">
                        <motion.div
                          animate={{ 
                            scale: availabilityInfo.type === 'success' ? [1, 1.2, 1] : 1,
                            rotate: availabilityInfo.type === 'error' ? [0, 10, -10, 0] : 0
                          }}
                          transition={{ duration: 0.5 }}
                        >
                          <svg className={`w-6 h-6 mr-3 ${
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
                        </motion.div>
                        <span className={`font-semibold ${
                          availabilityInfo.type === 'success' 
                            ? 'text-green-800' 
                            : availabilityInfo.type === 'error'
                            ? 'text-red-800'
                            : 'text-blue-800'
                        }`}>
                          {availabilityInfo.message}
                        </span>
                      </div>
                      {availability?.error && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="text-sm text-red-600 mt-2 ml-9"
                        >
                          {availability.error}
                        </motion.p>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Nombre de personnes */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Nombre d'adultes *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                        <select
                          value={formData.nombreAdultes}
                          onChange={(e) => handleInputChange('nombreAdultes', parseInt(e.target.value))}
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none bg-white"
                        >
                          {[1, 2, 3, 4].map(num => (
                            <option key={num} value={num}>
                              {num} {num === 1 ? 'adulte' : 'adultes'}
                            </option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Nombre d'enfants
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <select
                          value={formData.nombreEnfants}
                          onChange={(e) => handleInputChange('nombreEnfants', parseInt(e.target.value))}
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none bg-white"
                        >
                          {[0, 1, 2, 3, 4].map(num => (
                            <option key={num} value={num}>
                              {num} {num === 1 ? 'enfant' : 'enfants'}
                            </option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Bouton de soumission */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <motion.button
                      type="submit"
                      disabled={submitting || (availabilityChecked && !availability?.disponible)}
                      whileHover={{ scale: submitting || (availabilityChecked && !availability?.disponible) ? 1 : 1.02 }}
                      whileTap={{ scale: submitting || (availabilityChecked && !availability?.disponible) ? 1 : 0.98 }}
                      className={`w-full py-5 px-6 rounded-xl font-bold text-lg transition-all duration-300 ${
                        submitting || (availabilityChecked && !availability?.disponible)
                          ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                      }`}
                    >
                      {submitting ? (
                        <div className="flex items-center justify-center">
                          <LoadingSpinner size="small" />
                          <span className="ml-3">Vérification en cours...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Confirmer ma réservation
                        </div>
                      )}
                    </motion.button>
                  </motion.div>
                </form>
              </div>
            </motion.div>

            {/* Récapitulatif */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-3xl shadow-2xl p-8 sticky top-6 border border-gray-100">
                <div className="flex items-center mb-6">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mr-4"
                  >
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </motion.div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Récapitulatif</h2>
                    <p className="text-sm text-gray-500">Détails de votre séjour</p>
                  </div>
                </div>

                {/* Informations de la chambre */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mb-6"
                >
                  <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Votre chambre
                  </h3>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center space-x-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl"
                  >
                    <div className="relative">
                      <img
                        src={room.image_principale || room.images?.[0] || room.image}
                        alt={room.type_chambre || room.name}
                        className="w-20 h-20 object-cover rounded-lg shadow-md"
                      />
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800">
                        {chambreService.getRoomTypeLabel(room.type_chambre) || room.name}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center mt-1">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {room.capacite || room.capacity || 2} personnes max
                      </p>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Informations des dates */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mb-6"
                >
                  <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Votre séjour
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-purple-50 rounded-lg">
                      <span className="text-gray-600 font-medium">Arrivée</span>
                      <span className="font-bold text-gray-800">
                        {formData.dateArrivee ? new Date(formData.dateArrivee).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Non sélectionnée'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-pink-50 rounded-lg">
                      <span className="text-gray-600 font-medium">Départ</span>
                      <span className="font-bold text-gray-800">
                        {formData.dateDepart ? new Date(formData.dateDepart).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Non sélectionnée'}
                      </span>
                    </div>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white"
                    >
                      <span className="font-semibold">Nombre de nuits</span>
                      <span className="font-bold text-xl">{nights}</span>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Informations des voyageurs */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mb-6"
                >
                  <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    Voyageurs
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="text-gray-600 font-medium">Adultes</span>
                      </div>
                      <span className="font-bold text-gray-800">{formData.nombreAdultes}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-gray-600 font-medium">Enfants</span>
                      </div>
                      <span className="font-bold text-gray-800">{formData.nombreEnfants}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
                      <span className="text-gray-700 font-semibold">Total personnes</span>
                      <span className="font-bold text-blue-600 text-lg">
                        {formData.nombreAdultes + formData.nombreEnfants}
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Section des prix */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="border-t-2 border-gray-200 pt-6"
                >
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">
                        {nights} nuit{nights > 1 ? 's' : ''} × {formatPrice(prixBase)}
                      </span>
                      <span className="font-semibold text-gray-800">{formatPrice(prixBase * nights)}</span>
                    </div>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="flex justify-between items-center p-5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white shadow-lg"
                  >
                    <div>
                      <span className="text-sm opacity-90">Total à payer</span>
                      <p className="text-3xl font-bold cursor-default">{formatPrice(totalPrice)}</p>
                    </div>
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </motion.div>
                  <p className="text-sm text-gray-500 text-center mt-3">
                    Taxes et frais inclus
                  </p>
                </motion.div>

                {/* Section des garanties */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="mt-6"
                >
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4">
                    <div className="flex items-start space-x-3">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <svg className="w-6 h-6 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </motion.div>
                      <div>
                        <p className="text-sm font-bold text-green-800 mb-1">Annulation gratuite</p>
                        <p className="text-xs text-green-700">Annulez sans frais jusqu'à 24h avant votre arrivée</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Modal de connexion */}
      <AnimatePresence>
        {showLoginModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowLoginModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8">
                <div className="text-center mb-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
                  >
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </motion.div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    Connexion requise
                  </h2>
                  <p className="text-gray-600">
                    Veuillez vous connecter pour confirmer votre réservation.
                  </p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-5 mb-6 border-2 border-blue-200"
                >
                  <div className="flex items-start space-x-3">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 1 }}
                    >
                      <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </motion.div>
                    <div>
                      <p className="text-sm font-semibold text-blue-800 mb-1">
                        Pourquoi se connecter ?
                      </p>
                      <p className="text-sm text-blue-700">
                        La connexion est nécessaire pour associer votre réservation à votre compte et vous offrir une meilleure expérience.
                      </p>
                    </div>
                  </div>
                </motion.div>

                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowLoginModal(false)}
                    className="flex-1 py-4 px-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                  >
                    Annuler
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLogin}
                    className="flex-1 py-4 px-4 rounded-xl font-bold transition-all bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl"
                  >
                    <div className="flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      Se connecter
                    </div>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal des options de paiement */}
      <AnimatePresence>
        {showPaymentOptions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => !submitting && handleCancelPaymentOptions()}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8">
                {/* En-tête du modal */}
                <div className="text-center mb-8">
                  <motion.div
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
                  >
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </motion.div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    Options de paiement
                  </h2>
                  <p className="text-gray-600">
                    Vérification réussie. Choisissez comment vous souhaitez procéder
                  </p>
                </div>

                {/* Options de paiement */}
                <div className="space-y-4 mb-8">
                  {/* Option 1: Payer maintenant */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="border-2 border-blue-200 rounded-xl p-5 cursor-pointer bg-gradient-to-r from-blue-50 to-purple-50 hover:shadow-md transition-all"
                    onClick={() => handlePaymentChoice('pay_now')}
                  >
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-gray-800 text-lg">Payer maintenant</div>
                        <div className="text-sm text-gray-600 mt-1">
                          Sécurisez votre réservation avec un paiement immédiat
                        </div>
                      </div>
                      <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </motion.div>

                  {/* Option 2: Payer plus tard */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="border-2 border-green-200 rounded-xl p-5 cursor-pointer bg-gradient-to-r from-green-50 to-emerald-50 hover:shadow-md transition-all"
                    onClick={() => handlePaymentChoice('pay_later')}
                  >
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-gray-800 text-lg">Payer plus tard</div>
                        <div className="text-sm text-gray-600 mt-1">
                          Continuer vers la confirmation et payer ultérieurement
                        </div>
                      </div>
                      <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </motion.div>
                </div>

                {/* Bouton annuler */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCancelPaymentOptions}
                  className="w-full py-4 px-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                  disabled={submitting}
                >
                  Annuler
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de paiement */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => !processingPayment && handleCancelPaymentModal()}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8">
                {/* En-tête du modal */}
                <div className="text-center mb-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
                  >
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </motion.div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    Finaliser le paiement
                  </h2>
                  <p className="text-gray-600">
                    Votre réservation a été créée. Choisissez votre mode de paiement
                  </p>
                </div>

                {/* Méthodes de paiement */}
                <div className="space-y-3 mb-8">
                  {paymentMethods.map((method, index) => (
                    <motion.div
                      key={method.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                        selectedPaymentMethod === method.id
                          ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-purple-50 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                      }`}
                      onClick={() => setSelectedPaymentMethod(method.id)}
                    >
                      <div className="flex items-center">
                        <div className="text-3xl mr-4">{method.icon}</div>
                        <div className="flex-1">
                          <div className="font-bold text-gray-800">{method.name}</div>
                          <div className="text-sm text-gray-600">{method.description}</div>
                        </div>
                        <AnimatePresence>
                          {selectedPaymentMethod === method.id && (
                            <motion.div
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0, rotate: 180 }}
                              className="text-blue-500"
                            >
                              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Récapitulatif du paiement */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-5 mb-6 border-2 border-blue-200"
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-700 font-semibold">Montant à payer:</span>
                    <motion.span
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent cursor-default"
                    >
                      {formatPrice(totalPrice)}
                    </motion.span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Référence réservation:</span>
                    <span className="font-mono font-semibold text-blue-600 bg-white px-3 py-1 rounded-lg">
                      {reservationCreated ? 'RES-' + String(reservationCreated.id).padStart(6, '0') : ''}
                    </span>
                  </div>
                </motion.div>

                {/* Boutons d'action du modal */}
                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCancelPaymentModal}
                    className="flex-1 py-4 px-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                    disabled={processingPayment}
                  >
                    Annuler
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: !selectedPaymentMethod || processingPayment ? 1 : 1.02 }}
                    whileTap={{ scale: !selectedPaymentMethod || processingPayment ? 1 : 0.98 }}
                    onClick={handlePayment}
                    disabled={!selectedPaymentMethod || processingPayment}
                    className={`flex-1 py-4 px-4 rounded-xl font-bold transition-all ${
                      !selectedPaymentMethod || processingPayment
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl'
                    }`}
                  >
                    {processingPayment ? (
                      <div className="flex items-center justify-center">
                        <LoadingSpinner size="small" />
                        <span className="ml-2">Traitement...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Payer {formatPrice(totalPrice)}
                      </div>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Barre de progression fixe en bas (mobile) */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-40 lg:hidden"
      >
        <div className="container mx-auto flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-xl font-bold text-blue-600">{formatPrice(totalPrice)}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => document.querySelector('form').requestSubmit()}
            disabled={submitting || (availabilityChecked && !availability?.disponible)}
            className={`px-6 py-3 rounded-xl font-bold ${
              submitting || (availabilityChecked && !availability?.disponible)
                ? 'bg-gray-300 text-gray-500'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
            }`}
          >
            Confirmer
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}