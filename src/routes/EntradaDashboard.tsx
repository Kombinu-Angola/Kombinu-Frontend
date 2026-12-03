import { Navigate } from 'react-router-dom';
import { EsqueletoPagina } from '../components/layout/EsqueletoPagina';
import { useAuth } from '../contexts/AuthContext';
import { destinoPorPapel } from '../lib/destinoPosLogin';

/**
 * `/dashboard` sem papel no endereço: leva ao ecrã do papel da conta (como já fazem `/dashboard/learner` e
 * `/dashboard/creator`). Sem sessão vai ao login; enquanto a sessão carrega mostra o esqueleto (antes ficava em branco).
 */
export default function EntradaDashboard() {
  const { usuario, loading } = useAuth();
  if (loading) return <EsqueletoPagina />;
  if (!usuario) return <Navigate to="/login" replace />;
  return <Navigate to={destinoPorPapel(usuario)} replace />;
}
