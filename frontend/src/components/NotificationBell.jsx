import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { HiOutlineBell } from 'react-icons/hi';

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const ref = useRef(null);

  const loadCount = () => {
    api.get('/notifications/non_lues/').then(r => setCount(r.data.count || 0)).catch(() => {});
  };

  const loadNotifications = () => {
    api.get('/notifications/', { params: { ordering: '-date_creation' } })
      .then(r => setNotifications((r.data.results || r.data).slice(0, 10)))
      .catch(() => {});
  };

  useEffect(() => {
    loadCount();
    const interval = setInterval(loadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const toggle = () => {
    if (!open) loadNotifications();
    setOpen(!open);
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/marquer_toutes_lues/');
      setCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, lue: true })));
    } catch {}
  };

  const markRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/marquer_lue/`);
      setCount(prev => Math.max(0, prev - 1));
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, lue: true } : n));
    } catch {}
  };

  const typeBadge = { ALERTE: 'danger', VALIDATION: 'success', INFO: 'info', SYSTEME: 'default' };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className="btn-icon notification-bell" onClick={toggle} title="Notifications" style={{ position: 'relative' }}>
        <HiOutlineBell style={{ fontSize: 20 }} />
        {count > 0 && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            background: 'var(--danger)', color: '#fff',
            fontSize: 10, fontWeight: 700,
            width: 18, height: 18, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--bg-secondary)',
          }}>{count > 9 ? '9+' : count}</span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: '100%', right: 0, marginTop: 8,
          width: 360, maxHeight: 420, overflowY: 'auto',
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
          zIndex: 1000,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Notifications</span>
            {count > 0 && (
              <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                Tout marquer lu
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Aucune notification</div>
          ) : notifications.map(n => (
            <div key={n.id}
              onClick={() => !n.lue && markRead(n.id)}
              style={{
                padding: '12px 16px', borderBottom: '1px solid var(--border)',
                background: n.lue ? 'transparent' : 'rgba(99,102,241,0.06)',
                cursor: n.lue ? 'default' : 'pointer',
                transition: 'background 0.2s',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span className={`badge ${typeBadge[n.type_notification] || 'default'}`} style={{ fontSize: 10 }}>{n.type_notification}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{n.date_creation ? new Date(n.date_creation).toLocaleDateString('fr-FR') : ''}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{n.titre}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>{n.message}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
