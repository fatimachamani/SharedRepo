// src/pages/ProductsPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import { productService } from '../services/api';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('category');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('Début du chargement des données...');
        
        // Charger les catégories
        const categoriesData = await productService.getCategories();
        setCategories(categoriesData || []);
        
        // Charger les produits (filtrés par catégorie si spécifié)
        let productsData;
        if (categoryId) {
          console.log(`Chargement des produits pour la catégorie: ${categoryId}`);
          productsData = await productService.getProductsByCategory(categoryId);
        } else {
          console.log('Chargement de tous les produits');
          productsData = await productService.getProducts();
        }
        
        setProducts(productsData || []);
        
      } catch (err) {
        console.error('Erreur lors du chargement:', err);
        setError(err.message || 'Erreur lors du chargement des produits');
      } finally {
        setLoading(false);
        console.log('Fin du chargement');
      }
    };

    loadData();
  }, [categoryId]);

  // Trouver le nom de la catégorie actuelle
  const getCurrentCategoryName = () => {
    if (!categoryId) return null;
    const category = categories.find(cat => cat.id === parseInt(categoryId));
    return category ? category.name : null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="container mx-auto px-4 py-16">
          <h1 className="text-5xl font-bold mb-4">
            {getCurrentCategoryName() || 'Tous les Produits'}
          </h1>
          <p className="text-xl mb-8">
            {getCurrentCategoryName() 
              ? `Découvrez notre sélection de ${getCurrentCategoryName().toLowerCase()}`
              : 'Explorez notre vaste collection de produits informatiques et accessoires'
            }
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Debug Section - À garder pour le moment */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-bold text-blue-800 mb-2">Statut de chargement :</h3>
          <p className="text-blue-700">
            {loading ? '🔄 Chargement en cours...' : '✅ Chargement terminé'}
          </p>
          {error && (
            <p className="text-red-700 mt-2">Erreur: {error}</p>
          )}
          <p className="text-blue-700 mt-2">
            Produits trouvés: {products.length} | Catégories: {categories.length}
          </p>
        </div>

        {/* Filtres par catégorie */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Filtrer par catégorie</h2>
          <div className="flex flex-wrap gap-2">
            <Link 
              to="/products"
              className={`px-4 py-2 rounded-lg transition ${
                !categoryId 
                  ? 'bg-blue-600 text-white font-medium' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Toutes les catégories
            </Link>
            {categories.map(category => (
              <Link 
                key={category.id}
                to={`/products?category=${category.id}`}
                className={`px-4 py-2 rounded-lg transition ${
                  categoryId === String(category.id)
                    ? 'bg-blue-600 text-white font-medium'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Contenu principal */}
        {loading ? (
          <div className="flex justify-center items-center h-96">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
              <p className="mt-4 text-lg text-gray-600">Chargement des produits...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
            <div className="text-red-600 text-5xl mb-4">⚠️</div>
            <h3 className="text-xl font-bold text-red-700 mb-2">Erreur de chargement</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <div className="space-y-4">
              <button 
                onClick={() => window.location.reload()}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                Réessayer
              </button>
              <p className="text-sm text-gray-600 mt-4">
                Assurez-vous que le backend est démarré sur http://localhost:8080
              </p>
            </div>
          </div>
        ) : products.length > 0 ? (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {getCurrentCategoryName() || 'Tous les produits'} 
                <span className="text-blue-600 ml-2">({products.length})</span>
              </h2>
              <div className="text-gray-600">
                {products.length} {products.length === 1 ? 'produit' : 'produits'} trouvé(s)
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
            <div className="text-yellow-600 text-5xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-yellow-800 mb-2">Aucun produit trouvé</h3>
            <p className="text-yellow-700 mb-4">
              {categoryId 
                ? `Aucun produit dans la catégorie "${getCurrentCategoryName()}"`
                : 'Il n\'y a aucun produit dans la base de données.'
              }
            </p>
            <div className="space-y-4">
              {categoryId && (
                <Link 
                  to="/products"
                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                >
                  Voir tous les produits
                </Link>
              )}
              <p className="text-sm text-gray-600 mt-4">
                Ajoutez des produits via votre backend ou importez des données CSV
              </p>
            </div>
          </div>
        )}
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
                <li><Link to="/" className="hover:text-white transition">Home</Link></li>
                <li><Link to="/products" className="hover:text-white transition">Tous les produits</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Aide</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/help" className="hover:text-white transition">FAQ</Link></li>
                <li><Link to="/contact" className="hover:text-white transition">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <p className="text-gray-400">support@xebshop.com</p>
              <p className="text-gray-400">+1 234 567 890</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} XEB eCommerce. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProductsPage;