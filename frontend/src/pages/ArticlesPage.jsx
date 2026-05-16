import { useState, useEffect } from 'react';
import { getArticles, createArticle, updateArticle, deleteArticle, getCategories, getFournisseurs } from '../api/endpoints';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch, HiOutlineExclamation } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const emptyForm = { reference: '', designation: '', description: '', unite: 'U', categorie: '', seuil_minimal: 10, stock_actuel: 0, prix_unitaire_estime: '', actif: true, fournisseurs: [] };

export default function ArticlesPage() {
  const { user } = useAuth();
  const userRole = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');
  const canEdit = ['ADMIN', 'ACHETEUR'].includes(userRole);
  const [list, setList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allFournisseurs, setAllFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const load = () => {
    setLoading(true);
    getArticles({ search }).then(r => setList(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    getCategories().then(r => setCategories(r.data.results || r.data)).catch(() => {});
    getFournisseurs({}).then(r => setAllFournisseurs(r.data.results || r.data)).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [search]);

  const openNew = () => { setForm(emptyForm); setEditId(null); setModal(true); };
  const openEdit = (item) => {
    setForm({ ...emptyForm, ...item, categorie: item.categorie?.id || item.categorie, fournisseurs: item.fournisseurs || [] });
    setEditId(item.id); setModal(true);
  };

  const handleSave = async () => {
    if (!form.categorie) {
      toast.error('Veuillez sélectionner une catégorie');
      return;
    }
    try {
      const payload = { ...form, prix_unitaire_estime: form.prix_unitaire_estime || null };
      if (editId) { await updateArticle(editId, payload); toast.success('Article modifié'); }
      else { await createArticle(payload); toast.success('Article créé'); }
      setModal(false); load();
    } catch (e) {
      if (e.response?.data && typeof e.response.data === 'object' && !e.response.data.detail) {
        const messages = [];
        Object.entries(e.response.data).forEach(([key, val]) => {
          messages.push(`${key}: ${Array.isArray(val) ? val.join(', ') : val}`);
        });
        toast.error(messages.length > 0 ? messages.join('\n') : 'Erreur de validation', { duration: 6000 });
      } else {
        toast.error(e.response?.data?.detail || 'Erreur lors de la sauvegarde');
      }
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet article ?')) return;
    try { await deleteArticle(id); toast.success('Supprimé'); load(); }
    catch { toast.error('Impossible de supprimer'); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <>
      <div className="page-header">
        <h2>Articles</h2>
        <p>Gestion du catalogue d'articles et niveaux de stock</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-input">
              <HiOutlineSearch />
              <input className="form-control" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {canEdit && <button className="btn btn-primary" onClick={openNew}><HiOutlinePlus /> Nouvel article</button>}
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>Référence</th><th>Désignation</th><th>Catégorie</th><th>Stock</th><th>Seuil</th><th>Prix estimé</th><th>Alerte</th><th></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="8"><div className="empty-state"><p>Aucun article trouvé</p></div></td></tr>
                ) : list.map(a => {
                  const alert = a.stock_actuel <= a.seuil_minimal;
                  return (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>{a.reference}</td>
                      <td>{a.designation}</td>
                      <td>{a.categorie_detail?.nom || a.categorie?.nom || '—'}</td>
                      <td><span className={alert ? 'badge danger' : 'badge success'}>{a.stock_actuel}</span></td>
                      <td>{a.seuil_minimal}</td>
                      <td>{a.prix_unitaire_estime ? `${a.prix_unitaire_estime} MAD` : '—'}</td>
                      <td>{alert && <HiOutlineExclamation style={{ color: 'var(--danger)', fontSize: 20 }} />}</td>
                      <td>
                        {canEdit && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn-icon" onClick={() => openEdit(a)}><HiOutlinePencil /></button>
                            <button className="btn-icon" onClick={() => handleDelete(a.id)} style={{ color: 'var(--danger)' }}><HiOutlineTrash /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Modifier l\'article' : 'Nouvel article'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
        <div className="form-row">
          <div className="form-group"><label>Référence *</label><input className="form-control" value={form.reference} onChange={e => set('reference', e.target.value)} /></div>
          <div className="form-group"><label>Désignation *</label><input className="form-control" value={form.designation} onChange={e => set('designation', e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Catégorie *</label>
            <select className="form-control" value={form.categorie} onChange={e => set('categorie', e.target.value)}>
              <option value="">— Sélectionner —</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Unité</label>
            <select className="form-control" value={form.unite} onChange={e => set('unite', e.target.value)}>
              {[['U','Unité'],['PCE','Pièce'],['KG','Kg'],['L','Litre'],['M','Mètre'],['BTE','Boîte'],['CTN','Carton'],['LOT','Lot']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Stock actuel</label><input className="form-control" type="number" value={form.stock_actuel} onChange={e => set('stock_actuel', e.target.value)} /></div>
          <div className="form-group"><label>Seuil minimal</label><input className="form-control" type="number" value={form.seuil_minimal} onChange={e => set('seuil_minimal', e.target.value)} /></div>
        </div>
        <div className="form-group"><label>Prix unitaire estimé (MAD)</label><input className="form-control" type="number" step="0.01" value={form.prix_unitaire_estime} onChange={e => set('prix_unitaire_estime', e.target.value)} /></div>
        <div className="form-group"><label>Fournisseurs associés</label>
          <div style={{ maxHeight: 120, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8, padding: 8, background: 'var(--bg-input)' }}>
            {allFournisseurs.length === 0 ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Aucun fournisseur</span> :
              allFournisseurs.map(f => (
                <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', fontSize: 13, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.fournisseurs.includes(f.id)}
                    onChange={e => {
                      if (e.target.checked) set('fournisseurs', [...form.fournisseurs, f.id]);
                      else set('fournisseurs', form.fournisseurs.filter(x => x !== f.id));
                    }} />
                  {f.raison_sociale}
                </label>
              ))}
          </div>
        </div>
        <div className="form-group"><label>Description</label><textarea className="form-control" value={form.description} onChange={e => set('description', e.target.value)} /></div>
      </Modal>
    </>
  );
}
