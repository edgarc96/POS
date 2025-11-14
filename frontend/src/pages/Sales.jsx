import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { api } from '../utils/api';
import { formatCurrency, formatDateTime, getTodayForInput } from '../utils/format';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(getTodayForInput());
  const [selectedSale, setSelectedSale] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const data = await api.getSales(params);
      setSales(data);
    } catch (error) {
      setError('Error al cargar ventas');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    setLoading(true);
    loadSales();
  };

  const handleViewDetail = async (saleId) => {
    try {
      const sale = await api.getSale(saleId);
      setSelectedSale(sale);
      setShowDetail(true);
    } catch (error) {
      setError('Error al cargar detalle de venta');
    }
  };

  const handleCloseDetail = () => {
    setShowDetail(false);
    setSelectedSale(null);
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalSales = sales.length;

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

  if (showDetail && selectedSale) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-6">
            <button onClick={handleCloseDetail} className="mr-4 text-blue-600 hover:text-blue-800">
              ← Volver
            </button>
            <h1 className="text-3xl font-bold">Detalle de Venta #{selectedSale.id}</h1>
          </div>

          <div className="card">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-600">Fecha y Hora</p>
                <p className="font-semibold">{formatDateTime(selectedSale.saleDate)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Cajero</p>
                <p className="font-semibold">{selectedSale.user.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Método de Pago</p>
                <p className="font-semibold uppercase">
                  {selectedSale.paymentMethod === 'efectivo' ? '💵 Efectivo' : '💳 Tarjeta'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="font-semibold text-xl text-blue-600">
                  {formatCurrency(selectedSale.total)}
                </p>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Productos</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio Unit.</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {selectedSale.saleItems.map((item, index) => (
                    <tr key={index}>
                      <td className="font-medium">{item.product.name}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td className="font-medium">{formatCurrency(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t pt-6 mt-6">
              <div className="max-w-xs ml-auto space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">{formatCurrency(selectedSale.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">IVA:</span>
                  <span className="font-medium">{formatCurrency(selectedSale.tax)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold border-t pt-2">
                  <span>Total:</span>
                  <span className="text-blue-600">{formatCurrency(selectedSale.total)}</span>
                </div>

                {selectedSale.paymentMethod === 'efectivo' && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Recibido:</span>
                      <span>{formatCurrency(selectedSale.amountReceived)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Cambio:</span>
                      <span>{formatCurrency(selectedSale.change)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Ventas</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Total de Ventas</p>
            <p className="text-3xl font-bold text-blue-600">{totalSales}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Ingresos Totales</p>
            <p className="text-3xl font-bold text-green-600">{formatCurrency(totalRevenue)}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Ticket Promedio</p>
            <p className="text-3xl font-bold text-purple-600">
              {formatCurrency(totalSales > 0 ? totalRevenue / totalSales : 0)}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Inicio
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Fin
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input"
              />
            </div>
            <div className="flex items-end">
              <button onClick={handleFilter} className="btn-primary w-full">
                Filtrar
              </button>
            </div>
          </div>
        </div>

        {/* Sales Table */}
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha y Hora</th>
                <th>Cajero</th>
                <th>Artículos</th>
                <th>Método de Pago</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="font-mono">#{sale.id}</td>
                  <td>{formatDateTime(sale.saleDate)}</td>
                  <td>{sale.user.name}</td>
                  <td>{sale.saleItems.length}</td>
                  <td>
                    <span className="uppercase text-sm">
                      {sale.paymentMethod === 'efectivo' ? '💵 Efectivo' : '💳 Tarjeta'}
                    </span>
                  </td>
                  <td className="font-semibold text-green-600">
                    {formatCurrency(sale.total)}
                  </td>
                  <td>
                    <button
                      onClick={() => handleViewDetail(sale.id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Ver Detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {sales.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              No se encontraron ventas para el período seleccionado
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Sales;
