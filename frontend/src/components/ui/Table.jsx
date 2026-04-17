// src/components/ui/Table.jsx

import React from 'react';

/**
 * Composant Table réutilisable avec fonctionnalités avancées
 * @param {Array} columns - Configuration des colonnes
 * @param {Array} data - Données à afficher
 * @param {function} renderRow - Fonction de rendu personnalisée pour les lignes
 * @param {boolean} loading - État de chargement
 * @param {string} emptyMessage - Message quand il n'y a pas de données
 * @param {function} onRowClick - Fonction de clic sur une ligne
 */
const Table = ({ 
  columns = [], 
  data = [], 
  renderRow,
  loading = false,
  emptyMessage = "Aucune donnée disponible",
  onRowClick,
  className = ''
}) => {
  // Rendu par défaut d'une ligne si aucune fonction personnalisée n'est fournie
  const defaultRenderRow = (item, index) => (
    <tr 
      key={index} 
      className={`border-b border-gray-200 hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
      onClick={() => onRowClick && onRowClick(item)}
    >
      {columns.map((column, colIndex) => (
        <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          {column.render ? column.render(item) : item[column.key]}
        </td>
      ))}
    </tr>
  );
  
  // Rendu pendant le chargement
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`bg-white rounded-lg shadow overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          {/* En-tête du tableau */}
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={index}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          
          {/* Corps du tableau */}
          <tbody className="bg-white divide-y divide-gray-200">
            {data.length > 0 ? (
              data.map((item, index) => 
                renderRow ? renderRow(item, index) : defaultRenderRow(item, index)
              )
            ) : (
              <tr>
                <td 
                  colSpan={columns.length} 
                  className="px-6 py-8 text-center text-sm text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;