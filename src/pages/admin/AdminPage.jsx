// src/pages/admin/AdminPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/api';
import Navbar from '../../components/Navbar';

const UserForm = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', firstName: '', lastName: '',
    address: '', city: '', postalCode: '', country: '', phone: '',
    roles: ['acheteur']
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        username: initialData.username || '',
        email: initialData.email || '',
        password: '', // On ne remplit pas le mot de passe pour la sécurité
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        address: initialData.address || '',
        city: initialData.city || '',
        postalCode: initialData.postalCode || '',
        country: initialData.country || '',
        phone: initialData.phone || '',
        roles: initialData.roles.map(r => r.name.replace('ROLE_', '').toLowerCase()) || ['acheteur']
      });
    } else {
      setFormData({
        username: '', email: '', password: '', firstName: '', lastName: '',
        address: '', city: '', postalCode: '', country: '', phone: '',
        roles: ['acheteur']
      });
    }
  }, [initialData]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.postalCode || !formData.country) {
      alert('Les champs "Code postal" et "Pays" sont obligatoires');
      return;
    }

    setLoading(true);
    try {
      if (initialData) {
        await adminService.updateUser(initialData.id, formData);
        alert('Utilisateur mis à jour avec succès');
      } else {
        await adminService.createUser(formData);
        alert('Utilisateur créé avec succès');
      }

      if (!initialData) {
        setFormData({
          username: '', email: '', password: '', firstName: '', lastName: '',
          address: '', city: '', postalCode: '', country: '', phone: '',
          roles: ['acheteur']
        });
      }
      if (onSuccess) onSuccess();
    } catch (err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input name="username" placeholder="Username *" required value={formData.username} onChange={handleChange} className="p-2 border rounded" />
      <input name="email" type="email" placeholder="Email *" required value={formData.email} onChange={handleChange} className="p-2 border rounded" />
      <input name="password" type="password" placeholder={initialData ? "Mot de passe (laisser vide pour ne pas changer)" : "Password *"} required={!initialData} value={formData.password} onChange={handleChange} className="p-2 border rounded" />
      <input name="firstName" placeholder="Prénom *" required value={formData.firstName} onChange={handleChange} className="p-2 border rounded" />
      <input name="lastName" placeholder="Nom *" required value={formData.lastName} onChange={handleChange} className="p-2 border rounded" />
      <input name="phone" placeholder="Téléphone" value={formData.phone} onChange={handleChange} className="p-2 border rounded" />

      {/* Adresse complète */}
      <input name="address" placeholder="Adresse" value={formData.address} onChange={handleChange} className="p-2 border rounded" />
      <input name="city" placeholder="Ville" value={formData.city} onChange={handleChange} className="p-2 border rounded" />

      {/* Ajout des champs manquants */}
      <input
        name="postalCode"
        placeholder="Code postal *"
        required
        value={formData.postalCode}
        onChange={handleChange}
        className="p-2 border rounded"
      />

      <div>
        <select
          name="country"
          required
          value={formData.country}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="">Sélectionnez un pays *</option>
          <option value="France">France</option>
          <option value="Belgique">Belgique</option>
          <option value="Suisse">Suisse</option>
          <option value="Canada">Canada</option>
          <option value="Maroc">Maroc</option>
          <option value="autre">Autre</option>
        </select>
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
        <select
          name="roles"
          value={formData.roles[0]}
          onChange={(e) => setFormData({ ...formData, roles: [e.target.value] })}
          className="w-full p-2 border rounded"
        >
          <option value="acheteur">Acheteur</option>
          <option value="vendeur">Vendeur</option>
          <option value="analyste">Analyste</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="md:col-span-2 flex gap-2">
        <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'Chargement...' : (initialData ? 'Mettre à jour' : 'Créer Utilisateur')}
        </button>
        {initialData && (
          <button type="button" onClick={onCancel} className="bg-gray-500 text-white p-2 rounded hover:bg-gray-600">
            Annuler
          </button>
        )}
      </div>
    </form>
  );
};

const AdminPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, hasRole } = useAuth();

  console.log('=== ADMIN PAGE DEBUG ===');
  console.log('User:', user);
  console.log('isAuthenticated:', isAuthenticated);
  console.log('hasRole("ROLE_ADMIN"):', hasRole('ROLE_ADMIN'));
  console.log('User roles:', user?.roles);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalCategories: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [apiErrors, setApiErrors] = useState({});

  // Formulaire pour nouvelle catégorie
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    console.log('=== ADMIN PAGE EFFECT DEBUG ===');
    console.log('isAuthenticated:', isAuthenticated);
    console.log('hasRole ROLE_ADMIN:', hasRole('ROLE_ADMIN'));

    // Vérifier si l'utilisateur est admin
    if (!isAuthenticated) {
      console.log('❌ Pas authentifié, redirection vers /login');
      navigate('/login');
      return;
    }

    if (!hasRole('ROLE_ADMIN')) {
      console.log('❌ Pas admin, redirection vers /');
      navigate('/');
      return;
    }

    console.log('✅ Authentifié et admin, chargement des données');
    // Charger les données initiales
    fetchDashboardData();
  }, [isAuthenticated, hasRole, navigate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    setApiErrors({});

    try {
      console.log('🔵 Fetching admin data...');

      // Test d'abord l'endpoint admin pour vérifier l'accès
      try {
        const testResponse = await adminService.getStats();
        console.log('✅ Admin stats test passed:', testResponse);
      } catch (testErr) {
        console.error('❌ Admin stats test failed:', testErr);
        throw new Error(`Accès admin refusé: ${testErr.message}`);
      }

      // Charger toutes les données en parallèle
      const [statsData, usersData, productsData, categoriesData] = await Promise.all([
        adminService.getStats().catch(err => {
          console.error('Error fetching stats:', err);
          setApiErrors(prev => ({ ...prev, stats: err.message }));
          return { totalUsers: 0, totalProducts: 0, totalOrders: 0, totalCategories: 0 };
        }),
        adminService.getUsers().catch(err => {
          console.error('Error fetching users:', err);
          setApiErrors(prev => ({ ...prev, users: err.message }));
          return [];
        }),
        adminService.getProducts().catch(err => {
          console.error('Error fetching products:', err);
          setApiErrors(prev => ({ ...prev, products: err.message }));
          return [];
        }),
        adminService.getCategories().catch(err => {
          console.error('Error fetching categories:', err);
          setApiErrors(prev => ({ ...prev, categories: err.message }));
          return [];
        })
      ]);

      console.log('📊 Stats data:', statsData);
      console.log('👥 Users data:', usersData);
      console.log('🛍️ Products data:', productsData);
      console.log('📁 Categories data:', categoriesData);

      setStats(statsData);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);

    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
      setError(err.message || 'Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setActiveTab('users');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
  };

  const handleSuccess = () => {
    setEditingUser(null);
    fetchDashboardData();
  };

  const handleToggleUserStatus = async (userId) => {
    if (!window.confirm('Voulez-vous changer le statut de cet utilisateur ?')) {
      return;
    }

    try {
      const result = await adminService.toggleUserStatus(userId);
      alert(result.message || 'Statut utilisateur mis à jour');
      fetchDashboardData(); // Recharger les données
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      const result = await adminService.deleteUser(userId);
      alert(result.message || 'Utilisateur supprimé');
      fetchDashboardData(); // Recharger les données
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la suppression');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      return;
    }

    try {
      const result = await adminService.deleteProduct(productId);
      alert(result.message || 'Produit supprimé');
      fetchDashboardData(); // Recharger les données
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la suppression');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) {
      alert('Le nom de la catégorie est requis');
      return;
    }

    try {
      await adminService.createCategory(newCategory);
      alert('Catégorie créée avec succès');
      setNewCategory({ name: '', description: '' });
      fetchDashboardData();
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la création de la catégorie');
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory.name.trim()) {
      alert('Le nom de la catégorie est requis');
      return;
    }

    try {
      await adminService.updateCategory(editingCategory.id, editingCategory);
      alert('Catégorie mise à jour avec succès');
      setEditingCategory(null);
      fetchDashboardData();
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la mise à jour de la catégorie');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      return;
    }

    try {
      await adminService.deleteCategory(categoryId);
      alert('Catégorie supprimée avec succès');
      fetchDashboardData();
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la suppression de la catégorie');
    }
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fonction pour extraire les rôles
  const getRolesString = (roles) => {
    if (!roles || !Array.isArray(roles)) return '';
    return roles.map(role => {
      if (typeof role === 'string') return role.replace('ROLE_', '');
      if (typeof role === 'object' && role.name) return role.name.replace('ROLE_', '');
      return String(role).replace('ROLE_', '');
    }).join(', ');
  };

  // Afficher les détails des erreurs API
  const renderApiErrors = () => {
    if (Object.keys(apiErrors).length === 0) return null;

    return (
      <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h3 className="text-lg font-medium text-yellow-800 mb-2">Avertissements API :</h3>
        <ul className="list-disc pl-5 text-yellow-700">
          {Object.entries(apiErrors).map(([key, message]) => (
            <li key={key}>
              <strong>{key}:</strong> {message}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Chargement du tableau de bord admin...</p>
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
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Tableau de bord Admin</h1>
          <p className="text-gray-600">
            Gestion complète des utilisateurs, produits et catégories
          </p>
          <div className="mt-2 text-sm text-gray-500">
            Connecté en tant que: <span className="font-semibold">{user?.username}</span>
            <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
              ROLE_ADMIN
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 font-medium">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="mt-2 text-sm text-red-600 hover:text-red-800 font-medium"
            >
              Réessayer
            </button>
            <div className="mt-2 text-sm text-red-600">
              <p>Conseils de dépannage :</p>
              <ul className="list-disc pl-5">
                <li>Vérifiez que votre token JWT est valide</li>
                <li>Vérifiez la console du navigateur pour les erreurs CORS</li>
                <li>Assurez-vous que le backend tourne sur http://localhost:8080</li>
              </ul>
            </div>
          </div>
        )}

        {renderApiErrors()}

        {/* Bouton de test API */}
        <div className="mb-6">
          <button
            onClick={async () => {
              try {
                console.log('🧪 Testing admin API endpoints...');
                const test = await adminService.getStats();
                console.log('✅ API Test successful:', test);
                alert(`API Test réussi! Données: ${JSON.stringify(test)}`);
              } catch (err) {
                console.error('❌ API Test failed:', err);
                alert(`API Test échoué: ${err.message}`);
              }
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Tester l'API Admin
          </button>
        </div>

        {/* Tabs de navigation */}
        <div className="mb-8 border-b border-gray-200">
          <nav className="flex flex-wrap -mb-px">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-2 px-4 font-medium text-sm border-b-2 ${activeTab === 'dashboard'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              📊 Tableau de bord
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-2 px-4 font-medium text-sm border-b-2 ${activeTab === 'users'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              👥 Utilisateurs ({users.length})
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`py-2 px-4 font-medium text-sm border-b-2 ${activeTab === 'products'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              🛍️ Produits ({products.length})
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`py-2 px-4 font-medium text-sm border-b-2 ${activeTab === 'categories'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              📁 Catégories ({categories.length})
            </button>
          </nav>
        </div>

        {/* Contenu des tabs */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Tab: Tableau de bord */}
          {activeTab === 'dashboard' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Statistiques globales</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <div className="flex items-center">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <span className="text-2xl">👥</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-blue-600">Utilisateurs</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {typeof stats.totalUsers === 'number' ? stats.totalUsers : '0'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                  <div className="flex items-center">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <span className="text-2xl">🛍️</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-green-600">Produits</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {typeof stats.totalProducts === 'number' ? stats.totalProducts : '0'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                  <div className="flex items-center">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <span className="text-2xl">📦</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-purple-600">Commandes</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {typeof stats.totalOrders === 'number' ? stats.totalOrders : '0'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
                  <div className="flex items-center">
                    <div className="p-3 bg-yellow-100 rounded-lg">
                      <span className="text-2xl">📁</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-yellow-600">Catégories</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {typeof stats.totalCategories === 'number' ? stats.totalCategories : '0'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Derniers utilisateurs */}
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">Derniers utilisateurs</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    {users.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">Aucun utilisateur trouvé</p>
                    ) : (
                      users.slice(0, 5).map(user => (
                        <div key={user.id} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
                          <div>
                            <p className="font-medium">{user.username}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                            <p className="text-xs text-gray-500">{getRolesString(user.roles)}</p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {user.isActive ? 'Actif' : 'Inactif'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Derniers produits */}
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">Derniers produits</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    {products.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">Aucun produit trouvé</p>
                    ) : (
                      products.slice(0, 5).map(product => (
                        <div key={product.id} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
                          <div className="flex items-center">
                            {product.imageUrl && (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-10 h-10 object-cover rounded mr-3"
                              />
                            )}
                            <div>
                              <p className="font-medium text-sm">{product.name}</p>
                              <p className="text-sm text-gray-600">
                                ${product.price?.toFixed(2) || '0.00'} • Stock: {product.stock || 0}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Utilisateurs */}
          {activeTab === 'users' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Gestion des utilisateurs</h2>

              {/* Formulaire de création d'utilisateur */}
              <div className="bg-gray-50 p-6 rounded-lg mb-8 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  {editingUser ? `Modifier l'utilisateur : ${editingUser.username}` : 'Créer un nouvel utilisateur'}
                </h3>
                <UserForm
                  initialData={editingUser}
                  onSuccess={handleSuccess}
                  onCancel={handleCancelEdit}
                />
              </div>

              {users.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Aucun utilisateur trouvé</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rôles</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date création</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map(user => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{user.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="font-medium text-gray-900">{user.username}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                              <div className="text-sm text-gray-500">{user.firstName} {user.lastName}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {getRolesString(user.roles)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {user.isActive ? 'Actif' : 'Inactif'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleEditUser(user)}
                              className="text-indigo-600 hover:text-indigo-900 mr-2"
                            >
                              Modifier
                            </button>
                            <button
                              onClick={() => handleToggleUserStatus(user.id)}
                              className={`mr-2 ${user.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                            >
                              {user.isActive ? 'Désactiver' : 'Activer'}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab: Produits */}
          {activeTab === 'products' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Gestion des produits</h2>

              {products.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Aucun produit trouvé</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendeur</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {products.map(product => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{product.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {product.imageUrl && (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="w-10 h-10 object-cover rounded mr-3"
                                />
                              )}
                              <div>
                                <div className="font-medium text-gray-900">{product.name}</div>
                                <div className="text-sm text-gray-500">{product.asin}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {product.category?.name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ${product.price?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {product.stock || 0} unités
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {product.seller?.username || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab: Catégories */}
          {activeTab === 'categories' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Gestion des catégories</h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Formulaire de création/mise à jour */}
                <div className="lg:col-span-1">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      {editingCategory ? 'Modifier la catégorie' : 'Créer une nouvelle catégorie'}
                    </h3>

                    <form onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory}>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nom de la catégorie *
                        </label>
                        <input
                          type="text"
                          value={editingCategory ? editingCategory.name : newCategory.name}
                          onChange={(e) => editingCategory
                            ? setEditingCategory({ ...editingCategory, name: e.target.value })
                            : setNewCategory({ ...newCategory, name: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ex: Électronique"
                          required
                        />
                      </div>

                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description
                        </label>
                        <textarea
                          value={editingCategory ? editingCategory.description : newCategory.description}
                          onChange={(e) => editingCategory
                            ? setEditingCategory({ ...editingCategory, description: e.target.value })
                            : setNewCategory({ ...newCategory, description: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Description de la catégorie"
                          rows="3"
                        />
                      </div>

                      <div className="flex space-x-3">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
                        >
                          {editingCategory ? 'Mettre à jour' : 'Créer'}
                        </button>

                        {editingCategory && (
                          <button
                            type="button"
                            onClick={() => setEditingCategory(null)}
                            className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg font-medium transition"
                          >
                            Annuler
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>

                {/* Liste des catégories */}
                <div className="lg:col-span-2">
                  {categories.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Aucune catégorie trouvée</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date création</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {categories.map(category => (
                            <tr key={category.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{category.id}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {category.name}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">
                                {category.description || 'Aucune description'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(category.createdAt)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button
                                  onClick={() => setEditingCategory(category)}
                                  className="mr-3 text-blue-600 hover:text-blue-900"
                                >
                                  Modifier
                                </button>
                                <button
                                  onClick={() => handleDeleteCategory(category.id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Supprimer
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;