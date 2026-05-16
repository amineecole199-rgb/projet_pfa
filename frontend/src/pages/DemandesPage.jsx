import { useState, useEffect } from 'react';
import { getDemandes, createDemande, updateDemande, deleteDemande, getArticles, soumettreDemande, validerDemande, rejeterDemande, getFournisseurs, convertirDemande } from '../api/endpoints';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch, HiOutlineCheck, HiOutlineX, HiOutlinePaperAirplane, HiOutlineSwitchHorizontal } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const statusBadge = { BROUILLON: 'default', SOUMISE: 'info', VALIDEE: 'success', REJETEE: 'danger', CONVERTIE: 'warning' };
const statusLabel = { BROUILLON: 'Brouillon', SOUMISE: 'Soumise', VALIDEE: 'Validée', REJETEE: 'Rejetée', CONVERTIE: 'Convertie' };
const prioriteLabel = { BASSE: 'Basse', NORMALE: 'Normale', HAUTE: 'Haute', URGENTE: 'Urgente' };
const prioriteBadge = { BASSE: 'default', NORMALE: 'info', HAUTE: 'warning', URGENTE: 'danger' };

export default function DemandesPage() {
  const { user } = useAuth();
  const userRole = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');
  const canEdit = ['ADMIN', 'DEMANDEUR'].includes(userRole);
  const canValidate = ['ADMIN', 'VALIDATEUR'].includes(userRole);
  const canConvert = ['ADMIN', 'ACHETEUR'].includes(userRole);
  const [list, setList] = useState([]);
  const [articles, setArticles] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ justification: '', priorite: 'NORMALE', lignes: [] });
  const [editId, setEditId] = useState(null);
  const [newLine, setNewLine] = useState({ article: '', quantite: 1 });
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectId, setRejectId] = useState(null);
  const [rejectComment, setRejectComment] = useState('');
  const [convertModal, setConvertModal] = useState(false);
  const [convertId, setConvertId] = useState(null);
  const [fournisseurId, setFournisseurId] = useState('');

  const load = () => {
    setLoading(true);
    const params = { search };
    if (filter) params.statut = filter;
    getDemandes(params).then(r => setList(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { 
    load(); 
    getArticles({}).then(r => setArticles(r.data.results || r.data)).catch(() => {});
    getFournisseurs({}).then(r => setFournisseurs(r.data.results || r.data)).catch(() => {});
  }, [search, filter]);

  const openNew = () => { setForm({ justification: '', priorite: 'NORMALE', lignes: [] }); setEditId(null); setNewLine({ article: '', quantite: 1 }); setModal(true); };
  const openEdit = (item) => { 
    // To update, the backend expects either no lignes or full update. 
    // Usually updating lines is tricky in basic serializers without specific logic. 
    // We'll pass the existing lines for display if needed.
    setForm({ justification: item.justification, priorite: item.priorite, lignes: item.lignes || [] }); 
    setEditId(item.id); 
    setNewLine({ article: '', quantite: 1 });
    setModal(true); 
  };

  const handleAddLine = () => {
    if (!newLine.article || newLine.quantite <= 0) return;
    const articleObj = articles.find(a => a.id.toString() === newLine.article.toString());
    if (!articleObj) return;
    
    // Check if already in lines
    if (form.lignes.some(l => l.article.toString() === newLine.article.toString())) {
        toast.error('Cet article est déjà dans la demande');
        return;
    }

    setForm(f => ({
      ...f,
      lignes: [...f.lignes, { article: articleObj.id, article_designation: articleObj.designation, quantite: parseInt(newLine.quantite) }]
    }));
    setNewLine({ article: '', quantite: 1 });
  };

  const handleRemoveLine = (index) => {
    setForm(f => ({
      ...f,
      lignes: f.lignes.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    if (form.lignes.length === 0) {
      toast.error('La demande doit contenir au moins une ligne');
      return;
    }
    try {
      if (editId) { 
        // Note: standard DRF nested updates are complex, so often it's easier to recreate or handle specifically.
        // For now we send the form.
        await updateDemande(editId, form); 
        toast.success('Demande modifiée'); 
      }
      else { 
        await createDemande(form); 
        toast.success('Demande créée'); 
      }
      setModal(false); load();
    } catch (e) {
      if (e.response?.data && typeof e.response.data === 'object' && !e.response.data.detail) {
        const messages = [];
        Object.entries(e.response.data).forEach(([key, val]) => {
          if (Array.isArray(val)) {
            if (typeof val[0] === 'string') messages.push(`${key}: ${val.join(', ')}`);
            else messages.push(`${key}: erreur de validation sur une ligne`);
          } else if (typeof val === 'string') {
            messages.push(`${key}: ${val}`);
          }
        });
        toast.error(messages.length > 0 ? messages.join('\n') : 'Erreur de validation', { duration: 6000 });
      } else {
        toast.error(e.response?.data?.detail || 'Erreur lors de la sauvegarde (Vérifiez la console)');
      }
      console.error(e.response?.data);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette demande ?')) return;
    try { await deleteDemande(id); toast.success('Supprimée'); load(); }
    catch { toast.error('Impossible de supprimer'); }
  };

  const handleSoumettre = async (id) => {
    if (!confirm('Soumettre cette demande pour validation ?')) return;
    try { await soumettreDemande(id); toast.success('Demande soumise'); load(); }
    catch { toast.error('Erreur lors de la soumission'); }
  };

  const handleValider = async (id) => {
    if (!confirm('Valider cette demande ?')) return;
    try { await validerDemande(id); toast.success('Demande validée'); load(); }
    catch { toast.error('Erreur lors de la validation'); }
  };

  const openReject = (id) => { setRejectId(id); setRejectComment(''); setRejectModal(true); };
  const openConvert = (id) => { setConvertId(id); setFournisseurId(''); setConvertModal(true); };

  const handleRejeter = async () => {
    if (!rejectComment) { toast.error('Un commentaire est requis'); return; }
    try { await rejeterDemande(rejectId, rejectComment); toast.success('Demande rejetée'); setRejectModal(false); load(); }
    catch { toast.error('Erreur lors du rejet'); }
  };

  const handleConvertir = async () => {
    if (!fournisseurId) { toast.error('Veuillez sélectionner un fournisseur'); return; }
    try { 
      await convertirDemande(convertId, fournisseurId); 
      toast.success('Demande convertie en commande avec succès !'); 
      setConvertModal(false); load(); 
    }
    catch (e) { toast.error(e.response?.data?.error || e.response?.data?.fournisseur || 'Erreur lors de la conversion'); }
  };

  return (
    <>
      <div className="page-header">
        <h2>Demandes d'achat</h2>
        <p>Suivi du cycle de vie des demandes</p>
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
          {canEdit && <button className="btn btn-primary" onClick={openNew}><HiOutlinePlus /> Nouvelle demande</button>}
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>N° Demande</th><th>Demandeur</th><th>Date</th><th>Priorité</th><th>Statut</th><th>Justification</th><th></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="7"><div className="empty-state"><p>Aucune demande trouvée</p></div></td></tr>
                ) : list.map(d => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 600 }}>{d.numero}</td>
                    <td>{d.demandeur_detail?.username || d.demandeur?.username || d.demandeur_nom || '—'}</td>
                    <td>{d.date_creation ? new Date(d.date_creation).toLocaleDateString('fr-FR') : '—'}</td>
                    <td><span className={`badge ${prioriteBadge[d.priorite] || 'default'}`}>{prioriteLabel[d.priorite] || d.priorite}</span></td>
                    <td><span className={`badge ${statusBadge[d.statut] || 'default'}`}>{statusLabel[d.statut] || d.statut}</span></td>
                    <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.justification}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {canEdit && d.statut === 'BROUILLON' && (
                          <>
                            <button className="btn-icon" onClick={() => handleSoumettre(d.id)} style={{ color: 'var(--primary)' }} title="Soumettre"><HiOutlinePaperAirplane /></button>
                            <button className="btn-icon" onClick={() => openEdit(d)} title="Modifier"><HiOutlinePencil /></button>
                            <button className="btn-icon" onClick={() => handleDelete(d.id)} style={{ color: 'var(--danger)' }} title="Supprimer"><HiOutlineTrash /></button>
                          </>
                        )}
                        {canValidate && d.statut === 'SOUMISE' && (
                          <>
                            <button className="btn-icon" onClick={() => handleValider(d.id)} style={{ color: 'var(--success)' }} title="Valider"><HiOutlineCheck /></button>
                            <button className="btn-icon" onClick={() => openReject(d.id)} style={{ color: 'var(--danger)' }} title="Rejeter"><HiOutlineX /></button>
                          </>
                        )}
                        {canConvert && d.statut === 'VALIDEE' && (
                          <button className="btn-icon" onClick={() => openConvert(d.id)} style={{ color: 'var(--warning)' }} title="Convertir en Commande"><HiOutlineSwitchHorizontal /></button>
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

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Modifier la demande' : 'Nouvelle demande'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
        <div className="form-group"><label>Priorité</label>
          <select className="form-control" value={form.priorite} onChange={e => setForm(f => ({ ...f, priorite: e.target.value }))}>
            {Object.entries(prioriteLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Justification du besoin *</label>
          <textarea className="form-control" rows={3} value={form.justification} onChange={e => setForm(f => ({ ...f, justification: e.target.value }))} />
        </div>
        
        <div className="form-group" style={{ marginTop: 20, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
          <label>Articles demandés</label>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <select className="form-control" style={{ flex: 1 }} value={newLine.article} onChange={e => setNewLine(l => ({ ...l, article: e.target.value }))}>
                <option value="">— Sélectionner un article —</option>
                {articles.map(a => <option key={a.id} value={a.id}>{a.reference} - {a.designation}</option>)}
            </select>
            <input type="number" className="form-control" style={{ width: 100 }} min="1" value={newLine.quantite} onChange={e => setNewLine(l => ({ ...l, quantite: e.target.value }))} />
            <button className="btn btn-secondary" type="button" onClick={handleAddLine}>Ajouter</button>
          </div>
          
          {form.lignes.length > 0 && (
            <table style={{ fontSize: 13, background: 'var(--bg-input)' }}>
              <thead>
                <tr><th>Article</th><th>Quantité</th><th></th></tr>
              </thead>
              <tbody>
                {form.lignes.map((ligne, idx) => (
                  <tr key={idx}>
                    <td>{ligne.article_designation || articles.find(a => a.id.toString() === ligne.article.toString())?.designation || ligne.article}</td>
                    <td>{ligne.quantite}</td>
                    <td style={{ textAlign: 'right' }}>
                        <button type="button" className="btn-icon" style={{ width: 24, height: 24, color: 'var(--danger)' }} onClick={() => handleRemoveLine(idx)}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Modal>

      <Modal open={rejectModal} onClose={() => setRejectModal(false)} title="Rejeter la demande"
        footer={<><button className="btn btn-secondary" onClick={() => setRejectModal(false)}>Annuler</button><button className="btn" style={{ background: 'var(--danger)', color: 'white' }} onClick={handleRejeter}>Rejeter</button></>}>
        <div className="form-group"><label>Motif du rejet *</label>
          <textarea className="form-control" rows={4} value={rejectComment} onChange={e => setRejectComment(e.target.value)} placeholder="Veuillez expliquer pourquoi cette demande est rejetée..." />
        </div>
      </Modal>

      <Modal open={convertModal} onClose={() => setConvertModal(false)} title="Convertir en Bon de Commande"
        footer={<><button className="btn btn-secondary" onClick={() => setConvertModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleConvertir}>Convertir</button></>}>
        <div className="form-group"><label>Fournisseur *</label>
          <select className="form-control" value={fournisseurId} onChange={e => setFournisseurId(e.target.value)}>
            <option value="">— Sélectionner un fournisseur —</option>
            {fournisseurs.map(f => <option key={f.id} value={f.id}>{f.raison_sociale}</option>)}
          </select>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 10 }}>Cette action créera un bon de commande brouillon reprenant toutes les lignes de cette demande.</p>
      </Modal>
    </>
  );
}
