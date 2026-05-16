import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import FournisseursPage from './pages/FournisseursPage';
import ArticlesPage from './pages/ArticlesPage';
import DemandesPage from './pages/DemandesPage';
import CommandesPage from './pages/CommandesPage';
import ReceptionsPage from './pages/ReceptionsPage';
import StocksPage from './pages/StocksPage';
import UtilisateursPage from './pages/UtilisateursPage';
import AuditPage from './pages/AuditPage';
import ConsultationsPage from './pages/ConsultationsPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-spinner" style={{ height: '100vh' }}><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" />;
}

function IndexRedirect() {
  const { user } = useAuth();
  const role = user?.role_detail?.nom || (user?.is_superuser ? 'ADMIN' : '');
  if (role === 'DEMANDEUR' || role === 'VALIDATEUR') return <Navigate to="/demandes" />;
  return <DashboardPage />;
}

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-spinner" style={{ height: '100vh' }}><div className="spinner" /></div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<IndexRedirect />} />
        <Route path="fournisseurs" element={<FournisseursPage />} />
        <Route path="articles" element={<ArticlesPage />} />
        <Route path="demandes" element={<DemandesPage />} />
        <Route path="consultations" element={<ConsultationsPage />} />
        <Route path="commandes" element={<CommandesPage />} />
        <Route path="receptions" element={<ReceptionsPage />} />
        <Route path="stocks" element={<StocksPage />} />
        <Route path="utilisateurs" element={<UtilisateursPage />} />
        <Route path="audit" element={<AuditPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1c1c35',
              color: '#e8e8f0',
              border: '1px solid #2a2a4a',
              borderRadius: '8px',
            },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
