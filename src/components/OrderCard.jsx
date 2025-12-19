import React from 'react';

const OrderCard = ({ order, onCancelOrder, onViewDetails }) => {
  // Ordre des données (nouvelle structure) :
  // order.id
  // order.buyerId (au lieu de order.buyer.id)
  // order.buyerName (au lieu de order.buyer.firstName + " " + order.buyer.lastName)
  // order.items (avec productId et productName au lieu de product.id et product.name)
  
  if (!order) return null;

  const handleCancel = () => {
    if (onCancelOrder) {
      onCancelOrder(order.id);
    }
  };

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(order.id);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* En-tête de la commande */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Commande #{order.id}
          </h3>
          <p className="text-gray-600 text-sm">
            Passée le {new Date(order.orderDate).toLocaleDateString()}
          </p>
          <p className="text-gray-600 text-sm">
            Acheteur: {order.buyerName || `Utilisateur ${order.buyerId}`}
          </p>
        </div>
        
        <div className="mt-2 md:mt-0">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
            order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
            order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
            order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {order.status === 'DELIVERED' ? 'Livrée' :
             order.status === 'PENDING' ? 'En attente' :
             order.status === 'CANCELLED' ? 'Annulée' :
             order.status === 'SHIPPED' ? 'Expédiée' :
             order.status}
          </span>
        </div>
      </div>

      {/* Liste des produits */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-700 mb-2">Produits</h4>
        {order.items && order.items.length > 0 ? (
          <div className="space-y-2">
            {order.items.map((item, index) => (
              <div key={item.id || index} className="flex justify-between items-center py-2 border-b border-gray-100">
                <div>
                  <p className="text-gray-800">{item.productName || `Produit ${item.productId}`}</p>
                  <p className="text-sm text-gray-600">Quantité: {item.quantity}</p>
                </div>
                <p className="font-medium">${(item.subtotal || 0).toFixed(2)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Aucun produit</p>
        )}
      </div>

      {/* Total et actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pt-4 border-t border-gray-200">
        <div>
          <p className="text-gray-600">Total</p>
          <p className="text-2xl font-bold text-gray-800">${(order.totalAmount || 0).toFixed(2)}</p>
        </div>
        
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button
            onClick={handleViewDetails}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
          >
            Voir détails
          </button>
          
          {order.status === 'PENDING' && (
            <button
              onClick={handleCancel}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
            >
              Annuler
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderCard;