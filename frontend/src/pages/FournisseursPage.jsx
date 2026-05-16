import { useState, useEffect } from 'react';
import { getFournisseurs, createFournisseur, updateFournisseur, deleteFournisseur } from '../api/endpoints';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const emptyForm = { raison_sociale: '', contact: '', telephone: '', email: '', adresse: '', ville: '', specialites: '', actif: true };

export default function FournisseursPage() {
  const { user } = useAuth();
  const userRole = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');
  const canEdit = ['ADMIN'].includes(userRole);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const load = () => {
    setLoading(true);
    getFournisseurs({ search }).then(r => setList(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [search]);

  const openNew = () => { setForm(emptyForm); setEditId(null); setModal(true); };
  const openEdit = (item) => { setForm({ ...emptyForm, ...item }); setEditId(item.id); setModal(true); };

  const handleSave = async () => {
    try {
      if (editId) { await updateFournisseur(editId, form); toast.success('Fournisseur modifié'); }
      else { await createFournisseur(form); toast.success('Fournisseur créé'); }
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
    if (!confirm('Supprimer ce fournisseur ?')) return;
    try { await deleteFournisseur(id); toast.success('Supprimé'); load(); }
    catch { toast.error('Impossible de supprimer'); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <>
      <div className="page-header">
        <h2>Fournisseurs</h2>
        <p>Référentiel des fournisseurs</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-input">
              <HiOutlineSearch />
              <input className="form-control" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {canEdit && <button className="btn btn-primary" onClick={openNew}><HiOutlinePlus /> Nouveau fournisseur</button>}
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>Raison sociale</th><th>Contact</th><th>Téléphone</th><th>Email</th><th>Ville</th><th>Statut</th><th></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="7"><div className="empty-state"><p>Aucun fournisseur trouvé</p></div></td></tr>
                ) : list.map(f => (
                  <tr key={f.id}>
                    <td style={{ fontWeight: 600 }}>{f.raison_sociale}</td>
                    <td>{f.contact || '—'}</td>
                    <td>{f.telephone || '—'}</td>
                    <td>{f.email || '—'}</td>
                    <td>{f.ville || '—'}</td>
                    <td><span className={`badge ${f.actif ? 'success' : 'default'}`}>{f.actif ? 'Actif' : 'Inactif'}</span></td>
                    <td>
                      {canEdit && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn-icon" onClick={() => openEdit(f)}><HiOutlinePencil /></button>
                          <button className="btn-icon" onClick={() => handleDelete(f.id)} style={{ color: 'var(--danger)' }}><HiOutlineTrash /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
        <div className="form-row">
          <div className="form-group"><label>Raison sociale *</label><input className="form-control" value={form.raison_sociale} onChange={e => set('raison_sociale', e.target.value)} /></div>
          <div className="form-group"><label>Contact</label><input className="form-control" value={form.contact} onChange={e => set('contact', e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Téléphone</label><input className="form-control" value={form.telephone} onChange={e => set('telephone', e.target.value)} /></div>
          <div className="form-group"><label>Email</label><input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Ville</label><input className="form-control" value={form.ville} onChange={e => set('ville', e.target.value)} /></div>
          <div className="form-group"><label>Spécialités</label><input className="form-control" value={form.specialites} onChange={e => set('specialites', e.target.value)} /></div>
        </div>
        <div className="form-group"><label>Adresse</label><textarea className="form-control" value={form.adresse} onChange={e => set('adresse', e.target.value)} /></div>
      </Modal>
    </>
  );
}
