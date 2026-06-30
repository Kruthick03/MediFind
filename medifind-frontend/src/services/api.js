import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request Interceptor — inject JWT ─────────────────────────
API.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('medifind_token');
    if (token) config.headers['Authorization'] = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response Interceptor — handle auth failures ─────────────
// Only intercept 401 (token expired / invalid) to force re-login.
// 403 (Forbidden) means the user IS authenticated but lacks permission
// for a specific resource — do NOT clear the token on 403, as this would
// log the user out mid-session when they hit a route they cannot access.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      sessionStorage.removeItem('medifind_token');
      sessionStorage.removeItem('medifind_user');
      window.dispatchEvent(new CustomEvent('medifind:unauthorized'));
    }
    return Promise.reject(error);
  },
);

// ── Authentication ───────────────────────────────────────────
export const loginUser    = (credentials) => API.post('/api/auth/login', credentials).then(r => r.data);
export const registerUser = (userData)    => API.post('/api/auth/register', userData).then(r => r.data);
export const getCurrentUser = ()          => API.get('/api/auth/me').then(r => r.data);

// ── Medicine Search ──────────────────────────────────────────
export const searchMedicine = async (query, lat = null, lng = null) => {
  const params = { medicine: query };
  if (lat != null && lng != null) { params.lat = lat; params.lng = lng; }
  const response = await API.get('/api/search', { params });
  return response.data;
};

// ── Medicines CRUD ───────────────────────────────────────────
export const getMedicines    = ()           => API.get('/api/medicines').then(r => r.data);
export const createMedicine  = (data)       => API.post('/api/medicines', data).then(r => r.data);
export const updateMedicine  = (id, data)   => API.put(`/api/medicines/${id}`, data).then(r => r.data);
export const deleteMedicine  = (id)         => API.delete(`/api/medicines/${id}`).then(r => r.data);

// ── Medicine Variants CRUD ───────────────────────────────────
export const getVariants     = ()           => API.get('/api/variants').then(r => r.data);
export const createVariant   = (data)       => API.post('/api/variants', data).then(r => r.data);
export const updateVariant   = (id, data)   => API.put(`/api/variants/${id}`, data).then(r => r.data);
export const deleteVariant   = (id)         => API.delete(`/api/variants/${id}`).then(r => r.data);

// ── Pharmacies CRUD ──────────────────────────────────────────
export const getPharmacies    = ()              => API.get('/api/pharmacies').then(r => r.data);
export const createPharmacy   = (data)          => API.post('/api/pharmacies', data).then(r => r.data);
export const updatePharmacy   = (id, data)      => API.put(`/api/pharmacies/${id}`, data).then(r => r.data);
export const deletePharmacy   = (id)            => API.delete(`/api/pharmacies/${id}`).then(r => r.data);
export const getPharmacyDetails = (id)          => API.get(`/api/pharmacy/${id}`).then(r => r.data);
export const addPharmacyReview  = (id, rating, comment) =>
  API.post(`/api/pharmacy/${id}/reviews`, { rating, comment }).then(r => r.data);
export const getNearbyPharmacies = (lat, lng, radiusKm = 10) =>
  API.get('/api/pharmacy/nearby', {
    params: {
      lat: lat ?? 12.971598,
      lng: lng ?? 77.641296,
      radiusKm,
    },
  }).then(r => r.data);

// ── Inventory CRUD ───────────────────────────────────────────
export const getInventories    = ()         => API.get('/api/inventory').then(r => r.data);
export const createInventory   = (data)     => API.post('/api/inventory', data).then(r => r.data);
export const updateInventory   = (id, data) => API.put(`/api/inventory/${id}`, data).then(r => r.data);
export const deleteInventory   = (id)       => API.delete(`/api/inventory/${id}`).then(r => r.data);

// ── Search History ───────────────────────────────────────────
export const getHistory   = ()       => API.get('/api/history').then(r => r.data);
export const saveHistory  = (query)  => API.post('/api/history', { query }).then(r => r.data);
export const clearHistory = ()       => API.delete('/api/history').then(r => r.data);

// ── Favorites ────────────────────────────────────────────────
export const getFavorites    = ()                  => API.get('/api/favorites').then(r => r.data);
export const addFavorite     = (medicineVariantId) => API.post('/api/favorites', { medicineVariantId }).then(r => r.data);
export const removeFavorite  = (variantId)         => API.delete(`/api/favorites/${variantId}`).then(r => r.data);

// ── Reservations ─────────────────────────────────────────────
export const getReservations   = ()  => API.get('/api/reservations').then(r => r.data);
export const createReservation = (pharmacyId, medicineVariantId, quantity) =>
  API.post('/api/reservations', { pharmacyId, medicineVariantId, quantity }).then(r => r.data);
export const updateReservationStatus = (id, status) => {
  if (status === 'CANCELLED') return API.put(`/api/reservations/${id}/cancel`).then(r => r.data);
  if (status === 'COLLECTED') return API.put(`/api/reservations/${id}/collect`).then(r => r.data);
  return API.put(`/api/reservations/${id}/status`, { status }).then(r => r.data);
};

// ── Users (Admin only) ───────────────────────────────────────
export const getUsers = () => API.get('/api/users').then(r => r.data);

// ── Doctors Directory ────────────────────────────────────────
export const getDoctors = (searchQuery = '') => 
  API.get('/api/doctors', { params: searchQuery ? { search: searchQuery } : {} }).then(r => r.data);
export const getDoctorDetails = (id) => API.get(`/api/doctors/${id}`).then(r => r.data);
export const getNearbyDoctors = (lat, lng, limit = 5) => 
  API.get('/api/doctors/nearby', { params: { lat, lng, limit } }).then(r => r.data);
export const createDoctor = (data) => API.post('/api/doctors', data).then(r => r.data);
export const updateDoctor = (id, data) => API.put(`/api/doctors/${id}`, data).then(r => r.data);
export const deleteDoctor = (id) => API.delete(`/api/doctors/${id}`).then(r => r.data);

// ── Mock Stub APIs for project stability ───────────────────
export const logoutUser = () => Promise.resolve({ message: "Mock logout successful" });

export const getAuditLogs = () => API.get('/api/inventory/logs').then(r => r.data);

export const getNotifications = () => API.get('/api/notifications').then(r => r.data);
export const getUnreadNotifications = () => API.get('/api/notifications/unread').then(r => r.data);
export const markNotificationRead = (id) => API.put(`/api/notifications/${id}/read`).then(r => r.data);
export const markAllNotificationsRead = () => API.put('/api/notifications/read-all').then(r => r.data);

export const getPrescriptions = () => API.get('/api/prescriptions').then(r => r.data);
export const savePrescription = (fileName, extractedText) => 
  API.post('/api/prescriptions', { fileName, extractedText }).then(r => r.data);

export default API;
