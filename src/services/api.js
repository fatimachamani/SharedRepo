// src/services/api.js
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';


// Fonction de gestion d'erreurs
const handleError = (error) => {
  if (error.response) {
    return {
      message: error.response.data?.message || 'Erreur serveur',
      status: error.response.status,
      timestamp: error.response.data?.timestamp,
    };
  } else if (error.request) {
    return {
      message: 'Impossible de contacter le serveur',
      status: 0,
    };
  } else {
    return {
      message: error.message || 'Une erreur est survenue',
      status: -1,
    };
  }
};

// Créez deux instances d'axios : une publique et une privée
export const apiPublic = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiPrivate = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token aux requêtes privées uniquement
// MODIFIEZ l'intercepteur de requête pour ajouter plus de logs
apiPrivate.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    console.log('=== API REQUEST ===');
    console.log('URL:', config.url);
    console.log('Method:', config.method);
    console.log('Token exists:', !!token);

    if (token) {
      // Nettoyer le token (enlever les guillemets s'il y en a)
      const cleanToken = token.replace(/^"(.*)"$/, '$1');
      console.log('Token length:', cleanToken.length);
      console.log('Token first 20 chars:', cleanToken.substring(0, 20) + '...');

      config.headers.Authorization = `Bearer ${cleanToken}`;
      console.log('Authorization header set');
    } else {
      console.warn('⚠️ No token found in localStorage!');
    }

    console.log('Headers:', config.headers);
    console.log('==================');

    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs pour les requêtes privées
apiPrivate.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide - seulement pour les routes privées
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  async login(loginData) {
    try {
      const response = await apiPublic.post('/auth/login', loginData);

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data));
      }

      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async register(userData) {
    try {
      const response = await apiPublic.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  hasRole(role) {
    const user = this.getCurrentUser();
    return user ? user.roles.includes(role) : false;
  },

  isAdmin() {
    return this.hasRole('ROLE_ADMIN');
  },

  isVendeur() {
    return this.hasRole('ROLE_VENDEUR');
  },

  isAcheteur() {
    return this.hasRole('ROLE_ACHETEUR');
  },

  handleError: handleError
};

export const productService = {
  // Récupérer tous les produits (public)
  async getProducts() {
    try {
      const response = await apiPublic.get('/products');
      console.log('API Response - getProducts:', response.data); // Debug
      return response.data;
    } catch (error) {
      console.error('API Error - getProducts:', error); // Debug
      throw handleError(error);
    }
  },

  // Récupérer les produits les plus populaires (public) - CORRECTION ICI
  async getTopProducts(limit = 5) {
    try {
      const response = await apiPublic.get(`/products/top/${limit}`); // Correction: /top/5 au lieu de /top?limit=5
      console.log('API Response - getTopProducts:', response.data); // Debug
      return response.data;
    } catch (error) {
      console.error('API Error - getTopProducts:', error); // Debug
      throw handleError(error);
    }
  },

  // Récupérer les catégories (public) - CORRECTION ICI
  async getCategories() {
    try {
      const response = await apiPublic.get('/products/categories'); // Correction: /products/categories au lieu de /categories
      console.log('API Response - getCategories:', response.data); // Debug
      return response.data;
    } catch (error) {
      console.error('API Error - getCategories:', error); // Debug
      throw handleError(error);
    }
  },

  // Récupérer un produit par ID (public)
  async getProductById(id) {
    try {
      const response = await apiPublic.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Récupérer les produits par catégorie (public) - AJOUTEZ CETTE MÉTHODE
  async getProductsByCategory(categoryId) {
    try {
      const response = await apiPublic.get(`/products/category/${categoryId}`);
      console.log(`API Response - getProductsByCategory(${categoryId}):`, response.data); // Debug
      return response.data;
    } catch (error) {
      console.error(`API Error - getProductsByCategory(${categoryId}):`, error); // Debug
      throw handleError(error);
    }
  },

  // Créer un produit (pour vendeurs) - privé
  async createProduct(productData) {
    try {
      const response = await apiPrivate.post('/products', productData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Mettre à jour un produit (pour vendeurs) - privé
  async updateProduct(id, productData) {
    try {
      const response = await apiPrivate.put(`/products/${id}`, productData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Supprimer un produit (pour vendeurs) - privé
  async deleteProduct(id) {
    try {
      const response = await apiPrivate.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }
};

// Dans src/services/api.js, ajoutez ceci :

export const orderService = {
  // Créer une nouvelle commande
  async createOrder(orderData) {
    try {
      const response = await apiPrivate.post('/acheteur/orders', orderData);
      console.log('API Response - createOrder:', response.data);
      return response.data;
    } catch (error) {
      console.error('API Error - createOrder:', error);
      throw handleError(error);
    }
  },

  // Récupérer mes commandes
  async getMyOrders() {
    try {
      console.log('🔵 orderService.getMyOrders() called');
      console.log('Token:', localStorage.getItem('token'));

      const response = await apiPrivate.get('/acheteur/orders');
      console.log('✅ Orders API Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Orders API Error:', error);
      console.error('Error response:', error.response);
      throw handleError(error);
    }
  },

  // Récupérer une commande par ID
  async getOrderById(id) {
    try {
      const response = await apiPrivate.get(`/acheteur/orders/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Annuler une commande
  async cancelOrder(id) {
    try {
      const response = await apiPrivate.put(`/acheteur/orders/${id}/cancel`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Récupérer mes statistiques
  async getMyStats() {
    try {
      const response = await apiPrivate.get('/acheteur/stats');
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }
};

// Ajoutez cette section dans src/services/api.js après les autres services

// Services pour l'admin
export const adminService = {
  // Gestion des utilisateurs
  async getUsers() {
    try {
      const response = await apiPrivate.get('/admin/users');
      console.log('✅ Admin getUsers response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Admin getUsers error:', error);
      throw handleError(error);
    }
  },

  async createUser(userData) {
    try {
      const response = await apiPrivate.post('/admin/users', userData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async toggleUserStatus(userId) {
    try {
      const response = await apiPrivate.put(`/admin/users/${userId}/toggle-status`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async updateUser(userId, userData) {
    try {
      const response = await apiPrivate.put(`/admin/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async deleteUser(userId) {
    try {
      const response = await apiPrivate.delete(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Gestion des produits
  async getProducts() {
    try {
      const response = await apiPrivate.get('/admin/products');
      console.log('✅ Admin getProducts response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Admin getProducts error:', error);
      throw handleError(error);
    }
  },

  async deleteProduct(productId) {
    try {
      const response = await apiPrivate.delete(`/admin/products/${productId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Gestion des catégories
  async getCategories() {
    try {
      const response = await apiPrivate.get('/admin/categories');
      console.log('✅ Admin getCategories response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Admin getCategories error:', error);
      throw handleError(error);
    }
  },

  async createCategory(categoryData) {
    try {
      const response = await apiPrivate.post('/admin/categories', categoryData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async updateCategory(categoryId, categoryData) {
    try {
      const response = await apiPrivate.put(`/admin/categories/${categoryId}`, categoryData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async deleteCategory(categoryId) {
    try {
      const response = await apiPrivate.delete(`/admin/categories/${categoryId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Statistiques
  async getStats() {
    try {
      const response = await apiPrivate.get('/admin/stats');
      console.log('✅ Admin getStats response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Admin getStats error:', error);
      throw handleError(error);
    }
  }
};

// Services pour le vendeur
export const vendeurService = {
  // Gestion des produits
  async getMyProducts() {
    try {
      const response = await apiPrivate.get('/vendeur/products');
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async getMyProductById(id) {
    try {
      const response = await apiPrivate.get(`/vendeur/products/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async createProduct(productData) {
    try {
      const response = await apiPrivate.post('/vendeur/products', productData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async updateProduct(id, productData) {
    try {
      const response = await apiPrivate.put(`/vendeur/products/${id}`, productData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async updateStock(id, stock) {
    try {
      const response = await apiPrivate.put(`/vendeur/products/${id}/stock`, null, { params: { stock } });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  async deleteProduct(id) {
    try {
      const response = await apiPrivate.delete(`/vendeur/products/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Gestion des commandes
  async getMyOrders() {
    try {
      const response = await apiPrivate.get('/vendeur/orders');
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Statistiques
  async getMyStats() {
    try {
      const response = await apiPrivate.get('/vendeur/stats');
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }
};

// Exportez ces fonctions individuellement pour HomePage
export const fetchProducts = productService.getProducts.bind(productService);
export const fetchTopProducts = productService.getTopProducts.bind(productService);
export const fetchCategories = productService.getCategories.bind(productService);
export const register = authService.register.bind(authService);

export const categoryService = {
  getAllCategories: productService.getCategories
};