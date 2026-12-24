import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { fetchCurrentAdmin, fetchCsrfToken } from '../services/api';

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking'); // checking | allowed | denied
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      try {
        const data = await fetchCurrentAdmin();
        await fetchCsrfToken();
        if (active) {
          setAdmin(data.admin);
          setStatus('allowed');
        }
      } catch (_err) {
        if (active) setStatus('denied');
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p className="text-sm font-medium text-slate-600">Verifying admin session...</p>
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/admin/login" replace />;
  }

  return typeof children === 'function' ? children(admin) : children;
}
