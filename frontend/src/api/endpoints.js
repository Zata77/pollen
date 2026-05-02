/**
 * Endpoints API regroupés par module.
 * Couche INTERFACE — pas de logique métier, juste des appels HTTP.
 */
import api from "./client";

// --- Auth ---
export const auth = {
  login: (login, mot_de_passe) =>
    api.post("/auth/login", { login, mot_de_passe }).then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data),
  logout: () => api.post("/auth/logout").then((r) => r.data),
};

// --- Offres ---
export const offres = {
  lister: () => api.get("/offres").then((r) => r.data),
  detail: (id) => api.get(`/offres/${id}`).then((r) => r.data),
  creer: (data) => api.post("/offres", data).then((r) => r.data),
  modifier: (id, data) => api.put(`/offres/${id}`, data).then((r) => r.data),
  supprimer: (id) => api.delete(`/offres/${id}`).then((r) => r.data),
  filtrer: (filtres) => api.post("/offres/filtrer", filtres).then((r) => r.data),
  filtresRecents: () => api.get("/offres/filtres/recents").then((r) => r.data),
};

// --- Dashboard ---
export const dashboard = {
  kpi: () => api.get("/dashboard/kpi").then((r) => r.data),
  graphiques: () => api.get("/dashboard/graphiques").then((r) => r.data),
  alertes: () => api.get("/dashboard/alertes").then((r) => r.data),
};

// --- Comparaisons ---
export const comparaisons = {
  comparer: (offre_ids, critere_prioritaire = "PONDERATION_PERSONNALISEE", ponderation_personnalisee = null) =>
    api
      .post("/comparaisons", {
        offre_ids,
        critere_prioritaire,
        ponderation_personnalisee,
      })
      .then((r) => r.data),
};
