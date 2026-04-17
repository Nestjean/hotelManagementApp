/**
 * Constantes de l'application
 * Centralise toutes les valeurs constantes utilisées dans l'application
 */

// Rôles utilisateur
export const USER_ROLES = {
  ADMIN: 'ROLE_ADMIN',
  MANAGER: 'ROLE_MANAGER',
  EMPLOYEE: 'ROLE_EMPLOYEE',
  CLIENT: 'ROLE_CLIENT'
};

// Permissions
export const PERMISSIONS = {
  // Gestion des hôtels
  HOTEL_VIEW: 'HOTEL_VIEW',
  HOTEL_CREATE: 'HOTEL_CREATE',
  HOTEL_EDIT: 'HOTEL_EDIT',
  HOTEL_DELETE: 'HOTEL_DELETE',
  
  // Gestion des chambres
  ROOM_VIEW: 'ROOM_VIEW',
  ROOM_CREATE: 'ROOM_CREATE',
  ROOM_EDIT: 'ROOM_EDIT',
  ROOM_DELETE: 'ROOM_DELETE',
  
  // Gestion des réservations
  RESERVATION_VIEW: 'RESERVATION_VIEW',
  RESERVATION_CREATE: 'RESERVATION_CREATE',
  RESERVATION_EDIT: 'RESERVATION_EDIT',
  RESERVATION_CANCEL: 'RESERVATION_CANCEL',
  
  // Gestion des clients
  CLIENT_VIEW: 'CLIENT_VIEW',
  CLIENT_CREATE: 'CLIENT_CREATE',
  CLIENT_EDIT: 'CLIENT_EDIT',
  CLIENT_DELETE: 'CLIENT_DELETE',
  
  // Gestion des employés
  EMPLOYEE_VIEW: 'EMPLOYEE_VIEW',
  EMPLOYEE_CREATE: 'EMPLOYEE_CREATE',
  EMPLOYEE_EDIT: 'EMPLOYEE_EDIT',
  EMPLOYEE_DELETE: 'EMPLOYEE_DELETE',
  
  // Gestion des avis
  REVIEW_VIEW: 'REVIEW_VIEW',
  REVIEW_EDIT: 'REVIEW_EDIT',
  REVIEW_DELETE: 'REVIEW_DELETE',
  
  // Statistiques
  STATS_VIEW: 'STATS_VIEW'
};

// Statuts des réservations
export const RESERVATION_STATUS = {
  PENDING: 'en_attente',
  CONFIRMED: 'confirmee',
  CHECKED_IN: 'en_sejour',
  CHECKED_OUT: 'terminee',
  CANCELLED: 'annulee',
  NO_SHOW: 'no_show'
};

// Statuts des chambres
export const ROOM_STATUS = {
  AVAILABLE: 'disponible',
  OCCUPIED: 'occupee',
  MAINTENANCE: 'maintenance',
  CLEANING: 'nettoyage',
  RESERVED: 'reservee'
};

// Types de chambres
export const ROOM_TYPES = {
  SINGLE: 'single',
  DOUBLE: 'double',
  TWIN: 'twin',
  SUITE: 'suite',
  DELUXE: 'deluxe',
  FAMILY: 'familiale'
};

// Équipements des chambres
export const ROOM_AMENITIES = {
  WIFI: 'wifi',
  TV: 'tv',
  AIR_CONDITIONING: 'climatisation',
  MINIBAR: 'minibar',
  SAFE: 'coffre',
  HAIRDRYER: 'seche_cheveux',
  ROOM_SERVICE: 'service_chambre',
  BREAKFAST: 'petit_dejeuner',
  PARKING: 'parking',
  POOL: 'piscine',
  GYM: 'salle_sport',
  SPA: 'spa'
};

// Périodes pour les filtres
export const TIME_PERIODS = {
  TODAY: 'today',
  WEEK: 'week',
  MONTH: 'month',
  YEAR: 'year',
  CUSTOM: 'custom'
};

// Jours de la semaine
export const DAYS_OF_WEEK = {
  0: 'dimanche',
  1: 'lundi',
  2: 'mardi',
  3: 'mercredi',
  4: 'jeudi',
  5: 'vendredi',
  6: 'samedi'
};

// Mois de l'année
export const MONTHS = {
  0: 'janvier',
  1: 'février',
  2: 'mars',
  3: 'avril',
  4: 'mai',
  5: 'juin',
  6: 'juillet',
  7: 'août',
  8: 'septembre',
  9: 'octobre',
  10: 'novembre',
  11: 'décembre'
};

// Codes de pays
export const COUNTRIES = {
  FR: 'France',
  BE: 'Belgique',
  CH: 'Suisse',
  CA: 'Canada',
  US: 'États-Unis',
  GB: 'Royaume-Uni',
  DE: 'Allemagne',
  ES: 'Espagne',
  IT: 'Italie',
  PT: 'Portugal'
};

// Langues supportées
export const LANGUAGES = {
  fr: 'Français',
  en: 'English',
  es: 'Español',
  de: 'Deutsch',
  it: 'Italiano'
};

// Devises
export const CURRENCIES = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  CHF: 'CHF',
  CAD: 'CAD$'
};

// Tailles de page pour la pagination
export const PAGE_SIZES = [10, 25, 50, 100];

// Durées de séjour maximum
export const MAX_STAY_DURATION = 30; // jours

// Âge minimum pour réserver
export const MIN_AGE_FOR_BOOKING = 18;

// Configuration des notifications
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Timeouts pour les requêtes API (en millisecondes)
export const API_TIMEOUTS = {
  DEFAULT: 30000,
  UPLOAD: 60000,
  AUTH: 15000
};

// Formats de date
export const DATE_FORMATS = {
  DISPLAY: 'DD/MM/YYYY',
  API: 'YYYY-MM-DD',
  TIME: 'HH:mm',
  DATETIME: 'DD/MM/YYYY HH:mm'
};

// Routes protégées
export const PROTECTED_ROUTES = [
  '/admin',
  '/profile',
  '/reservations'
];

// Routes accessibles sans authentification
export const PUBLIC_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password'
];

// Configuration des uploads
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword']
};

// Codes d'erreur courants
export const ERROR_CODES = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 422,
  SERVER_ERROR: 500,
  NETWORK_ERROR: 'NETWORK_ERROR'
};

// Messages d'erreur par défaut
export const ERROR_MESSAGES = {
  DEFAULT: 'Une erreur est survenue',
  NETWORK: 'Problème de connexion réseau',
  UNAUTHORIZED: 'Accès non autorisé',
  FORBIDDEN: 'Action non permise',
  NOT_FOUND: 'Ressource non trouvée',
  VALIDATION: 'Données invalides'
};

export default {
  USER_ROLES,
  PERMISSIONS,
  RESERVATION_STATUS,
  ROOM_STATUS,
  ROOM_TYPES,
  ROOM_AMENITIES,
  TIME_PERIODS,
  COUNTRIES,
  LANGUAGES,
  CURRENCIES,
  PAGE_SIZES,
  NOTIFICATION_TYPES,
  DATE_FORMATS,
  ERROR_CODES,
  ERROR_MESSAGES
};