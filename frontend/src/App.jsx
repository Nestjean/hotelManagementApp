// src/App.jsx
import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AdminAuthProvider } from './contexts/AdminAuthContext'
import { ClientAuthProvider } from './contexts/ClientAuthContext'
import { HotelProvider } from './contexts/HotelContext'
import { AppProvider } from './contexts/AppContext'
import ProtectedAdminRoute from './components/common/ProtectedAdminRoute'
import ProtectedClientRoute from './components/common/ProtectedClientRoute'
import Login from './pages/auth/Login'
import ClientLogin from './pages/auth/ClientLogin'
import Register from './pages/auth/Register'
import Dashboard from './pages/admin/Dashboard'
import Hotels from './pages/admin/Hotels'
import HotelDetail from './pages/admin/HotelDetail'
import Reservations from './pages/admin/Reservations'
import ReservationDetail from './pages/admin/ReservationDetail'
import Clients from './pages/admin/Clients'
import ClientDetail from './pages/admin/ClientDetail'
import Chambres from './pages/admin/Chambres'
import ChambreDetail from './pages/admin/ChambreDetail'
import Employes from './pages/admin/Employes'
import Avis from './pages/admin/Avis'
import Statistiques from './pages/admin/Statistiques'
import Layout from './components/layout/Layout'

// Import des pages publiques (client)
import Home from './pages/public/Home'
import HeaderClient from './components/layout/HeaderClient'
import FooterClient from './components/layout/FooterClient'
import ScrollToTop from './components/layout/ScrollToTop'

// Import des pages publiques supplémentaires
import SearchPage from './pages/public/SearchPage'
import HotelPage from './pages/public/HotelPage'
import ContactPage from './pages/public/ContactPage'
import RoomListPage from './pages/public/RoomListPage'
import RoomDetailPage from './pages/public/RoomDetailPage'
import BookingPage from './pages/public/BookingPage'
import ReservationConfirmationPage from './pages/public/ReservationConfirmationPage'
import MyReservationsPage from './pages/public/MyReservationsPage'
import Profile from './pages/user/Profile'

// Import des nouvelles pages
import ModifyReservationPage from './pages/public/ModifyReservationPage'

// Composant Layout Public qui inclut HeaderClient et FooterClient
const PublicLayoutWrapper = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white text-gray-900 overflow-x-hidden">
      <ScrollToTop />
      <HeaderClient />
      <div className="flex-1 w-full overflow-x-hidden mt-32">
        {children}
      </div>
      <FooterClient />
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppProvider>
        {/* ClientAuthProvider pour toutes les routes publiques et client */}
        <ClientAuthProvider>
          <HotelProvider>
            <Routes>
              {/* ==================== ROUTES D'AUTHENTIFICATION ==================== */}
              
              {/* Route de connexion ADMIN - accessible sans authentification */}
              <Route path="/login" element={
                <AdminAuthProvider>
                  <Login />
                </AdminAuthProvider>
              } />
              
              {/* ==================== ROUTES PUBLIQUES ==================== */}
              
              {/* Route racine avec layout public */}
              <Route path="/" element={
                <PublicLayoutWrapper>
                  <Home />
                </PublicLayoutWrapper>
              } />
              
              {/* Pages d'authentification publiques pour les CLIENTS */}
              <Route path="/auth/register" element={
                <PublicLayoutWrapper>
                  <Register />
                </PublicLayoutWrapper>
              } />
              
              <Route path="/client/login" element={
                <PublicLayoutWrapper>
                  <ClientLogin />
                </PublicLayoutWrapper>
              } />
              
              {/* Pages de recherche et découverte */}
              <Route path="/search" element={
                <PublicLayoutWrapper>
                  <SearchPage />
                </PublicLayoutWrapper>
              } />
              
              <Route path="/hotels" element={
                <PublicLayoutWrapper>
                  <HotelPage />
                </PublicLayoutWrapper>
              } />
              
              <Route path="/contact" element={
                <PublicLayoutWrapper>
                  <ContactPage />
                </PublicLayoutWrapper>
              } />
              
              {/* Pages des chambres */}
              <Route path="/hotels/:hotelId/chambres" element={
                <PublicLayoutWrapper>
                  <RoomListPage />
                </PublicLayoutWrapper>
              } />
              
              <Route path="/hotels/:hotelId/chambres/:roomId" element={
                <PublicLayoutWrapper>
                  <RoomDetailPage />
                </PublicLayoutWrapper>
              } />
              
              {/* ==================== NOUVELLES ROUTES DE RÉSERVATION ==================== */}
              
              {/* Page de réservation - accessible sans connexion (mais nécessite email) */}
              <Route path="/booking/:hotelId/:roomId" element={
                <PublicLayoutWrapper>
                  <BookingPage />
                </PublicLayoutWrapper>
              } />
              
              {/* Page de confirmation de réservation */}
              <Route path="/reservation-confirmation" element={
                <PublicLayoutWrapper>
                  <ReservationConfirmationPage />
                </PublicLayoutWrapper>
              } />
              
              {/* ==================== ROUTES PROTÉGÉES POUR CLIENTS CONNECTÉS ==================== */}
              
              {/* Profil utilisateur - réservé aux clients connectés */}
              <Route path="/profile" element={
                <ProtectedClientRoute>
                  <PublicLayoutWrapper>
                    <Profile />
                  </PublicLayoutWrapper>
                </ProtectedClientRoute>
              } />
              
              {/* Mes réservations - réservé aux clients connectés */}
              <Route path="/my-reservations" element={
                <ProtectedClientRoute>
                  <PublicLayoutWrapper>
                    <MyReservationsPage />
                  </PublicLayoutWrapper>
                </ProtectedClientRoute>
              } />

              {/* Modification de réservation - réservé aux clients connectés */}
              <Route path="/modify-reservation" element={
                <ProtectedClientRoute>
                  <PublicLayoutWrapper>
                    <ModifyReservationPage />
                  </PublicLayoutWrapper>
                </ProtectedClientRoute>
              } />

              {/* ==================== ROUTES ADMIN PROTÉGÉES ==================== */}
              
              {/* Routes admin avec leur propre AuthProvider */}
              <Route path="/admin/*" element={
                <AdminAuthProvider>
                  <ProtectedAdminRoute>
                    <Layout />
                  </ProtectedAdminRoute>
                </AdminAuthProvider>
              }>
                {/* Redirection vers le dashboard par défaut */}
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                
                {/* Tableau de bord admin */}
                <Route path="dashboard" element={<Dashboard />} />
                
                {/* Gestion des hôtels */}
                <Route path="hotels" element={<Hotels />} />
                <Route path="hotels/:id" element={<HotelDetail />} />
                
                {/* Gestion des réservations */}
                <Route path="reservations" element={<Reservations />} />
                <Route path="reservations/:id" element={<ReservationDetail />} />
                
                {/* Gestion des clients */}
                <Route path="clients" element={<Clients />} />
                <Route path="clients/:id" element={<ClientDetail />} />
                
                {/* Gestion des chambres */}
                <Route path="chambres" element={<Chambres />} />
                <Route path="chambres/:id" element={<ChambreDetail />} />
                
                {/* Gestion du personnel */}
                <Route path="employes" element={<Employes />} />
                
                {/* Gestion des avis */}
                <Route path="avis" element={<Avis />} />
                
                {/* Statistiques et rapports */}
                <Route path="statistiques" element={<Statistiques />} />
              </Route>

              {/* ==================== ROUTES DE FALLBACK ==================== */}
              
              {/* Redirection pour les routes inconnues */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </HotelProvider>
        </ClientAuthProvider>
      </AppProvider>
    </Router>
  )
}

export default App