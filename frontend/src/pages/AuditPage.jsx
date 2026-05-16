import { useState, useEffect } from 'react';
import api from '../api/axios';
import { HiOutlineSearch, HiOutlineShieldCheck } from 'react-icons/hi';

const actionBadge = { CREATION: 'success', MODIFICATION: 'info', SUPPRESSION: 'danger', VALIDATION: 'success', REJET: 'danger', CONNEXION: 'info', DECONNEXION: 'default' };
const actionLabel = { CREATION: 'Création', MODIFICATION: 'Modification', SUPPRESSION: 'Suppression', VALIDATION: 'Validation', REJET: 'Rejet', CONNEXION: 'Connexion', DECONNEXION: 'Déconnexion' };

export default function AuditPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('');

  const load = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (filterAction) params.action = filterAction;
    api.get('/journal/', { params })
      .then(r => setList(r.data.results || r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, filterAction]);

  return (
    <>
      <div className="page-header">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><HiOutlineShieldCheck /> Journal d'audit</h2>
        <p>Historique de toutes les actions sensibles du système</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-input">
              <HiOutlineSearch />
              <input className="form-control" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="form-control" style={{ width: 180 }} value={filterAction} onChange={e => setFilterAction(e.target.value)}>
              <option value="">Toutes les actions</option>
              {Object.entries(actionLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{list.length} entrée(s)</span>
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : (
            <table>
              <thead><tr>
                <th>Date</th><th>Utilisateur</th><th>Action</th><th>Entité</th><th>ID</th><th>Détails</th><th>IP</th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="7"><div className="empty-state"><p>Aucune entrée d'audit</p></div></td></tr>
                ) : list.map(a => (
                  <tr key={a.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                      {a.date ? new Date(a.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                    </td>
                    <td style={{ fontWeight: 600 }}>{a.utilisateur_nom || a.utilisateur_detail?.username || '—'}</td>
                    <td><span className={`badge ${actionBadge[a.action] || 'default'}`}>{actionLabel[a.action] || a.action}</span></td>
                    <td>{a.entite}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{a.entite_id || '—'}</td>
                    <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>{a.details || '—'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{a.adresse_ip || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
