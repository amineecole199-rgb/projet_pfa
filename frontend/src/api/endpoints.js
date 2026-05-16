import api from './axios';

/* ── Auth ── */
export const login = (username, password) =>
  api.post('/auth/login/', { username, password });
export const refreshToken = (refresh) =>
  api.post('/auth/refresh/', { refresh });
export const getProfile = () => api.get('/utilisateurs/me/');

/* ── Dashboard ── */
export const getDashboard = () => api.get('/dashboard/');

/* ── Fournisseurs ── */
export const getFournisseurs = (params) => api.get('/fournisseurs/', { params });
export const getFournisseur = (id) => api.get(`/fournisseurs/${id}/`);
export const createFournisseur = (data) => api.post('/fournisseurs/', data);
export const updateFournisseur = (id, data) => api.put(`/fournisseurs/${id}/`, data);
export const deleteFournisseur = (id) => api.delete(`/fournisseurs/${id}/`);

/* ── Articles ── */
export const getArticles = (params) => api.get('/articles/', { params });
export const getArticle = (id) => api.get(`/articles/${id}/`);
export const createArticle = (data) => api.post('/articles/', data);
export const updateArticle = (id, data) => api.put(`/articles/${id}/`, data);
export const deleteArticle = (id) => api.delete(`/articles/${id}/`);

/* ── Catégories ── */
export const getCategories = (params) => api.get('/categories/', { params });
export const createCategorie = (data) => api.post('/categories/', data);

/* ── Demandes ── */
export const getDemandes = (params) => api.get('/demandes/', { params });
export const getDemande = (id) => api.get(`/demandes/${id}/`);
export const createDemande = (data) => api.post('/demandes/', data);
export const updateDemande = (id, data) => api.put(`/demandes/${id}/`, data);
export const deleteDemande = (id) => api.delete(`/demandes/${id}/`);
export const soumettreDemande = (id) => api.post(`/demandes/${id}/soumettre/`);
export const validerDemande = (id, commentaire) => api.post(`/demandes/${id}/valider/`, { commentaire });
export const rejeterDemande = (id, commentaire) => api.post(`/demandes/${id}/rejeter/`, { commentaire });
export const convertirDemande = (id, fournisseur_id) => api.post(`/demandes/${id}/convertir/`, { fournisseur: fournisseur_id });

/* ── Consultations ── */
export const getConsultations = (params) => api.get('/consultations/', { params });
export const getConsultation = (id) => api.get(`/consultations/${id}/`);
export const createConsultation = (data) => api.post('/consultations/', data);
export const updateConsultation = (id, data) => api.put(`/consultations/${id}/`, data);
export const deleteConsultation = (id) => api.delete(`/consultations/${id}/`);
export const cloturerConsultation = (id) => api.post(`/consultations/${id}/cloturer/`);

/* ── Devis Fournisseurs ── */
export const getDevis = (params) => api.get('/devis/', { params });
export const createDevis = (data) => api.post('/devis/', data);
export const retenirDevis = (id) => api.post(`/devis/${id}/retenir/`);

/* ── Commandes ── */
export const getCommandes = (params) => api.get('/commandes/', { params });
export const getCommande = (id) => api.get(`/commandes/${id}/`);
export const createCommande = (data) => api.post('/commandes/', data);
export const updateCommande = (id, data) => api.put(`/commandes/${id}/`, data);
export const deleteCommande = (id) => api.delete(`/commandes/${id}/`);

/* ── Réceptions ── */
export const getReceptions = (params) => api.get('/receptions/', { params });
export const createReception = (data) => api.post('/receptions/', data);

/* ── Stocks ── */
export const getMouvements = (params) => api.get('/mouvements/', { params });
export const getAlertes = (params) => api.get('/alertes/', { params });

/* ── Utilisateurs ── */
export const getUtilisateurs = (params) => api.get('/utilisateurs/', { params });
export const createUtilisateur = (data) => api.post('/utilisateurs/', data);
export const updateUtilisateur = (id, data) => api.put(`/utilisateurs/${id}/`, data);
export const toggleUtilisateur = (id) => api.post(`/utilisateurs/${id}/activer/`);
export const getRoles = () => api.get('/roles/');
