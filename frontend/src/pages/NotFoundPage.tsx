import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-lg font-semibold text-white">Página não encontrada</h2>
      <Link to="/app" className="mt-3 inline-block rounded bg-blue-600 px-3 py-2 text-sm text-white">
        Voltar ao painel
      </Link>
    </div>
  );
}
