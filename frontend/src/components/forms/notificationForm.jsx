// src/components/forms/notificationForm.jsx
import React, { useState, useEffect } from 'react';
import notificationService from '../../services/notificationService';

const NotificationForm = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await notificationService.getNotifications();
      if (response.success) {
        setNotifications(response.notifications || []);
      } else {
        setError(response.error || 'Erreur lors du chargement des notifications');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await notificationService.markAllAsRead();
      if (response.success) {
        // Recharger les notifications
        await loadNotifications();
        // Fermer le modal après un court délai
        setTimeout(() => {
          onClose();
        }, 1000);
      }
    } catch (err) {
      setError('Erreur lors du marquage comme lu');
      console.error('Erreur:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      // Mettre à jour localement
      setNotifications(prev => 
        prev.filter(notif => notif.id !== notificationId)
      );
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold">
            Notifications ({notifications.length})
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition duration-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement des notifications...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="text-red-600 mb-4">{error}</div>
              <button
                onClick={loadNotifications}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition duration-200"
              >
                Réessayer
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
              <p className="text-gray-600">Aucune nouvelle notification</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition duration-200"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900">{notification.sujet}</h3>
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm transition duration-200"
                    >
                      Marquer comme lu
                    </button>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-gray-700">{notification.message}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <strong>Client:</strong> {notification.client.prenom} {notification.client.nom}
                    </div>
                    <div>
                      <strong>Email:</strong> {notification.client.email}
                    </div>
                    <div>
                      <strong>Téléphone:</strong> {notification.client.telephone || 'Non renseigné'}
                    </div>
                    <div>
                      <strong>Date:</strong> {new Date(notification.dateContact).toLocaleString('fr-FR')}
                    </div>
                  </div>

                  {notification.typeContact && (
                    <div className="mt-2">
                      <span className="inline-block bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs">
                        {notification.typeContact}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {notifications.length} notification(s) non lue(s)
              </span>
              <button
                onClick={handleMarkAllAsRead}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition duration-200"
              >
                Tout marquer comme lu
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationForm;