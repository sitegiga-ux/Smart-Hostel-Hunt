import axios from 'axios';

// Create axios instance with base URL and default config
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true, // Enable cookies in requests
});

// Request interceptor for debugging and adding custom headers if needed
API.interceptors.request.use(
  (config) => {
    // Add token from localStorage as Authorization header fallback
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Token added to Authorization header:', token.substring(0, 20) + '...');
    } else {
      console.warn('⚠️ No token found in localStorage for:', config.url);
    }
    
    // Set Content-Type for POST/PUT requests with data
    const isFormData = typeof FormData !== 'undefined' && config.data instanceof FormData;
    if (config.data && typeof config.data === 'object' && !isFormData) {
      config.headers = config.headers || {};
      // Let axios/browser handle multipart boundaries when using FormData.
      config.headers['Content-Type'] = 'application/json';
    }
    
    console.log('📤 API Request:', config.method?.toUpperCase(), config.url, config.data);
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for global error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - redirect to login
    if (error.response?.status === 401) {
      // Will be handled by frontend - clear auth state
      console.error('Unauthorized - Please login');
    }

    // Handle 403 Forbidden - insufficient permissions
    if (error.response?.status === 403) {
      console.error('Forbidden - Insufficient permissions');
    }

    return Promise.reject(error);
  }
);

// ============ AUTH ENDPOINTS ============
export const auth = {
  register: (data) => API.post('/api/auth/register', data),
  login: (data) => API.post('/api/auth/login', data),
  logout: () => API.post('/api/auth/logout'),
  getMe: () => API.get('/api/auth/me'),
  verifyEmail: (data) => API.post('/api/auth/verify-email', data),
  resendVerification: (data) => API.post('/api/auth/resend-verification', data),
};

// ============ USER ENDPOINTS ============
export const users = {
  getProfile: () => API.get('/api/users/profile'),
  updateProfile: (data) => API.put('/api/users/profile', data),
  changePassword: (data) => API.put('/api/users/password', data),
  getPaymentDetails: () => API.get('/api/users/payment-details'),
  updatePaymentDetails: (data) => API.put('/api/users/payment-details', data),
  getOwnerPaymentDetailsPublic: (userId) => API.get(`/api/users/${userId}/payment-details-public`),
};

// ============ HOSTEL ENDPOINTS ============
export const hostels = {
  // Public endpoints
  list: (params = {}) => API.get('/api/hostels', { params }),
  search: (params = {}) => API.get('/api/hostels', { params }),
  getById: (id) => API.get(`/api/hostels/${id}`),

  // Owner endpoints
  getMyHostels: () => API.get('/api/hostels/my'),
  create: (data) => API.post('/api/hostels', data),
  update: (id, data) => API.put(`/api/hostels/${id}`, data),

  // Admin endpoints
  getPending: () => API.get('/api/hostels/pending'),
  approve: (id, data) => API.put(`/api/hostels/${id}/approve`, data),
};

// ============ ROOM ENDPOINTS ============
export const rooms = {
  getByHostel: (hostelId) => API.get(`/api/rooms/hostel/${hostelId}`),
  getById: (id) => API.get(`/api/rooms/${id}`),
  create: (data) => API.post('/api/rooms', data),
  update: (id, data) => API.put(`/api/rooms/${id}`, data),
};

// ============ BOOKING ENDPOINTS ============
export const bookings = {
  // Student endpoints
  create: (data) => API.post('/api/bookings', data),
  getStudentBookings: () => API.get('/api/bookings/my'),
  getDetails: (id) => API.get(`/api/bookings/${id}`),
  cancel: (id, data) => API.delete(`/api/bookings/${id}`, { data }),
  submitPayment: (id, data) => API.post(`/api/bookings/${id}/payment`, data),
  submitPaymentWithFile: (id, formData) => API.post(`/api/bookings/${id}/payment`, formData),

  // Owner endpoints
  getOwnerBookings: () => API.get('/api/bookings/owner'),
  updateStatus: (id, data) => API.put(`/api/bookings/${id}/status`, data),
  updatePaymentStatus: (id, data) => API.put(`/api/bookings/${id}/payment/status`, data),
};

// ============ PAYMENT ENDPOINTS ============
export const payments = {
  // Student endpoints
  create: (data) => API.post('/api/payments', data),
  getByBooking: (bookingId) => API.get(`/api/payments/${bookingId}`),

  // Owner endpoints
  getOwnerPayments: () => API.get('/api/payments/owner'),
  updateStatus: (id, data) => API.put(`/api/payments/${id}/status`, data),
};

// ============ REVIEW ENDPOINTS ============
export const reviews = {
  // Public endpoint
  getByHostel: (hostelId) => API.get(`/api/reviews/hostel/${hostelId}`),

  // Student endpoints
  create: (data) => API.post('/api/reviews', data),
  getStudentReviews: () => API.get('/api/reviews/my'),
  update: (id, data) => API.put(`/api/reviews/${id}`, data),

  // Admin/Owner endpoints
  delete: (id) => API.delete(`/api/reviews/${id}`),
};

// ============ STUDENT RECORD ENDPOINTS ============
export const studentRecords = {
  create: (data) => API.post('/api/student-records', data),
  getStudentRecords: () => API.get('/api/student-records/my'),
  getOwnerRecords: () => API.get('/api/student-records/owner'),
  getById: (id) => API.get(`/api/student-records/${id}`),
  checkout: (id, data) => API.put(`/api/student-records/${id}/checkout`, data),
  updateRentStatus: (id, data) => API.put(`/api/student-records/${id}/rent-status`, data),
};

// ============ ADMIN ENDPOINTS ============
export const admin = {
  users: {
    getAll: (params = {}) => API.get('/api/admin/users', { params }),
    getById: (id) => API.get(`/api/admin/users/${id}`),
    updateRole: (id, data) => API.put(`/api/admin/users/${id}/role`, data),
    verify: (id) => API.put(`/api/admin/users/${id}/verify`),
    delete: (id) => API.delete(`/api/admin/users/${id}`),
  },
};

// ============ VERIFICATION ENDPOINTS ============
export const verification = {
  resend: (data) => API.post('/api/verify/resend', data),
  verifyOwner: (id) => API.put(`/api/verify/owner/${id}`),
  getPendingOwners: () => API.get('/api/verify/pending-owners'),
};

// ============ AI ENDPOINTS (Placeholder) ============
export const ai = {
  chat: (data) => API.post('/api/ai/chat', data),
  recommendations: (data) => API.post('/api/ai/recommendations', data),
  search: (data) => API.post('/api/ai/search', data),
};

export default API;
