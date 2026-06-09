import axios from "axios";

const BASE_URL =
  process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api";

export const TOKEN_KEY = "znyk_token";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT access token (if any) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* ---- Catalogue ---- */
export const getCategories = () =>
  api.get("/categories/").then((r) => r.data.results || r.data);

export const getProducts = (params = {}) =>
  api.get("/products/", { params }).then((r) => r.data);

export const getFeaturedProducts = () =>
  api.get("/products/featured/").then((r) => r.data);

export const getProduct = (slug) =>
  api.get(`/products/${slug}/`).then((r) => r.data);

export const getBrands = () => api.get("/brands/").then((r) => r.data);

/* ---- Reviews ---- */
export const getReviews = (productId) =>
  api.get("/reviews/", { params: { product: productId } }).then((r) => r.data.results || r.data);

export const postReview = (payload) =>
  api.post("/reviews/", payload).then((r) => r.data);

/* ---- Orders & contact ---- */
export const createOrder = (payload) =>
  api.post("/orders/", payload).then((r) => r.data);

export const getMyOrders = () => api.get("/my-orders/").then((r) => r.data);

export const trackOrder = (id, email) =>
  api.get("/track-order/", { params: { id, email } }).then((r) => r.data);

export const sendContactMessage = (payload) =>
  api.post("/contact/", payload).then((r) => r.data);

/* ---- Auth ---- */
export const registerUser = (payload) =>
  api.post("/auth/register/", payload).then((r) => r.data);

export const loginUser = (payload) =>
  api.post("/auth/login/", payload).then((r) => r.data);

export const fetchMe = () => api.get("/auth/me/").then((r) => r.data);

/* ---- Admin ---- */
export const getAdminStats = () =>
  api.get("/admin/stats/").then((r) => r.data);

export const getAdminProducts = () =>
  api.get("/admin/products/").then((r) => r.data.results || r.data);

export const createAdminProduct = (payload) =>
  api.post("/admin/products/", payload).then((r) => r.data);

export const updateAdminProduct = (id, payload) =>
  api.patch(`/admin/products/${id}/`, payload).then((r) => r.data);

export const deleteAdminProduct = (id) =>
  api.delete(`/admin/products/${id}/`).then((r) => r.data);

export const getAdminOrders = () =>
  api.get("/admin/orders/").then((r) => r.data.results || r.data);

export const updateAdminOrder = (id, payload) =>
  api.patch(`/admin/orders/${id}/`, payload).then((r) => r.data);

export default api;
