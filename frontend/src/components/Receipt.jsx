import { useState, useEffect } from 'react';
import { formatCurrency, formatDateTime } from '../utils/format';
import { api } from '../utils/api';

const Receipt = ({ sale, onClose, onPrint }) => {
  const [storeSettings, setStoreSettings] = useState({});

  useEffect(() => {
    loadStoreSettings();
  }, []);

  const loadStoreSettings = async () => {
    try {
      const settings = await api.getSettings();
      setStoreSettings(settings);
    } catch (error) {
      console.error('Error loading store settings:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card no-print mb-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-green-600">✓ Venta Completada</h2>
          <div className="space-x-2">
            <button onClick={onPrint} className="btn-primary">
              🖨️ Imprimir
            </button>
            <button onClick={onClose} className="btn-secondary">
              Nueva Venta
            </button>
          </div>
        </div>
      </div>

      {/* Receipt */}
      <div className="print-area bg-white p-8 rounded-lg shadow-md max-w-md mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">
            {storeSettings.store_name || 'Mi Tienda de Abarrotes'}
          </h1>
          <p className="text-sm text-gray-600">
            {storeSettings.store_address || 'Dirección de la tienda'}
          </p>
        </div>

        <div className="border-t border-b border-gray-300 py-4 mb-4">
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-600">Ticket #:</span>
              <span className="font-mono">{sale.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Fecha:</span>
              <span>{formatDateTime(sale.saleDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Cajero:</span>
              <span>{sale.user.name}</span>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="text-left pb-2">Producto</th>
                <th className="text-right pb-2">Cant.</th>
                <th className="text-right pb-2">Precio</th>
                <th className="text-right pb-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.saleItems.map((item, index) => (
                <tr key={index} className="border-b border-gray-200">
                  <td className="py-2">{item.product.name}</td>
                  <td className="text-right">{item.quantity}</td>
                  <td className="text-right">{formatCurrency(item.unitPrice)}</td>
                  <td className="text-right font-medium">
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal:</span>
            <span>{formatCurrency(sale.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">IVA:</span>
            <span>{formatCurrency(sale.tax)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold border-t border-gray-300 pt-2">
            <span>TOTAL:</span>
            <span>{formatCurrency(sale.total)}</span>
          </div>
        </div>

        <div className="border-t border-gray-300 pt-4 mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Método de pago:</span>
            <span className="font-medium uppercase">
              {sale.paymentMethod === 'efectivo' ? '💵 Efectivo' : '💳 Tarjeta'}
            </span>
          </div>

          {sale.paymentMethod === 'efectivo' && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Recibido:</span>
                <span>{formatCurrency(sale.amountReceived)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Cambio:</span>
                <span className="font-medium">{formatCurrency(sale.change)}</span>
              </div>
            </>
          )}
        </div>

        <div className="text-center text-sm text-gray-600 border-t border-gray-300 pt-4">
          <p>¡Gracias por su compra!</p>
          <p className="mt-2">Conserve su ticket</p>
        </div>
      </div>
    </div>
  );
};

export default Receipt;
