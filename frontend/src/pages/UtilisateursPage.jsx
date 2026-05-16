import { useState, useEffect } from 'react';
import { getUtilisateurs, createUtilisateur, updateUtilisateur, toggleUtilisateur, getRoles } from '../api/endpoints';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { HiOutlineSearch, HiOutlinePlus, HiOutlinePencil, HiOutlineBan, HiOutlineCheckCircle } from 'react-icons/hi';

const emptyForm = { username: '', email: '', first_name: '', last_name: '', password: '', role: '', service: '' };

export default function UtilisateursPage() {
  const [list, setList] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const load = () => {
    setLoading(true);
    getUtilisateurs({ search }).then(r => setList(r.data.results || r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getRoles().then(r => setRoles(r.data.results || r.data)).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [search]);

  const openNew = () => { setForm(emptyForm); setEditId(null); setModal(true); };
  const openEdit = (u) => {
    setForm({
      username: u.username,
      email: u.email || '',
      first_name: u.first_name || '',
      last_name: u.last_name || '',
      password: '',
      role: u.role || '',
      service: u.service || '',
    });
    setEditId(u.id);
    setModal(true);
  };

  const handleSave = async () => {
    try {
      const payload = { ...form };
      if (editId) {
        // Don't send password if empty (not changing it)
        if (!payload.password) delete payload.password;
        await updateUtilisateur(editId, payload);
        toast.success('Utilisateur modifié');
      } else {
        if (!payload.password) { toast.error('Le mot de passe est obligatoire'); return; }
        await createUtilisateur(payload);
        toast.success('Utilisateur créé');
      }
      setModal(false); load();
    } catch (e) {
      if (e.response?.data && typeof e.response.data === 'object') {
        const msgs = [];
        Object.entries(e.response.data).forEach(([k, v]) => {
          msgs.push(`${k}: ${Array.isArray(v) ? v.join(', ') : v}`);
        });
        toast.error(msgs.join('\n') || 'Erreur de validation', { duration: 6000 });
      } else {
        toast.error('Erreur lors de la sauvegarde');
      }
    }
  };

  const handleToggle = async (u) => {
    const action = u.is_active ? 'Désactiver' : 'Activer';
    if (!confirm(`${action} le compte de ${u.username} ?`)) return;
    try { await toggleUtilisateur(u.id); toast.success(`Compte ${action.toLowerCase()}`); load(); }
    catch { toast.error('Erreur'); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <>
      <div className="page-header">
        <h2>Utilisateurs</h2>
        <p>Gestion des comptes, rôles et accès</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-input">
              <HiOutlineSearch />
              <input className="form-control" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary" onClick={openNew}><HiOutlinePlus /> Nouvel utilisateur</button>
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>Utilisateur</th><th>Email</th><th>Rôle</th><th>Service</th><th>Statut</th><th>Date création</th><th></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="7"><div className="empty-state"><p>Aucun utilisateur trouvé</p></div></td></tr>
                ) : list.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.first_name ? `${u.first_name} ${u.last_name}` : u.username}</td>
                    <td>{u.email || '—'}</td>
                    <td><span className="badge info">{u.role_detail?.nom || 'Sans rôle'}</span></td>
                    <td>{u.service || '—'}</td>
                    <td><span className={`badge ${u.is_active ? 'success' : 'danger'}`}>{u.is_active ? 'Actif' : 'Inactif'}</span></td>
                    <td>{u.date_creation ? new Date(u.date_creation).toLocaleDateString('fr-FR') : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-icon" onClick={() => openEdit(u)} title="Modifier"><HiOutlinePencil /></button>
                        <button className="btn-icon" onClick={() => handleToggle(u)}
                          style={{ color: u.is_active ? 'var(--danger)' : 'var(--success)' }}
                          title={u.is_active ? 'Désactiver' : 'Activer'}>
                          {u.is_active ? <HiOutlineBan /> : <HiOutlineCheckCircle />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
        <div className="form-row">
          <div className="form-group"><label>Nom d'utilisateur *</label><input className="form-control" value={form.username} onChange={e => set('username', e.target.value)} /></div>
          <div className="form-group"><label>Email</label><input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Prénom</label><input className="form-control" value={form.first_name} onChange={e => set('first_name', e.target.value)} /></div>
          <div className="form-group"><label>Nom</label><input className="form-control" value={form.last_name} onChange={e => set('last_name', e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Rôle *</label>
            <select className="form-control" value={form.role} onChange={e => set('role', e.target.value)}>
              <option value="">— Sélectionner —</option>
              {roles.map(r => <option key={r.id} value={r.id}>{r.nom_display || r.nom}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Service</label><input className="form-control" value={form.service} onChange={e => set('service', e.target.value)} /></div>
        </div>
        <div className="form-group"><label>{editId ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe *'}</label>
          <input className="form-control" type="password" value={form.password} onChange={e => set('password', e.target.value)} />
        </div>
      </Modal>
    </>
  );
}
