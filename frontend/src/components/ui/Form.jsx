import React from 'react';

/**
 * Composant Form réutilisable
 */
const Form = ({ 
  children, 
  onSubmit, 
  className = '',
  ...props 
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(e);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className={`space-y-4 ${className}`}
      {...props}
    >
      {children}
    </form>
  );
};

/**
 * Composant FormGroup pour grouper les champs
 */
const FormGroup = ({ children, className = '' }) => (
  <div className={`mb-4 ${className}`}>
    {children}
  </div>
);

/**
 * Composant Label pour les champs de formulaire
 */
const Label = ({ htmlFor, children, className = '', required = false }) => (
  <label 
    htmlFor={htmlFor} 
    className={`block text-sm font-medium text-gray-700 mb-1 ${className}`}
  >
    {children}
    {required && <span className="text-red-500 ml-1">*</span>}
  </label>
);

/**
 * Composant Input pour les champs de saisie
 */
const Input = ({ 
  label,
  error,
  className = '',
  ...props 
}) => (
  <FormGroup>
    {label && <Label htmlFor={props.id}>{label}</Label>}
    <input
      className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
        error ? 'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500' : ''
      } ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </FormGroup>
);

/**
 * Composant Select pour les listes déroulantes
 */
const Select = ({ 
  label,
  options = [],
  error,
  className = '',
  ...props 
}) => (
  <FormGroup>
    {label && <Label htmlFor={props.id}>{label}</Label>}
    <select
      className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
        error ? 'border-red-300 text-red-900 focus:ring-red-500 focus:border-red-500' : ''
      } ${className}`}
      {...props}
    >
      <option value="">Sélectionnez...</option>
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </FormGroup>
);

/**
 * Composant Textarea pour les zones de texte multilignes
 */
const Textarea = ({ 
  label,
  error,
  className = '',
  ...props 
}) => (
  <FormGroup>
    {label && <Label htmlFor={props.id}>{label}</Label>}
    <textarea
      className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
        error ? 'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500' : ''
      } ${className}`}
      rows={3}
      {...props}
    />
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </FormGroup>
);

// Export par défaut du composant Form
export default Form;

// Export nommé de tous les composants - SUPPRIMER LA LIGNE EN DOUBLE
// NE PAS AJOUTER CETTE LIGNE : export { FormGroup, Label, Input, Select, Textarea };