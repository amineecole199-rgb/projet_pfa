import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineViewGrid,
  HiOutlineUsers,
  HiOutlineTruck,
  HiOutlineCube,
  HiOutlineDocumentText,
  HiOutlineClipboardList,
  HiOutlineArchive,
  HiOutlineChartBar,
  HiOutlineLogout,
  HiOutlineShieldCheck,
  HiOutlineBriefcase,
} from 'react-icons/hi';

const navItems = [
  { label: 'Tableau de bord', to: '/', icon: HiOutlineViewGrid, section: 'principal', roles: ['ADMIN', 'DIRECTION', 'ACHETEUR', 'MAGASINIER', 'VALIDATEUR'] },
  { label: 'Fournisseurs', to: '/fournisseurs', icon: HiOutlineTruck, section: 'référentiel', roles: ['ADMIN', 'ACHETEUR', 'DIRECTION'] },
  { label: 'Articles', to: '/articles', icon: HiOutlineCube, section: 'référentiel', roles: ['ADMIN', 'ACHETEUR', 'MAGASINIER', 'DIRECTION'] },
  { label: 'Demandes d\'achat', to: '/demandes', icon: HiOutlineDocumentText, section: 'achats', roles: ['ADMIN', 'DEMANDEUR', 'VALIDATEUR', 'ACHETEUR', 'DIRECTION'] },
  { label: 'Consultations', to: '/consultations', icon: HiOutlineBriefcase, section: 'achats', roles: ['ADMIN', 'ACHETEUR', 'DIRECTION'] },
  { label: 'Commandes', to: '/commandes', icon: HiOutlineClipboardList, section: 'achats', roles: ['ADMIN', 'ACHETEUR', 'VALIDATEUR', 'DIRECTION'] },
  { label: 'Réceptions', to: '/receptions', icon: HiOutlineArchive, section: 'achats', roles: ['ADMIN', 'MAGASINIER', 'ACHETEUR', 'DIRECTION'] },
  { label: 'Stocks & Alertes', to: '/stocks', icon: HiOutlineChartBar, section: 'stock', roles: ['ADMIN', 'MAGASINIER', 'ACHETEUR', 'DIRECTION'] },
  { label: 'Utilisateurs', to: '/utilisateurs', icon: HiOutlineUsers, section: 'admin', roles: ['ADMIN'] },
  { label: 'Journal d\'audit', to: '/audit', icon: HiOutlineShieldCheck, section: 'admin', roles: ['ADMIN'] },
];

const sections = ['principal', 'référentiel', 'achats', 'stock', 'admin'];
const sectionLabels = {
  principal: null,
  référentiel: 'Référentiel',
  achats: 'Processus achat',
  stock: 'Stock',
  admin: 'Administration',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const initials = user
    ? `${(user.first_name || user.username || '')[0] || ''}${(user.last_name || '')[0] || ''}`.toUpperCase()
    : '?';

  const userRole = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">GA</div>
        <h1>
          Gestion Achats
          <span>EMSI — PFA 2025</span>
        </h1>
      </div>

      <nav className="sidebar-nav">
        {sections.map((sec) => {
          const items = navItems.filter((n) => n.section === sec && (n.roles.includes(userRole) || user?.is_superuser));
          if (!items.length) return null;
          return (
            <div key={sec}>
              {sectionLabels[sec] && (
                <div className="nav-section-title">{sectionLabels[sec]}</div>
              )}
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  <item.icon />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={logout} title="Se déconnecter">
          <div className="avatar">{initials}</div>
          <div className="user-info">
            <div className="name">
              {user?.first_name || user?.username || 'Utilisateur'}
            </div>
            <div className="role">{user?.role_detail?.nom_display || (user?.is_superuser ? 'Administrateur' : 'Sans rôle')}</div>
          </div>
          <HiOutlineLogout style={{ fontSize: 18, color: 'var(--text-muted)' }} />
        </div>
      </div>
    </aside>
  );
}
