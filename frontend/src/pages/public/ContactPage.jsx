import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClientAuth } from '../../contexts/ClientAuthContext';
import publicHotelService from '../../services/publicHotelService'
import contactService from '../../services/contactService'

export default function ContactPage() {
  const { isAuthenticated, client, user } = useClientAuth()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    sujet: '',
    message: ''
  })
  
  const [hotelInfo, setHotelInfo] = useState({
    nom: "Amazone Hotel Tuléar",
    telephone: "+261 34 12 345 67",
    email: "contact@amazonehotel.example",
    adresse: "Boulevard Lyautey, 601 Toliara, Madagascar"
  })

  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const fetchHotelData = async () => {
      try {
        console.log('🏨 Récupération des informations de contact depuis la base de données...')
        const hotelData = await publicHotelService.getHotelById(9)
        if (hotelData) {
          setHotelInfo({
            nom: hotelData.nom || "Amazone Hotel Tuléar",
            telephone: hotelData.telephone || "+261 34 12 345 67",
            email: hotelData.email || "contact@amazonehotel.example",
            adresse: hotelData.adresse || "Boulevard Lyautey, 601 Toliara, Madagascar"
          })
          console.log('✅ Informations contact mises à jour:', hotelData.nom)
        }
      } catch (error) {
        console.error('❌ Erreur lors de la récupération des données contact:', error)
      }
    }

    fetchHotelData()
  }, [])

  useEffect(() => {
    if (isAuthenticated && client) {
      setFormData(prev => ({
        ...prev,
        nom: `${client.prenom || ''} ${client.nom || ''}`.trim(),
        email: client.email || ''
      }))
      console.log('👤 Client connecté détecté:', client)
    } else if (isAuthenticated && user && user.type === 'client') {
      setFormData(prev => ({
        ...prev,
        nom: `${user.prenom || ''} ${user.nom || ''}`.trim(),
        email: user.email || ''
      }))
      console.log('👤 Utilisateur client détecté:', user)
    }
  }, [isAuthenticated, client, user])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setErrorMessage('')
    setSuccessMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!isAuthenticated || !client) {
      setErrorMessage('Vous devez être connecté en tant que client pour envoyer un message.')
      return
    }

    const currentUser = client || user;
    if (currentUser?.typeUtilisateur === 'admin' || currentUser?.type === 'admin') {
      setErrorMessage('Seuls les clients peuvent envoyer des messages de contact. Veuillez vous connecter avec un compte client.')
      return
    }

    setLoading(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      if (!formData.sujet.trim()) {
        throw new Error('Veuillez sélectionner un sujet')
      }

      if (!formData.message.trim()) {
        throw new Error('Veuillez saisir votre message')
      }

      if (formData.message.trim().length < 10) {
        throw new Error('Le message doit contenir au moins 10 caractères')
      }

      const contactData = {
        sujet: formData.sujet.trim(),
        message: formData.message.trim(),
        typeContact: formData.sujet
      }

      console.log('📤 Envoi du message de contact:', contactData)
      console.log('👤 Client actuel:', client)

      const result = await contactService.sendContactMessage(contactData)

      if (result.success) {
        setSuccessMessage(result.message || 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.')
        
        setFormData(prev => ({
          ...prev,
          sujet: '',
          message: ''
        }))
      } else {
        setErrorMessage(result.error || 'Une erreur est survenue lors de l\'envoi du message.')
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi du message:', error)
      
      if (error.message.includes('Client non trouvé')) {
        setErrorMessage('Erreur de profil utilisateur. Veuillez vous déconnecter et vous reconnecter, ou contacter le support.')
      } else {
        setErrorMessage(error.message || 'Une erreur est survenue lors de l\'envoi du message. Veuillez réessayer.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleClientLogin = () => {
    navigate('/client/login')
  }

  const handleClientRegister = () => {
    navigate('/auth/register')
  }

  const handleRefreshAuth = () => {
    window.location.reload()
  }

  const isClientUser = isAuthenticated && (client || (user && user.type === 'client'))

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Hero Section with animated gradient */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 py-16">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-20"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 tracking-tight animate-slide-down">
              Contactez-nous
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 animate-slide-up" style={{animationDelay: '0.1s'}}>
              Notre équipe est à votre écoute pour répondre à toutes vos questions
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 -mt-8 pb-16 relative z-20">
        <div className="max-w-7xl mx-auto">
          
          {/* Messages d'alerte avec animations */}
          {successMessage && (
            <div className="mb-6 animate-slide-down">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 rounded-r-xl shadow-lg p-5 backdrop-blur-sm transition-all duration-300 hover:shadow-xl">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="w-6 h-6 text-green-500 animate-bounce-slow" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-green-800 font-medium">{successMessage}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {errorMessage && (
            <div className="mb-6 animate-slide-down">
              <div className="bg-gradient-to-r from-red-50 to-rose-50 border-l-4 border-red-500 rounded-r-xl shadow-lg p-5 backdrop-blur-sm transition-all duration-300 hover:shadow-xl">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="w-6 h-6 text-red-500 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-red-800 font-medium">{errorMessage}</p>
                    {errorMessage.includes('profil utilisateur') && (
                      <button
                        onClick={handleRefreshAuth}
                        className="mt-3 inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Rafraîchir la session
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Message d'information pour utilisateurs non connectés */}
          {!isClientUser && (
            <div className="mb-6 animate-slide-down" style={{animationDelay: '0.1s'}}>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-r-xl shadow-lg p-5 backdrop-blur-sm">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="w-6 h-6 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">Authentification requise</h3>
                    <p className="text-blue-800 mb-3">Vous devez être connecté en tant que client pour envoyer un message.</p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={handleClientLogin}
                        className="inline-flex items-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                        </svg>
                        Se connecter
                      </button>
                      <button
                        onClick={handleClientRegister}
                        className="inline-flex items-center px-5 py-2.5 bg-white hover:bg-gray-50 text-blue-700 font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg border-2 border-blue-200"
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        Créer un compte
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Informations de contact - Colonne gauche */}
            <div className="lg:col-span-1 animate-slide-right">
              <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl p-8 border border-gray-100 transition-all duration-300 hover:shadow-2xl sticky top-8">
                <div className="flex items-center mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    Nos Coordonnées
                  </h2>
                </div>
                
                <div className="space-y-6">
                  {/* Adresse */}
                  <div className="group flex items-start space-x-4 p-4 rounded-xl transition-all duration-300 hover:bg-blue-50">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1 text-sm uppercase tracking-wide">Adresse</h3>
                      <p className="text-gray-700 leading-relaxed">{hotelInfo.adresse}</p>
                    </div>
                  </div>

                  {/* Téléphone */}
                  <div className="group flex items-start space-x-4 p-4 rounded-xl transition-all duration-300 hover:bg-green-50">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1 text-sm uppercase tracking-wide">Téléphone</h3>
                      <a href={`tel:${hotelInfo.telephone}`} className="text-gray-700 hover:text-green-600 transition-colors duration-200 font-medium">
                        {hotelInfo.telephone}
                      </a>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="group flex items-start space-x-4 p-4 rounded-xl transition-all duration-300 hover:bg-purple-50">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1 text-sm uppercase tracking-wide">Email</h3>
                      <a href={`mailto:${hotelInfo.email}`} className="text-gray-700 hover:text-purple-600 transition-colors duration-200 font-medium break-all">
                        {hotelInfo.email}
                      </a>
                    </div>
                  </div>

                  {/* Horaires */}
                  <div className="group flex items-start space-x-4 p-4 rounded-xl transition-all duration-300 hover:bg-amber-50">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1 text-sm uppercase tracking-wide">Horaires</h3>
                      <div className="text-gray-700 space-y-1">
                        <p className="flex items-center">
                          <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                          Réception 24h/24
                        </p>
                        <p>Check-in: 14h00</p>
                        <p>Check-out: 12h00</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Réseaux sociaux */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Suivez-nous</h3>
                  <div className="flex gap-3">
                    <a href="#" className="group flex items-center justify-center w-11 h-11 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl hover:from-blue-500 hover:to-blue-600 transition-all duration-300 transform hover:scale-110 hover:shadow-lg">
                      <svg className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                    </a>
                    <a href="#" className="group flex items-center justify-center w-11 h-11 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl hover:from-blue-400 hover:to-blue-500 transition-all duration-300 transform hover:scale-110 hover:shadow-lg">
                      <svg className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                      </svg>
                    </a>
                    <a href="#" className="group flex items-center justify-center w-11 h-11 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl hover:from-pink-500 hover:to-rose-600 transition-all duration-300 transform hover:scale-110 hover:shadow-lg">
                      <svg className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulaire de contact - Colonne droite */}
            <div className="lg:col-span-2 animate-slide-left">
              <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl p-8 lg:p-10 border border-gray-100 transition-all duration-300 hover:shadow-2xl">
                <div className="flex items-center mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mr-4">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    Envoyez-nous un message
                  </h2>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Nom complet */}
                    <div className="group">
                      <label htmlFor="nom" className="flex items-center text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                        <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Nom complet
                        <span className="text-red-500 ml-1">*</span>
                      </label>
                      <input
                        type="text"
                        id="nom"
                        name="nom"
                        value={formData.nom}
                        onChange={handleChange}
                        required
                        disabled={isClientUser}
                        className={`w-full px-4 py-3.5 border-2 rounded-xl font-medium transition-all duration-300 ${
                          isClientUser 
                            ? 'bg-gray-50 border-gray-200 cursor-not-allowed text-gray-600' 
                            : 'bg-white border-gray-200 hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-gray-900'
                        }`}
                        placeholder="Votre nom complet"
                      />
                    </div>

                    {/* Email */}
                    <div className="group">
                      <label htmlFor="email" className="flex items-center text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                        <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                        </svg>
                        Email
                        <span className="text-red-500 ml-1">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={isClientUser}
                        className={`w-full px-4 py-3.5 border-2 rounded-xl font-medium transition-all duration-300 ${
                          isClientUser 
                            ? 'bg-gray-50 border-gray-200 cursor-not-allowed text-gray-600' 
                            : 'bg-white border-gray-200 hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-gray-900'
                        }`}
                        placeholder="votre@email.com"
                      />
                    </div>
                  </div>

                  {/* Sujet */}
                  <div className="group">
                    <label htmlFor="sujet" className="flex items-center text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                      <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      Sujet
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="sujet"
                        name="sujet"
                        value={formData.sujet}
                        onChange={handleChange}
                        required
                        disabled={loading || !isClientUser}
                        className={`w-full px-4 py-3.5 border-2 rounded-xl font-medium appearance-none transition-all duration-300 ${
                          loading || !isClientUser
                            ? 'bg-gray-50 border-gray-200 cursor-not-allowed text-gray-500'
                            : 'bg-white border-gray-200 hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-gray-900 cursor-pointer'
                        }`}
                      >
                        <option value="">Sélectionnez un sujet</option>
                        <option value="reservation">📅 Réservation</option>
                        <option value="information">ℹ️ Information</option>
                        <option value="reclamation">⚠️ Réclamation</option>
                        <option value="partenariat">🤝 Partenariat</option>
                        <option value="autre">💬 Autre</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="group">
                    <label htmlFor="message" className="flex items-center text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                      <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                      Message
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      disabled={loading || !isClientUser}
                      className={`w-full px-4 py-3.5 border-2 rounded-xl font-medium transition-all duration-300 resize-none ${
                        loading || !isClientUser
                          ? 'bg-gray-50 border-gray-200 cursor-not-allowed text-gray-500'
                          : 'bg-white border-gray-200 hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-gray-900'
                      }`}
                      placeholder="Décrivez votre demande en détail..."
                      minLength={10}
                    />
                    <div className="flex items-center justify-between mt-2">
                      <p className={`text-sm font-medium ${formData.message.length >= 10 ? 'text-green-600' : 'text-gray-500'}`}>
                        {formData.message.length >= 10 ? (
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Message valide
                          </span>
                        ) : (
                          `Minimum 10 caractères (${formData.message.length}/10)`
                        )}
                      </p>
                      <p className="text-sm text-gray-400">
                        {formData.message.length} caractères
                      </p>
                    </div>
                  </div>

                  {/* Bouton d'envoi */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading || !isClientUser}
                      className={`w-full font-bold py-4 px-6 rounded-xl transition-all duration-300 transform ${
                        loading || !isClientUser
                          ? 'bg-gray-300 cursor-not-allowed text-gray-500 shadow-none'
                          : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700'
                      }`}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin h-5 w-5 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Envoi en cours...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                          Envoyer le message
                        </span>
                      )}
                    </button>

                    {!isClientUser && (
                      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                        <p className="text-sm text-gray-700 text-center">
                          💡 <span className="font-semibold">Astuce:</span> Connectez-vous pour envoyer votre message.{' '}
                          <button
                            type="button"
                            onClick={handleClientLogin}
                            className="text-blue-600 hover:text-blue-700 font-bold underline decoration-2 underline-offset-2 transition-colors"
                          >
                            Se connecter
                          </button>
                          {' '}ou{' '}
                          <button
                            type="button"
                            onClick={handleClientRegister}
                            className="text-blue-600 hover:text-blue-700 font-bold underline decoration-2 underline-offset-2 transition-colors"
                          >
                            créer un compte
                          </button>
                        </p>
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-right {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slide-left {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }

        .animate-slide-down {
          animation: slide-down 0.6s ease-out;
          animation-fill-mode: both;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
          animation-fill-mode: both;
        }

        .animate-slide-right {
          animation: slide-right 0.7s ease-out;
          animation-fill-mode: both;
        }

        .animate-slide-left {
          animation: slide-left 0.7s ease-out;
          animation-fill-mode: both;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }

        /* Smooth focus transitions */
        input:focus, textarea:focus, select:focus {
          outline: none;
        }

        /* Custom scrollbar for textarea */
        textarea::-webkit-scrollbar {
          width: 8px;
        }

        textarea::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }

        textarea::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }

        textarea::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  )
}