// src/pages/public/ReservationConfirmationPage.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function ReservationConfirmationPage() {
  const location = useLocation();
  const reservation = location.state?.reservation;
  const paiement = location.state?.paiement;
  const isPaid = location.state?.isPaid || false;
  const showPaymentButton = location.state?.showPaymentButton || false;
  
  const [emailSent, setEmailSent] = useState(false);
  const [showEmailInfo, setShowEmailInfo] = useState(true);

  // Vérifier si la réservation existe
  if (!reservation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex items-center justify-center py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="container mx-auto px-6 text-center"
        >
          <div className="max-w-md mx-auto bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-12 border border-gray-100">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              Réservation non trouvée
            </h1>
            <p className="text-gray-600 mb-8">
              Nous n'avons pas pu trouver les détails de votre réservation.
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Retour à l'accueil
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Variants pour animations Framer Motion
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  const successIconVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15,
        delay: 0.2
      }
    }
  };

  const checkmarkVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: 0.5, delay: 0.5 },
        opacity: { duration: 0.2, delay: 0.5 }
      }
    }
  };

  // Déterminer la couleur et l'icône en fonction du statut de paiement
  const paymentStatus = isPaid ? {
    color: 'green',
    icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    text: 'Paiement effectué',
    description: 'Votre réservation est entièrement payée et confirmée.',
    badgeColor: 'from-green-500 to-emerald-600',
    badgeText: 'Payé',
    emailMessage: 'Un email de confirmation avec le reçu de paiement vous a été envoyé à l\'adresse indiquée.'
  } : {
    color: 'blue',
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    text: 'Paiement en attente',
    description: 'Votre réservation est confirmée mais le paiement est en attente.',
    badgeColor: 'from-blue-500 to-indigo-600',
    badgeText: 'À payer',
    emailMessage: 'Un email de confirmation de réservation vous a été envoyé à l\'adresse indiquée.'
  };

  useEffect(() => {
    // Simuler l'envoi d'email
    const timer = setTimeout(() => {
      setEmailSent(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-16 px-4 sm:px-6">
      {/* Confetti background effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-3 h-3 bg-blue-400 rounded-full animate-float" style={{animationDelay: '0s'}}></div>
        <div className="absolute top-40 right-20 w-2 h-2 bg-green-400 rounded-full animate-float" style={{animationDelay: '0.5s'}}></div>
        <div className="absolute top-60 left-1/4 w-4 h-4 bg-yellow-400 rounded-full animate-float" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-32 right-1/3 w-3 h-3 bg-pink-400 rounded-full animate-float" style={{animationDelay: '1.5s'}}></div>
        <div className="absolute top-96 left-1/2 w-2 h-2 bg-purple-400 rounded-full animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="container mx-auto max-w-4xl relative z-10"
      >
        {/* En-tête avec statut de paiement */}
        <motion.div
          variants={itemVariants}
          className="text-center mb-8"
        >
          <motion.div
            variants={successIconVariants}
            className="relative w-32 h-32 mx-auto mb-6"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${paymentStatus.badgeColor} rounded-full animate-pulse-slow`}></div>
            <div className={`absolute inset-2 bg-gradient-to-br ${paymentStatus.badgeColor} rounded-full flex items-center justify-center shadow-2xl`}>
              <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <motion.path
                  variants={checkmarkVariants}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d={paymentStatus.icon}
                />
              </svg>
            </div>
            {/* Badge de statut de paiement */}
            <div className={`absolute -top-2 -right-2 px-3 py-1 rounded-full text-white text-sm font-bold bg-gradient-to-r ${paymentStatus.badgeColor}`}>
              {paymentStatus.badgeText}
            </div>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-6xl font-extrabold mb-4"
          >
            <span className={`bg-gradient-to-r ${paymentStatus.color === 'green' ? 'from-green-600 via-emerald-600 to-teal-600' : 'from-blue-600 via-indigo-600 to-purple-600'} bg-clip-text text-transparent`}>
              Réservation confirmée !
            </span>
          </motion.h1>
          
          <motion.p
            variants={itemVariants}
            className="text-xl md:text-2xl text-gray-700 max-w-2xl mx-auto leading-relaxed"
          >
            {paymentStatus.text}
            <br />
            <span className="text-gray-600 text-lg">
              {paymentStatus.description}
            </span>
          </motion.p>

          {/* Message spécifique selon le statut de paiement */}
          {showEmailInfo && (
            <motion.div
              variants={itemVariants}
              className={`mt-6 max-w-md mx-auto p-4 rounded-xl ${
                isPaid 
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200'
                  : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <svg className={`w-6 h-6 mr-3 ${
                    isPaid ? 'text-green-600' : 'text-blue-600'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span className={`font-medium ${
                    isPaid ? 'text-green-800' : 'text-blue-800'
                  }`}>
                    {paymentStatus.emailMessage}
                  </span>
                </div>
                <button
                  onClick={() => setShowEmailInfo(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </motion.div>
          )}

          {/* Notification d'email envoyé */}
          {emailSent && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 max-w-md mx-auto"
            >
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 flex items-center">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 1 }}
                  className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3"
                >
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </motion.div>
                <div>
                  <p className="text-sm font-medium text-green-800">
                    Email envoyé avec succès !
                  </p>
                  <p className="text-xs text-green-600">
                    Vérifiez votre boîte de réception (et vos spams)
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Carte principale des détails */}
        <motion.div
          variants={itemVariants}
          className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-10 mb-8 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-200">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mr-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Détails de votre réservation
                </h2>
                <p className="text-gray-500 text-sm mt-1">Conservez ces informations pour votre séjour</p>
              </div>
            </div>
            
            {/* Badge de statut */}
            <div className={`px-4 py-2 rounded-full text-white font-bold bg-gradient-to-r ${paymentStatus.badgeColor}`}>
              {paymentStatus.badgeText}
            </div>
          </div>
          
          <div className="space-y-6">
            {/* Numéro de réservation - Mis en évidence */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-gray-700 font-semibold text-lg">Numéro de réservation</span>
                    <p className="text-sm text-gray-500">Présentez ce numéro à votre arrivée</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-blue-600">#{reservation.id}</span>
              </div>
            </motion.div>

            {/* Section paiement */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className={`rounded-2xl p-6 border-2 ${
                isPaid 
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
                  : 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 ${isPaid ? 'bg-green-500' : 'bg-yellow-500'} rounded-lg flex items-center justify-center`}>
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-gray-700 font-semibold text-lg">Statut de paiement</span>
                    <p className={`text-sm font-medium ${isPaid ? 'text-green-700' : 'text-yellow-700'}`}>
                      {isPaid ? 'Paiement complet' : 'Paiement en attente'}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                  isPaid 
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {isPaid ? 'Payé' : 'À payer'}
                </span>
              </div>
              
              {isPaid && paiement && (
                <div className="mt-4 pl-13">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Mode de paiement</p>
                      <p className="font-semibold text-gray-800">{paiement.modePaiement || 'Non spécifié'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Date du paiement</p>
                      <p className="font-semibold text-gray-800">
                        {paiement.datePaiement ? new Date(paiement.datePaiement).toLocaleDateString('fr-FR') : 'Non spécifiée'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Autres détails */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Chambre */}
              <motion.div
                whileHover={{ scale: 1.03, translateY: -5 }}
                className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100 shadow-md"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">Chambre</p>
                    <p className="font-bold text-gray-900 text-lg leading-tight">
                      {reservation.chambre?.type || 'Chambre Standard'}
                    </p>
                    <p className="text-purple-700 font-medium mt-1">
                      Chambre {reservation.chambre?.numero || 'N/A'}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Dates */}
              <motion.div
                whileHover={{ scale: 1.03, translateY: -5 }}
                className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-6 border border-orange-100 shadow-md"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">Dates du séjour</p>
                    <p className="font-bold text-gray-900 text-lg leading-tight">
                      {reservation.dates?.arrivee || 'Non spécifiée'}
                    </p>
                    <p className="text-gray-700 font-medium">
                      au {reservation.dates?.depart || 'Non spécifiée'}
                    </p>
                    <div className="inline-flex items-center bg-orange-200 text-orange-800 px-3 py-1 rounded-full text-sm font-semibold mt-2">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                      </svg>
                      {reservation.dates?.nuits || 1} nuit{reservation.dates?.nuits > 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Voyageurs */}
              <motion.div
                whileHover={{ scale: 1.03, translateY: -5 }}
                className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl p-6 border border-teal-100 shadow-md"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">Voyageurs</p>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <span className="w-2 h-2 bg-teal-500 rounded-full mr-2"></span>
                        <p className="font-bold text-gray-900">
                          {reservation.details?.adultes || 1} adulte{reservation.details?.adultes > 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <span className="w-2 h-2 bg-cyan-500 rounded-full mr-2"></span>
                        <p className="font-bold text-gray-900">
                          {reservation.details?.enfants || 0} enfant{reservation.details?.enfants > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Montant total */}
              <motion.div
                whileHover={{ scale: 1.03, translateY: -5 }}
                className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200 shadow-md"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">Montant total</p>
                    <p className="text-4xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      {reservation.details?.montantTotal?.toLocaleString() || '0'} Ar
                    </p>
                    <div className="flex items-center mt-2">
                      <span className={`text-sm font-medium ${
                        isPaid ? 'text-green-700' : 'text-yellow-700'
                      }`}>
                        {isPaid ? '✓ Paiement effectué' : '⏳ Paiement en attente'}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Boutons d'action */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-10"
        >
          <Link
            to="/"
            className="group inline-flex items-center justify-center bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <svg className="w-6 h-6 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Retour à l'accueil
          </Link>
          
          {showPaymentButton && !isPaid && (
            <Link
              to={`/payer-reservation/${reservation.id}`}
              className="group inline-flex items-center justify-center bg-gradient-to-r from-green-600 to-emerald-600 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 active:scale-95"
            >
              <svg className="w-6 h-6 mr-2 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Effectuer le paiement
            </Link>
          )}
          
          <button
            onClick={() => window.print()}
            className="group inline-flex items-center justify-center bg-white hover:bg-gray-50 text-gray-800 border-2 border-gray-300 px-10 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <svg className="w-6 h-6 mr-2 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Imprimer
          </button>
        </motion.div>

        {/* Informations supplémentaires */}
        <motion.div
          variants={itemVariants}
          className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-3xl p-8 border border-blue-200 shadow-lg"
        >
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Prochaines étapes</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-start space-x-3 bg-white/70 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 font-bold">1</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 leading-tight">
                      Vérifiez votre email de confirmation
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Envoyé depuis sariakaservice@gmail.com
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 bg-white/70 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 font-bold">2</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 leading-tight">
                      Présentez cette confirmation à l'arrivée
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 bg-white/70 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 font-bold">3</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 leading-tight">
                      {isPaid ? 'Profitez de votre séjour !' : 'Effectuez le paiement avant votre arrivée'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: translateY(-100px) rotate(180deg);
            opacity: 0;
          }
        }

        .animate-float {
          animation: float 4s ease-in-out infinite;
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }

        .shadow-3xl {
          box-shadow: 0 35px 60px -15px rgba(0, 0, 0, 0.3);
        }

        /* Print styles */
        @media print {
          .no-print {
            display: none !important;
          }
          
          body {
            background: white !important;
          }
          
          .bg-gradient-to-br,
          .bg-gradient-to-r {
            background: white !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }

        /* Smooth scrolling */
        html {
          scroll-behavior: smooth;
        }

        /* Accessibility */
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}