/**
 * Validateurs pour les formulaires et données
 * Centralise toutes les règles de validation de l'application
 */

/**
 * Valide un email
 * @param {string} email - Email à valider
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateEmail = (email) => {
  if (!email) {
    return 'L\'email est requis';
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'L\'email est invalide';
  }
  
  return null;
};

/**
 * Valide un mot de passe
 * @param {string} password - Mot de passe à valider
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validatePassword = (password) => {
  if (!password) {
    return 'Le mot de passe est requis';
  }
  
  if (password.length < 8) {
    return 'Le mot de passe doit contenir au moins 8 caractères';
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    return 'Le mot de passe doit contenir au moins une minuscule';
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    return 'Le mot de passe doit contenir au moins une majuscule';
  }
  
  if (!/(?=.*\d)/.test(password)) {
    return 'Le mot de passe doit contenir au moins un chiffre';
  }
  
  if (!/(?=.*[@$!%*?&])/.test(password)) {
    return 'Le mot de passe doit contenir au moins un caractère spécial';
  }
  
  return null;
};

/**
 * Valide une confirmation de mot de passe
 * @param {string} password - Mot de passe
 * @param {string} confirmPassword - Confirmation
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validatePasswordConfirmation = (password, confirmPassword) => {
  if (!confirmPassword) {
    return 'La confirmation du mot de passe est requise';
  }
  
  if (password !== confirmPassword) {
    return 'Les mots de passe ne correspondent pas';
  }
  
  return null;
};

/**
 * Valide un nom
 * @param {string} name - Nom à valider
 * @param {string} fieldName - Nom du champ (pour le message)
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateName = (name, fieldName = 'Le nom') => {
  if (!name) {
    return `${fieldName} est requis`;
  }
  
  if (name.length < 2) {
    return `${fieldName} doit contenir au moins 2 caractères`;
  }
  
  if (!/^[a-zA-ZÀ-ÿ\s\-']+$/.test(name)) {
    return `${fieldName} contient des caractères invalides`;
  }
  
  return null;
};

/**
 * Valide un numéro de téléphone
 * @param {string} phone - Numéro de téléphone
 * @param {string} country - Pays pour la validation
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validatePhone = (phone, country = 'fr') => {
  if (!phone) {
    return 'Le numéro de téléphone est requis';
  }
  
  const cleaned = phone.replace(/\s/g, '');
  
  const patterns = {
    fr: /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/,
    be: /^(?:(?:\+|00)32|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/,
    us: /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/
  };
  
  const pattern = patterns[country] || patterns.fr;
  if (!pattern.test(cleaned)) {
    return 'Le numéro de téléphone est invalide';
  }
  
  return null;
};

/**
 * Valide une date
 * @param {string} date - Date à valider
 * @param {Object} options - Options de validation
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateDate = (date, options = {}) => {
  if (!date) {
    return options.required ? 'La date est requise' : null;
  }
  
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) {
    return 'La date est invalide';
  }
  
  if (options.minDate && dateObj < new Date(options.minDate)) {
    return `La date ne peut pas être avant le ${formatDate(options.minDate)}`;
  }
  
  if (options.maxDate && dateObj > new Date(options.maxDate)) {
    return `La date ne peut pas être après le ${formatDate(options.maxDate)}`;
  }
  
  if (options.futureOnly && dateObj <= new Date()) {
    return 'La date doit être dans le futur';
  }
  
  if (options.pastOnly && dateObj >= new Date()) {
    return 'La date doit être dans le passé';
  }
  
  return null;
};

/**
 * Valide une période (dates de début et fin)
 * @param {string} startDate - Date de début
 * @param {string} endDate - Date de fin
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateDateRange = (startDate, endDate) => {
  const startError = validateDate(startDate, { required: true });
  if (startError) return `Date de début: ${startError}`;
  
  const endError = validateDate(endDate, { required: true });
  if (endError) return `Date de fin: ${endError}`;
  
  const startObj = new Date(startDate);
  const endObj = new Date(endDate);
  
  if (endObj <= startObj) {
    return 'La date de fin doit être après la date de début';
  }
  
  const maxStay = 30; // jours
  const diffTime = Math.abs(endObj - startObj);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays > maxStay) {
    return `La durée du séjour ne peut pas dépasser ${maxStay} jours`;
  }
  
  return null;
};

/**
 * Valide un nombre
 * @param {number} value - Valeur à valider
 * @param {Object} options - Options de validation
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateNumber = (value, options = {}) => {
  if (value == null || value === '') {
    return options.required ? 'Ce champ est requis' : null;
  }
  
  const num = Number(value);
  if (isNaN(num)) {
    return 'Veuillez saisir un nombre valide';
  }
  
  if (options.min !== undefined && num < options.min) {
    return `La valeur doit être au moins ${options.min}`;
  }
  
  if (options.max !== undefined && num > options.max) {
    return `La valeur ne peut pas dépasser ${options.max}`;
  }
  
  if (options.integer && !Number.isInteger(num)) {
    return 'La valeur doit être un nombre entier';
  }
  
  if (options.positive && num <= 0) {
    return 'La valeur doit être positive';
  }
  
  return null;
};

/**
 * Valide un prix
 * @param {number} price - Prix à valider
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validatePrice = (price) => {
  return validateNumber(price, {
    required: true,
    min: 0,
    message: 'Le prix est invalide'
  });
};

/**
 * Valide un pourcentage
 * @param {number} percentage - Pourcentage à valider
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validatePercentage = (percentage) => {
  return validateNumber(percentage, {
    required: true,
    min: 0,
    max: 100,
    message: 'Le pourcentage doit être entre 0 et 100'
  });
};

/**
 * Valide une adresse
 * @param {Object} address - Adresse à valider
 * @returns {Object} Erreurs par champ
 */
export const validateAddress = (address) => {
  const errors = {};
  
  if (!address?.rue) {
    errors.rue = 'La rue est requise';
  }
  
  if (!address?.codePostal) {
    errors.codePostal = 'Le code postal est requis';
  } else if (!/^\d{5}$/.test(address.codePostal)) {
    errors.codePostal = 'Le code postal est invalide';
  }
  
  if (!address?.ville) {
    errors.ville = 'La ville est requise';
  }
  
  if (!address?.pays) {
    errors.pays = 'Le pays est requis';
  }
  
  return Object.keys(errors).length > 0 ? errors : null;
};

/**
 * Valide les informations de carte de crédit
 * @param {Object} card - Informations de carte
 * @returns {Object} Erreurs par champ
 */
export const validateCreditCard = (card) => {
  const errors = {};
  
  if (!card?.number) {
    errors.number = 'Le numéro de carte est requis';
  } else if (!/^\d{16}$/.test(card.number.replace(/\s/g, ''))) {
    errors.number = 'Le numéro de carte est invalide';
  }
  
  if (!card?.holder) {
    errors.holder = 'Le titulaire de la carte est requis';
  }
  
  if (!card?.expiry) {
    errors.expiry = 'La date d\'expiration est requise';
  } else {
    const [month, year] = card.expiry.split('/');
    const now = new Date();
    const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
    
    if (expiryDate < now) {
      errors.expiry = 'La carte est expirée';
    }
  }
  
  if (!card?.cvv) {
    errors.cvv = 'Le code CVV est requis';
  } else if (!/^\d{3,4}$/.test(card.cvv)) {
    errors.cvv = 'Le code CVV est invalide';
  }
  
  return Object.keys(errors).length > 0 ? errors : null;
};

/**
 * Valide un fichier
 * @param {File} file - Fichier à valider
 * @param {Object} options - Options de validation
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateFile = (file, options = {}) => {
  if (!file) {
    return options.required ? 'Le fichier est requis' : null;
  }
  
  if (options.maxSize && file.size > options.maxSize) {
    const maxSizeMB = options.maxSize / (1024 * 1024);
    return `Le fichier ne doit pas dépasser ${maxSizeMB}MB`;
  }
  
  if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
    return `Type de fichier non autorisé. Types acceptés: ${options.allowedTypes.join(', ')}`;
  }
  
  return null;
};

/**
 * Valide une URL
 * @param {string} url - URL à valider
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateUrl = (url) => {
  if (!url) {
    return 'L\'URL est requise';
  }
  
  try {
    new URL(url);
    return null;
  } catch {
    return 'L\'URL est invalide';
  }
};

/**
 * Valide un code postal
 * @param {string} postalCode - Code postal à valider
 * @param {string} country - Pays pour la validation
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validatePostalCode = (postalCode, country = 'fr') => {
  if (!postalCode) {
    return 'Le code postal est requis';
  }
  
  const patterns = {
    fr: /^\d{5}$/,
    be: /^\d{4}$/,
    us: /^\d{5}(-\d{4})?$/,
    ca: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/
  };
  
  const pattern = patterns[country] || patterns.fr;
  if (!pattern.test(postalCode.replace(/\s/g, ''))) {
    return 'Le code postal est invalide';
  }
  
  return null;
};

/**
 * Valide un numéro de sécurité sociale
 * @param {string} ssn - Numéro de sécurité sociale
 * @returns {string|null} Message d'erreur ou null si valide
 */
export const validateSSN = (ssn) => {
  if (!ssn) {
    return 'Le numéro de sécurité sociale est requis';
  }
  
  // Format français : 1 84 12 76 123 456 89
  const cleaned = ssn.replace(/\s/g, '');
  const pattern = /^[12][0-9]{2}(0[1-9]|1[0-2])(2[AB]|[0-9]{2})[0-9]{3}[0-9]{3}([0-9]{2})$/;
  
  if (!pattern.test(cleaned)) {
    return 'Le numéro de sécurité sociale est invalide';
  }
  
  // Vérification de la clé
  const key = parseInt(cleaned.substr(13, 2));
  const number = parseInt(cleaned.substr(0, 13));
  
  if ((97 - (number % 97)) !== key) {
    return 'La clé de sécurité sociale est invalide';
  }
  
  return null;
};

/**
 * Valide un formulaire complet
 * @param {Object} data - Données du formulaire
 * @param {Object} rules - Règles de validation
 * @returns {Object} Erreurs par champ
 */
export const validateForm = (data, rules) => {
  const errors = {};
  
  Object.entries(rules).forEach(([field, fieldRules]) => {
    const value = data[field];
    
    for (const rule of fieldRules) {
      const error = rule.validator(value, rule.options);
      if (error) {
        errors[field] = error;
        break;
      }
    }
  });
  
  return errors;
};

/**
 * Crée un validateur personnalisé
 * @param {Function} validator - Fonction de validation
 * @param {string} message - Message d'erreur
 * @returns {Function} Validateur configuré
 */
export const createValidator = (validator, message) => {
  return (value) => {
    return validator(value) ? null : message;
  };
};

// Import des helpers pour les validateurs
import { formatDate } from './helpers';

export default {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateName,
  validatePhone,
  validateDate,
  validateDateRange,
  validateNumber,
  validatePrice,
  validatePercentage,
  validateAddress,
  validateCreditCard,
  validateFile,
  validateUrl,
  validatePostalCode,
  validateSSN,
  validateForm,
  createValidator
};