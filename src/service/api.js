import axios from "axios";

const API_URL = "http://localhost:5000/api"; // à adapter selon ton backend

// Instance axios avec configuration par défaut
const api = axios.create({
  baseURL: API_URL,
});

// Intercepteur pour ajouter le token aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs d'authentification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide - déconnexion automatique
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Service d'authentification
export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
  getProfile: () => api.get("/auth/profile"),
};

export const produitService = {
  getAll: () => api.get("/produits"),
  getById: (id) => api.get(`/produits/${id}`),
  create: (data) => api.post("/produits", data),
  update: (id, data) => api.put(`/produits/${id}`, data),
  delete: (id) => api.delete(`/produits/${id}`),
  getByCategorie: (categorie) => api.get(`/produits/categorie/${categorie}`),
};

export const commandeService = {
  getAll: () => api.get("/admin/commandes"),
  getById: (id) => api.get(`/admin/commandes/${id}`),
  create: (data) => api.post("/admin/commandes", data),
  getUserCommandes: () => api.get("/commandes"), // Pour les commandes de l'utilisateur connecté
  updateStatus: (id, status) => api.patch(`/admin/commandes/${id}`, { status }),
};

// Service utilisateur (optionnel)
export const userService = {
  getAll: () => api.get("/admin/users"),
  getById: (id) => api.get(`/admin/users/${id}`),
  update: (id, data) => api.put(`/admin/users/${id}`, data),
  delete: (id) => api.delete(`/admin/users/${id}`),
};

export default api;