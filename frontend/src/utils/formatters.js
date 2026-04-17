/**
 * Formateurs de données
 * Centralise toutes les fonctions de formatage de l'application
 */

/**
 * Formate un nombre avec séparateurs de milliers
 * @param {number} number - Nombre à formater
 * @param {string} locale - Locale (par défaut fr-FR)
 * @returns {string} Nombre formaté
 */
export const formatNumber = (number, locale = 'fr-FR') => {
  if (number == null || isNaN(number)) return '-';
  return new Intl.NumberFormat(locale).format(number);
};

/**
 * Formate un pourcentage
 * @param {number} percentage - Pourcentage à formater
 * @param {number} decimals - Nombre de décimales
 * @returns {string} Pourcentage formaté
 */
export const formatPercentage = (percentage, decimals = 1) => {
  if (percentage == null || isNaN(percentage)) return '-';
  return `${percentage.toFixed(decimals)}%`;
};

/**
 * Formate une durée en heures et minutes
 * @param {number} minutes - Durée en minutes
 * @returns {string} Durée formatée
 */
export const formatDuration = (minutes) => {
  if (minutes == null || isNaN(minutes)) return '-';
  
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) {
    return `${mins}min`;
  }
  
  if (mins === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h${mins.toString().padStart(2, '0')}`;
};

/**
 * Formate une taille de fichier
 * @param {number} bytes - Taille en bytes
 * @returns {string} Taille formatée
 */
export const formatFileSize = (bytes) => {
  if (bytes == null || isNaN(bytes)) return '-';
  
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 Bytes';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Formate un numéro de chambre
 * @param {string|number} roomNumber - Numéro de chambre
 * @param {string} prefix - Préfixe (étage, bâtiment)
 * @returns {string} Numéro de chambre formaté
 */
export const formatRoomNumber = (roomNumber, prefix = '') => {
  if (!roomNumber) return '-';
  
  const formatted = roomNumber.toString().padStart(3, '0');
  return prefix ? `${prefix}-${formatted}` : formatted;
};

/**
 * Formate un statut de réservation
 * @param {string} status - Statut technique
 * @returns {string} Statut formaté pour l'affichage
 */
export const formatReservationStatus = (status) => {
  const statusMap = {
    'en_attente': 'En attente',
    'confirmee': 'Confirmée',
    'en_sejour': 'En séjour',
    'terminee': 'Terminée',
    'annulee': 'Annulée',
    'no_show': 'No Show'
  };
  
  return statusMap[status] || status;
};

/**
 * Formate un statut de chambre
 * @param {string} status - Statut technique
 * @returns {string} Statut formaté pour l'affichage
 */
export const formatRoomStatus = (status) => {
  const statusMap = {
    'disponible': 'Disponible',
    'occupee': 'Occupée',
    'maintenance': 'Maintenance',
    'nettoyage': 'Nettoyage',
    'reservee': 'Réservée'
  };
  
  return statusMap[status] || status;
};

/**
 * Formate un type de chambre
 * @param {string} roomType - Type technique
 * @returns {string} Type formaté pour l'affichage
 */
export const formatRoomType = (roomType) => {
  const typeMap = {
    'single': 'Single',
    'double': 'Double',
    'twin': 'Twin',
    'suite': 'Suite',
    'deluxe': 'Deluxe',
    'familiale': 'Familiale'
  };
  
  return typeMap[roomType] || roomType;
};

/**
 * Formate une liste d'équipements
 * @param {Array} amenities - Liste des équipements
 * @returns {string} Liste formatée
 */
export const formatAmenities = (amenities) => {
  if (!amenities || !Array.isArray(amenities)) return '';
  
  const amenityMap = {
    'wifi': 'Wi-Fi',
    'tv': 'TV',
    'climatisation': 'Climatisation',
    'minibar': 'Minibar',
    'coffre': 'Coffre-fort',
    'seche_cheveux': 'Sèche-cheveux',
    'service_chambre': 'Service chambre',
    'petit_dejeuner': 'Petit déjeuner',
    'parking': 'Parking',
    'piscine': 'Piscine',
    'salle_sport': 'Salle de sport',
    'spa': 'Spa'
  };
  
  return amenities
    .map(amenity => amenityMap[amenity] || amenity)
    .join(', ');
};

/**
 * Formate une note sur 5
 * @param {number} rating - Note (0-5)
 * @param {boolean} showNumber - Afficher le nombre
 * @returns {string} Note formatée
 */
export const formatRating = (rating, showNumber = false) => {
  if (rating == null || isNaN(rating)) return '-';
  
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  let stars = '★'.repeat(fullStars);
  if (hasHalfStar) stars += '½';
  stars += '☆'.repeat(5 - fullStars - (hasHalfStar ? 1 : 0));
  
  return showNumber ? `${stars} (${rating.toFixed(1)})` : stars;
};

/**
 * Formate une adresse complète
 * @param {Object} address - Objet adresse
 * @returns {string} Adresse formatée
 */
export const formatAddress = (address) => {
  if (!address) return '';
  
  const parts = [];
  
  if (address.rue) parts.push(address.rue);
  if (address.complement) parts.push(address.complement);
  
  if (address.codePostal || address.ville) {
    parts.push(`${address.codePostal || ''} ${address.ville || ''}`.trim());
  }
  
  if (address.pays) parts.push(address.pays);
  
  return parts.join(', ');
};

/**
 * Formate un nom complet
 * @param {string} firstName - Prénom
 * @param {string} lastName - Nom
 * @param {boolean} lastNameFirst - Nom en premier
 * @returns {string} Nom complet formaté
 */
export const formatFullName = (firstName, lastName, lastNameFirst = false) => {
  if (!firstName && !lastName) return '';
  
  if (lastNameFirst) {
    return [lastName, firstName].filter(Boolean).join(', ');
  }
  
  return [firstName, lastName].filter(Boolean).join(' ');
};

/**
 * Formate un intervalle de dates
 * @param {string} startDate - Date de début
 * @param {string} endDate - Date de fin
 * @returns {string} Intervalle formaté
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return '';
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Même mois et année
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()} - ${end.getDate()} ${formatDate(end, 'full').split(' ')[1]} ${end.getFullYear()}`;
  }
  
  // Même année
  if (start.getFullYear() === end.getFullYear()) {
    return `${formatDate(start, 'display')} - ${formatDate(end, 'display')}`;
  }
  
  // Années différentes
  return `${formatDate(start, 'display')} - ${formatDate(end, 'display')}`;
};

/**
 * Formate une durée de séjour
 * @param {string} startDate - Date d'arrivée
 * @param {string} endDate - Date de départ
 * @returns {string} Durée formatée
 */
export const formatStayDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return '';
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return '1 nuit';
  return `${diffDays} nuits`;
};

/**
 * Formate un horaire
 * @param {string} time - Heure à formater
 * @param {boolean} includeSeconds - Inclure les secondes
 * @returns {string} Horaire formaté
 */
export const formatTime = (time, includeSeconds = false) => {
  if (!time) return '';
  
  const timeObj = new Date(`2000-01-01T${time}`);
  if (isNaN(timeObj.getTime())) return time;
  
  const hours = timeObj.getHours().toString().padStart(2, '0');
  const minutes = timeObj.getMinutes().toString().padStart(2, '0');
  const seconds = timeObj.getSeconds().toString().padStart(2, '0');
  
  if (includeSeconds) {
    return `${hours}:${minutes}:${seconds}`;
  }
  
  return `${hours}:${minutes}`;
};

/**
 * Formate un timestamp en date relative
 * @param {string} timestamp - Timestamp
 * @returns {string} Date relative formatée
 */
export const formatRelativeTime = (timestamp) => {
  if (!timestamp) return '';
  
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSecs < 60) return 'à l\'instant';
  if (diffMins < 60) return `il y a ${diffMins} min`;
  if (diffHours < 24) return `il y a ${diffHours} h`;
  if (diffDays === 1) return 'hier';
  if (diffDays < 7) return `il y a ${diffDays} j`;
  if (diffDays < 30) return `il y a ${Math.floor(diffDays / 7)} sem`;
  if (diffDays < 365) return `il y a ${Math.floor(diffDays / 30)} mois`;
  return `il y a ${Math.floor(diffDays / 365)} an${Math.floor(diffDays / 365) > 1 ? 's' : ''}`;
};

/**
 * Formate une couleur hexadécimale en nom lisible
 * @param {string} color - Code couleur hex
 * @returns {string} Nom de la couleur
 */
export const formatColorName = (color) => {
  const colorMap = {
    '#FF0000': 'Rouge',
    '#00FF00': 'Vert',
    '#0000FF': 'Bleu',
    '#FFFF00': 'Jaune',
    '#FF00FF': 'Magenta',
    '#00FFFF': 'Cyan',
    '#000000': 'Noir',
    '#FFFFFF': 'Blanc',
    '#808080': 'Gris',
    '#FFA500': 'Orange',
    '#800080': 'Violet',
    '#FFC0CB': 'Rose',
    '#A52A2A': 'Marron'
  };
  
  return colorMap[color.toUpperCase()] || color;
};

/**
 * Formate un booléen en texte lisible
 * @param {boolean} value - Valeur booléenne
 * @param {Object} options - Options de formatage
 * @returns {string} Booléen formaté
 */
export const formatBoolean = (value, options = {}) => {
  const texts = options.texts || { true: 'Oui', false: 'Non' };
  return value ? texts.true : texts.false;
};

/**
 * Formate un rôle utilisateur
 * @param {string} role - Rôle technique
 * @returns {string} Rôle formaté
 */
export const formatUserRole = (role) => {
  const roleMap = {
    'ROLE_ADMIN': 'Administrateur',
    'ROLE_MANAGER': 'Manager',
    'ROLE_EMPLOYEE': 'Employé',
    'ROLE_CLIENT': 'Client'
  };
  
  return roleMap[role] || role;
};

/**
 * Formate une permission
 * @param {string} permission - Permission technique
 * @returns {string} Permission formatée
 */
export const formatPermission = (permission) => {
  const permissionMap = {
    'HOTEL_VIEW': 'Voir les hôtels',
    'HOTEL_CREATE': 'Créer un hôtel',
    'HOTEL_EDIT': 'Modifier un hôtel',
    'HOTEL_DELETE': 'Supprimer un hôtel',
    'ROOM_VIEW': 'Voir les chambres',
    'ROOM_CREATE': 'Créer une chambre',
    'ROOM_EDIT': 'Modifier une chambre',
    'ROOM_DELETE': 'Supprimer une chambre',
    'RESERVATION_VIEW': 'Voir les réservations',
    'RESERVATION_CREATE': 'Créer une réservation',
    'RESERVATION_EDIT': 'Modifier une réservation',
    'RESERVATION_CANCEL': 'Annuler une réservation',
    'CLIENT_VIEW': 'Voir les clients',
    'CLIENT_CREATE': 'Créer un client',
    'CLIENT_EDIT': 'Modifier un client',
    'CLIENT_DELETE': 'Supprimer un client',
    'EMPLOYEE_VIEW': 'Voir les employés',
    'EMPLOYEE_CREATE': 'Créer un employé',
    'EMPLOYEE_EDIT': 'Modifier un employé',
    'EMPLOYEE_DELETE': 'Supprimer un employé',
    'REVIEW_VIEW': 'Voir les avis',
    'REVIEW_EDIT': 'Modifier un avis',
    'REVIEW_DELETE': 'Supprimer un avis',
    'STATS_VIEW': 'Voir les statistiques'
  };
  
  return permissionMap[permission] || permission;
};

export default {
  formatNumber,
  formatPercentage,
  formatDuration,
  formatFileSize,
  formatRoomNumber,
  formatReservationStatus,
  formatRoomStatus,
  formatRoomType,
  formatAmenities,
  formatRating,
  formatAddress,
  formatFullName,
  formatDateRange,
  formatStayDuration,
  formatTime,
  formatRelativeTime,
  formatColorName,
  formatBoolean,
  formatUserRole,
  formatPermission
};