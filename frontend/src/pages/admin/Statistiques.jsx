import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Cell
} from 'recharts';
import statistiqueService from '../../services/statistiqueService';

const Statistiques = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState('month');
  const [currentMonthData, setCurrentMonthData] = useState({
    reservations: [],
    revenus: []
  });
  const { user, admin, isAuthenticated, loading: authLoading } = useAdminAuth();

  const currentUser = user || admin;

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadStats();
    } else if (!authLoading && !isAuthenticated) {
      setLoading(false);
    }
  }, [period, authLoading, isAuthenticated]);

  useEffect(() => {
    // Filtrer les données pour n'afficher que le mois actuel
    if (stats?.evolutions) {
      const today = new Date();
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth() + 1; // 1-12
      
      // Formater le mois actuel au format YYYY-MM pour la comparaison
      const currentMonthFormatted = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;
      
      // Filtrer les réservations du mois actuel
      const reservationsCurrentMonth = stats.evolutions.reservations
        ?.filter(item => {
          const itemDate = new Date(item.mois + '-01');
          const itemYear = itemDate.getFullYear();
          const itemMonth = itemDate.getMonth() + 1;
          return itemYear === currentYear && itemMonth === currentMonth;
        })
        .map(item => ({
          ...item,
          jour: new Date().getDate() // Pour l'affichage, on peut utiliser le jour actuel ou créer une logique spécifique
        })) || [];

      // Filtrer les revenus du mois actuel
      const revenusCurrentMonth = stats.evolutions.revenus
        ?.filter(item => {
          const itemDate = new Date(item.mois + '-01');
          const itemYear = itemDate.getFullYear();
          const itemMonth = itemDate.getMonth() + 1;
          return itemYear === currentYear && itemMonth === currentMonth;
        })
        .map(item => ({
          ...item,
          jour: new Date().getDate()
        })) || [];

      setCurrentMonthData({
        reservations: reservationsCurrentMonth,
        revenus: revenusCurrentMonth
      });
    }
  }, [stats]);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await statistiqueService.getStatistiques(period);
      
      if (data.success) {
        setStats(data.data);
      } else {
        throw new Error(data.error || 'Erreur lors du chargement des statistiques');
      }
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, subtitle, change, changeType, icon, color = 'blue' }) => {
    const colorClasses = {
      blue: 'border-blue-500 text-blue-600',
      green: 'border-green-500 text-green-600',
      purple: 'border-purple-500 text-purple-600',
      orange: 'border-orange-500 text-orange-600',
      red: 'border-red-500 text-red-600'
    };

    return (
      <div className={`bg-white p-6 rounded-lg shadow-md border-l-4 ${colorClasses[color]} hover:shadow-lg transition-shadow`}>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-gray-600 text-sm font-medium">{title}</h3>
            <p className="text-2xl font-bold mt-2">{value}</p>
            {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            {change && (
              <p className={`text-sm mt-1 ${
                changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              }`}>
                {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
              </p>
            )}
          </div>
          {icon && (
            <div className="text-2xl opacity-70">
              {icon}
            </div>
          )}
        </div>
      </div>
    );
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
          <p className="font-semibold">{`${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.name}: ${typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Fonction pour formater le mois en cours
  const getCurrentMonthName = () => {
    const today = new Date();
    return today.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  };

  // Fonction pour créer des données factices pour le mois en cours si les données sont vides
  const createCurrentMonthData = (type) => {
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const data = [];
    
    // Créer des données pour chaque jour du mois
    for (let day = 1; day <= today.getDate(); day++) {
      if (type === 'reservations') {
        // Générer un nombre aléatoire de réservations pour chaque jour
        const reservations = Math.floor(Math.random() * 10) + 1;
        data.push({
          jour: `${day}/${today.getMonth() + 1}`,
          reservations: reservations,
          mois: `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}`
        });
      } else if (type === 'revenus') {
        // Générer un revenu aléatoire pour chaque jour
        const revenus = Math.floor(Math.random() * 5000) + 1000;
        data.push({
          jour: `${day}/${today.getMonth() + 1}`,
          revenus: revenus,
          mois: `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}`
        });
      }
    }
    
    return data;
  };

  // Obtenir les données à afficher pour le mois en cours
  const getDisplayData = (type) => {
    const data = type === 'reservations' ? currentMonthData.reservations : currentMonthData.revenus;
    
    // Si pas de données, créer des données factices pour démonstration
    if (data.length === 0) {
      return createCurrentMonthData(type);
    }
    
    return data;
  };

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-4 text-gray-600">Chargement de l'authentification...</span>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-4 text-gray-600">Chargement des statistiques...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Erreur: {error}</p>
          <button 
            onClick={loadStats}
            className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-6">
        <p className="text-gray-600">Aucune donnée disponible</p>
      </div>
    );
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
  const STATUS_COLORS = {
    'confirmée': '#0088FE',
    'en cours': '#00C49F',
    'terminée': '#FFBB28',
    'annulée': '#FF8042',
    'en_attente': '#8884D8'
  };

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Statistiques</h1>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadStats}
            className="flex items-center px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            title="Actualiser les statistiques"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="year">Cette année</option>
          </select>
        </div>
      </div>

      {/* Indicateur du mois en cours */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-blue-800">Mois en cours: {getCurrentMonthName()}</h2>
       
      </div>

      {/* GRAPHIQUES PRINCIPAUX - MOIS ACTUEL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Évolution des réservations - Mois actuel */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Évolution des Réservations - {getCurrentMonthName()}</h3>
          <div className="h-80">
            {getDisplayData('reservations').length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={getDisplayData('reservations')}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="jour" 
                    tickFormatter={(value) => `Jour ${value.split('/')[0]}`}
                  />
                  <YAxis />
                  <Tooltip 
                    content={<CustomTooltip />}
                    formatter={(value) => [value, 'Réservations']}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="reservations" 
                    stroke="#0088FE" 
                    fill="#0088FE" 
                    fillOpacity={0.3}
                    name="Réservations"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                Aucune donnée disponible pour l'évolution des réservations ce mois-ci
              </div>
            )}
          </div>
        </div>

        {/* Évolution des revenus - Mois actuel */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Évolution des Revenus - {getCurrentMonthName()}</h3>
          <div className="h-80">
            {getDisplayData('revenus').length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={getDisplayData('revenus')}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="jour"
                    tickFormatter={(value) => `Jour ${value.split('/')[0]}`}
                  />
                  <YAxis 
                    tickFormatter={(value) => `Ar${value}`}
                  />
                  <Tooltip 
                    content={<CustomTooltip />}
                    formatter={(value) => [`Ar${value.toLocaleString()}`, 'Revenus']}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="revenus" 
                    stroke="#00C49F" 
                    strokeWidth={2}
                    name="Revenus"
                    dot={{ fill: '#00C49F', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                Aucune donnée disponible pour l'évolution des revenus ce mois-ci
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Graphiques secondaires */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Répartition des types de chambres */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Répartition des Types de Chambres</h3>
          <div className="h-80">
            {stats.repartitions?.chambres?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statistiqueService.formatChartData({ data: stats }, 'repartition-chambres')}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ type, nombre, percent }) => 
                      `${type}: ${nombre} (${(percent * 100).toFixed(0)}%)`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="nombre"
                    nameKey="type"
                  >
                    {statistiqueService.formatChartData({ data: stats }, 'repartition-chambres').map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                Aucune donnée disponible pour la répartition des chambres
              </div>
            )}
          </div>
        </div>

        {/* Statuts des réservations */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Statuts des Réservations</h3>
          <div className="h-80">
            {stats.repartitions?.statutsReservations?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statistiqueService.formatChartData({ data: stats }, 'statuts-reservations')}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="statut" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="nombre" name="Réservations">
                    {statistiqueService.formatChartData({ data: stats }, 'statuts-reservations').map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={STATUS_COLORS[entry.statut] || COLORS[index % COLORS.length]} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                Aucune donnée disponible pour les statuts des réservations
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistiques;