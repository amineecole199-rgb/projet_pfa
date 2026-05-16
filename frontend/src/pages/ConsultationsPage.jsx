import { useState, useEffect } from 'react';
import { getConsultations, getDemandes, createConsultation, cloturerConsultation, deleteConsultation, getFournisseurs, createDevis, retenirDevis, convertirDemande } from '../api/endpoints';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { HiOutlineSearch, HiOutlinePlus, HiOutlineEye, HiOutlineTrash, HiOutlineCheckCircle, HiOutlineDocumentText, HiOutlineX } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const statusBadge = { EN_COURS: 'warning', CLOTUREE: 'success', ANNULEE: 'danger' };
const devisStatusBadge = { EN_ATTENTE: 'warning', RETENU: 'success', REJETE: 'danger' };

export default function ConsultationsPage() {
  const { user } = useAuth();
  const userRole = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');
  const canManage = ['ADMIN', 'ACHETEUR'].includes(userRole);

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [createModal, setCreateModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [devisModal, setDevisModal] = useState(false);

  // Data for Modals
  const [demandesValidees, setDemandesValidees] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [selected, setSelected] = useState(null);

  // Forms
  const [formCns, setFormCns] = useState({ demande: '', date_cloture_prevue: '', observations: '' });
  const [formDevis, setFormDevis] = useState({ consultation: '', fournisseur: '', montant_total: '', delai_livraison_jours: '', observations: '' });

  const load = () => {
    setLoading(true);
    getConsultations({ search }).then(r => setList(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const openCreate = async () => {
    try {
      const r = await getDemandes({ statut: 'VALIDEE' });
      setDemandesValidees(r.data.results || r.data);
      setFormCns({ demande: '', date_cloture_prevue: '', observations: '' });
      setCreateModal(true);
    } catch { toast.error('Impossible de charger les demandes validées'); }
  };

  const handleCreateCns = async () => {
    if (!formCns.demande) { toast.error('Sélectionnez une demande'); return; }
    try {
      await createConsultation(formCns);
      toast.success('Consultation créée');
      setCreateModal(false);
      load();
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur lors de la création'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette consultation ?')) return;
    try { await deleteConsultation(id); toast.success('Supprimée'); load(); }
    catch { toast.error('Impossible de supprimer'); }
  };

  const openDetail = async (cns) => {
    try {
      const r = await api.get(`/consultations/${cns.id}/`);
      setSelected(r.data);
      setDetailModal(true);
    } catch {
      setSelected(cns);
      setDetailModal(true);
    }
  };

  const openAddDevis = async (cns) => {
    try {
      const r = await getFournisseurs();
      setFournisseurs(r.data.results || r.data);
      setFormDevis({ consultation: cns.id, fournisseur: '', montant_total: '', delai_livraison_jours: '', observations: '' });
      setDevisModal(true);
    } catch { toast.error('Erreur chargement fournisseurs'); }
  };

  const handleAddDevis = async () => {
    if (!formDevis.fournisseur || !formDevis.montant_total) { toast.error('Remplissez les champs obligatoires'); return; }
    try {
      await createDevis(formDevis);
      toast.success('Devis enregistré');
      setDevisModal(false);
      openDetail({ id: formDevis.consultation }); // Reload details
      load();
    } catch (e) {
      if (e.response?.data?.non_field_errors) toast.error('Ce fournisseur a déjà un devis pour cette consultation');
      else toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleRetenir = async (devis) => {
    if (!confirm(`Retenir l'offre de ${devis.fournisseur_nom} pour ${devis.montant_total} MAD ?`)) return;
    try {
      await retenirDevis(devis.id);
      toast.success('Offre retenue et consultation clôturée');
      openDetail({ id: selected.id });
      load();
    } catch { toast.error('Erreur'); }
  };

  const handleConvert = async (cns, fournisseur_id) => {
    if (!confirm('Générer un bon de commande avec ce fournisseur ?')) return;
    try {
      await convertirDemande(cns.demande, fournisseur_id);
      toast.success('Bon de commande généré avec succès !');
      setDetailModal(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Erreur lors de la conversion');
    }
  };

  const handleCloturer = async (id) => {
    if (!confirm('Clôturer cette consultation sans retenir d\'offre ?')) return;
    try {
      await cloturerConsultation(id);
      toast.success('Consultation clôturée');
      if (selected?.id === id) openDetail({ id });
      load();
    } catch { toast.error('Erreur'); }
  };

  const formatMAD = (v) => v != null ? parseFloat(v).toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' }) : '—';

  return (
    <>
      <div className="page-header">
        <h2>Consultations & Devis</h2>
        <p>Appels d'offres et analyse des propositions fournisseurs</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-input">
              <HiOutlineSearch />
              <input className="form-control" placeholder="Rechercher par N°..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {canManage && <button className="btn btn-primary" onClick={openCreate}><HiOutlinePlus /> Nouvelle consultation</button>}
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>N° Consultation</th><th>Demande Source</th><th>Acheteur</th><th>Date lancement</th><th>Statut</th><th>Offres reçues</th><th></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="7"><div className="empty-state"><p>Aucune consultation trouvée</p></div></td></tr>
                ) : list.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.numero}</td>
                    <td><span className="badge default">{c.demande_numero}</span></td>
                    <td>{c.acheteur_nom || '—'}</td>
                    <td>{c.date_lancement ? new Date(c.date_lancement).toLocaleDateString('fr-FR') : '—'}</td>
                    <td><span className={`badge ${statusBadge[c.statut] || 'default'}`}>{c.statut_display || c.statut}</span></td>
                    <td style={{ textAlign: 'center' }}>{c.devis?.length || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-icon" onClick={() => openDetail(c)} title="Gérer les offres"><HiOutlineEye /></button>
                        {canManage && c.statut === 'EN_COURS' && (
                          <button className="btn-icon" onClick={() => handleDelete(c.id)} style={{ color: 'var(--danger)' }} title="Supprimer"><HiOutlineTrash /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create Consultation Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Lancer une consultation"
        footer={<><button className="btn btn-secondary" onClick={() => setCreateModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleCreateCns}>Créer</button></>}>
        <div className="form-group"><label>Demande validée source *</label>
          <select className="form-control" value={formCns.demande} onChange={e => setFormCns({ ...formCns, demande: e.target.value })}>
            <option value="">— Sélectionner une demande —</option>
            {demandesValidees.map(d => <option key={d.id} value={d.id}>{d.numero} (Par {d.demandeur_nom})</option>)}
          </select>
        </div>
        <div className="form-group"><label>Date de clôture prévue</label>
          <input type="date" className="form-control" value={formCns.date_cloture_prevue} onChange={e => setFormCns({ ...formCns, date_cloture_prevue: e.target.value })} />
        </div>
        <div className="form-group"><label>Observations / Critères</label>
          <textarea className="form-control" value={formCns.observations} onChange={e => setFormCns({ ...formCns, observations: e.target.value })} />
        </div>
      </Modal>

      {/* Add Devis Modal */}
      <Modal open={devisModal} onClose={() => setDevisModal(false)} title="Enregistrer une offre fournisseur"
        footer={<><button className="btn btn-secondary" onClick={() => setDevisModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleAddDevis}>Enregistrer</button></>}>
        <div className="form-group"><label>Fournisseur *</label>
          <select className="form-control" value={formDevis.fournisseur} onChange={e => setFormDevis({ ...formDevis, fournisseur: e.target.value })}>
            <option value="">— Sélectionner un fournisseur —</option>
            {fournisseurs.map(f => <option key={f.id} value={f.id}>{f.raison_sociale}</option>)}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Montant total (MAD) *</label><input type="number" step="0.01" className="form-control" value={formDevis.montant_total} onChange={e => setFormDevis({ ...formDevis, montant_total: e.target.value })} /></div>
          <div className="form-group"><label>Délai livraison (jours)</label><input type="number" className="form-control" value={formDevis.delai_livraison_jours} onChange={e => setFormDevis({ ...formDevis, delai_livraison_jours: e.target.value })} /></div>
        </div>
        <div className="form-group"><label>Remarques / Conditions</label>
          <textarea className="form-control" value={formDevis.observations} onChange={e => setFormDevis({ ...formDevis, observations: e.target.value })} />
        </div>
      </Modal>

      {/* Consultation Detail Modal */}
      <Modal open={detailModal} onClose={() => setDetailModal(false)} title={`Consultation — ${selected?.numero || ''}`}
        footer={<button className="btn btn-secondary" onClick={() => setDetailModal(false)}>Fermer</button>}>
        {selected && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, flex: 1 }}>
                <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Demande liée</span><br/><strong>{selected.demande_numero}</strong></div>
                <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Acheteur</span><br/><strong>{selected.acheteur_nom}</strong></div>
                <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Statut</span><br/><span className={`badge ${statusBadge[selected.statut]}`}>{selected.statut_display || selected.statut}</span></div>
                <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Clôture prévue</span><br/><strong>{selected.date_cloture_prevue ? new Date(selected.date_cloture_prevue).toLocaleDateString('fr-FR') : '—'}</strong></div>
              </div>
              {canManage && selected.statut === 'EN_COURS' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => openAddDevis(selected)}><HiOutlinePlus /> Ajouter un devis</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleCloturer(selected.id)}><HiOutlineX /> Clôturer sans suite</button>
                </div>
              )}
            </div>

            <h4 style={{ fontSize: 14, marginBottom: 12, borderTop: '1px solid var(--border)', paddingTop: 16 }}>Analyse des Offres ({selected.devis?.length || 0})</h4>
            {selected.devis?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {selected.devis.sort((a, b) => parseFloat(a.montant_total) - parseFloat(b.montant_total)).map((devis, index) => (
                  <div key={devis.id} style={{ 
                    border: `1px solid ${devis.statut === 'RETENU' ? 'var(--success)' : 'var(--border)'}`, 
                    borderRadius: 'var(--radius-sm)', padding: 16, background: devis.statut === 'RETENU' ? 'rgba(34, 197, 94, 0.05)' : 'var(--bg-input)',
                    position: 'relative'
                  }}>
                    {index === 0 && devis.statut === 'EN_ATTENTE' && <span className="badge success" style={{ position: 'absolute', top: -10, right: 10, fontSize: 10 }}>Meilleur prix</span>}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h5 style={{ fontSize: 15 }}>{devis.fournisseur_nom}</h5>
                      <span className={`badge ${devisStatusBadge[devis.statut]}`}>{devis.statut_display || devis.statut}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12, fontSize: 13 }}>
                      <div><span style={{ color: 'var(--text-muted)' }}>Montant :</span> <strong style={{ fontSize: 14, color: 'var(--accent)' }}>{formatMAD(devis.montant_total)}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Délai :</span> <strong>{devis.delai_livraison_jours ? `${devis.delai_livraison_jours} jours` : '—'}</strong></div>
                      {devis.observations && <div style={{ gridColumn: '1 / -1', color: 'var(--text-secondary)' }}><em>"{devis.observations}"</em></div>}
                    </div>
                    
                    <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      {canManage && selected.statut === 'EN_COURS' && devis.statut === 'EN_ATTENTE' && (
                        <button className="btn btn-sm" style={{ background: 'var(--success)', color: '#fff', border: 'none' }} onClick={() => handleRetenir(devis)}>
                          <HiOutlineCheckCircle /> Retenir cette offre
                        </button>
                      )}
                      {canManage && devis.statut === 'RETENU' && selected.statut === 'CLOTUREE' && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleConvert(selected, devis.fournisseur)}>
                          <HiOutlineDocumentText /> Générer le bon de commande
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>Aucun devis enregistré pour le moment.</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
