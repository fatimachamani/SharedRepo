// src/components/ProductCard.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext'; // AJOUTEZ CET IMPORT

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated, hasRole } = useAuth(); // AJOUTEZ CE HOOK
  const navigate = useNavigate(); // Pour rediriger vers la page de login

  // Protection contre les produits undefined
  if (!product) {
    return (
      <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 p-6">
        <div className="text-gray-400">Produit non disponible</div>
      </div>
    );
  }

  // Note sur 5 étoiles
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    const hasHalfStar = (rating || 0) % 1 >= 0.5;
    
    return (
      <div className="flex text-yellow-400">
        {'★'.repeat(fullStars)}
        {hasHalfStar && '½'}
        {'☆'.repeat(5 - fullStars - (hasHalfStar ? 1 : 0))}
      </div>
    );
  };

  const handleAddToCart = () => {
    // Vérifier si l'utilisateur peut ajouter au panier
    if (!isAuthenticated) {
      alert('Vous devez être connecté pour ajouter des articles au panier');
      navigate('/login');
      return;
    }
    
    // Vérifier les rôles (acheteur ou admin)
    if (!hasRole('ROLE_ACHETEUR') && !hasRole('ROLE_ADMIN')) {
      alert('Seuls les acheteurs et administrateurs peuvent ajouter des articles au panier');
      return;
    }
    
    // Ajouter au panier
    addToCart(product, 1);
    alert(`${product.name} a été ajouté au panier !`);
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="p-6">
        {/* Catégorie */}
        <div className="text-gray-600 text-sm mb-2">
          {product.category?.name || 'Catégorie inconnue'}
        </div>
        
        {/* Nom du produit */}
        <h3 className="text-xl font-bold text-gray-800 mb-3">
          {product.name || 'Nom inconnu'}
        </h3>
        
        {/* Note et avis */}
        <div className="flex items-center mb-3">
          {renderStars(product.rating || 0)}
          <span className="text-gray-600 text-sm ml-2">
            {product.rating ? product.rating.toFixed(1) : '0.0'} | 
            {product.reviewsCount || 0} avis
          </span>
        </div>
        
        {/* Prix */}
        <div className="text-2xl font-bold text-gray-900 mb-4">
          ${product.price ? product.price.toFixed(2) : '0.00'}
        </div>
        
        {/* Description */}
        <p className="text-gray-600 mb-6 line-clamp-2">
          {product.description || 'Description non disponible'}
        </p>
        
        {/* Stock */}
        <div className="mb-4">
          <span className={`px-2 py-1 rounded text-sm font-medium ${
            (product.stock || 0) > 0 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {product.stock > 0 ? 'En stock' : 'Rupture de stock'}
          </span>
          {product.stock > 0 && (
            <span className="text-gray-600 text-sm ml-2">
              {product.stock} disponible(s)
            </span>
          )}
        </div>
        
        {/* Boutons */}
        <div className="flex space-x-3">
          <Link 
            to={`/product/${product.id}`}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-lg font-semibold transition"
          >
            Voir détails →
          </Link>
          <button 
            onClick={handleAddToCart}
            className="bg-gray-900 hover:bg-black text-white px-4 py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={product.stock <= 0}
          >
            {product.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;