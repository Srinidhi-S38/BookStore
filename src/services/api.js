import axios from 'axios';

// Base API Axios Instance
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Interceptor to append Authorization Header dynamically
API.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- Auth Endpoints ---
export const login = async (credentials) => {
  const response = await API.post('/auth/login', credentials);
  return response.data;
};

export const register = async (userData) => {
  const response = await API.post('/auth/register', userData);
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await API.post('/auth/forgot-password', { email });
  return response.data;
};

export const resetPassword = async (token, password) => {
  const response = await API.post(`/auth/reset-password/${token}`, { password });
  return response.data;
};

// --- User Profile Endpoints ---
export const getProfile = async () => {
  const response = await API.get('/users/profile');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await API.put('/users/profile', profileData);
  return response.data;
};

export const getUsers = async () => {
  const response = await API.get('/users');
  return response.data;
};

export const getUserById = async (id) => {
  const response = await API.get(`/users/${id}`);
  return response.data;
};

export const updateUser = async (id, userData) => {
  const response = await API.put(`/users/${id}`, userData);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await API.delete(`/users/${id}`);
  return response.data;
};

// --- Book Endpoints ---
export const getBooks = async (params) => {
  const response = await API.get('/books', { params });
  return response.data;
};

export const getBookById = async (id) => {
  const response = await API.get(`/books/${id}`);
  return response.data;
};

export const createBook = async (formData) => {
  const response = await API.post('/books', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const updateBook = async (id, formData) => {
  const response = await API.put(`/books/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const deleteBook = async (id) => {
  const response = await API.delete(`/books/${id}`);
  return response.data;
};

export const getLowStockBooks = async () => {
  const response = await API.get('/books/low-stock');
  return response.data;
};

// --- Category Endpoints ---
export const getCategories = async () => {
  const response = await API.get('/categories');
  return response.data;
};

export const createCategory = async (categoryData) => {
  const response = await API.post('/categories', categoryData);
  return response.data;
};

export const updateCategory = async (id, categoryData) => {
  const response = await API.put(`/categories/${id}`, categoryData);
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await API.delete(`/categories/${id}`);
  return response.data;
};

// --- Cart Endpoints ---
export const getCart = async () => {
  const response = await API.get('/cart');
  return response.data;
};

export const addToCart = async (bookId, quantity) => {
  const response = await API.post('/cart', { bookId, quantity });
  return response.data;
};

export const updateCartItemQuantity = async (bookId, quantity) => {
  const response = await API.put(`/cart/${bookId}`, { quantity });
  return response.data;
};

export const removeFromCart = async (bookId) => {
  const response = await API.delete(`/cart/${bookId}`);
  return response.data;
};

export const clearCart = async () => {
  const response = await API.delete('/cart');
  return response.data;
};

// --- Wishlist Endpoints ---
export const getWishlist = async () => {
  const response = await API.get('/wishlist');
  return response.data;
};

export const addToWishlist = async (bookId) => {
  const response = await API.post(`/wishlist/${bookId}`);
  return response.data;
};

export const removeFromWishlist = async (bookId) => {
  const response = await API.delete(`/wishlist/${bookId}`);
  return response.data;
};

// --- Review Endpoints ---
export const getBookReviews = async (bookId) => {
  const response = await API.get(`/reviews/book/${bookId}`);
  return response.data;
};

export const addReview = async (bookId, reviewData) => {
  const response = await API.post(`/reviews/${bookId}`, reviewData);
  return response.data;
};

export const updateReview = async (id, reviewData) => {
  const response = await API.put(`/reviews/${id}`, reviewData);
  return response.data;
};

export const deleteReview = async (id) => {
  const response = await API.delete(`/reviews/${id}`);
  return response.data;
};

// --- Order Endpoints ---
export const placeOrder = async (orderData) => {
  const response = await API.post('/orders', orderData);
  return response.data;
};

export const getMyOrders = async () => {
  const response = await API.get('/orders/my-orders');
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await API.get(`/orders/${id}`);
  return response.data;
};

export const payOrder = async (id, paymentResult = {}) => {
  const response = await API.put(`/orders/${id}/pay`, paymentResult);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await API.put(`/orders/${id}/status`, { status });
  return response.data;
};

export const getOrders = async () => {
  const response = await API.get('/orders');
  return response.data;
};

// --- Report Endpoints ---
export const getDashboardStats = async () => {
  const response = await API.get('/reports/stats');
  return response.data;
};

export default API;
