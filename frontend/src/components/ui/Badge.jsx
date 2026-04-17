import React from 'react';

/**
 * Composant Badge réutilisable
 */
const Badge = ({ 
  children, 
  color = 'gray', 
  variant = 'solid',
  className = '',
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
  
  const colors = {
    gray: {
      solid: 'bg-gray-100 text-gray-800',
      outline: 'border border-gray-300 text-gray-700'
    },
    red: {
      solid: 'bg-red-100 text-red-800',
      outline: 'border border-red-300 text-red-700'
    },
    yellow: {
      solid: 'bg-yellow-100 text-yellow-800',
      outline: 'border border-yellow-300 text-yellow-700'
    },
    green: {
      solid: 'bg-green-100 text-green-800',
      outline: 'border border-green-300 text-green-700'
    },
    blue: {
      solid: 'bg-blue-100 text-blue-800',
      outline: 'border border-blue-300 text-blue-700'
    }
  };
  
  const classes = `${baseClasses} ${colors[color]?.[variant] || colors.gray.solid} ${className}`;

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
};

export default Badge;