import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Contexte global de l'application
 * Gère les états partagés au niveau global de l'app
 */
const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [mobileView, setMobileView] = useState(false);

  /**
   * Détecte si l'écran est en mode mobile
   */
  useEffect(() => {
    const checkMobile = () => {
      setMobileView(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  /**
   * Ajoute une notification
   */
  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now(),
      timestamp: new Date(),
      ...notification
    };
    
    setNotifications(prev => [newNotification, ...prev]);
    
    // Suppression automatique après 5 secondes
    setTimeout(() => {
      removeNotification(newNotification.id);
    }, 5000);
  };

  /**
   * Supprime une notification
   */
  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  /**
   * Efface toutes les notifications
   */
  const clearNotifications = () => {
    setNotifications([]);
  };

  /**
   * Bascule l'état de la sidebar
   */
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const value = {
    // État de la sidebar
    sidebarOpen,
    setSidebarOpen,
    toggleSidebar,
    
    // État de chargement global
    loading,
    setLoading,
    
    // Gestion des notifications
    notifications,
    addNotification,
    removeNotification,
    clearNotifications,
    
    // Informations sur la vue
    mobileView
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

/**
 * Hook personnalisé pour utiliser le contexte global
 */
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;