import { useState, useEffect } from 'react';
import { getMouvements, getAlertes } from '../api/endpoints';
import { HiOutlineArrowUp, HiOutlineArrowDown, HiOutlineExclamation } from 'react-icons/hi';

export default function StocksPage() {
  const [mouvements, setMouvements] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('alertes');

  useEffect(() => {
    Promise.all([
      getMouvements().then(r => setMouvements(r.data.results || r.data)).catch(() => {}),
      getAlertes().then(r => setAlertes(r.data.results || r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const alerteBadge = { ACTIVE: 'danger', TRAITEE: 'success', IGNOREE: 'default' };

  return (
    <>
      <div className="page-header">
        <h2>Stocks & Alertes</h2>
        <p>Mouvements de stock et alertes de réapprovisionnement</p>
      </div>
      <div className="page-body">
        <div className="toolbar">
          <div className="toolbar-left">
            <button className={`btn ${tab === 'alertes' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('alertes')}>
              <HiOutlineExclamation /> Alertes ({alertes.length})
            </button>
            <button className={`btn ${tab === 'mouvements' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('mouvements')}>
              Mouvements ({mouvements.length})
            </button>
          </div>
        </div>

        <div className="table-container">
          {loading ? <div className="loading-spinner"><div className="spinner" /></div> : tab === 'alertes' ? (
            <table>
              <thead><tr>
                <th>Article</th><th>Stock au déclenchement</th><th>Seuil</th><th>Statut</th><th>Date</th>
              </tr></thead>
              <tbody>
                {alertes.length === 0 ? (
                  <tr><td colSpan="5"><div className="empty-state"><p>Aucune alerte</p></div></td></tr>
                ) : alertes.map(a => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 600 }}>{a.article_detail?.designation || a.article?.reference || '—'}</td>
                    <td><span className="badge danger">{a.stock_au_declenchement}</span></td>
                    <td>{a.seuil}</td>
                    <td><span className={`badge ${alerteBadge[a.statut] || 'default'}`}>{a.statut}</span></td>
                    <td>{a.date_creation ? new Date(a.date_creation).toLocaleDateString('fr-FR') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table>
              <thead><tr>
                <th>Article</th><th>Type</th><th>Quantité</th><th>Stock avant</th><th>Stock après</th><th>Référence</th><th>Date</th>
              </tr></thead>
              <tbody>
                {mouvements.length === 0 ? (
                  <tr><td colSpan="7"><div className="empty-state"><p>Aucun mouvement</p></div></td></tr>
                ) : mouvements.map(m => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.article_detail?.designation || '—'}</td>
                    <td>
                      {m.type_mouvement === 'ENTREE' ? <span className="badge success"><HiOutlineArrowUp /> Entrée</span> :
                       m.type_mouvement === 'SORTIE' ? <span className="badge danger"><HiOutlineArrowDown /> Sortie</span> :
                       <span className="badge warning">Ajustement</span>}
                    </td>
                    <td>{m.quantite}</td>
                    <td>{m.stock_avant}</td>
                    <td>{m.stock_apres}</td>
                    <td>{m.reference || '—'}</td>
                    <td>{m.date ? new Date(m.date).toLocaleDateString('fr-FR') : '—'}</td>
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
