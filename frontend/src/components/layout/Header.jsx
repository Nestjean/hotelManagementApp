// src/components/layout/Header.jsx
import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import NotificationForm from '../forms/notificationForm';
import notificationService from '../../services/notificationService';

/**
 * En-tête de l'application avec menu et informations utilisateur - Version UI/UX améliorée
 */
const Header = ({ onMenuClick }) => {
  const { user, admin, logout, loading, isAuthenticated } = useAdminAuth();
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Utiliser user ou admin selon ce qui est disponible
  const currentUser = user || admin;

  // Animation d'entrée
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Polling pour les notifications
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      // Charger immédiatement
      loadNotificationCount();
      
      // Configurer le polling toutes les 5 secondes
      const interval = setInterval(() => {
        loadNotificationCount();
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, currentUser]);

  const loadNotificationCount = async () => {
    if (notificationLoading) return;
    
    setNotificationLoading(true);
    try {
      const response = await notificationService.getNotifications();
      if (response.success) {
        setNotificationCount(response.count || 0);
      }
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleNotificationClick = () => {
    setShowNotifications(true);
  };

  const handleCloseNotifications = () => {
    setShowNotifications(false);
    // Recharger le compteur après fermeture
    loadNotificationCount();
  };

  return (
    <>
      <header 
        className={`
          bg-white shadow-lg border-b border-gray-100 backdrop-blur-sm bg-opacity-95
          sticky top-0 z-40 transition-all duration-500
          ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}
        `}
      >
        <div className="flex justify-between items-center px-4 sm:px-6 lg:px-8 py-3">
          {/* Bouton menu mobile */}
          <button
            onClick={onMenuClick}
            className="
              md:hidden p-2.5 rounded-xl text-gray-600 hover:text-indigo-600 
              hover:bg-indigo-50 transition-all duration-300 
              focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
              active:scale-95 group
            "
            aria-label="Ouvrir le menu"
          >
            <svg 
              className="w-6 h-6 transform group-hover:rotate-90 transition-transform duration-300" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Logo & Titre */}
          <div className="flex items-center space-x-3 flex-1 md:flex-none">
            <div className="hidden md:flex items-center justify-center w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Hotel Management
              </h1>
              <p className="hidden sm:block text-xs text-gray-500 font-medium">Tableau de bord administrateur</p>
            </div>
          </div>

          {/* Section utilisateur */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Bouton notifications */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={handleNotificationClick}
                  className="
                    relative p-2.5 rounded-xl text-gray-600 hover:text-indigo-600 
                    hover:bg-indigo-50 transition-all duration-300
                    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                    active:scale-95 group
                  "
                  aria-label={`${notificationCount} notifications non lues`}
                  disabled={notificationLoading}
                >
                  <svg 
                    className={`w-6 h-6 transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 ${notificationLoading ? 'animate-spin' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" 
                    />
                  </svg>
                  
                  {/* Badge de notification */}
                  {notificationCount > 0 && (
                    <span 
                      className="
                        absolute -top-1 -right-1 
                        bg-gradient-to-r from-red-500 to-pink-500 
                        text-white text-xs font-bold rounded-full 
                        h-5 min-w-[20px] px-1 flex items-center justify-center 
                        shadow-lg animate-pulse
                        ring-2 ring-white
                      "
                    >
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </button>
              </div>
            )}

            {loading ? (
              // Skeleton pendant le chargement
              <div className="flex items-center space-x-3 animate-pulse">
                <div className="hidden sm:block text-right space-y-2">
                  <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-24"></div>
                  <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-16"></div>
                </div>
                <div className="h-10 w-10 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full"></div>
              </div>
            ) : currentUser && isAuthenticated ? (
              // Utilisateur connecté - Menu déroulant amélioré
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="
                    flex items-center space-x-3 px-3 py-2 rounded-xl
                    bg-gradient-to-r from-gray-50 to-gray-100
                    hover:from-indigo-50 hover:to-purple-50
                    border border-gray-200 hover:border-indigo-300
                    transition-all duration-300 group
                    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                    active:scale-95
                  "
                >
                  <div className="hidden sm:block text-right">
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {currentUser.prenom} {currentUser.nom}
                    </p>
                    <p className="text-xs text-gray-500 capitalize font-medium">
                      {currentUser.role || 'Administrateur'}
                    </p>
                  </div>
                  
                  <div className="relative">
                    <div className="
                      w-10 h-10 rounded-full 
                      bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500
                      flex items-center justify-center text-white text-sm font-bold
                      shadow-lg ring-2 ring-white
                      transform group-hover:scale-110 transition-transform duration-300
                    ">
                      {currentUser.prenom?.[0]}{currentUser.nom?.[0]}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                  </div>

                  <svg 
                    className={`w-4 h-4 text-gray-500 transition-transform duration-300 ${showUserMenu ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Menu déroulant utilisateur */}
                {showUserMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowUserMenu(false)}
                    />
                    <div 
                      className="
                        absolute right-0 mt-2 w-56 
                        bg-white rounded-2xl shadow-2xl 
                        border border-gray-100 
                        overflow-hidden z-50
                        animate-in fade-in slide-in-from-top-2 duration-200
                      "
                    >
                      <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900">
                          {currentUser.prenom} {currentUser.nom}
                        </p>
                        <p className="text-xs text-gray-600 capitalize mt-0.5">
                          {currentUser.role || 'Administrateur'}
                        </p>
                      </div>
                      
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            logout();
                          }}
                          className="
                            w-full flex items-center px-4 py-2.5 
                            text-sm text-red-600 font-medium
                            hover:bg-red-50 rounded-xl
                            transition-all duration-200
                            group
                          "
                        >
                          <svg 
                            className="w-5 h-5 mr-3 group-hover:translate-x-1 transition-transform duration-200" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path 
                              strokeLinecap="round" 
                              strokeLinejoin="round" 
                              strokeWidth={2} 
                              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                            />
                          </svg>
                          Se déconnecter
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              // Non connecté
              <div className="text-sm text-gray-500 font-medium px-4 py-2">
                Non connecté
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Modal des notifications */}
      <NotificationForm 
        isOpen={showNotifications} 
        onClose={handleCloseNotifications} 
      />
    </>
  );
};

export default Header;