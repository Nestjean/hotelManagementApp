// src/components/layout/FooterClient.jsx
import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useClientAuth } from '../../contexts/ClientAuthContext'
import publicHotelService from '../../services/publicHotelService'

export default function FooterClient() {
  const [hotelInfo, setHotelInfo] = useState({
    nom: "Amazone Hotel Tuléar",
    telephone: "+261 34 12 345 67",
    email: "contact@amazonehotel.example",
    adresse: "Boulevard Lyautey, 601 Toliara, Madagascar",
    description: "Votre oasis de confort au cœur de Tuléar. Découvrez un havre de paix où luxe et authenticité se rencontrent pour créer une expérience inoubliable."
  })
  
  const { isAuthenticated: isClientAuthenticated } = useClientAuth()
  
  const navigate = useNavigate()
  const footerRef = useRef(null)

  // Récupération des informations de l'hôtel depuis la base de données
  useEffect(() => {
    const fetchHotelData = async () => {
      try {
        console.log('🏨 Récupération des informations de l\'hôtel pour le footer...')
        const hotelData = await publicHotelService.getHotelById(9)
        if (hotelData) {
          setHotelInfo({
            nom: hotelData.nom || "Amazone Hotel Tuléar",
            telephone: hotelData.telephone || "+261 34 12 345 67",
            email: hotelData.email || "contact@amazonehotel.example",
            adresse: hotelData.adresse || "Boulevard Lyautey, 601 Toliara, Madagascar",
            description: hotelData.description || "Votre oasis de confort au cœur de Tuléar. Découvrez un havre de paix où luxe et authenticité se rencontrent pour créer une expérience inoubliable."
          })
          console.log('✅ Informations hôtel mises à jour dans le footer')
        }
      } catch (error) {
        console.error('❌ Erreur lors de la récupération des données hôtel pour le footer:', error)
      }
    }

    fetchHotelData()
  }, [])

  const handleReservation = () => {
    navigate('/search')
  }

  const handleMyReservations = () => {
    navigate('/my-reservations')
  }

  const handleOurHotel = () => {
    navigate('/hotels')
  }

  const handleContact = () => {
    navigate('/contact')
  }

  return (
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
  )
}