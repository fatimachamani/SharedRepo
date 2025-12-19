import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/api';
import Navbar from '../../components/Navbar';
import OrderCard from '../../components/OrderCard';

const MyOrdersPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, hasRole } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    // Rediriger si l'utilisateur n'est pas connecté ou n'est pas acheteur ou admin
    if (!isAuthenticated || (!hasRole('ROLE_ACHETEUR') && !hasRole('ROLE_ADMIN'))) {
      navigate('/login');
      return;
    }

    fetchOrders();
  }, [isAuthenticated, hasRole, navigate]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('Fetching orders from backend...');
      const data = await orderService.getMyOrders();

      // AJOUTEZ CE LOG POUR VOIR LA STRUCTURE DES DONNÉES
      console.log('Orders received from API:', data);
      console.log('First order structure:', data[0] ? {
        id: data[0].id,
        buyerId: data[0].buyerId,
        buyerName: data[0].buyerName,
        items: data[0].items,
        hasBuyerObject: !!data[0].buyer,
        hasItemsArray: Array.isArray(data[0].items)
      } : 'No orders');

      // Les données sont maintenant au format OrderResponse, pas Order
      // Assurez-vous que OrderCard peut gérer cette structure
      setOrders(data || []);

    } catch (err) {
      console.error('Error fetching orders:', err);

      // AJOUTEZ CE LOG POUR VOIR L'ERREUR COMPLÈTE
      console.error('Error details:', {
        message: err.message,
        status: err.status,
        response: err.response
      });

      if (err.status === 401) {
        setError('Session expirée. Redirection vers la page de connexion...');
        setTimeout(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
        }, 2000);
      } else {
        setError(err.message || 'Erreur lors du chargement des commandes');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
      return;
    }

    try {
      await orderService.cancelOrder(orderId);
      // Rafraîchir la liste des commandes
      fetchOrders();
    } catch (err) {
      console.error('Erreur lors de l\'annulation:', err);
      alert('Erreur lors de l\'annulation: ' + err.message);
    }
  };

  const handleViewOrderDetails = (orderId) => {
    navigate(`/orders/${orderId}`);
  };

  // Filtrer les commandes par statut
  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter(order => order.status === filterStatus.toUpperCase());

  // Statuts disponibles
  const statusOptions = [
    { value: 'all', label: 'Toutes les commandes' },
    { value: 'pending', label: 'En attente' },
    { value: 'paid', label: 'Payées' },
    { value: 'processing', label: 'En préparation' },
    { value: 'shipped', label: 'Expédiées' },
    { value: 'delivered', label: 'Livrées' },
    { value: 'cancelled', label: 'Annulées' },
  ];

  // Calculer les statistiques
  const totalOrders = orders.length;
  const totalAmount = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  const pendingOrders = orders.filter(order => order.status === 'PENDING').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Mes commandes</h1>
          <p className="text-gray-600">
            Consultez l'historique et le statut de vos commandes
          </p>
        </div>

        {/* Messages d'erreur */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 font-medium">{error}</p>
            <button
              onClick={fetchOrders}
              className="mt-2 text-sm text-red-600 hover:text-red-800 font-medium"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <span className="text-2xl">📦</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Commandes totales</p>
                <p className="text-2xl font-bold text-gray-800">{totalOrders}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <span className="text-2xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Montant total</p>
                <p className="text-2xl font-bold text-gray-800">${totalAmount.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <span className="text-2xl">⏳</span>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-gray-800">{pendingOrders}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filtres et actions */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <label htmlFor="filterStatus" className="block text-sm font-medium text-gray-700 mb-2">
                Filtrer par statut
              </label>
              <select
                id="filterStatus"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={fetchOrders}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition"
              >
                ↻ Actualiser
              </button>
              <Link
                to="/products"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
              >
                ← Retour aux produits
              </Link>
            </div>
          </div>
        </div>

        {/* Liste des commandes */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Chargement de vos commandes...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <div className="text-6xl mb-6">📭</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {filterStatus === 'all' ? 'Aucune commande' : 'Aucune commande avec ce statut'}
            </h3>
            <p className="text-gray-600 mb-6">
              {filterStatus === 'all'
                ? 'Vous n\'avez pas encore passé de commande.'
                : 'Vous n\'avez pas de commandes avec ce statut.'}
            </p>
            <Link
              to="/products"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              Découvrir nos produits
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onCancelOrder={handleCancelOrder}
                onViewDetails={handleViewOrderDetails}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredOrders.length > 0 && (
          <div className="mt-8 flex justify-center">
            <nav className="flex items-center space-x-2">
              <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
                ← Précédent
              </button>
              <button className="px-3 py-2 rounded-lg bg-blue-600 text-white font-medium">
                1
              </button>
              <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
                2
              </button>
              <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
                3
              </button>
              <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
                Suivant →
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrdersPage;