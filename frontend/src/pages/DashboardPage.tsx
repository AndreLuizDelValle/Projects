import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type Order = {
  id: number;
  status: string;
  paid: boolean;
  totalValue: string | number;
  createdAt: string;
  client?: { name: string };
  vehicle?: { plate: string; model: string };
};

type Part = { id: number; name: string; quantity: number; minQuantity: number };

const STATUS_LABELS: Record<string, string> = {
  em_analise: 'Em análise',
  aguardando_peca: 'Aguardando peça',
  em_reparo: 'Em reparo',
  finalizado: 'Finalizado',
  entregue: 'Entregue',
};

const STATUS_COLORS: Record<string, string> = {
  em_analise: 'bg-yellow-500/20 text-yellow-300',
  aguardando_peca: 'bg-orange-500/20 text-orange-300',
  em_reparo: 'bg-blue-500/20 text-blue-300',
  finalizado: 'bg-green-500/20 text-green-300',
  entregue: 'bg-gray-500/20 text-gray-300',
};

function formatMoney(v: string | number | undefined) {
  return `R$ ${Number(v || 0).toFixed(2).replace('.', ',')}`;
}

function formatDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('pt-BR');
}

function StatCard({ title, value, subtitle, color }: { title: string; value: string | number; subtitle?: string; color?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <div className="text-sm text-gray-400">{title}</div>
      <div className={`mt-1 text-2xl font-bold ${color || 'text-white'}`}>{value}</div>
      {subtitle && <div className="mt-1 text-xs text-gray-500">{subtitle}</div>}
    </div>
  );
}

export function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [parts, setParts] = useState<Part[]>([]);
  const [clientCount, setClientCount] = useState(0);
  const [monthRevenue, setMonthRevenue] = useState(0);

  useEffect(() => {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    Promise.all([
      api.get('/orders'),
      api.get('/parts'),
      api.get('/clients'),
      api.get(`/finance/summary?from=${from}&to=${to}`),
    ])
      .then(([ordersRes, partsRes, clientsRes, financeRes]) => {
        setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
        setParts(Array.isArray(partsRes.data) ? partsRes.data : []);
        setClientCount(Array.isArray(clientsRes.data) ? clientsRes.data.length : 0);
        setMonthRevenue(Number(financeRes.data?.total || 0));
      })
      .catch(() => undefined);
  }, []);

  const openOrders = orders.filter((o) => o.status !== 'entregue');
  const lowStockParts = parts.filter((p) => p.quantity <= p.minQuantity);
  const recentOrders = orders.slice(0, 8);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Dashboard</h2>

      {/* Alertas */}
      {lowStockParts.length > 0 && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
          <div className="text-sm font-semibold text-red-300">Alerta de estoque baixo</div>
          <div className="mt-1 text-xs text-red-400">
            {lowStockParts.map((p) => `${p.name} (${p.quantity}/${p.minQuantity})`).join(' • ')}
          </div>
        </div>
      )}

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Ordens em aberto"
          value={openOrders.length}
          subtitle="não entregues"
          color={openOrders.length > 0 ? 'text-yellow-300' : 'text-white'}
        />
        <StatCard
          title="Faturamento do mês"
          value={formatMoney(monthRevenue)}
          subtitle="ordens pagas no mês atual"
          color="text-green-400"
        />
        <StatCard
          title="Clientes cadastrados"
          value={clientCount}
        />
        <StatCard
          title="Peças com estoque baixo"
          value={lowStockParts.length}
          subtitle={lowStockParts.length > 0 ? 'reposição necessária' : 'estoque OK'}
          color={lowStockParts.length > 0 ? 'text-red-400' : 'text-white'}
        />
      </div>

      {/* Últimas ordens */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase text-gray-400">Últimas ordens de serviço</h3>
        <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
          <table className="min-w-full text-sm text-gray-200">
            <thead className="border-b border-white/10 bg-black/20 text-xs text-gray-400">
              <tr>
                <th className="px-4 py-3 text-left">OS</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-left">Veículo</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Data</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Nenhuma ordem registrada.</td></tr>
              )}
              {recentOrders.map((o) => (
                <tr key={o.id} className="border-t border-white/5">
                  <td className="px-4 py-3 font-mono font-semibold text-white">#{o.id}</td>
                  <td className="px-4 py-3">{o.client?.name || '—'}</td>
                  <td className="px-4 py-3">{o.vehicle ? `${o.vehicle.plate}` : '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[o.status] || ''}`}>
                      {STATUS_LABELS[o.status] || o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">{formatMoney(o.totalValue)}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
