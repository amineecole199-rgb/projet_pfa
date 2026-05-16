import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user } = useAuth();

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <header className="top-header">
          <div className="top-header-left">
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Bienvenue, <strong style={{ color: 'var(--text-primary)' }}>{user?.first_name || user?.username}</strong>
            </span>
          </div>
          <div className="top-header-right">
            <NotificationBell />
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
