// src/components/layout/PublicLayout.jsx
import React, { useState, useEffect, useRef } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useClientAuth } from '../../contexts/ClientAuthContext'
import publicHotelService from '../../services/publicHotelService'
import ScrollToTop from './ScrollToTop'

export default function PublicLayout() {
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
  const footerRef = useRef(null)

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
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white text-gray-900 overflow-x-hidden">
      {/* ============ COMPOSANT SCROLL TO TOP ============ */}
      <ScrollToTop />
      
      {/* ===================== HEADER PREMIUM ===================== */}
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

      {/* Spacer pour le header fixe */}
      <div className={scrolled ? 'h-20' : 'h-32'} />

      {/* ===================== Main ===================== */}
      <main className="flex-1 w-full overflow-x-hidden">
        <Outlet />
      </main>

      {/* ===================== FOOTER PREMIUM ===================== */}
      <footer 
        ref={footerRef}
        className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-gray-200 w-full overflow-x-hidden border-t-4 border-blue-600 mt-auto"
      >
        {/* Section principale */}
        <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-12">
          {/* Colonne 1: Branding */}
          <div className="md:col-span-1">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-2xl shadow-lg">
                <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 2C8 2 4 4 3 8c0 0 1 8 9 14 8-6 9-14 9-14-1-4-5-6-9-6z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <div className="font-bold text-xl text-white">{hotelInfo.nom}</div>
                <div className="text-xs text-amber-400 font-semibold">★★★★★ Hôtel de Luxe</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              {hotelInfo.description}
            </p>
            <div className="flex items-center space-x-4">
              <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-all duration-200 transform hover:scale-110">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-all duration-200 transform hover:scale-110">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-all duration-200 transform hover:scale-110">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm4.441 16.892c-2.102.144-6.784.144-8.883 0C5.282 16.736 5.017 15.622 5 12c.017-3.629.285-4.736 2.558-4.892 2.099-.144 6.782-.144 8.883 0C18.718 7.264 18.982 8.378 19 12c-.018 3.629-.285 4.736-2.559 4.892zM10 9.658l4.917 2.338L10 14.342V9.658z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-all duration-200 transform hover:scale-110">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Colonne 2: Navigation */}
          <div>
            <h4 className="font-bold text-lg text-white mb-6 flex items-center">
              <div className="w-1 h-6 bg-blue-600 rounded-full mr-3"></div>
              Navigation
            </h4>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group">
                  <svg className="w-4 h-4 mr-2 text-blue-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Accueil
                </Link>
              </li>
              <li>
                <button onClick={handleReservation} className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group">
                  <svg className="w-4 h-4 mr-2 text-blue-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Réserver
                </button>
              </li>
              {isClientAuthenticated && (
                <li>
                  <button onClick={handleMyReservations} className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group">
                    <svg className="w-4 h-4 mr-2 text-blue-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    Mes réservations
                  </button>
                </li>
              )}
              <li>
                <button onClick={handleOurHotel} className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group">
                  <svg className="w-4 h-4 mr-2 text-blue-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Notre Hôtel
                </button>
              </li>
              <li>
                <button onClick={handleContact} className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group">
                  <svg className="w-4 h-4 mr-2 text-blue-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Colonne 3: Contact */}
          <div>
            <h4 className="font-bold text-lg text-white mb-6 flex items-center">
              <div className="w-1 h-6 bg-blue-600 rounded-full mr-3"></div>
              Nous contacter
            </h4>
            <div className="space-y-4">
              <a href={`tel:${hotelInfo.telephone}`} className="flex items-start space-x-3 text-gray-400 hover:text-white transition-colors duration-200 group">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div className="text-sm">
                  <div className="font-semibold text-white">Téléphone</div>
                  <div>{hotelInfo.telephone}</div>
                </div>
              </a>

              <a href={`mailto:${hotelInfo.email}`} className="flex items-start space-x-3 text-gray-400 hover:text-white transition-colors duration-200 group">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="text-sm">
                  <div className="font-semibold text-white">Email</div>
                  <div className="break-all">{hotelInfo.email}</div>
                </div>
              </a>

              <div className="flex items-start space-x-3 text-gray-400">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="text-sm">
                  <div className="font-semibold text-white">Adresse</div>
                  <div>{hotelInfo.adresse}</div>
                </div>
              </div>
            </div>

            <button 
              onClick={handleContact}
              className="mt-6 w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Envoyer un message
            </button>
          </div>

          {/* Colonne 4: Horaires & Services */}
          <div>
            <h4 className="font-bold text-lg text-white mb-6 flex items-center">
              <div className="w-1 h-6 bg-blue-600 rounded-full mr-3"></div>
              Informations
            </h4>
            <div className="space-y-4">
              <div className="bg-slate-800 rounded-xl p-4">
                <div className="flex items-center space-x-2 text-blue-400 mb-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-semibold text-white">Horaires</span>
                </div>
                <div className="text-sm text-gray-400 space-y-1">
                  <div className="flex justify-between">
                    <span>Réception:</span>
                    <span className="text-white font-medium">24h/24</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Check-in:</span>
                    <span className="text-white font-medium">14h00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Check-out:</span>
                    <span className="text-white font-medium">12h00</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 rounded-xl p-4">
                <div className="flex items-center space-x-2 text-green-400 mb-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-semibold text-white">Services</span>
                </div>
                <div className="text-sm text-gray-400 space-y-2">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    WiFi gratuit
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Parking sécurisé
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Petit-déjeuner
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Climatisation
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Barre de copyright */}
        <div className="border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
              <div className="text-sm text-gray-400 text-center md:text-left">
                © {new Date().getFullYear()} <span className="text-white font-semibold">{hotelInfo.nom}</span> — Tous droits réservés.
              </div>
              <div className="flex items-center space-x-6 text-sm text-gray-400">
                <a href="#" className="hover:text-white transition-colors">Conditions générales</a>
                <span className="text-slate-700">•</span>
                <a href="#" className="hover:text-white transition-colors">Politique de confidentialité</a>
                <span className="text-slate-700">•</span>
                <a href="#" className="hover:text-white transition-colors">Mentions légales</a>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <span>Conçu avec</span>
                <svg className="w-5 h-5 text-red-500 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
                <span>à Tuléar</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}