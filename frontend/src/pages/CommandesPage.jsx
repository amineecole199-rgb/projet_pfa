import { useState, useEffect } from 'react';
import { getCommandes, deleteCommande, getFournisseurs } from '../api/endpoints';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { HiOutlineSearch, HiOutlineTrash, HiOutlineEye, HiOutlineCheck, HiOutlinePaperAirplane, HiOutlineX } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const statusBadge = { BROUILLON: 'default', APPROUVEE: 'info', ENVOYEE: 'warning', PARTIELLE: 'warning', RECUE: 'success', CLOTUREE: 'success', ANNULEE: 'danger' };
const statusLabel = { BROUILLON: 'Brouillon', APPROUVEE: 'Approuvée', ENVOYEE: 'Envoyée', PARTIELLE: 'Partielle', RECUE: 'Reçue', CLOTUREE: 'Clôturée', ANNULEE: 'Annulée' };

export default function CommandesPage() {
  const { user } = useAuth();
  const userRole = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');
  const canManage = ['ADMIN', 'ACHETEUR'].includes(userRole);
  const canApprove = ['ADMIN', 'VALIDATEUR'].includes(userRole);

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = () => {
    setLoading(true);
    const params = { search };
    if (filter) params.statut = filter;
    getCommandes(params).then(r => setList(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [search, filter]);

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette commande ?')) return;
    try { await deleteCommande(id); toast.success('Supprimée'); load(); }
    catch { toast.error('Impossible de supprimer'); }
  };

  const handleAction = async (id, action, label) => {
    if (!confirm(`${label} cette commande ?`)) return;
    try {
      await api.post(`/commandes/${id}/${action}/`);
      toast.success(`Commande ${label.toLowerCase()}`);
      load();
      if (selected?.id === id) {
        const r = await api.get(`/commandes/${id}/`);
        setSelected(r.data);
      }
    } catch (e) {
      toast.error(e.response?.data?.error || `Erreur`);
    }
  };

  const openDetail = async (c) => {
    try {
      const r = await api.get(`/commandes/${c.id}/`);
      setSelected(r.data);
      setDetailModal(true);
    } catch {
      setSelected(c);
      setDetailModal(true);
    }
  };

  const formatMAD = (v) => v != null ? parseFloat(v).toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' }) : '—';

  const getMontant = (c) => {
    if (c.montant_total != null) return parseFloat(c.montant_total);
    if (c.lignes?.length) return c.lignes.reduce((s, l) => s + (l.quantite * parseFloat(l.prix_unitaire || 0)), 0);
    return null;
  };

  return (
    <>
      <div className="page-header">
        <h2>Bons de commande</h2>
        <p>Gestion et suivi des commandes fournisseurs</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-input">
              <HiOutlineSearch />
              <input className="form-control" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="form-control" style={{ width: 180 }} value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="">Tous les statuts</option>
              {Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>N° Commande</th><th>Fournisseur</th><th>Acheteur</th><th>Date</th><th>Montant</th><th>Statut</th><th>Livraison</th><th></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="8"><div className="empty-state"><p>Aucune commande trouvée</p></div></td></tr>
                ) : list.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.numero}</td>
                    <td>{c.fournisseur_nom || c.fournisseur_detail?.raison_sociale || '—'}</td>
                    <td>{c.acheteur_nom || c.acheteur_detail?.username || '—'}</td>
                    <td>{c.date_creation ? new Date(c.date_creation).toLocaleDateString('fr-FR') : '—'}</td>
                    <td style={{ fontWeight: 600 }}>{formatMAD(getMontant(c))}</td>
                    <td><span className={`badge ${statusBadge[c.statut] || 'default'}`}>{statusLabel[c.statut] || c.statut}</span></td>
                    <td>{c.date_livraison_prevue || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-icon" onClick={() => openDetail(c)} title="Détail"><HiOutlineEye /></button>
                        {canApprove && c.statut === 'BROUILLON' && (
                          <button className="btn-icon" onClick={() => handleAction(c.id, 'approuver', 'Approuver')} style={{ color: 'var(--success)' }} title="Approuver"><HiOutlineCheck /></button>
                        )}
                        {canManage && c.statut === 'APPROUVEE' && (
                          <button className="btn-icon" onClick={() => handleAction(c.id, 'envoyer', 'Envoyer')} style={{ color: 'var(--info)' }} title="Envoyer au fournisseur"><HiOutlinePaperAirplane /></button>
                        )}
                        {canManage && c.statut === 'BROUILLON' && (
                          <button className="btn-icon" onClick={() => handleDelete(c.id)} style={{ color: 'var(--danger)' }} title="Supprimer"><HiOutlineTrash /></button>
                        )}
                        {canApprove && ['RECUE', 'PARTIELLE'].includes(c.statut) && (
                          <button className="btn-icon" onClick={() => handleAction(c.id, 'cloturer', 'Clôturer')} style={{ color: 'var(--success)' }} title="Clôturer définitivement"><HiOutlineCheck /></button>
                        )}
                        {canManage && !['CLOTUREE', 'ANNULEE'].includes(c.statut) && c.statut !== 'BROUILLON' && (
                          <button className="btn-icon" onClick={() => handleAction(c.id, 'annuler', 'Annuler')} style={{ color: 'var(--danger)' }} title="Annuler"><HiOutlineX /></button>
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

      {/* Detail Modal */}
      <Modal open={detailModal} onClose={() => setDetailModal(false)} title={`Détail — ${selected?.numero || ''}`}
        footer={<button className="btn btn-secondary" onClick={() => setDetailModal(false)}>Fermer</button>}>
        {selected && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Fournisseur</span><br/><strong>{selected.fournisseur_nom || '—'}</strong></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Acheteur</span><br/><strong>{selected.acheteur_nom || '—'}</strong></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Statut</span><br/><span className={`badge ${statusBadge[selected.statut]}`}>{statusLabel[selected.statut]}</span></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Montant total</span><br/><strong style={{ color: 'var(--success)' }}>{formatMAD(getMontant(selected))}</strong></div>
              {selected.demande && <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Demande source</span><br/><strong>#{selected.demande}</strong></div>}
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Livraison prévue</span><br/><strong>{selected.date_livraison_prevue || 'Non définie'}</strong></div>
            </div>

            <h4 style={{ fontSize: 14, marginBottom: 10, borderTop: '1px solid var(--border)', paddingTop: 16 }}>Lignes de commande</h4>
            {selected.lignes?.length > 0 ? (
              <table style={{ fontSize: 13 }}>
                <thead><tr>
                  <th>Article</th><th>Qté commandée</th><th>Prix unit.</th><th>Montant</th><th>Qté reçue</th><th>Reste</th>
                </tr></thead>
                <tbody>
                  {selected.lignes.map((l, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{l.article_designation || `Article #${l.article}`}</td>
                      <td>{l.quantite}</td>
                      <td>{formatMAD(l.prix_unitaire)}</td>
                      <td style={{ fontWeight: 600 }}>{formatMAD(l.montant_ligne || (l.quantite * parseFloat(l.prix_unitaire || 0)))}</td>
                      <td><span className={`badge ${l.quantite_recue >= l.quantite ? 'success' : l.quantite_recue > 0 ? 'warning' : 'default'}`}>{l.quantite_recue || 0}</span></td>
                      <td>{l.reste_a_recevoir ?? (l.quantite - (l.quantite_recue || 0))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Aucune ligne</p>}

            {selected.observations && (
              <div style={{ marginTop: 16 }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Observations</span>
                <p style={{ fontSize: 13, marginTop: 4 }}>{selected.observations}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
