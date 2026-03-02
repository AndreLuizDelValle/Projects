import { useEffect, useState } from 'react';
import { api } from '../lib/api';

function toInputDate(d: Date) {
  return d.toISOString().split('T')[0];
}

export function FinancePage() {
  const now = new Date();
  const defaultFrom = toInputDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const defaultTo = toInputDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));

  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const [total, setTotal] = useState<number>(0);
  const [daily, setDaily] = useState<{ day: string; total: string | number }[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [s, d] = await Promise.all([
        api.get(`/finance/summary?from=${from}&to=${to}`),
        api.get(`/finance/daily?from=${from}&to=${to}`),
      ]);
      setTotal(Number(s.data?.total || 0));
      setDaily(Array.isArray(d.data) ? d.data : []);
    } catch {
      // silencioso
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function formatDate(d: string) {
    const [y, m, day] = d.split('-');
    return `${day}/${m}/${y}`;
  }

  const maxDaily = Math.max(...daily.map((x) => Number(x.total || 0)), 1);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Financeiro</h2>

      {/* Filtro de período */}
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
        <div>
          <label className="mb-1 block text-xs text-gray-400">De</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-400">Até</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
          />
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Carregando...' : 'Filtrar'}
        </button>
        <button
          onClick={() => {
            setFrom(toInputDate(new Date(now.getFullYear(), now.getMonth(), 1)));
            setTo(toInputDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
          }}
          className="rounded bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20"
        >
          Mês atual
        </button>
      </div>

      {/* Total do período */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="text-sm text-gray-400">Total recebido no período</div>
        <div className="mt-1 text-3xl font-bold text-green-400">
          R$ {total.toFixed(2).replace('.', ',')}
        </div>
        <div className="mt-1 text-xs text-gray-500">
          {formatDate(from)} até {formatDate(to)}
        </div>
      </div>

      {/* Faturamento diário */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Faturamento por dia</h3>
        {daily.length === 0 ? (
          <div className="py-8 text-center text-gray-500">Sem dados para o período selecionado.</div>
        ) : (
          <div className="space-y-2">
            {daily.map((x, i) => {
              const val = Number(x.total || 0);
              const pct = Math.max((val / maxDaily) * 100, 2);
              return (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <div className="w-24 shrink-0 text-right text-xs text-gray-400">
                    {x.day ? formatDate(x.day) : '—'}
                  </div>
                  <div className="flex-1 rounded bg-black/20">
                    <div
                      className="h-6 rounded bg-green-600/60 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="w-32 shrink-0 text-right text-green-300">
                    R$ {val.toFixed(2).replace('.', ',')}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
