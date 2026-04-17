import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

/**
 * Page de connexion – Interface entièrement redesignée (style Booknito)
 * Logiques backend conservées intactes.
 */
const Login = () => {
  // États
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [activeForm, setActiveForm] = useState('login'); // login | forgotPassword | signup

  const { login, register, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Ajouter la classe no-scroll au body
    document.body.classList.add('no-scroll');
    
    return () => {
      // Retirer la classe quand le composant est détruit
      document.body.classList.remove('no-scroll');
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  /** VALIDATIONS **/
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePassword = (password) => {
    if (password.length < 6) {
      return { isValid: false, message: 'Le mot de passe doit contenir au moins 6 caractères' };
    }
    return { isValid: true, message: '' };
  };

  const cleanFormData = () => ({
    email: email.trim(),
    password,
    nom: nom.trim(),
    prenom: prenom.trim(),
    confirmPassword
  });

  /** LOGIN **/
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    const formData = cleanFormData();
    if (!formData.email || !formData.password) {
      setError('Veuillez remplir tous les champs');
      setIsLoading(false);
      return;
    }

    if (!validateEmail(formData.email)) {
      setError('Veuillez entrer une adresse email valide');
      setIsLoading(false);
      return;
    }

    try {
      await login(formData.email, formData.password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  /** SIGNUP **/
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    const formData = cleanFormData();
    if (!formData.email || !formData.password || !formData.nom || !formData.prenom || !formData.confirmPassword) {
      setError('Veuillez remplir tous les champs');
      setIsLoading(false);
      return;
    }

    if (!validateEmail(formData.email)) {
      setError('Email invalide');
      setIsLoading(false);
      return;
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      setError(passwordValidation.message);
      setIsLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setIsLoading(false);
      return;
    }

    try {
      await register(formData.email, formData.password, formData.nom, formData.prenom);
      setSuccessMessage('Compte administrateur créé avec succès !');

      setTimeout(() => {
        setActiveForm('login');
        resetForm();
      }, 2000);
    } catch (err) {
      setError(err.message || "Erreur lors de l'inscription");
    } finally {
      setIsLoading(false);
    }
  };

  /** FORGOT PASSWORD **/
  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    if (!email.trim()) {
      setError('Veuillez entrer votre email');
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      setSuccessMessage('Un email de réinitialisation a été envoyé.');
      setTimeout(() => {
        setActiveForm('login');
        resetForm();
      }, 2000);
      setIsLoading(false);
    }, 1000);
  };

  /** RESET FORM **/
  const resetForm = () => {
    setEmail('');
    setPassword('');
    setNom('');
    setPrenom('');
    setConfirmPassword('');
    setError('');
    setSuccessMessage('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  /** Gestion du changement de formulaire **/
  const handleFormChange = (newForm) => {
    setActiveForm(newForm);
    resetForm();
  };

  /** LOGIN FORM **/
  const renderLoginForm = () => (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Connexion à votre compte</h2>
        <p className="text-sm text-gray-500">Veuillez entrer vos identifiants</p>
      </div>

      <form onSubmit={handleLoginSubmit}>
        <div className="mb-4">
          <label className="block text-sm text-gray-700 mb-2">Email</label>
          <input
            type="email"
            value={email}
            disabled={isLoading}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all"
            placeholder="exemple@email.com"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-700 mb-2">Mot de passe</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              disabled={isLoading}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all pr-12"
              placeholder="Entrez votre mot de passe"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-teal-900 text-white py-3 rounded-lg font-medium hover:bg-teal-800 transition-colors mb-4 disabled:opacity-50"
        >
          {isLoading ? 'Connexion...' : 'Connexion'}
        </button>

        <div className="text-center">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleFormChange('signup')}
            className="text-sm text-gray-700 hover:text-teal-800 transition-colors"
          >
            Créer un compte
          </button>
        </div>
      </form>
    </div>
  );

  /** SIGNUP FORM **/
  const renderSignupForm = () => (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Créer un compte</h2>
        <p className="text-sm text-gray-500">Créer un nouveau compte administrateur</p>
      </div>

      <form onSubmit={handleSignupSubmit}>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-700 mb-2">Prénom</label>
            <input
              type="text"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all"
              placeholder="Votre prénom"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-2">Nom</label>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all"
              placeholder="Votre nom"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-700 mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all"
            placeholder="exemple@email.com"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-700 mb-2">Mot de passe</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all pr-12"
              placeholder="Minimum 6 caractères"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-700 mb-2">Confirmer le mot de passe</label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all pr-12"
              placeholder="Confirmez votre mot de passe"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showConfirmPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}
        
        {successMessage && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
            {successMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-teal-900 text-white py-3 rounded-lg font-medium hover:bg-teal-800 transition-colors mb-4 disabled:opacity-50"
        >
          {isLoading ? 'Création...' : 'Créer le compte'}
        </button>

        <div className="text-center">
          <button
            type="button"
            onClick={() => handleFormChange('login')}
            className="text-sm text-gray-700 hover:text-teal-800 transition-colors"
          >
            ← Retour à la connexion
          </button>
        </div>
      </form>
    </div>
  );

  /** FORGOT PASSWORD FORM **/
  const renderForgotPasswordForm = () => (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Mot de passe oublié</h2>
        <p className="text-sm text-gray-500">Recevez un lien de réinitialisation</p>
      </div>

      <form onSubmit={handleForgotPasswordSubmit}>
        <div className="mb-4">
          <label className="block text-sm text-gray-700 mb-2">Adresse email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800 transition-all"
            placeholder="exemple@email.com"
          />
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}
        
        {successMessage && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
            {successMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-teal-900 text-white py-3 rounded-lg font-medium hover:bg-teal-800 transition-colors mb-4 disabled:opacity-50"
        >
          {isLoading ? 'Envoi...' : 'Envoyer le lien'}
        </button>

        <div className="text-center">
          <button
            type="button"
            onClick={() => handleFormChange('login')}
            className="text-sm text-gray-700 hover:text-teal-800 transition-colors"
          >
            ← Retour à la connexion
          </button>
        </div>
      </form>
    </div>
  );

  /** --- UI PRINCIPALE --- **/
  return (
    <div className="min-h-screen flex bg-slate-50">
      
      {/* --- Colonne gauche image stylée "Booknito" --- */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-900 to-teal-800 items-center justify-center p-12">
        <div className="relative">
          <div className="absolute inset-0 bg-white/10 rounded-3xl blur-3xl"></div>
          <div className="relative rounded-3xl overflow-hidden shadow-2xl">
            <img
              src="src/pages/auth/226865952.jpg"
              alt="Hôtel accueil"
              className="w-[500px] h-[650px] object-cover"
            />
          </div>
        </div>
      </div>

      {/* --- Colonne droite formulaire --- */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8">
        <div className="w-full max-w-md">

          {/* Logo style Booknito */}
          <div className="mb-10 flex items-center justify-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                </svg>
              </div>
              <span className="text-xl font-bold text-gray-900">Booknito</span>
            </div>
          </div>

          {/* Formulaire dynamique */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            {activeForm === 'login' && renderLoginForm()}
            {activeForm === 'signup' && renderSignupForm()}
            {activeForm === 'forgotPassword' && renderForgotPasswordForm()}
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;