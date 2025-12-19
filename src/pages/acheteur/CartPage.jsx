// src/pages/CartPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/api';
import Navbar from '../../components/Navbar';
import CartItem from '../../components/CartItem';

const CartPage = () => {
  const navigate = useNavigate();
  const { cartItems, updateQuantity, removeFromCart, clearCart, getTotalItems, getTotalAmount, isCartEmpty } = useCart();
  const { isAuthenticated, user, hasRole } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: ''
  });

  // Charger l'adresse de l'utilisateur si disponible
  useEffect(() => {
    if (user) {
      setShippingAddress(prev => ({
        ...prev,
        address: user.address || '',
        city: user.city || '',
        postalCode: user.postalCode || '',
        country: user.country || ''
      }));
    }
  }, [user]);

  // MODIFICATION ICI : Ajouter le rôle ADMIN
  const canCheckout = isAuthenticated && (hasRole('ROLE_ACHETEUR') || hasRole('ROLE_ADMIN'));

  const handleCheckout = async () => {
    if (!canCheckout) {
        setError('Vous devez être connecté en tant qu\'acheteur ou administrateur pour passer commande');
        navigate('/login');
        return;
    }

    if (isCartEmpty()) {
        setError('Votre panier est vide');
        return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
        // Préparer les données de la commande
        const orderData = {
            items: cartItems.map(item => ({
                productId: item.product.id,
                quantity: item.quantity,
                unitPrice: item.product.price
            })),
            shippingAddress: shippingAddress.address,
            shippingCity: shippingAddress.city,
            shippingPostalCode: shippingAddress.postalCode,
            shippingCountry: shippingAddress.country
        };

        console.log('Données envoyées au backend:', JSON.stringify(orderData, null, 2));
        console.log('Token:', localStorage.getItem('token'));

        // Créer la commande
        const order = await orderService.createOrder(orderData);
        
        console.log('Réponse du backend:', order);
        
        // Vider le panier après commande réussie
        clearCart();
        
        setSuccess(`Commande passée avec succès ! Numéro de commande: ${order.id}`);
        
        // Rediriger vers la page de confirmation
        setTimeout(() => {
            navigate(`/orders/${order.id}`);
        }, 2000);

    } catch (err) {
        console.error('Erreur détaillée:', err);
        console.error('Response data:', err.response?.data);
        console.error('Response status:', err.response?.status);
        
        if (err.response?.data?.message) {
            setError(`Erreur: ${err.response.data.message}`);
        } else if (err.message) {
            setError(`Erreur: ${err.message}`);
        } else {
            setError('Une erreur est survenue lors de la commande');
        }
    } finally {
        setLoading(false);
    }
};

  const handleQuantityChange = (productId, newQuantity) => {
    updateQuantity(productId, newQuantity);
  };

  const handleRemoveItem = (productId) => {
    removeFromCart(productId);
  };

  // Vérification d'accès au panier
  if (!hasRole('ROLE_ACHETEUR') && !hasRole('ROLE_ADMIN')) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Accès refusé</h1>
            <p className="text-gray-600 mb-8">
              Seuls les acheteurs et administrateurs peuvent accéder au panier.
            </p>
            <Link
              to="/products"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              Retour aux produits
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isCartEmpty()) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <div className="text-6xl mb-6">🛒</div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Votre panier est vide</h1>
            <p className="text-gray-600 mb-8">
              Ajoutez des produits à votre panier pour les voir apparaître ici.
            </p>
            <Link
              to="/products"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              Découvrir nos produits
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Mon Panier</h1>
        {/* MODIFICATION ICI : Ajouter une indication pour l'admin */}
        {hasRole('ROLE_ADMIN') && !hasRole('ROLE_ACHETEUR') && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-700 text-sm">
              <strong>Note:</strong> Vous utilisez le panier en tant qu'administrateur.
            </p>
          </div>
        )}
        <p className="text-gray-600 mb-8">
          {getTotalItems()} {getTotalItems() === 1 ? 'article' : 'articles'} dans votre panier
        </p>

        {/* Messages d'erreur/succès */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}
        
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 font-medium">{success}</p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Liste des articles */}
          <div className="lg:w-2/3">
            <div className="bg-white rounded-lg shadow-sm">
              {/* En-tête */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-800">Articles</h2>
                  <button
                    onClick={clearCart}
                    className="text-red-600 hover:text-red-800 font-medium text-sm"
                  >
                    Vider le panier
                  </button>
                </div>
              </div>

              {/* Liste des articles */}
              <div className="divide-y divide-gray-200">
                {cartItems.map((item) => (
                  <CartItem
                    key={item.product.id}
                    item={item}
                    onUpdateQuantity={handleQuantityChange}
                    onRemove={handleRemoveItem}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Récapitulatif */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Récapitulatif</h2>
              
              {/* Détails du prix */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sous-total ({getTotalItems()} articles)</span>
                  <span className="font-medium">${getTotalAmount().toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Livraison</span>
                  <span className="font-medium">Gratuite</span>
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold text-gray-800">Total</span>
                    <span className="text-2xl font-bold text-gray-900">
                      ${getTotalAmount().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Adresse de livraison */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Adresse de livraison</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Adresse
                    </label>
                    <input
                      type="text"
                      value={shippingAddress.address}
                      onChange={(e) => setShippingAddress({...shippingAddress, address: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Votre adresse"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ville
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ville"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.country}
                        onChange={(e) => setShippingAddress({...shippingAddress, country: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="country"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Code postal
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.postalCode}
                        onChange={(e) => setShippingAddress({...shippingAddress, postalCode: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Code postal"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bouton de commande */}
              {!canCheckout ? (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  {/* MODIFICATION ICI : Mettre à jour le message */}
                  <p className="text-yellow-800 text-sm">
                    Vous devez être connecté en tant qu'acheteur ou administrateur pour passer commande.
                  </p>
                  <Link
                    to="/login"
                    className="inline-block w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-lg font-semibold transition"
                  >
                    Se connecter
                  </Link>
                </div>
              ) : (
                <button
                  onClick={handleCheckout}
                  disabled={loading || isCartEmpty()}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Traitement en cours...
                    </span>
                  ) : (
                    `Passer commande - $${getTotalAmount().toFixed(2)}`
                  )}
                </button>
              )}

              {/* Retour aux produits */}
              <div className="mt-6 text-center">
                <Link
                  to="/products"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  ← Continuer vos achats
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;