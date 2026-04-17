/**
 * Utilitaires généraux pour l'application
 * Fonctions helper réutilisables dans tout le projet
 */

/**
 * Formate un nombre en prix avec devise
 * @param {number} amount - Montant à formater
 * @param {string} currency - Devise (par défaut EUR)
 * @param {string} locale - Locale (par défaut fr-FR)
 * @returns {string} Prix formaté
 */
export const formatPrice = (amount, currency = 'EUR', locale = 'fr-FR') => {
  if (amount == null || isNaN(amount)) return '-';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency
  }).format(amount);
};

/**
 * Formate une date selon le format spécifié
 * @param {Date|string} date - Date à formater
 * @param {string} format - Format de sortie
 * @returns {string} Date formatée
 */
export const formatDate = (date, format = 'display') => {
  if (!date) return '';
  
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return '';
  
  const formats = {
    display: 'dd/MM/yyyy',
    api: 'yyyy-MM-dd',
    time: 'HH:mm',
    datetime: 'dd/MM/yyyy HH:mm',
    full: 'dd MMMM yyyy',
    relative: 'relative'
  };
  
  const selectedFormat = formats[format] || format;
  
  if (selectedFormat === 'relative') {
    return getRelativeTime(dateObj);
  }
  
  // Implémentation basique - à remplacer par une librairie comme date-fns
  const day = dateObj.getDate().toString().padStart(2, '0');
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
  const year = dateObj.getFullYear();
  const hours = dateObj.getHours().toString().padStart(2, '0');
  const minutes = dateObj.getMinutes().toString().padStart(2, '0');
  
  return selectedFormat
    .replace('dd', day)
    .replace('MM', month)
    .replace('yyyy', year)
    .replace('HH', hours)
    .replace('mm', minutes);
};

/**
 * Calcule le temps relatif (il y a...)
 * @param {Date} date - Date de référence
 * @returns {string} Temps relatif formaté
 */
export const getRelativeTime = (date) => {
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
  if (diffDays < 7) return `il y a ${diffDays} jours`;
  if (diffDays < 30) return `il y a ${Math.floor(diffDays / 7)} semaines`;
  if (diffDays < 365) return `il y a ${Math.floor(diffDays / 30)} mois`;
  return `il y a ${Math.floor(diffDays / 365)} ans`;
};

/**
 * Génère un identifiant unique
 * @param {string} prefix - Préfixe optionnel
 * @returns {string} ID unique
 */
export const generateId = (prefix = '') => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `${prefix}${timestamp}${random}`;
};

/**
 * Tronque un texte à une longueur spécifique
 * @param {string} text - Texte à tronquer
 * @param {number} maxLength - Longueur maximum
 * @param {string} suffix - Suffix à ajouter (par défaut "...")
 * @returns {string} Texte tronqué
 */
export const truncateText = (text, maxLength = 100, suffix = '...') => {
  if (!text || text.length <= maxLength) return text;
  return text.substr(0, maxLength - suffix.length) + suffix;
};

/**
 * Capitalise la première lettre d'une chaîne
 * @param {string} str - Chaîne à capitaliser
 * @returns {string} Chaîne capitalisée
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Capitalise chaque mot d'une phrase
 * @param {string} str - Phrase à capitaliser
 * @returns {string} Phrase capitalisée
 */
export const capitalizeWords = (str) => {
  if (!str) return '';
  return str.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
};

/**
 * Formate un numéro de téléphone
 * @param {string} phone - Numéro de téléphone
 * @param {string} country - Pays (fr, be, etc.)
 * @returns {string} Numéro formaté
 */
export const formatPhoneNumber = (phone, country = 'fr') => {
  if (!phone) return '';
  
  const cleaned = phone.replace(/\D/g, '');
  
  const formats = {
    fr: (num) => num.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5'),
    be: (num) => num.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4'),
    us: (num) => num.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3')
  };
  
  const formatter = formats[country] || formats.fr;
  return formatter(cleaned);
};

/**
 * Valide une adresse email
 * @param {string} email - Email à valider
 * @returns {boolean} True si l'email est valide
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Débounce une fonction
 * @param {Function} func - Fonction à débouncer
 * @param {number} wait - Délai d'attente en ms
 * @returns {Function} Fonction débouncée
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle une fonction
 * @param {Function} func - Fonction à throttler
 * @param {number} limit - Limite de temps en ms
 * @returns {Function} Fonction throttlée
 */
export const throttle = (func, limit) => {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * Deep clone un objet
 * @param {*} obj - Objet à cloner
 * @returns {*} Clone de l'objet
 */
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
};

/**
 * Fusionne deux objets profondément
 * @param {Object} target - Objet cible
 * @param {Object} source - Objet source
 * @returns {Object} Objet fusionné
 */
export const deepMerge = (target, source) => {
  const output = { ...target };
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          output[key] = source[key];
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        output[key] = source[key];
      }
    });
  }
  
  return output;
};

/**
 * Vérifie si une valeur est un objet
 * @param {*} item - Valeur à vérifier
 * @returns {boolean} True si c'est un objet
 */
export const isObject = (item) => {
  return item && typeof item === 'object' && !Array.isArray(item);
};

/**
 * Supprime les propriétés undefined d'un objet
 * @param {Object} obj - Objet à nettoyer
 * @returns {Object} Objet nettoyé
 */
export const removeUndefined = (obj) => {
  const cleaned = { ...obj };
  Object.keys(cleaned).forEach(key => {
    if (cleaned[key] === undefined) {
      delete cleaned[key];
    }
  });
  return cleaned;
};

/**
 * Convertit un objet en query string
 * @param {Object} params - Paramètres à convertir
 * @returns {string} Query string
 */
export const toQueryString = (params) => {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      if (Array.isArray(value)) {
        value.forEach(item => searchParams.append(key, item));
      } else {
        searchParams.append(key, value);
      }
    }
  });
  
  return searchParams.toString();
};

/**
 * Parse une query string en objet
 * @param {string} queryString - Query string à parser
 * @returns {Object} Objet des paramètres
 */
export const fromQueryString = (queryString) => {
  const params = {};
  const searchParams = new URLSearchParams(queryString);
  
  for (const [key, value] of searchParams.entries()) {
    if (params[key]) {
      if (Array.isArray(params[key])) {
        params[key].push(value);
      } else {
        params[key] = [params[key], value];
      }
    } else {
      params[key] = value;
    }
  }
  
  return params;
};

/**
 * Calcule la différence en jours entre deux dates
 * @param {Date} date1 - Première date
 * @param {Date} date2 - Deuxième date
 * @returns {number} Différence en jours
 */
export const dateDiffInDays = (date1, date2) => {
  const timeDiff = Math.abs(date2.getTime() - date1.getTime());
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

/**
 * Ajoute des jours à une date
 * @param {Date} date - Date de base
 * @param {number} days - Nombre de jours à ajouter
 * @returns {Date} Nouvelle date
 */
export const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/**
 * Vérifie si une date est dans le futur
 * @param {Date} date - Date à vérifier
 * @returns {boolean} True si la date est dans le futur
 */
export const isFutureDate = (date) => {
  return new Date(date) > new Date();
};

/**
 * Vérifie si une date est dans le passé
 * @param {Date} date - Date à vérifier
 * @returns {boolean} True si la date est dans le passé
 */
export const isPastDate = (date) => {
  return new Date(date) < new Date();
};

/**
 * Génère un nombre aléatoire dans une plage
 * @param {number} min - Valeur minimum
 * @param {number} max - Valeur maximum
 * @returns {number} Nombre aléatoire
 */
export const randomInRange = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Met en pause l'exécution
 * @param {number} ms - Temps d'attente en ms
 * @returns {Promise} Promise résolue après le délai
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Retourne l'initial d'un nom
 * @param {string} name - Nom
 * @returns {string} Initiale
 */
export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map(part => part.charAt(0).toUpperCase())
    .join('')
    .substr(0, 2);
};

export default {
  formatPrice,
  formatDate,
  generateId,
  truncateText,
  capitalize,
  capitalizeWords,
  formatPhoneNumber,
  isValidEmail,
  debounce,
  throttle,
  deepClone,
  deepMerge,
  toQueryString,
  fromQueryString,
  dateDiffInDays,
  addDays,
  isFutureDate,
  isPastDate,
  randomInRange,
  sleep,
  getInitials
};