import { useState, useEffect } from 'react';
import { getReceptions, getCommandes } from '../api/endpoints';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { HiOutlineSearch, HiOutlinePlus, HiOutlineCheck, HiOutlineX, HiOutlineEye } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const statusBadge = { EN_COURS: 'warning', VALIDEE: 'success', ANNULEE: 'danger' };
const statusLabel = { EN_COURS: 'En cours', VALIDEE: 'Validée', ANNULEE: 'Annulée' };

export default function ReceptionsPage() {
  const { user } = useAuth();
  const userRole = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');
  const canCreate = ['ADMIN', 'MAGASINIER'].includes(userRole);

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Create modal
  const [createModal, setCreateModal] = useState(false);
  const [commandes, setCommandes] = useState([]);
  const [selectedCommande, setSelectedCommande] = useState(null);
  const [lignesForm, setLignesForm] = useState([]);
  const [typeReception, setTypeReception] = useState('TOTALE');
  const [observations, setObservations] = useState('');

  // Detail modal
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = () => {
    setLoading(true);
    getReceptions({ search }).then(r => setList(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [search]);

  const openCreate = async () => {
    try {
      const r = await getCommandes({});
      const cmdList = r.data.results || r.data;
      const eligible = cmdList.filter(c => ['APPROUVEE', 'ENVOYEE', 'PARTIELLE'].includes(c.statut));
      setCommandes(eligible);
      setSelectedCommande(null);
      setLignesForm([]);
      setTypeReception('TOTALE');
      setObservations('');
      setCreateModal(true);
    } catch { toast.error('Impossible de charger les commandes'); }
  };

  const selectCommande = async (id) => {
    if (!id) { setSelectedCommande(null); setLignesForm([]); return; }
    try {
      const r = await api.get(`/commandes/${id}/`);
      const cmd = r.data;
      setSelectedCommande(cmd);
      setLignesForm(
        (cmd.lignes || [])
          .filter(l => (l.reste_a_recevoir ?? (l.quantite - (l.quantite_recue || 0))) > 0)
          .map(l => ({
            ligne_commande: l.id,
            article: l.article_designation || `Article #${l.article}`,
            quantite_commandee: l.quantite,
            quantite_recue_avant: l.quantite_recue || 0,
            reste: l.reste_a_recevoir ?? (l.quantite - (l.quantite_recue || 0)),
            quantite_recue: l.reste_a_recevoir ?? (l.quantite - (l.quantite_recue || 0)),
          }))
      );
    } catch { toast.error('Erreur chargement commande'); }
  };

  const handleCreate = async () => {
    if (!selectedCommande) { toast.error('Sélectionnez une commande'); return; }
    const validLines = lignesForm.filter(l => l.quantite_recue > 0);
    if (validLines.length === 0) { toast.error('Au moins une ligne avec quantité > 0'); return; }
    try {
      await api.post('/receptions/', {
        commande: selectedCommande.id,
        type_reception: typeReception,
        observations,
        lignes: validLines.map(l => ({
          ligne_commande: l.ligne_commande,
          quantite_recue: l.quantite_recue,
        })),
      });
      toast.success('Réception enregistrée');
      setCreateModal(false);
      load();
    } catch (e) {
      const data = e.response?.data;
      if (typeof data === 'object') {
        const msgs = [];
        Object.entries(data).forEach(([k, v]) => msgs.push(`${k}: ${Array.isArray(v) ? v.join(', ') : v}`));
        toast.error(msgs.join('\n') || 'Erreur', { duration: 6000 });
      } else toast.error('Erreur lors de la création');
    }
  };

  const handleAction = async (id, action, label) => {
    if (!confirm(`${label} cette réception ?`)) return;
    try {
      await api.post(`/receptions/${id}/${action}/`);
      toast.success(`Réception ${label.toLowerCase()}`);
      load();
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
  };

  const openDetail = async (r) => {
    try {
      const res = await api.get(`/receptions/${r.id}/`);
      setSelected(res.data);
    } catch { setSelected(r); }
    setDetailModal(true);
  };

  return (
    <>
      <div className="page-header">
        <h2>Réceptions</h2>
        <p>Enregistrement et suivi des réceptions de marchandises</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-input">
              <HiOutlineSearch />
              <input className="form-control" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {canCreate && <button className="btn btn-primary" onClick={openCreate}><HiOutlinePlus /> Nouvelle réception</button>}
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>N° Réception</th><th>Commande</th><th>Fournisseur</th><th>Réceptionné par</th><th>Date</th><th>Type</th><th>Statut</th><th></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="8"><div className="empty-state"><p>Aucune réception trouvée</p></div></td></tr>
                ) : list.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.numero}</td>
                    <td>{r.commande_numero || '—'}</td>
                    <td>{r.fournisseur_nom || '—'}</td>
                    <td>{r.receptionnaire_nom || '—'}</td>
                    <td>{r.date_reception ? new Date(r.date_reception).toLocaleDateString('fr-FR') : '—'}</td>
                    <td><span className={`badge ${r.type_reception === 'TOTALE' ? 'info' : 'warning'}`}>{r.type_reception}</span></td>
                    <td><span className={`badge ${statusBadge[r.statut] || 'default'}`}>{statusLabel[r.statut] || r.statut}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-icon" onClick={() => openDetail(r)} title="Détail"><HiOutlineEye /></button>
                        {canCreate && r.statut === 'EN_COURS' && (
                          <>
                            <button className="btn-icon" onClick={() => handleAction(r.id, 'valider', 'Valider')} style={{ color: 'var(--success)' }} title="Valider"><HiOutlineCheck /></button>
                            <button className="btn-icon" onClick={() => handleAction(r.id, 'annuler', 'Annuler')} style={{ color: 'var(--danger)' }} title="Annuler"><HiOutlineX /></button>
                          </>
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

      {/* Create Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Nouvelle réception"
        footer={<><button className="btn btn-secondary" onClick={() => setCreateModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleCreate}>Enregistrer</button></>}>
        <div className="form-group"><label>Commande *</label>
          <select className="form-control" value={selectedCommande?.id || ''} onChange={e => selectCommande(e.target.value)}>
            <option value="">— Sélectionner une commande —</option>
            {commandes.map(c => <option key={c.id} value={c.id}>{c.numero} — {c.fournisseur_nom || c.fournisseur_detail?.raison_sociale || '?'} ({c.statut})</option>)}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Type</label>
            <select className="form-control" value={typeReception} onChange={e => setTypeReception(e.target.value)}>
              <option value="TOTALE">Totale</option>
              <option value="PARTIELLE">Partielle</option>
            </select>
          </div>
        </div>

        {selectedCommande && lignesForm.length > 0 && (
          <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10, display: 'block' }}>Lignes à réceptionner</label>
            <table style={{ fontSize: 13 }}>
              <thead><tr>
                <th>Article</th><th>Commandé</th><th>Déjà reçu</th><th>Reste</th><th>Qté reçue</th>
              </tr></thead>
              <tbody>
                {lignesForm.map((l, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{l.article}</td>
                    <td>{l.quantite_commandee}</td>
                    <td>{l.quantite_recue_avant}</td>
                    <td><span className="badge warning">{l.reste}</span></td>
                    <td>
                      <input type="number" className="form-control" style={{ width: 80, padding: '4px 8px' }}
                        min="0" max={l.reste} value={l.quantite_recue}
                        onChange={e => {
                          const val = Math.min(parseInt(e.target.value) || 0, l.reste);
                          setLignesForm(prev => prev.map((x, j) => j === i ? { ...x, quantite_recue: val } : x));
                        }} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="form-group" style={{ marginTop: 16 }}><label>Observations</label>
          <textarea className="form-control" rows={2} value={observations} onChange={e => setObservations(e.target.value)} />
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal open={detailModal} onClose={() => setDetailModal(false)} title={`Détail — ${selected?.numero || ''}`}
        footer={<button className="btn btn-secondary" onClick={() => setDetailModal(false)}>Fermer</button>}>
        {selected && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Commande</span><br/><strong>{selected.commande_numero}</strong></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Fournisseur</span><br/><strong>{selected.fournisseur_nom || '—'}</strong></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Réceptionné par</span><br/><strong>{selected.receptionnaire_nom}</strong></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Statut</span><br/><span className={`badge ${statusBadge[selected.statut]}`}>{statusLabel[selected.statut]}</span></div>
            </div>
            {selected.lignes?.length > 0 && (
              <table style={{ fontSize: 13 }}>
                <thead><tr><th>Article</th><th>Qté reçue</th><th>Qté conforme</th><th>Écart</th></tr></thead>
                <tbody>
                  {selected.lignes.map((l, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{l.article_designation || '—'}</td>
                      <td>{l.quantite_recue}</td>
                      <td>{l.quantite_conforme ?? l.quantite_recue}</td>
                      <td><span className={`badge ${(l.ecart || 0) === 0 ? 'success' : 'danger'}`}>{l.ecart || 0}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
