import { useState } from 'react';
import { api } from '../utils/api';

const InventoryAdjustmentModal = ({ product, onClose }) => {
  const [newStock, setNewStock] = useState(product.stockQuantity);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const difference = newStock - product.stockQuantity;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!reason.trim()) {
      setError('Debe proporcionar una razón para el ajuste');
      return;
    }

    if (newStock < 0) {
      setError('El stock no puede ser negativo');
      return;
    }

    setLoading(true);

    try {
      await api.createInventoryAdjustment({
        productId: product.id,
        newStock: parseInt(newStock),
        reason: reason.trim(),
      });
      onClose(true);
    } catch (err) {
      setError(err.message || 'Error al ajustar inventario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Ajustar Inventario</h2>
          <button
            onClick={() => onClose(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">Producto</p>
          <p className="font-semibold">{product.name}</p>
          {product.barcode && (
            <p className="text-sm text-gray-500 font-mono">{product.barcode}</p>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stock Actual
            </label>
            <input
              type="text"
              value={product.stockQuantity}
              disabled
              className="input bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nuevo Stock <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={newStock}
              onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
              min="0"
              required
              className="input"
              autoFocus
            />
          </div>

          {difference !== 0 && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Diferencia:</strong>{' '}
                <span
                  className={
                    difference > 0 ? 'text-green-600' : 'text-red-600'
                  }
                >
                  {difference > 0 ? '+' : ''}
                  {difference} unidades
                </span>
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Razón del Ajuste <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ej: Conteo físico, Producto dañado, Devolución, etc."
              rows="3"
              required
              className="input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Guardando...' : 'Guardar Ajuste'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InventoryAdjustmentModal;
