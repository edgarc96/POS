import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { api } from '../utils/api';

const Settings = () => {
  const [settings, setSettings] = useState({
    store_name: '',
    store_address: '',
    default_tax_rate: '0.16',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings({
        store_name: data.store_name || '',
        store_address: data.store_address || '',
        default_tax_rate: data.default_tax_rate || '0.16',
      });
    } catch (error) {
      setError('Error al cargar configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await api.updateSettings(settings);
      setSuccess('Configuración guardada exitosamente');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Error al guardar configuración');
    } finally {
      setSaving(false);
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
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Configuración de la Tienda</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
            {success}
          </div>
        )}

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de la Tienda
              </label>
              <input
                type="text"
                name="store_name"
                value={settings.store_name}
                onChange={handleChange}
                placeholder="Mi Tienda de Abarrotes"
                className="input"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Este nombre aparecerá en los tickets de venta
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dirección de la Tienda
              </label>
              <textarea
                name="store_address"
                value={settings.store_address}
                onChange={handleChange}
                placeholder="Calle Principal #123, Colonia Centro, Ciudad, CP 12345"
                rows="3"
                className="input"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                La dirección completa que aparecerá en los tickets
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tasa de IVA Predeterminada
              </label>
              <select
                name="default_tax_rate"
                value={settings.default_tax_rate}
                onChange={handleChange}
                className="input"
              >
                <option value="0">0% (Productos exentos)</option>
                <option value="0.08">8%</option>
                <option value="0.16">16% (Estándar)</option>
              </select>
              <p className="text-sm text-gray-500 mt-1">
                Tasa de IVA que se aplicará por defecto a nuevos productos
              </p>
            </div>

            <div className="border-t pt-6">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary px-8"
              >
                {saving ? 'Guardando...' : 'Guardar Configuración'}
              </button>
            </div>
          </form>
        </div>

        {/* Additional Settings Section */}
        <div className="card mt-6">
          <h2 className="text-xl font-semibold mb-4">Información del Sistema</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Versión del Sistema:</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Tipo de Base de Datos:</span>
              <span className="font-medium">SQLite</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Entorno:</span>
              <span className="font-medium">Desarrollo</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
