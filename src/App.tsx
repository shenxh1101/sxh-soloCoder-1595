import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import RegisterPage from '@/pages/RegisterPage';
import SalesPanel from '@/pages/SalesPanel';
import Dashboard from '@/pages/Dashboard';
import RemindersPage from '@/pages/RemindersPage';
import RoleSelect from '@/pages/RoleSelect';
import Layout from '@/components/Layout';
import { useAppStore } from './store/useAppStore';

function App() {
  const { currentUser } = useAppStore();

  if (!currentUser) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<RoleSelect />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<RegisterPage />} />
          <Route path="/sales" element={<SalesPanel />} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
