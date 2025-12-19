import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/api';
import Navbar from '../components/Navbar';

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, hasRole } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || (!hasRole('ROLE_ACHETEUR') && !hasRole('ROLE_ADMIN'))) {
      navigate('/login');
      return;
    }

    fetchOrderDetails();
  }, [id, isAuthenticated, hasRole, navigate]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await orderService.getOrderById(id);
      console.log('Détails de la commande:', data);
      setOrder(data);
    } catch (err) {
      console.error('Erreur:', err);
      setError(err.message || 'Erreur lors du chargement des détails de la commande');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
      return;
    }

    try {
      await orderService.cancelOrder(id);
      alert('Commande annulée avec succès');
      navigate('/orders');
    } catch (err) {
      console.error('Erreur lors de l\'annulation:', err);
      alert('Erreur lors de l\'annulation: ' + err.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date non disponible';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusSteps = () => {
    const steps = [
      { key: 'PENDING', label: 'En attente', description: 'Commande reçue' },
      { key: 'PAID', label: 'Payée', description: 'Paiement confirmé' },
      { key: 'PROCESSING', label: 'En préparation', description: 'Préparation en cours' },
      { key: 'SHIPPED', label: 'Expédiée', description: 'Colis expédié' },
      { key: 'DELIVERED', label: 'Livrée', description: 'Colis livré' },
    ];

    const currentIndex = steps.findIndex(step => step.key === order?.status);
    
    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      current: index === currentIndex,
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Chargement des détails de la commande...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <div className="text-6xl mb-6">❌</div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Commande introuvable</h1>
            <p className="text-gray-600 mb-8">
              {error || 'La commande demandée n\'existe pas ou vous n\'y avez pas accès.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/orders"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                ← Retour à mes commandes
              </Link>
              <Link
                to="/products"
                className="inline-block bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-semibold transition"
              >
                Voir les produits
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Commande #{order.id}
              </h1>
              <p className="text-gray-600">
                Passée le {formatDate(order.orderDate || order.createdAt)}
              </p>
            </div>
            
            <div className="flex gap-3">
              <Link
                to="/orders"
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition"
              >
                ← Mes commandes
              </Link>
              {order.status === 'PENDING' && (
                <button
                  onClick={handleCancelOrder}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
                >
                  Annuler la commande
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-8">
            {/* Suivi de la commande */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Suivi de votre commande</h2>
              
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                
                <div className="space-y-8">
                  {getStatusSteps().map((step, index) => (
                    <div key={step.key} className="relative">
                      <div className="flex items-center">
                        <div className={`relative z-10 flex items-center justify-center w-16 h-16 rounded-full ${
                          step.completed ? 'bg-green-100' : 'bg-gray-100'
                        }`}>
                          <div className={`text-2xl ${step.completed ? 'text-green-600' : 'text-gray-400'}`}>
                            {index === 0 && '📦'}
                            {index === 1 && '💰'}
                            {index === 2 && '⚙️'}
                            {index === 3 && '🚚'}
                            {index === 4 && '✅'}
                          </div>
                        </div>
                        
                        <div className="ml-6">
                          <h3 className={`text-lg font-semibold ${
                            step.completed ? 'text-gray-800' : 'text-gray-500'
                          }`}>
                            {step.label}
                          </h3>
                          <p className="text-gray-600">{step.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Articles de la commande */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800">Articles commandés</h2>
              </div>
              
              <div className="divide-y divide-gray-200">
                {order.items && order.items.map((item, index) => (
                  <div key={index} className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="md:w-1/4">
                        <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                          <span className="text-4xl text-gray-400">📦</span>
                        </div>
                      </div>
                      
                      <div className="md:w-3/4">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                              {item.productName || `Produit #${item.productId}`}
                            </h3>
                            <p className="text-gray-600">Quantité: {item.quantity}</p>
                            <p className="text-gray-600">Prix unitaire: ${item.unitPrice?.toFixed(2)}</p>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">
                              ${item.subtotal?.toFixed(2) || (item.quantity * item.unitPrice).toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-600">Sous-total</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Colonne latérale */}
          <div className="space-y-6">
            {/* Récapitulatif */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Récapitulatif</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sous-total</span>
                  <span className="font-medium">
                    ${order.items?.reduce((sum, item) => sum + (item.subtotal || 0), 0).toFixed(2)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Livraison</span>
                  <span className="font-medium">Gratuite</span>
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold text-gray-800">Total</span>
                    <span className="text-2xl font-bold text-gray-900">
                      ${order.totalAmount?.toFixed(2) || '0.00'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Informations de livraison */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Informations de livraison</h2>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Adresse</p>
                  <p className="text-gray-800 font-medium">{order.shippingAddress || 'Non spécifiée'}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 mb-1">Ville</p>
                  <p className="text-gray-800 font-medium">{order.shippingCity}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 mb-1">Code postal</p>
                  <p className="text-gray-800 font-medium">{order.shippingPostalCode}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 mb-1">Pays</p>
                  <p className="text-gray-800 font-medium">{order.shippingCountry}</p>
                </div>
              </div>
            </div>

            {/* Informations de contact (utilisateur connecté) */}
            {user && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Informations de contact</h2>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Nom</p>
                    <p className="text-gray-800 font-medium">
                      {user.firstName} {user.lastName}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Email</p>
                    <p className="text-gray-800 font-medium">{user.email}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Téléphone</p>
                    <p className="text-gray-800 font-medium">{user.phone || 'Non fourni'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;