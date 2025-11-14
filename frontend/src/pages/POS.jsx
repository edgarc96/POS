import { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import { api } from '../utils/api';
import { formatCurrency } from '../utils/format';
import Receipt from '../components/Receipt';

const POS = () => {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('efectivo');
  const [amountReceived, setAmountReceived] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    // Focus search input on mount
    searchInputRef.current?.focus();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) return;

    setError('');
    try {
      // Try to find by barcode first
      let product;
      try {
        product = await api.getProductByBarcode(search);
      } catch (err) {
        // If not found by barcode, search by name
        const products = await api.getProducts({ search: search, isActive: true });
        if (products.length === 0) {
          setError('Producto no encontrado');
          return;
        }
        product = products[0];
      }

      addToCart(product);
      setSearch('');
      searchInputRef.current?.focus();
    } catch (err) {
      setError(err.message || 'Error al buscar producto');
    }
  };

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.productId === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prevCart,
        {
          productId: product.id,
          name: product.name,
          price: product.salePrice,
          taxRate: product.taxRate,
          quantity: 1,
          stock: product.stockQuantity,
        },
      ];
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const item = cart.find((i) => i.productId === productId);
    if (newQuantity > item.stock) {
      setError(`Stock insuficiente. Disponible: ${item.stock}`);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.productId === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const calculateTax = () => {
    return cart.reduce((sum, item) => {
      const lineTotal = item.price * item.quantity;
      return sum + lineTotal * item.taxRate;
    }, 0);
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const calculateChange = () => {
    if (paymentMethod !== 'efectivo' || !amountReceived) return 0;
    return parseFloat(amountReceived) - calculateTotal();
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) {
      setError('El carrito está vacío');
      return;
    }

    if (paymentMethod === 'efectivo') {
      const change = calculateChange();
      if (change < 0) {
        setError('Monto recibido insuficiente');
        return;
      }
    }

    setError('');
    setLoading(true);

    try {
      const saleData = {
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        paymentMethod,
        amountReceived: paymentMethod === 'efectivo' ? parseFloat(amountReceived) : null,
      };

      const sale = await api.createSale(saleData);
      setLastSale(sale);
      setShowReceipt(true);

      // Reset form
      setCart([]);
      setPaymentMethod('efectivo');
      setAmountReceived('');
      searchInputRef.current?.focus();
    } catch (err) {
      setError(err.message || 'Error al procesar la venta');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseReceipt = () => {
    setShowReceipt(false);
    setLastSale(null);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  if (showReceipt && lastSale) {
    return (
      <Layout>
        <Receipt sale={lastSale} onClose={handleCloseReceipt} onPrint={handlePrintReceipt} />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Punto de Venta</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Product Search and Cart */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Buscar Producto</h2>
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Escanear código de barras o buscar por nombre..."
                  className="input flex-1"
                />
                <button type="submit" className="btn-primary">
                  Buscar
                </button>
              </form>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Cart */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">
                Carrito ({cart.length} {cart.length === 1 ? 'artículo' : 'artículos'})
              </h2>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  El carrito está vacío. Busca un producto para comenzar.
                </p>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          {formatCurrency(item.price)} x {item.quantity} ={' '}
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded"
                        >
                          -
                        </button>
                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="ml-2 text-red-600 hover:text-red-800"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary and Payment */}
          <div className="space-y-6">
            {/* Summary */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Resumen</h2>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(calculateSubtotal())}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>IVA:</span>
                  <span>{formatCurrency(calculateTax())}</span>
                </div>
                <div className="flex justify-between text-2xl font-bold border-t pt-2">
                  <span>Total:</span>
                  <span className="text-blue-600">{formatCurrency(calculateTotal())}</span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Método de Pago
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPaymentMethod('efectivo')}
                    className={`py-2 px-4 rounded-lg border-2 transition-colors ${
                      paymentMethod === 'efectivo'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    💵 Efectivo
                  </button>
                  <button
                    onClick={() => setPaymentMethod('tarjeta')}
                    className={`py-2 px-4 rounded-lg border-2 transition-colors ${
                      paymentMethod === 'tarjeta'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    💳 Tarjeta
                  </button>
                </div>
              </div>

              {/* Cash Payment */}
              {paymentMethod === 'efectivo' && (
                <div className="space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monto Recibido
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={amountReceived}
                      onChange={(e) => setAmountReceived(e.target.value)}
                      placeholder="0.00"
                      className="input"
                    />
                  </div>

                  {amountReceived && (
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Cambio:</span>
                      <span
                        className={
                          calculateChange() >= 0 ? 'text-green-600' : 'text-red-600'
                        }
                      >
                        {formatCurrency(Math.max(0, calculateChange()))}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={handleCompleteSale}
                disabled={cart.length === 0 || loading}
                className="w-full btn-success mt-4 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Procesando...' : 'Confirmar Venta'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default POS;
