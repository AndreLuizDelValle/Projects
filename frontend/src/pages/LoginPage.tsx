import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      navigate('/app', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro no login.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-md items-center px-4">
        <div className="w-full rounded-xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-xl font-semibold text-white">Entrar</h1>
          {error ? <div className="mt-3 rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div> : null}
          <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-sm text-white" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="senha" className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-sm text-white" />
            <button disabled={loading} className="w-full rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
          <p className="mt-3 text-xs text-gray-300">Login temporário: admin@oficina.local / 1311</p>
        </div>
      </div>
    </div>
  );
}
