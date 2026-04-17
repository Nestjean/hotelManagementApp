// src/components/common/ErrorBoundary.jsx

import React from 'react';

/**
 * Composant ErrorBoundary pour capturer les erreurs JavaScript
 * Affiche un message d'erreur au lieu de faire planter l'application
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  
  // Méthode appelée quand une erreur est capturée
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  // Méthode appelée après qu'une erreur a été capturée
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary a capturé une erreur:', error, errorInfo);
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }
  
  // Réinitialiser l'état d'erreur
  resetError = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            <div>
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                Oups ! Quelque chose s'est mal passé
              </h2>
              <p className="mt-2 text-center text-sm text-gray-600">
                Une erreur inattendue s'est produite. Veuillez réessayer.
              </p>
            </div>
            
            <div className="mt-8 space-y-4">
              <button
                onClick={this.resetError}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Réessayer
              </button>
              
              <button
                onClick={() => window.location.reload()}
                className="group relative w-full flex justify-center py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Recharger la page
              </button>
            </div>
            
            {/* Détails de l'erreur (en développement) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-sm text-gray-500">
                <summary className="cursor-pointer">Détails de l'erreur (développement)</summary>
                <div className="mt-2 p-4 bg-red-50 rounded-md overflow-auto">
                  <strong>{this.state.error.toString()}</strong>
                  <br />
                  <pre className="mt-2 text-xs">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }
    
    return this.props.children;
  }
}

export default ErrorBoundary;