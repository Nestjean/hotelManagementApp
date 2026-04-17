import React from 'react';

import { twMerge } from "tailwind-merge";

// Classes de base communes à tous les boutons
const baseClasses = 'font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100 flex items-center justify-center';

// Classes pour les différentes variantes
const variantClasses = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 disabled:bg-blue-300',
  secondary: 'bg-teal-600 hover:bg-teal-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
  neutral: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500 disabled:bg-gray-300',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 disabled:bg-red-300',
  success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 disabled:bg-green-300',
  outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-blue-500 disabled:text-gray-400'
};

// Classes pour les différentes tailles
const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base'
};

/**
 * Composant Button réutilisable avec différentes variantes
 * @param {string} variant - Type de bouton (primary, secondary, danger, success)
 * @param {string} size - Taille du bouton (sm, md, lg)
 * @param {boolean} disabled - État désactivé
 * @param {function} onClick - Fonction de clic
 * @param {ReactNode} children - Contenu du bouton
 * @param {string} className - Classes CSS supplémentaires
 */
const Button = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  children,
  className = '',
  type = 'button',
  ...props
}) => {

  const classes = twMerge(baseClasses, variantClasses[variant], sizeClasses[size], className);

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;