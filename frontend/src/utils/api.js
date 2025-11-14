const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class ApiClient {
  constructor() {
    this.baseURL = API_URL;
  }

  getToken() {
    return localStorage.getItem('token');
  }

  setToken(token) {
    localStorage.setItem('token', token);
  }

  removeToken() {
    localStorage.removeItem('token');
  }

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error en la solicitud');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Auth
  async login(email, password) {
    const data = await this.post('/auth/login', { email, password });
    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  async getCurrentUser() {
    return this.get('/auth/me');
  }

  logout() {
    this.removeToken();
  }

  // Users
  async getUsers() {
    return this.get('/users');
  }

  async createUser(userData) {
    return this.post('/users', userData);
  }

  async updateUser(id, userData) {
    return this.put(`/users/${id}`, userData);
  }

  async deleteUser(id) {
    return this.delete(`/users/${id}`);
  }

  // Categories
  async getCategories() {
    return this.get('/categories');
  }

  async createCategory(categoryData) {
    return this.post('/categories', categoryData);
  }

  async updateCategory(id, categoryData) {
    return this.put(`/categories/${id}`, categoryData);
  }

  async deleteCategory(id) {
    return this.delete(`/categories/${id}`);
  }

  // Products
  async getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.get(`/products${query ? `?${query}` : ''}`);
  }

  async getProduct(id) {
    return this.get(`/products/${id}`);
  }

  async getProductByBarcode(barcode) {
    return this.get(`/products/barcode/${barcode}`);
  }

  async createProduct(productData) {
    return this.post('/products', productData);
  }

  async updateProduct(id, productData) {
    return this.put(`/products/${id}`, productData);
  }

  async deleteProduct(id) {
    return this.delete(`/products/${id}`);
  }

  // Inventory
  async getInventoryAdjustments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.get(`/inventory/adjustments${query ? `?${query}` : ''}`);
  }

  async createInventoryAdjustment(adjustmentData) {
    return this.post('/inventory/adjustments', adjustmentData);
  }

  async getLowStockProducts(threshold = 10) {
    return this.get(`/inventory/low-stock?threshold=${threshold}`);
  }

  // Sales
  async getSales(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.get(`/sales${query ? `?${query}` : ''}`);
  }

  async getSale(id) {
    return this.get(`/sales/${id}`);
  }

  async createSale(saleData) {
    return this.post('/sales', saleData);
  }

  // Reports
  async getDailySummary(date) {
    return this.get(`/reports/daily-summary?date=${date}`);
  }

  // Settings
  async getSettings() {
    return this.get('/settings');
  }

  async updateSettings(settings) {
    return this.put('/settings', settings);
  }

  async updateSetting(key, value) {
    return this.put(`/settings/${key}`, { value });
  }
}

export const api = new ApiClient();
export default api;
