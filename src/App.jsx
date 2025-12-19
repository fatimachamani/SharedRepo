// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/acheteur/CartPage';
import Dashboard from './pages/Dashboard';
import MyOrdersPage from './pages/acheteur/MyOrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import AdminPage from './pages/admin/AdminPage';
import SellerPage from './pages/vendeur/SellerPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Routes publiques */}
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/cart" element={<CartPage />} />

            {/* Routes protégées - Admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="ROLE_ADMIN">
                  <AdminPage />
                </ProtectedRoute>
              }
            />

            {/* Routes protégées - Vendeur */}
            <Route
              path="/vendeur/dashboard"
              element={
                <ProtectedRoute requiredRole="ROLE_VENDEUR">
                  <SellerPage />
                </ProtectedRoute>
              }
            />

            {/* Routes protégées par défaut */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/orders" element={<MyOrdersPage />} />
              <Route path="/orders/:id" element={<OrderDetailsPage />} />
            </Route>

            {/* Redirection par défaut */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;