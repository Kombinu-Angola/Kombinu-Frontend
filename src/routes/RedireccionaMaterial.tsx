import { Navigate, useParams } from 'react-router-dom';

/** Endereço antigo `/courses/:id` (listagem e detalhe em PT-BR): leva ao material no desenho novo. */
export default function RedireccionaMaterial() {
  const { id } = useParams();
  return <Navigate to={id ? `/v2/marketplace/${encodeURIComponent(id)}` : '/v2/marketplace'} replace />;
}
