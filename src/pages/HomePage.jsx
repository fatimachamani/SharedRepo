import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import { fetchProducts, fetchTopProducts, fetchCategories } from '../services/api';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user, isAuthenticated, hasRole } = useAuth(); // Notez que j'ai ajouté 'user'

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Charger les produits publics
        const productsData = await fetchProducts();
        setProducts(productsData);
        
        // Charger les catégories
        const categoriesData = await fetchCategories();
        setCategories(categoriesData);
        
        // Charger les meilleurs produits
        const topProductsData = await fetchTopProducts(5);
        setTopProducts(topProductsData);
        
        setError(null);
      } catch (err) {
        setError('Failed to load data. Please try again later.');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="container mx-auto px-4 py-16">
          <h1 className="text-5xl font-bold mb-4">Shop Computer & Accessories</h1>
          <p className="text-xl mb-8">
            Shop laptops, desktops, monitors, tablets, PC gaming, hard drives and storage, accessories and more.
          </p>
          
          {isAuthenticated && hasRole('ROLE_VENDEUR') && ( // MODIFIÉ ICI
            <div className="mb-6">
              <a 
                href="/my-products" 
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-bold text-lg transition inline-block mr-4"
              >
                Gérer mes produits
              </a>
            </div>
          )}
          
          <button className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-bold text-lg transition">
            View More
          </button>
        </div>
      </div>

      {/* Catégories */}
      {categories.length > 0 && (
        <div className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Categories</h2>
          <div className="flex flex-wrap gap-4">
            {categories.map(category => (
              <div 
                key={category.id} 
                className="bg-white border border-gray-200 rounded-lg px-6 py-3 hover:border-blue-500 transition cursor-pointer"
              >
                <span className="text-gray-800 font-medium">{category.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Products */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Top Products</h2>
          <button className="text-blue-600 hover:text-blue-800 font-semibold">
            View All Products →
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-gray-600">Loading products...</div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {topProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* All Products */}
      <div className="container mx-auto px-4 py-12 bg-white rounded-xl shadow-sm">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">All Products</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">XEB Shop</h3>
              <p className="text-gray-400">Votre boutique en ligne pour tous vos besoins informatiques.</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Navigation</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/" className="hover:text-white transition">Home</a></li>
                <li><a href="/products" className="hover:text-white transition">Products</a></li>
                <li><a href="/categories" className="hover:text-white transition">Categories</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Compte</h4>
              <ul className="space-y-2 text-gray-400">
                {!isAuthenticated ? (
                  <>
                    <li><a href="/login" className="hover:text-white transition">Login</a></li>
                    <li><a href="/register" className="hover:text-white transition">Register</a></li>
                  </>
                ) : (
                  <>
                    <li><a href="/dashboard" className="hover:text-white transition">Dashboard</a></li>
                    <li><a href="/profile" className="hover:text-white transition">My Profile</a></li>
                  </>
                )}
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <p className="text-gray-400">support@xebshop.com</p>
              <p className="text-gray-400">+1 234 567 890</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© 2024 XEB eCommerce. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;