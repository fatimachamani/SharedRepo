// src/components/Navbar.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext'; // AJOUTEZ CET IMPORT

const Navbar = () => {
  const { user, logout, isAuthenticated, hasRole } = useAuth();
  const { getTotalItems } = useCart(); // AJOUTEZ CE HOOK
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="text-2xl font-bold">
          <Link to="/" className="hover:text-blue-400 transition">XEB Shop</Link>
        </div>

        <div className="flex space-x-6 items-center">
          <Link to="/" className="hover:text-blue-400 transition">Home</Link>
          <Link to="/products" className="hover:text-blue-400 transition">Products</Link>

          {isAuthenticated ? (
            <>
              {/* Liens pour Acheteur */}
              {(hasRole('ROLE_ACHETEUR') || hasRole('ROLE_ADMIN') || hasRole('ROLE_VENDEUR')) && (
                <Link to="/orders" className="hover:text-blue-400 transition">My Orders</Link>
              )}


              {/* Liens pour Vendeur */}
              {hasRole('ROLE_VENDEUR') && (
                <Link to="/my-products" className="hover:text-blue-400 transition">My Products</Link>
              )}

              {/* Liens pour Admin */}
              {hasRole('ROLE_ADMIN') && (
                <Link to="/admin" className="hover:text-blue-400 transition">Admin</Link>
              )}

              {/* Liens pour Analyste */}
              {hasRole('ROLE_ANALYSTE') && (
                <Link to="/analytics" className="hover:text-blue-400 transition">Analytics</Link>
              )}

              <span className="text-gray-300">Bonjour, {user?.username}</span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-blue-400 transition">Login</Link>
              <Link to="/register" className="hover:text-blue-400 transition">Register</Link>
            </>
          )}

          <Link
            to="/cart"
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition relative"
          >
            Cart
            {getTotalItems() > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
                {getTotalItems()}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;