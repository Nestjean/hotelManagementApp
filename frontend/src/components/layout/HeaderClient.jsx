// src/components/layout/HeaderClient.jsx
import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useClientAuth } from '../../contexts/ClientAuthContext'
import publicHotelService from '../../services/publicHotelService'

export default function HeaderClient() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hotelInfo, setHotelInfo] = useState({
    nom: "Amazone Hotel Tuléar",
    telephone: "+261 34 12 345 67",
    email: "contact@amazonehotel.example",
    adresse: "Boulevard Lyautey, 601 Toliara, Madagascar",
    description: "Votre oasis de confort au cœur de Tuléar. Découvrez un havre de paix où luxe et authenticité se rencontrent pour créer une expérience inoubliable."
  })
  
  const { isAuthenticated: isClientAuthenticated, client, logout: clientLogout } = useClientAuth()
  
  const location = useLocation()
  const navigate = useNavigate()
  const isInitialMount = useRef(true)

  // Effet scroll pour le header
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    
    // Éviter tout scroll automatique au chargement
    if (isInitialMount.current) {
      isInitialMount.current = false
    }
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Récupération des informations de l'hôtel depuis la base de données
  useEffect(() => {
    const fetchHotelData = async () => {
      try {
        console.log('🏨 Récupération des informations de l\'hôtel depuis la base de données...')
        const hotelData = await publicHotelService.getHotelById(9)
        if (hotelData) {
          setHotelInfo({
            nom: hotelData.nom || "Amazone Hotel Tuléar",
            telephone: hotelData.telephone || "+261 34 12 345 67",
            email: hotelData.email || "contact@amazonehotel.example",
            adresse: hotelData.adresse || "Boulevard Lyautey, 601 Toliara, Madagascar",
            description: hotelData.description || "Votre oasis de confort au cœur de Tuléar. Découvrez un havre de paix où luxe et authenticité se rencontrent pour créer une expérience inoubliable."
          })
          console.log('✅ Informations hôtel mises à jour:', hotelData.nom)
        }
      } catch (error) {
        console.error('❌ Erreur lors de la récupération des données hôtel:', error)
      }
    }

    fetchHotelData()
  }, [])

  // Empêcher le scroll automatique vers le bas
  useEffect(() => {
    // S'assurer que nous sommes en haut de la page au chargement initial
    if (isInitialMount.current) {
      window.scrollTo(0, 0)
    }
  }, [])

  const showClientAuth = !isClientAuthenticated

  const handleClientLogout = () => {
    clientLogout()
    setMobileOpen(false)
    navigate('/')
  }

  const handleReservation = () => {
    setMobileOpen(false)
    navigate('/search')
  }

  const handleMyReservations = () => {
    setMobileOpen(false)
    navigate('/my-reservations')
  }

  const handleOurHotel = () => {
    setMobileOpen(false)
    navigate('/hotels')
  }

  const handleContact = () => {
    setMobileOpen(false)
    navigate('/contact')
  }

  const handleLogin = () => {
    setMobileOpen(false)
    navigate('/client/login')
  }

  const handleProfile = () => {
    setMobileOpen(false)
    navigate('/profile')
  }

  const isActiveRoute = (path) => {
    return location.pathname === path
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 backdrop-blur-xl shadow-xl border-b border-slate-200' 
        : 'bg-gradient-to-r from-slate-900 via-blue-900 to-slate-800 shadow-lg'
    }`}>
      {/* Barre supérieure d'information - Visible seulement quand pas scrollé */}
      {!scrolled && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs md:text-sm">
            <div className="flex items-center space-x-6">
              <a href={`tel:${hotelInfo.telephone}`} className="flex items-center space-x-2 hover:text-blue-200 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span className="hidden md:inline">{hotelInfo.telephone}</span>
              </a>
              <a href={`mailto:${hotelInfo.email}`} className="flex items-center space-x-2 hover:text-blue-200 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span className="hidden md:inline">{hotelInfo.email}</span>
              </a>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <span className="flex items-center space-x-1">
                <svg className="w-4 h-4 text-amber-300" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="font-semibold">Hôtel 5 étoiles</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation principale */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className={`p-2.5 rounded-2xl transition-all duration-300 ${
              scrolled 
                ? 'bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg group-hover:shadow-xl' 
                : 'bg-white/10 backdrop-blur-sm group-hover:bg-white/20'
            }`}>
              <svg className={`w-8 h-8 transition-colors ${scrolled ? 'text-white' : 'text-white'}`} viewBox="0 0 24 24" fill="none">
                <path d="M12 2C8 2 4 4 3 8c0 0 1 8 9 14 8-6 9-14 9-14-1-4-5-6-9-6z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div className="leading-tight">
              <div className={`text-xl font-bold tracking-tight group-hover:scale-105 transition-transform ${
                scrolled ? 'text-gray-900' : 'text-white'
              }`}>
                {hotelInfo.nom}
              </div>
              <div className={`text-xs font-medium ${scrolled ? 'text-gray-500' : 'text-blue-200'}`}>
                ★★★★★ Hôtel de Luxe
              </div>
            </div>
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden lg:flex items-center space-x-1">
            <Link 
              to="/" 
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActiveRoute('/') 
                  ? scrolled 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white/20 text-white'
                  : scrolled
                    ? 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                    : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Accueil
            </Link>
            
            <button
              onClick={handleReservation}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActiveRoute('/search') 
                  ? scrolled 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white/20 text-white'
                  : scrolled
                    ? 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                    : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Réserver
            </button>
            
            {isClientAuthenticated && (
              <button
                onClick={handleMyReservations}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActiveRoute('/my-reservations') 
                    ? scrolled 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'bg-white/20 text-white'
                    : scrolled
                      ? 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                      : 'text-white/90 hover:bg-white/10'
                }`}
              >
                Mes réservations
              </button>
            )}
            
            <button
              onClick={handleOurHotel}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActiveRoute('/hotels') 
                  ? scrolled 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white/20 text-white'
                  : scrolled
                    ? 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                    : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Notre Hôtel
            </button>
            
            <button
              onClick={handleContact}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActiveRoute('/contact') 
                  ? scrolled 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white/20 text-white'
                  : scrolled
                    ? 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                    : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Boutons d'authentification Desktop */}
          <div className="hidden lg:flex items-center space-x-3">
            {isClientAuthenticated ? (
              <>
                <button
                  onClick={handleProfile}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center space-x-2 ${
                    scrolled 
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Mon compte</span>
                </button>
                <button
                  onClick={handleClientLogout}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    scrolled 
                      ? 'bg-red-50 text-red-700 hover:bg-red-100' 
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  Déconnexion
                </button>
              </>
            ) : (
              showClientAuth && (
                <>
                  <button
                    onClick={handleLogin}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      scrolled 
                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    Se connecter
                  </button>
                  <Link 
                    to="/auth/register" 
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 ${
                      scrolled 
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700' 
                        : 'bg-white text-blue-700 hover:bg-blue-50'
                    }`}
                  >
                    Créer un compte
                  </Link>
                </>
              )
            )}
          </div>

          {/* Menu mobile button */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            className={`lg:hidden p-2.5 rounded-xl transition-all duration-200 ${
              scrolled 
                ? 'bg-gray-100 hover:bg-gray-200 text-gray-700' 
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            {mobileOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-2xl">
          <div className="px-4 py-6 space-y-2 max-h-[calc(100vh-80px)] overflow-y-auto">
            <Link 
              to="/" 
              onClick={() => setMobileOpen(false)}
              className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                isActiveRoute('/') 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-gray-700 hover:bg-blue-50'
              }`}
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="font-semibold">Accueil</span>
            </Link>
            
            <button
              onClick={handleReservation}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                isActiveRoute('/search') 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-gray-700 hover:bg-blue-50'
              }`}
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="font-semibold">Réserver</span>
            </button>
            
            {isClientAuthenticated && (
              <button
                onClick={handleMyReservations}
                className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActiveRoute('/my-reservations') 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-gray-700 hover:bg-blue-50'
                }`}
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span className="font-semibold">Mes réservations</span>
              </button>
            )}
            
            <button
              onClick={handleOurHotel}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                isActiveRoute('/hotels') 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-gray-700 hover:bg-blue-50'
              }`}
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span className="font-semibold">Notre Hôtel</span>
            </button>
            
            <button
              onClick={handleContact}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                isActiveRoute('/contact') 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-gray-700 hover:bg-blue-50'
              }`}
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="font-semibold">Contact</span>
            </button>

            <div className="pt-4 mt-4 border-t border-slate-200">
              {isClientAuthenticated ? (
                <div className="space-y-2">
                  <div className="px-4 py-2 bg-blue-50 rounded-xl">
                    <p className="text-sm text-gray-600">Connecté en tant que</p>
                    <p className="font-bold text-blue-700">{client?.prenom} {client?.nom}</p>
                  </div>
                  
                  <button
                    onClick={handleProfile}
                    className="w-full flex items-center px-4 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-all duration-200"
                  >
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="font-semibold">Mon compte</span>
                  </button>
                  <button
                    onClick={handleClientLogout}
                    className="w-full flex items-center px-4 py-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 transition-all duration-200"
                  >
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span className="font-semibold">Déconnexion</span>
                  </button>
                </div>
              ) : (
                showClientAuth && (
                  <div className="space-y-2">
                    <button
                      onClick={handleLogin}
                      className="w-full flex items-center justify-center px-4 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold transition-all duration-200"
                    >
                      Se connecter
                    </button>
                    <Link 
                      to="/auth/register" 
                      onClick={() => setMobileOpen(false)}
                      className="w-full flex items-center justify-center px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold transition-all duration-200 shadow-lg"
                    >
                      Créer un compte
                    </Link>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}