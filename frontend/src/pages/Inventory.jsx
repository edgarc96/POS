import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { api } from '../utils/api';
import { formatDateTime } from '../utils/format';
import InventoryAdjustmentModal from '../components/InventoryAdjustmentModal';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeTab, setActiveTab] = useState('products');
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, adjustmentsData, lowStockData] = await Promise.all([
        api.getProducts({ isActive: true }),
        api.getInventoryAdjustments({ limit: 50 }),
        api.getLowStockProducts(10),
      ]);
      setProducts(productsData);
      setAdjustments(adjustmentsData);
      setLowStock(lowStockData);
    } catch (error) {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustStock = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleModalClose = (success) => {
    setShowModal(false);
    setSelectedProduct(null);
    if (success) {
      loadData();
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Inventario</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Low Stock Alert */}
        {lowStock.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚠️</span>
              <div>
                <h3 className="font-semibold text-yellow-800">
                  {lowStock.length} producto(s) con stock bajo
                </h3>
                <p className="text-sm text-yellow-700">
                  Algunos productos tienen menos de 10 unidades en stock
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex space-x-1 mb-6">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 font-medium rounded-t-lg ${
              activeTab === 'products'
                ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Productos ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('lowStock')}
            className={`px-4 py-2 font-medium rounded-t-lg ${
              activeTab === 'lowStock'
                ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Stock Bajo ({lowStock.length})
          </button>
          <button
            onClick={() => setActiveTab('adjustments')}
            className={`px-4 py-2 font-medium rounded-t-lg ${
              activeTab === 'adjustments'
                ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Historial de Ajustes
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Stock Actual</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="font-mono text-xs">{product.barcode || 'N/A'}</td>
                    <td className="font-medium">{product.name}</td>
                    <td>{product.category.name}</td>
                    <td>
                      <span
                        className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                          product.stockQuantity <= 10
                            ? 'bg-red-100 text-red-800'
                            : product.stockQuantity <= 30
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {product.stockQuantity} unidades
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleAdjustStock(product)}
                        className="btn-primary text-sm"
                      >
                        Ajustar Stock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Low Stock Tab */}
        {activeTab === 'lowStock' && (
          <div className="card overflow-x-auto">
            {lowStock.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                ✓ No hay productos con stock bajo
              </p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Stock Actual</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {lowStock.map((product) => (
                    <tr key={product.id}>
                      <td className="font-mono text-xs">{product.barcode || 'N/A'}</td>
                      <td className="font-medium">{product.name}</td>
                      <td>{product.category.name}</td>
                      <td>
                        <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-red-100 text-red-800">
                          {product.stockQuantity} unidades
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleAdjustStock(product)}
                          className="btn-primary text-sm"
                        >
                          Ajustar Stock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Adjustments Tab */}
        {activeTab === 'adjustments' && (
          <div className="card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Stock Anterior</th>
                  <th>Stock Nuevo</th>
                  <th>Diferencia</th>
                  <th>Razón</th>
                  <th>Usuario</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {adjustments.map((adjustment) => {
                  const diff = adjustment.newStock - adjustment.previousStock;
                  return (
                    <tr key={adjustment.id}>
                      <td className="text-sm">{formatDateTime(adjustment.createdAt)}</td>
                      <td className="font-medium">{adjustment.product.name}</td>
                      <td>{adjustment.previousStock}</td>
                      <td>{adjustment.newStock}</td>
                      <td>
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            diff > 0
                              ? 'bg-green-100 text-green-800'
                              : diff < 0
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {diff > 0 ? '+' : ''}
                          {diff}
                        </span>
                      </td>
                      <td className="text-sm">{adjustment.reason}</td>
                      <td className="text-sm">{adjustment.user.name}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {adjustments.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                No hay ajustes de inventario registrados
              </p>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <InventoryAdjustmentModal
          product={selectedProduct}
          onClose={handleModalClose}
        />
      )}
    </Layout>
  );
};

export default Inventory;
