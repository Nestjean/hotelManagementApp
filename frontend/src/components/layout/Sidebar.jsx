// src/components/layout/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

/**
 * Barre latérale de navigation - Version UI/UX améliorée
 */
const Sidebar = ({ open, setOpen }) => {
  const { user, admin } = useAdminAuth();

  // Utiliser user ou admin selon ce qui est disponible
  const currentUser = user || admin;

  const navigation = [
    { 
      name: 'Dashboard', 
      href: '/admin/dashboard', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      color: 'from-blue-500 to-cyan-500'
    },
    { 
      name: 'Hôtels', 
      href: '/admin/hotels', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      color: 'from-purple-500 to-pink-500'
    },
    { 
      name: 'Chambres', 
      href: '/admin/chambres', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4M12 4v16m-4.5-8h9m-9 0a2 2 0 01-2-2v-2a2 2 0 012-2h9a2 2 0 012 2v2a2 2 0 01-2 2m-9 0h9" />
        </svg>
      ),
      color: 'from-green-500 to-teal-500'
    },
    { 
      name: 'Réservations', 
      href: '/admin/reservations', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: 'from-orange-500 to-red-500'
    },
    { 
      name: 'Clients', 
      href: '/admin/clients', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      color: 'from-indigo-500 to-purple-500'
    },
    { 
      name: 'Employés', 
      href: '/admin/employes', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      color: 'from-yellow-500 to-orange-500'
    },
    { 
      name: 'Avis', 
      href: '/admin/avis', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      ),
      color: 'from-pink-500 to-rose-500'
    },
    { 
      name: 'Statistiques', 
      href: '/admin/statistiques', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'from-cyan-500 to-blue-500'
    },
  ];

  return (
    <>
      {/* Overlay mobile amélioré */}
      {open && (
        <div 
          className="
            fixed inset-0 bg-gradient-to-br from-gray-900 to-gray-800 
            bg-opacity-75 backdrop-blur-sm z-30 md:hidden
            animate-in fade-in duration-300
          "
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar amélioré */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-40 w-72
          bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900
          transform transition-all duration-500 ease-out
          ${open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} 
          md:translate-x-0 md:static md:inset-0
          flex flex-col
        `}
      >
        {/* Header Logo amélioré */}
        <div className="relative h-20 flex items-center justify-center border-b border-gray-700 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-10"></div>
          <div className="relative flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-2xl flex items-center justify-center transform hover:scale-110 transition-transform duration-300">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h1 className="text-white text-xl font-bold tracking-tight">Hotel Admin</h1>
              <p className="text-indigo-300 text-xs font-medium">Management Pro</p>
            </div>
          </div>
        </div>
        
        {/* Navigation améliorée */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
          {navigation.map((item, index) => (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={() => window.innerWidth < 768 && setOpen(false)}
              className={({ isActive }) => `
                group flex items-center px-4 py-3.5 rounded-xl
                transition-all duration-300 relative overflow-hidden
                ${isActive 
                  ? 'bg-gradient-to-r ' + item.color + ' text-white shadow-lg shadow-indigo-500/50 scale-105' 
                  : 'text-gray-300 hover:text-white hover:bg-gray-800/50 hover:translate-x-1'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  {!isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/5 to-purple-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  )}
                  
                  <div className={`
                    relative z-10 mr-4 transform transition-all duration-300
                    ${isActive ? 'scale-110' : 'group-hover:scale-110 group-hover:rotate-12'}
                  `}>
                    {item.icon}
                  </div>
                  
                  <span className="relative z-10 font-medium text-sm">
                    {item.name}
                  </span>
                  
                  {isActive && (
                    <div className="ml-auto">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Informations utilisateur en bas améliorées */}
        {currentUser && (
          <div className="p-4 border-t border-gray-700 bg-gray-900/50 backdrop-blur-sm">
            <div className="flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-gray-800 to-gray-700 hover:from-gray-700 hover:to-gray-600 transition-all duration-300 group cursor-pointer">
              <div className="relative">
                <div className="
                  w-11 h-11 rounded-xl
                  bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500
                  flex items-center justify-center text-white text-sm font-bold
                  shadow-lg transform group-hover:scale-110 transition-transform duration-300
                ">
                  {currentUser.prenom?.[0]}{currentUser.nom?.[0]}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-gray-900"></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate group-hover:text-indigo-300 transition-colors">
                  {currentUser.prenom} {currentUser.nom}
                </p>
                <p className="text-xs text-gray-400 capitalize font-medium">
                  {currentUser.role || 'Administrateur'}
                </p>
              </div>
              
              <svg 
                className="w-5 h-5 text-gray-500 group-hover:text-indigo-400 transition-colors" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;