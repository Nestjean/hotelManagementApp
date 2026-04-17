// src/pages/auth/Register.jsx
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useClientAuth } from '../../contexts/ClientAuthContext'
import ShowPassword from '../../components/icons/ShowPassword'
import HidePassword from '../../components/icons/HidePassword'
import TextField from '../../components/forms/fields/TextField'
import IconButton from '../../components/ui/IconButton'
import Loading from '../../components/icons/Loading'
import Button from '../../components/ui/Button'

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    nom: '',
    prenom: '',
    telephone: '',
    adresse: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { register } = useClientAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    setError('')
    setSuccess('')

    const { email, nom, prenom, password, confirmPassword, telephone, adresse } = formData

    if (!email || !nom || !prenom || !password || !confirmPassword) {
      setError('Veuillez remplir tous les champs obligatoires')
      return
    }
    if (!validateEmail(email)) {
      setError('Email invalide')
      return
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères')
      return
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    setLoading(true)
    try {
      console.log('🚀 Début de l\'inscription...')

      const res = await register(email, password, nom, prenom, telephone, adresse)

      console.log('✅ Réponse du serveur:', res)

      if (res.token || res.message) {
        console.log('🎉 Inscription réussie! Redirection...')
        setSuccess('Compte créé avec succès ! Redirection vers l\'accueil...')

        setTimeout(() => {
          navigate('/', { replace: true })
        }, 1500)

      } else {
        const errorMessage = res.error || 'Erreur lors de la création du compte'
        console.error('❌ Erreur d\'inscription:', errorMessage)
        setError(errorMessage)
      }

    } catch (err) {
      console.error('💥 Exception lors de l\'inscription:', err)
      setError(err.message || 'Erreur lors de la création du compte')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Panneau gauche avec logo et slogan */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-500 via-teal-600 to-cyan-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 flex flex-col justify-center items-center w-full px-12">
          {/* Logo Hôtel */}
          <div className="mb-8">
            <div className="bg-white p-6 rounded-3xl shadow-2xl">
              <svg className="w-24 h-24 text-teal-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 10h18M3 10v9a2 2 0 002 2h14a2 2 0 002-2v-9M3 10l9-7 9 7M9 21V14h6v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="7" r="1" fill="currentColor" />
              </svg>
            </div>
          </div>

          <div className="text-center text-white">
            <h1 className="text-5xl font-bold mb-4 tracking-tight">Home Away</h1>
            <p className="text-2xl font-light mb-2">Rejoignez-nous</p>
            <p className="text-xl font-light opacity-90">Créez votre compte en quelques clics</p>
          </div>

          {/* Bouton retour */}
          <button
            onClick={() => navigate('/')}
            className="absolute top-8 left-8 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Panneau droit avec formulaire */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gray-50 py-12">
        <div className="w-full max-w-2xl">
          {/* Logo mobile */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="bg-teal-600 p-4 rounded-2xl">
              <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 10h18M3 10v9a2 2 0 002 2h14a2 2 0 002-2v-9M3 10l9-7 9 7M9 21V14h6v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="7" r="1" fill="currentColor" />
              </svg>
            </div>
          </div>

          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gradient-to-r from-teal-500 to-cyan-600 p-4 rounded-full">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Créer un compte</h2>
            <p className="text-gray-600">Rejoignez notre plateforme de réservation</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded">
                <div className="flex items-start">
                  <svg className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm font-medium">{error}</p>
                </div>
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded">
                <div className="flex items-start">
                  <svg className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm font-medium">{success}</p>
                </div>
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              {/* Prénom et Nom */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Prénom"
                  name="prenom"
                  type="text"
                  required
                  value={formData.prenom}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="Votre prénom"
                />

                <TextField
                  label="Nom"
                  name="nom"
                  type="text"
                  required
                  value={formData.nom}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="Votre nom"
                />

              </div>

              {/* Email */}
              <TextField
                label="Email"
                asterisk
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                placeholder="votre@email.com"
              />

              <TextField
                label="Téléphone"
                name="telephone"
                type="tel"
                value={formData.telephone}
                onChange={handleChange}
                disabled={loading}
                placeholder="+261 34 12 345 67"
              />

              {/* Adresse */}
              <div>
                <label htmlFor="adresse" className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse
                </label>
                <textarea
                  id="adresse"
                  name="adresse"
                  rows="2"
                  value={formData.adresse}
                  onChange={handleChange}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all disabled:opacity-50 resize-none"
                  placeholder="Votre adresse complète"
                />
              </div>

              <TextField
                label="Mot de passe"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                placeholder="Au moins 6 caractères"
                rightSection={
                  <IconButton
                    tabIndex="-1"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <HidePassword /> : <ShowPassword />}
                  </IconButton>
                }
              />

              <TextField
                label="Confirmer le mot de passe"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
                placeholder="Répétez votre mot de passe"
                rightSection={
                  <IconButton
                    tabIndex="-1"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showPassword ? <HidePassword /> : <ShowPassword />}
                  </IconButton>
                }
              />

              <Button type="submit"
                onClick={handleSubmit}
                disabled={loading}
                className="uppercase w-full"
                size="lg"
                variant="secondary"
              >
                {loading ? (
                  <>
                    <Loading />
                    Création en cours...
                  </>
                ) : (
                  'Créer mon compte'
                )}
              </Button>

              {/* Séparateur */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">ou</span>
                </div>
              </div>

              {/* Liens */}
              <div className="text-center">
                <p className="text-gray-600">
                  Vous avez déjà un compte ?{' '}
                  <Link to="/client/login" className="text-teal-600 hover:text-teal-700 font-semibold hover:underline">
                    Se connecter
                  </Link>
                </p>
              </div>

              <div className="text-center pt-2">
                <Link to="/" className="text-gray-500 hover:text-gray-700 text-sm hover:underline inline-flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Retour à l'accueil
                </Link>
              </div>
            </form>

            {/* Informations supplémentaires */}
            <div className="mt-8 bg-teal-50 rounded-xl p-5 border border-teal-100">
              <h3 className="text-sm font-semibold text-teal-800 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Pourquoi créer un compte ?
              </h3>
              <ul className="space-y-2 text-sm text-teal-700">
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Réservations plus rapides et sécurisées
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Accès à l'historique de vos séjours
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Offres exclusives et promotions
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Gestion simplifiée de votre profil
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}