// src/components/CartItem.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const { product, quantity } = item;
  const subtotal = product.price * quantity;

  return (
    <div className="flex flex-col md:flex-row gap-4 p-4 border-b border-gray-200">
      {/* Image du produit */}
      <div className="md:w-1/4">
        <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name}
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            <div className="text-gray-400 text-center">
              <span className="text-4xl">📦</span>
              <p className="text-sm mt-2">Pas d'image</p>
            </div>
          )}
        </div>
      </div>

      {/* Détails du produit */}
      <div className="md:w-2/4">
        <Link 
          to={`/product/${product.id}`}
          className="text-lg font-semibold text-gray-800 hover:text-blue-600 transition"
        >
          {product.name}
        </Link>
        <p className="text-gray-600 mt-2 line-clamp-2">
          {product.description || 'Aucune description disponible'}
        </p>
        
        <div className="mt-3">
          <span className="text-gray-700">Catégorie: </span>
          <span className="text-blue-600">{product.category?.name || 'Non catégorisé'}</span>
        </div>
        
        <div className="mt-2 flex items-center">
          <div className="flex text-yellow-400">
            {'★'.repeat(Math.floor(product.rating || 0))}
            {'☆'.repeat(5 - Math.floor(product.rating || 0))}
          </div>
          <span className="text-gray-600 text-sm ml-2">
            {product.rating ? product.rating.toFixed(1) : '0.0'} ({product.reviewsCount || 0} avis)
          </span>
        </div>

        {product.stock <= 5 && product.stock > 0 && (
          <div className="mt-2">
            <span className="text-red-600 text-sm font-medium">
              ⚠️ Plus que {product.stock} en stock !
            </span>
          </div>
        )}
      </div>

      {/* Prix et quantité */}
      <div className="md:w-1/4 flex flex-col justify-between">
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            ${product.price.toFixed(2)}
          </div>
          <div className="text-gray-600 mt-1">Prix unitaire</div>
        </div>

        {/* Contrôle de quantité */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-700">Quantité:</span>
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                disabled={quantity <= 1}
                className="px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-l-lg"
              >
                -
              </button>
              <span className="px-4 py-1 border-x border-gray-300 font-medium">
                {quantity}
              </span>
              <button
                onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                disabled={product.stock && quantity >= product.stock}
                className="px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-r-lg"
              >
                +
              </button>
            </div>
          </div>

          {/* Sous-total */}
          <div className="mt-4 text-right">
            <div className="text-lg font-bold text-gray-900">
              ${subtotal.toFixed(2)}
            </div>
            <div className="text-gray-600 text-sm">Sous-total</div>
          </div>

          {/* Bouton supprimer */}
          <div className="mt-4">
            <button
              onClick={() => onRemove(product.id)}
              className="w-full py-2 text-red-600 hover:text-red-800 hover:bg-red-50 border border-red-200 rounded-lg font-medium transition"
            >
              Retirer du panier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;