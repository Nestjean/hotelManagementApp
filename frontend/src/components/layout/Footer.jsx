// src/components/layout/Footer.jsx

import React from 'react';

/**
 * Composant Footer pour l'interface d'administration
 * Affiche les informations de copyright et la version de l'application
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6">
      <div className="flex flex-col md:flex-row justify-between items-center">
        {/* Informations de copyright */}
        <div className="text-sm text-gray-600 mb-2 md:mb-0">
          © {currentYear} Gestion Hôtelière. Tous droits réservés.
        </div>
        
        {/* Liens et informations supplémentaires */}
        <div className="flex items-center space-x-6">
          <span className="text-sm text-gray-500">
            Version 1.0.0
          </span>
          <div className="flex space-x-4">
            <a 
              href="/privacy" 
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Confidentialité
            </a>
            <a 
              href="/terms" 
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Conditions
            </a>
            <a 
              href="/help" 
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Aide
            </a>
          </div>
        </div>
      </div>
      
      {/* Statut du système */}
      <div className="mt-2 text-center md:text-left">
        <div className="inline-flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
          Système opérationnel
        </div>
      </div>
    </footer>
  );
};

export default Footer;