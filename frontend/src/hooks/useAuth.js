import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

/**
 * Hook personnalisé pour la gestion de l'authentification
 * Fournit les états et méthodes liés à l'authentification
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

/**
 * Hook pour gérer les permissions et rôles utilisateur
 * @returns {Object} Méthodes de vérification des permissions
 */
export const usePermissions = () => {
  const { user } = useAuth();

  /**
   * Vérifie si l'utilisateur a un rôle spécifique
   * @param {string|Array} roles - Rôle ou liste de rôles
   * @returns {boolean} True si l'utilisateur a le rôle
   */
  const hasRole = (roles) => {
    if (!user) return false;
    
    const userRoles = user.roles || [];
    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    
    return requiredRoles.some(role => userRoles.includes(role));
  };

  /**
   * Vérifie si l'utilisateur a une permission spécifique
   * @param {string} permission - Permission à vérifier
   * @returns {boolean} True si l'utilisateur a la permission
   */
  const can = (permission) => {
    if (!user) return false;
    
    const userPermissions = user.permissions || [];
    return userPermissions.includes(permission);
  };

  /**
   * Vérifie si l'utilisateur peut effectuer une action sur une ressource
   * @param {string} action - Action à effectuer
   * @param {string} resource - Ressource cible
   * @returns {boolean} True si l'action est autorisée
   */
  const canAccess = (action, resource) => {
    return can(`${action}_${resource}`);
  };

  return {
    hasRole,
    can,
    canAccess
  };
};

/**
 * Hook pour gérer l'authentification avec des états locaux
 * Utile pour les composants d'authentification
 */
export const useAuthForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Valide le formulaire de connexion
   * @returns {boolean} True si le formulaire est valide
   */
  const validateLoginForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'L\'email est invalide';
    }

    if (!password) {
      newErrors.password = 'Le mot de passe est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Valide le formulaire d'inscription
   * @returns {boolean} True si le formulaire est valide
   */
  const validateRegisterForm = () => {
    const newErrors = validateLoginForm();

    if (!confirmPassword) {
      newErrors.confirmPassword = 'La confirmation du mot de passe est requise';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Réinitialise le formulaire
   */
  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setRememberMe(false);
    setErrors({});
  };

  return {
    // États
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    rememberMe,
    setRememberMe,
    errors,
    setErrors,
    isLoading,
    setIsLoading,

    // Méthodes
    validateLoginForm,
    validateRegisterForm,
    resetForm
  };
};