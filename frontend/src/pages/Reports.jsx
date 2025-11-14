import { useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../utils/api';
import { formatCurrency, formatDate, getTodayForInput } from '../utils/format';

const Reports = () => {
  const [date, setDate] = useState(getTodayForInput());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateReport = async () => {
    setError('');
    setLoading(true);

    try {
      const data = await api.getDailySummary(date);
      setReport(data);
    } catch (err) {
      setError(err.message || 'Error al generar reporte');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Reportes</h1>

        {/* Report Generator */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Resumen Diario</h2>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleGenerateReport}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Generando...' : 'Generar Reporte'}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Report Results */}
        {report && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card">
                <p className="text-sm text-gray-600 mb-1">Fecha del Reporte</p>
                <p className="text-2xl font-bold text-blue-600">{formatDate(report.date)}</p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-600 mb-1">Total de Ventas</p>
                <p className="text-2xl font-bold text-purple-600">{report.totalSales}</p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-600 mb-1">Ingresos Totales</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(report.totalRevenue)}
                </p>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="card">
              <h3 className="text-xl font-semibold mb-4">Por Método de Pago</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-medium">💵 Efectivo</span>
                    <span className="text-sm text-gray-600">
                      {report.byPaymentMethod.efectivo.count} ventas
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(report.byPaymentMethod.efectivo.total)}
                  </p>
                  <div className="mt-2 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{
                        width: `${
                          report.totalRevenue > 0
                            ? (report.byPaymentMethod.efectivo.total / report.totalRevenue) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-medium">💳 Tarjeta</span>
                    <span className="text-sm text-gray-600">
                      {report.byPaymentMethod.tarjeta.count} ventas
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(report.byPaymentMethod.tarjeta.total)}
                  </p>
                  <div className="mt-2 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${
                          report.totalRevenue > 0
                            ? (report.byPaymentMethod.tarjeta.total / report.totalRevenue) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* By Cashier */}
            {report.byCashier.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-semibold mb-4">Por Cajero</h3>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Cajero</th>
                        <th>Número de Ventas</th>
                        <th>Total de Ventas</th>
                        <th>Ticket Promedio</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {report.byCashier.map((cashier) => (
                        <tr key={cashier.userId}>
                          <td className="font-medium">{cashier.userName}</td>
                          <td>{cashier.count}</td>
                          <td className="font-semibold text-green-600">
                            {formatCurrency(cashier.total)}
                          </td>
                          <td>{formatCurrency(cashier.total / cashier.count)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* No Sales Message */}
            {report.totalSales === 0 && (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">
                  No se registraron ventas en la fecha seleccionada
                </p>
              </div>
            )}
          </div>
        )}

        {!report && !loading && (
          <div className="card text-center py-12">
            <p className="text-gray-500">
              Selecciona una fecha y genera un reporte para ver los resultados
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
