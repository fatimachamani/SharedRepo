import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { vendeurService, categoryService } from '../../services/api'; // On utilisera categoryService pour choisir la cat du produit
import Navbar from '../../components/Navbar';
import { formatPrice } from '../../utils';

const SellerPage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, hasRole } = useAuth();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState({});
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Pour formulaire produit
    const [categories, setCategories] = useState([]);
    const [editingProduct, setEditingProduct] = useState(null);
    const [productForm, setProductForm] = useState({
        name: '',
        description: '',
        price: '',
        stockQuantity: '',
        imageUrl: '',
        category: { id: '' }
    });

    useEffect(() => {
        if (!isAuthenticated || !hasRole('ROLE_VENDEUR')) {
            navigate('/login');
            return;
        }
        fetchData();
    }, [isAuthenticated, hasRole, navigate]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsData, productsData, ordersData, catsData] = await Promise.all([
                vendeurService.getMyStats().catch(e => ({})),
                vendeurService.getMyProducts().catch(e => []),
                vendeurService.getMyOrders().catch(e => []),
                categoryService.getAllCategories().catch(e => [])
            ]);

            setStats(statsData);
            setProducts(productsData);
            setOrders(ordersData);
            setCategories(catsData);
        } catch (err) {
            setError('Erreur lors du chargement des données');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Gestion Produits
    const handleProductChange = (e) => {
        const { name, value } = e.target;
        if (name === 'categoryId') {
            setProductForm({ ...productForm, category: { id: value } });
        } else {
            setProductForm({ ...productForm, [name]: value });
        }
    };

    const handleEditProduct = (product) => {
        setEditingProduct(product);
        setProductForm({
            name: product.name,
            description: product.description,
            price: product.price,
            stockQuantity: product.stockQuantity,
            imageUrl: product.imageUrl,
            category: { id: product.category?.id || '' }
        });
        setActiveTab('products');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setEditingProduct(null);
        setProductForm({
            name: '', description: '', price: '', stockQuantity: '', imageUrl: '', category: { id: '' }
        });
    };

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        try {
            if (!productForm.category.id) {
                alert('Veuillez sélectionner une catégorie');
                return;
            }

            if (editingProduct) {
                await vendeurService.updateProduct(editingProduct.id, productForm);
                alert('Produit mis à jour !');
            } else {
                await vendeurService.createProduct(productForm);
                alert('Produit créé !');
            }
            resetForm();
            fetchData();
        } catch (err) {
            alert("Erreur lors de l'enregistrement du produit");
            console.error(err);
        }
    };

    const handleDeleteProduct = async (id) => {
        if (window.confirm('Supprimer ce produit ?')) {
            try {
                await vendeurService.deleteProduct(id);
                fetchData();
            } catch (err) {
                alert('Erreur lors de la suppression');
            }
        }
    };

    if (loading) return <div className="text-center mt-20">Chargement...</div>;

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Espace Vendeur</h1>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 mb-8 bg-white rounded-t-lg shadow-sm">
                    {['dashboard', 'products', 'orders'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-4 px-6 font-medium text-sm focus:outline-none ${activeTab === tab ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {tab === 'dashboard' && 'Tableau de bord'}
                            {tab === 'products' && 'Mes Produits'}
                            {tab === 'orders' && 'Commandes reçues'}
                        </button>
                    ))}
                </div>

                {/* CONTENT */}
                <div className="bg-white rounded-lg shadow-md p-6">

                    {/* DASHBOARD STATS */}
                    {activeTab === 'dashboard' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-green-50 p-6 rounded-lg text-center">
                                <h3 className="text-green-800 font-semibold mb-2">Ventes Totales</h3>
                                <p className="text-3xl font-bold text-green-900">{formatPrice(stats.totalSales || 0)}</p>
                            </div>
                            <div className="bg-blue-50 p-6 rounded-lg text-center">
                                <h3 className="text-blue-800 font-semibold mb-2">Produits en vente</h3>
                                <p className="text-3xl font-bold text-blue-900">{stats.totalProducts || 0}</p>
                            </div>
                            <div className="bg-purple-50 p-6 rounded-lg text-center">
                                <h3 className="text-purple-800 font-semibold mb-2">Commandes</h3>
                                <p className="text-3xl font-bold text-purple-900">{stats.totalOrders || 0}</p>
                            </div>
                        </div>
                    )}

                    {/* PRODUCTS TAB */}
                    {activeTab === 'products' && (
                        <div>
                            <h2 className="text-xl font-bold mb-4">{editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}</h2>

                            {/* FORM */}
                            <form onSubmit={handleProductSubmit} className="bg-gray-50 p-6 rounded border mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <input name="name" placeholder="Nom du produit" value={productForm.name} onChange={handleProductChange} required className="p-2 border rounded" />
                                <input name="price" type="number" placeholder="Prix" value={productForm.price} onChange={handleProductChange} required className="p-2 border rounded" />
                                <input name="stockQuantity" type="number" placeholder="Stock" value={productForm.stockQuantity} onChange={handleProductChange} required className="p-2 border rounded" />

                                <select name="categoryId" value={productForm.category.id} onChange={handleProductChange} required className="p-2 border rounded">
                                    <option value="">Choisir une catégorie</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>

                                <input name="imageUrl" placeholder="URL Image" value={productForm.imageUrl} onChange={handleProductChange} className="p-2 border rounded md:col-span-2" />
                                <textarea name="description" placeholder="Description" value={productForm.description} onChange={handleProductChange} className="p-2 border rounded md:col-span-2" rows="3" />

                                <div className="md:col-span-2 flex gap-2">
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex-1">
                                        {editingProduct ? 'Mettre à jour' : 'Ajouter'}
                                    </button>
                                    {editingProduct && (
                                        <button type="button" onClick={resetForm} className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500">Annuler</button>
                                    )}
                                </div>
                            </form>

                            {/* LIST */}
                            <h2 className="text-xl font-bold mb-4">Mes Produits ({products.length})</h2>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produit</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {products.map(p => (
                                            <tr key={p.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">{p.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{formatPrice(p.price)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{p.stockQuantity}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <button onClick={() => handleEditProduct(p)} className="text-indigo-600 hover:text-indigo-900 mr-4">Modifier</button>
                                                    <button onClick={() => handleDeleteProduct(p.id)} className="text-red-600 hover:text-red-900">Supprimer</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ORDERS TAB */}
                    {activeTab === 'orders' && (
                        <div>
                            <h2 className="text-xl font-bold mb-6">Commandes reçues</h2>
                            {orders.length === 0 ? <p>Aucune commande.</p> : (
                                <div className="space-y-4">
                                    {orders.map(order => (
                                        <div key={order.orderId} className="border rounded p-4">
                                            <div className="flex justify-between font-semibold mb-2">
                                                <span>Commande #{order.orderId}</span>
                                                <span>{new Date(order.date).toLocaleDateString()}</span>
                                            </div>
                                            <div className="text-sm text-gray-600 mb-2">
                                                Client: {order.buyerName}
                                            </div>
                                            <table className="min-w-full text-sm">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-4 py-2 text-left">Produit</th>
                                                        <th className="px-4 py-2 text-left">Qté</th>
                                                        <th className="px-4 py-2 text-left">Prix unitaire</th>
                                                        <th className="px-4 py-2 text-left">Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {order.items.map((item, idx) => (
                                                        <tr key={idx} className="border-t">
                                                            <td className="px-4 py-2">{item.productName}</td>
                                                            <td className="px-4 py-2">{item.quantity}</td>
                                                            <td className="px-4 py-2">{formatPrice(item.price)}</td>
                                                            <td className="px-4 py-2">{formatPrice(item.subtotal)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            <div className="text-right font-bold mt-2 text-green-700">
                                                Total Vendeur: {formatPrice(order.totalAmount)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default SellerPage;
