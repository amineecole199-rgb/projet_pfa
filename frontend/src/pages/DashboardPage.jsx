import { useState, useEffect } from 'react';
import { getDashboard } from '../api/endpoints';
import api from '../api/axios';
import {
  HiOutlineDocumentText,
  HiOutlineClipboardList,
  HiOutlineCube,
  HiOutlineTruck,
  HiOutlineExclamation,
  HiOutlineCurrencyDollar,
  HiOutlineClock,
} from 'react-icons/hi';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#6366f1', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const statusLabels = {
  BROUILLON: 'Brouillon', SOUMISE: 'Soumise', VALIDEE: 'Validée',
  REJETEE: 'Rejetée', CONVERTIE: 'Convertie', APPROUVEE: 'Approuvée',
  ENVOYEE: 'Envoyée', PARTIELLE: 'Partielle', RECUE: 'Reçue',
  CLOTUREE: 'Clôturée', ANNULEE: 'Annulée',
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [recentDemandes, setRecentDemandes] = useState([]);
  const [recentCommandes, setRecentCommandes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDashboard().then(r => setData(r.data)),
      api.get('/demandes/', { params: { ordering: '-date_creation' } }).then(r => {
        const items = r.data.results || r.data;
        setRecentDemandes(items.slice(0, 5));
      }).catch(() => {}),
      api.get('/commandes/', { params: { ordering: '-date_creation' } }).then(r => {
        const items = r.data.results || r.data;
        setRecentCommandes(items.slice(0, 5));
      }).catch(() => {}),
    ]).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-body"><div className="loading-spinner"><div className="spinner" /></div></div>;

  if (!data) return (
    <div className="page-body">
      <div className="empty-state">
        <h3>Impossible de charger le tableau de bord</h3>
        <p>Vérifiez que le serveur backend est démarré.</p>
      </div>
    </div>
  );

  const demandesPie = Object.entries(data.demandes?.par_statut || {}).map(([k, v]) => ({
    name: statusLabels[k] || k, value: v,
  }));
  const commandesPie = Object.entries(data.commandes?.par_statut || {}).map(([k, v]) => ({
    name: statusLabels[k] || k, value: v,
  }));

  const formatMAD = (v) =>
    typeof v === 'number' ? v.toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' }) : '—';

  const statusBadge = {
    BROUILLON: 'default', SOUMISE: 'info', VALIDEE: 'success', REJETEE: 'danger', CONVERTIE: 'warning',
    APPROUVEE: 'info', ENVOYEE: 'warning', PARTIELLE: 'warning', RECUE: 'success', CLOTUREE: 'success', ANNULEE: 'danger',
  };

  return (
    <>
      <div className="page-header">
        <h2>Tableau de bord</h2>
        <p>Vue d'ensemble de l'activité achats et approvisionnements</p>
      </div>
      <div className="page-body">
        {/* KPIs */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple"><HiOutlineDocumentText /></div>
            <div className="stat-info">
              <h3>{data.demandes?.total || 0}</h3>
              <p>Demandes d'achat</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue"><HiOutlineClipboardList /></div>
            <div className="stat-info">
              <h3>{data.commandes?.total || 0}</h3>
              <p>Bons de commande</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><HiOutlineCube /></div>
            <div className="stat-info">
              <h3>{data.articles?.total || 0}</h3>
              <p>Articles actifs</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon cyan"><HiOutlineTruck /></div>
            <div className="stat-info">
              <h3>{data.fournisseurs?.total || 0}</h3>
              <p>Fournisseurs</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red"><HiOutlineExclamation /></div>
            <div className="stat-info">
              <h3>{data.alertes_actives || 0}</h3>
              <p>Alertes stock</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><HiOutlineCurrencyDollar /></div>
            <div className="stat-info">
              <h3>{formatMAD(data.commandes?.montant_total)}</h3>
              <p>Budget total</p>
            </div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Demandes par statut</h3>
            {demandesPie.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={demandesPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {demandesPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>Aucune demande</p></div>}
          </div>

          <div className="chart-card">
            <h3>Commandes par statut</h3>
            {commandesPie.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={commandesPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {commandesPie.map((_, i) => <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>Aucune commande</p></div>}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Top 5 articles demandés</h3>
            {data.top_articles?.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.top_articles} layout="vertical">
                  <XAxis type="number" />
                  <YAxis dataKey="designation" type="category" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="nb_demandes" fill="#6366f1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state"><p>Aucune donnée</p></div>}
          </div>

          {data.depenses_par_fournisseur?.length > 0 && (
            <div className="chart-card">
              <h3>Dépenses par fournisseur (Top 5)</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.depenses_par_fournisseur}>
                  <XAxis dataKey="raison_sociale" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip formatter={(v) => formatMAD(v)} />
                  <Bar dataKey="total_depenses" fill="#22c55e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="charts-grid" style={{ marginTop: 0 }}>
          <div className="chart-card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><HiOutlineClock /> Dernières demandes</h3>
            {recentDemandes.length > 0 ? (
              <div style={{ marginTop: 12 }}>
                {recentDemandes.map(d => (
                  <div key={d.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{d.numero}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 8 }}>{d.demandeur_nom || ''}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`badge ${statusBadge[d.statut] || 'default'}`}>{statusLabels[d.statut] || d.statut}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{d.date_creation ? new Date(d.date_creation).toLocaleDateString('fr-FR') : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <div className="empty-state"><p>Aucune demande récente</p></div>}
          </div>

          <div className="chart-card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><HiOutlineClock /> Dernières commandes</h3>
            {recentCommandes.length > 0 ? (
              <div style={{ marginTop: 12 }}>
                {recentCommandes.map(c => (
                  <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{c.numero}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 8 }}>{c.fournisseur_nom || ''}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`badge ${statusBadge[c.statut] || 'default'}`}>{statusLabels[c.statut] || c.statut}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{c.date_creation ? new Date(c.date_creation).toLocaleDateString('fr-FR') : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <div className="empty-state"><p>Aucune commande récente</p></div>}
          </div>
        </div>
      </div>
    </>
  );
}
