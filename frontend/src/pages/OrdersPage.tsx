import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type Client = { id: number; name: string; phone?: string; document?: string };
type Vehicle = { id: number; plate: string; model: string; brand: string; year?: number };
type Part = { id: number; name: string; quantity: number; price: string | number };
type OrderPart = { id: number; name: string; OrderPart: { quantity: number; unitPrice: number } };
type Order = {
  id: number;
  status: string;
  paid: boolean;
  laborValue: string | number;
  totalValue: string | number;
  problemDescription: string;
  diagnosis?: string;
  paymentDate?: string;
  createdAt: string;
  client?: Client;
  vehicle?: Vehicle;
  parts?: OrderPart[];
};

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

function formatDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('pt-BR');
}

function formatMoney(v: string | number | undefined) {
  return `R$ ${Number(v || 0).toFixed(2).replace('.', ',')}`;
}

function printOrder(order: Order) {
  const partsRows = (order.parts || [])
    .map((p) => {
      const qty = p.OrderPart?.quantity || 0;
      const unit = Number(p.OrderPart?.unitPrice || 0);
      const sub = qty * unit;
      return `<tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb">${p.name}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${qty}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:right">R$ ${unit.toFixed(2)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:right">R$ ${sub.toFixed(2)}</td>
      </tr>`;
    })
    .join('');

  const labor = Number(order.laborValue || 0);
  const total = Number(order.totalValue || 0);

  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
  <title>OS #${order.id}</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 13px; color: #111; margin: 0; padding: 20px; }
    .header { text-align: center; border-bottom: 2px solid #111; padding-bottom: 12px; margin-bottom: 16px; }
    .header h1 { font-size: 20px; margin: 0 0 4px; }
    .header p { margin: 0; color: #555; font-size: 12px; }
    .os-title { display: flex; justify-content: space-between; background: #f3f4f6; padding: 8px 12px; border-radius: 4px; margin-bottom: 16px; }
    .os-title strong { font-size: 15px; }
    .section { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
    .box { border: 1px solid #d1d5db; border-radius: 4px; padding: 10px 12px; }
    .box h3 { font-size: 11px; text-transform: uppercase; color: #6b7280; margin: 0 0 6px; }
    .box p { margin: 3px 0; font-size: 13px; }
    .desc-box { border: 1px solid #d1d5db; border-radius: 4px; padding: 10px 12px; margin-bottom: 16px; }
    .desc-box h3 { font-size: 11px; text-transform: uppercase; color: #6b7280; margin: 0 0 6px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    thead th { background: #f3f4f6; padding: 6px 8px; text-align: left; font-size: 12px; }
    .totals { text-align: right; border-top: 2px solid #111; padding-top: 10px; }
    .totals p { margin: 4px 0; }
    .totals .grand { font-size: 16px; font-weight: bold; }
    .footer { margin-top: 40px; border-top: 1px solid #d1d5db; padding-top: 12px; display: flex; justify-content: space-between; font-size: 12px; color: #6b7280; }
    .assinatura { text-align: center; border-top: 1px solid #111; padding-top: 6px; width: 200px; font-size: 11px; }
  </style></head><body>
  <div class="header">
    <h1>Oficina Mecânica</h1>
    <p>Sistema de Gestão de Ordens de Serviço</p>
  </div>
  <div class="os-title">
    <strong>ORDEM DE SERVIÇO #${order.id}</strong>
    <span>Data de abertura: ${formatDate(order.createdAt)}</span>
  </div>
  <div class="section">
    <div class="box">
      <h3>Cliente</h3>
      <p><strong>${order.client?.name || '—'}</strong></p>
      <p>Tel: ${order.client?.phone || '—'}</p>
      <p>CPF/CNPJ: ${order.client?.document || '—'}</p>
    </div>
    <div class="box">
      <h3>Veículo</h3>
      <p><strong>Placa: ${order.vehicle?.plate || '—'}</strong></p>
      <p>${order.vehicle?.brand || ''} ${order.vehicle?.model || ''}</p>
      <p>Ano: ${order.vehicle?.year || '—'}</p>
    </div>
  </div>
  <div class="desc-box">
    <h3>Problema relatado</h3>
    <p>${order.problemDescription}</p>
  </div>
  ${order.diagnosis ? `<div class="desc-box"><h3>Diagnóstico / Serviço realizado</h3><p>${order.diagnosis}</p></div>` : ''}
  <table>
    <thead><tr>
      <th>Peça / Material</th>
      <th style="text-align:center">Qtd</th>
      <th style="text-align:right">Valor Unit.</th>
      <th style="text-align:right">Subtotal</th>
    </tr></thead>
    <tbody>
      ${partsRows || '<tr><td colspan="4" style="padding:8px;color:#9ca3af;text-align:center">Nenhuma peça registrada</td></tr>'}
    </tbody>
  </table>
  <div class="totals">
    ${labor > 0 ? `<p>Mão de obra: R$ ${labor.toFixed(2)}</p>` : ''}
    <p class="grand">TOTAL: R$ ${total.toFixed(2)}</p>
    <p style="font-size:12px;color:#6b7280">Status: ${STATUS_LABELS[order.status] || order.status} | Pago: ${order.paid ? `Sim (${formatDate(order.paymentDate)})` : 'Não'}</p>
  </div>
  <div class="footer">
    <div class="assinatura">Assinatura do cliente</div>
    <div class="assinatura">Assinatura do responsável</div>
  </div>
  <script>window.onload=()=>{window.print();}</script>
  </body></html>`;

  const w = window.open('', '_blank');
  if (w) {
    w.document.write(html);
    w.document.close();
  }
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [parts, setParts] = useState<Part[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [fClientId, setFClientId] = useState<number | ''>('');
  const [fVehicles, setFVehicles] = useState<Vehicle[]>([]);
  const [fVehicleId, setFVehicleId] = useState<number | ''>('');
  const [fProblem, setFProblem] = useState('');
  const [fDiagnosis, setFDiagnosis] = useState('');
  const [fLabor, setFLabor] = useState('0');
  const [fSelectedParts, setFSelectedParts] = useState<{ partId: number; name: string; quantity: number; unitPrice: number }[]>([]);
  const [fPartId, setFPartId] = useState<number | ''>('');
  const [fPartQty, setFPartQty] = useState('1');
  const [submitting, setSubmitting] = useState(false);

  async function loadOrders() {
    const res = await api.get('/orders');
    setOrders(Array.isArray(res.data) ? res.data : []);
  }

  useEffect(() => {
    loadOrders().catch(() => undefined);
    api.get('/clients').then((r) => setClients(r.data || [])).catch(() => undefined);
    api.get('/parts').then((r) => setParts(r.data || [])).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (fClientId === '') { setFVehicles([]); setFVehicleId(''); return; }
    api.get(`/clients/${fClientId}/vehicles`).then((r) => setFVehicles(r.data || [])).catch(() => undefined);
    setFVehicleId('');
  }, [fClientId]);

  function addPartToForm() {
    if (fPartId === '' || !fPartQty) return;
    const part = parts.find((p) => p.id === fPartId);
    if (!part) return;
    const qty = Number(fPartQty);
    if (qty <= 0) return;
    setFSelectedParts((prev) => {
      const existing = prev.find((x) => x.partId === fPartId);
      if (existing) return prev.map((x) => x.partId === fPartId ? { ...x, quantity: x.quantity + qty } : x);
      return [...prev, { partId: part.id, name: part.name, quantity: qty, unitPrice: Number(part.price) }];
    });
    setFPartId('');
    setFPartQty('1');
  }

  function removePartFromForm(partId: number) {
    setFSelectedParts((prev) => prev.filter((x) => x.partId !== partId));
  }

  function resetForm() {
    setFClientId('');
    setFVehicles([]);
    setFVehicleId('');
    setFProblem('');
    setFDiagnosis('');
    setFLabor('0');
    setFSelectedParts([]);
    setFPartId('');
    setFPartQty('1');
    setError('');
  }

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (fClientId === '' || fVehicleId === '' || !fProblem.trim()) {
      setError('Cliente, veículo e descrição do problema são obrigatórios.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/orders', {
        clientId: fClientId,
        vehicleId: fVehicleId,
        problemDescription: fProblem.trim(),
        diagnosis: fDiagnosis.trim() || undefined,
        laborValue: Number(fLabor) || 0,
        parts: fSelectedParts.map((p) => ({ partId: p.partId, quantity: p.quantity })),
      });
      resetForm();
      setShowForm(false);
      await loadOrders();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao criar ordem.');
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id: number, status: string) {
    await api.put(`/orders/${id}`, { status });
    await loadOrders();
    if (detailOrder?.id === id) {
      const res = await api.get(`/orders/${id}`);
      setDetailOrder(res.data);
    }
  }

  async function togglePaid(id: number, paid: boolean) {
    await api.put(`/orders/${id}`, { paid, paymentDate: paid ? new Date().toISOString() : null });
    await loadOrders();
    if (detailOrder?.id === id) {
      const res = await api.get(`/orders/${id}`);
      setDetailOrder(res.data);
    }
  }

  async function openDetail(order: Order) {
    try {
      const res = await api.get(`/orders/${order.id}`);
      setDetailOrder(res.data);
    } catch {
      setDetailOrder(order);
    }
  }

  async function removeOrder(id: number) {
    if (!window.confirm('Deseja deletar esta ordem de serviço?')) return;
    await api.delete(`/orders/${id}`);
    await loadOrders();
  }

  const filtered = orders.filter((o) => {
    const clientName = o.client?.name?.toLowerCase() || '';
    const plate = o.vehicle?.plate?.toLowerCase() || '';
    const s = search.toLowerCase();
    const matchesSearch = !s || clientName.includes(s) || plate.includes(s) || String(o.id).includes(s);
    const matchesStatus = !filterStatus || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const formPartsTotal = fSelectedParts.reduce((acc, p) => acc + p.quantity * p.unitPrice, 0);
  const formTotal = formPartsTotal + (Number(fLabor) || 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Ordens de Serviço</h2>
        <button
          onClick={() => { setShowForm((v) => !v); resetForm(); }}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          {showForm ? 'Cancelar' : '+ Nova OS'}
        </button>
      </div>

      {/* Formulário de nova OS */}
      {showForm && (
        <form onSubmit={submitOrder} className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-4">
          <h3 className="font-semibold text-white">Nova Ordem de Serviço</h3>
          {error && (
            <div className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-gray-400">Cliente *</label>
              <select
                value={fClientId}
                onChange={(e) => setFClientId(e.target.value ? Number(e.target.value) : '')}
                className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
              >
                <option value="">Selecione o cliente...</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Veículo *</label>
              <select
                value={fVehicleId}
                onChange={(e) => setFVehicleId(e.target.value ? Number(e.target.value) : '')}
                disabled={fClientId === ''}
                className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-white disabled:opacity-40"
              >
                <option value="">Selecione o veículo...</option>
                {fVehicles.map((v) => <option key={v.id} value={v.id}>{v.plate} — {v.brand} {v.model}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-400">Descrição do problema *</label>
            <textarea
              value={fProblem}
              onChange={(e) => setFProblem(e.target.value)}
              rows={2}
              placeholder="Descreva o problema relatado pelo cliente..."
              className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-400">Diagnóstico / Serviço realizado</label>
            <textarea
              value={fDiagnosis}
              onChange={(e) => setFDiagnosis(e.target.value)}
              rows={2}
              placeholder="Opcional..."
              className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
            />
          </div>

          {/* Peças */}
          <div>
            <label className="mb-1 block text-xs text-gray-400">Peças utilizadas</label>
            <div className="flex gap-2">
              <select
                value={fPartId}
                onChange={(e) => setFPartId(e.target.value ? Number(e.target.value) : '')}
                className="flex-1 rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
              >
                <option value="">Selecionar peça...</option>
                {parts.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (estoque: {p.quantity}) — R$ {Number(p.price).toFixed(2)}</option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={fPartQty}
                onChange={(e) => setFPartQty(e.target.value)}
                className="w-20 rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
                placeholder="Qtd"
              />
              <button
                type="button"
                onClick={addPartToForm}
                className="rounded bg-white/10 px-3 py-2 text-white hover:bg-white/20"
              >
                Adicionar
              </button>
            </div>
            {fSelectedParts.length > 0 && (
              <div className="mt-2 space-y-1">
                {fSelectedParts.map((p) => (
                  <div key={p.partId} className="flex items-center justify-between rounded bg-black/20 px-3 py-2 text-sm text-gray-200">
                    <span>{p.name} × {p.quantity} = R$ {(p.quantity * p.unitPrice).toFixed(2)}</span>
                    <button type="button" onClick={() => removePartFromForm(p.partId)} className="text-red-400 hover:text-red-300">✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-end gap-4">
            <div className="w-48">
              <label className="mb-1 block text-xs text-gray-400">Mão de obra (R$)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={fLabor}
                onChange={(e) => setFLabor(e.target.value)}
                className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-white"
              />
            </div>
            <div className="text-sm text-gray-300">
              Total estimado: <span className="text-lg font-semibold text-white">R$ {formTotal.toFixed(2)}</span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="ml-auto rounded bg-green-600 px-6 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? 'Salvando...' : 'Abrir OS'}
            </button>
          </div>
        </form>
      )}

      {/* Filtros */}
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por cliente, placa ou nº da OS..."
          className="flex-1 rounded border border-white/10 bg-black/20 px-3 py-2 text-sm text-white"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded border border-white/10 bg-black/20 px-3 py-2 text-sm text-white"
        >
          <option value="">Todos os status</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {/* Lista de ordens */}
      <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
        <table className="min-w-full text-sm text-gray-200">
          <thead className="border-b border-white/10 bg-black/20 text-xs text-gray-400">
            <tr>
              <th className="px-4 py-3 text-left">OS</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Veículo</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Pago</th>
              <th className="px-4 py-3 text-left">Data</th>
              <th className="px-4 py-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Nenhuma ordem encontrada.</td></tr>
            )}
            {filtered.map((o) => (
              <tr key={o.id} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 font-mono font-semibold text-white">#{o.id}</td>
                <td className="px-4 py-3">{o.client?.name || '—'}</td>
                <td className="px-4 py-3">{o.vehicle ? `${o.vehicle.plate} (${o.vehicle.model})` : '—'}</td>
                <td className="px-4 py-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className={`rounded px-2 py-1 text-xs font-medium border-0 ${STATUS_COLORS[o.status] || ''}`}
                  >
                    {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 font-medium">{formatMoney(o.totalValue)}</td>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={o.paid}
                    onChange={(e) => togglePaid(o.id, e.target.checked)}
                    className="h-4 w-4 cursor-pointer"
                  />
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">{formatDate(o.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => openDetail(o)}
                      className="rounded bg-blue-600/30 px-2 py-1 text-xs text-blue-300 hover:bg-blue-600/50"
                    >
                      Ver
                    </button>
                    <button
                      onClick={() => removeOrder(o.id)}
                      className="rounded bg-red-600/20 px-2 py-1 text-xs text-red-400 hover:bg-red-600/40"
                    >
                      ✕
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de detalhes */}
      {detailOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setDetailOrder(null); }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-white/10 bg-[#0a0f1c] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Ordem de Serviço #{detailOrder.id}</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => printOrder(detailOrder)}
                  className="rounded bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
                >
                  Imprimir OS
                </button>
                <button
                  onClick={() => setDetailOrder(null)}
                  className="rounded bg-white/10 px-3 py-1.5 text-sm text-white hover:bg-white/20"
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="mb-1 text-xs font-semibold uppercase text-gray-400">Cliente</div>
                <div className="text-white">{detailOrder.client?.name || '—'}</div>
                <div className="text-sm text-gray-400">{detailOrder.client?.phone || 'Sem telefone'}</div>
                <div className="text-sm text-gray-400">{detailOrder.client?.document || 'Sem documento'}</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="mb-1 text-xs font-semibold uppercase text-gray-400">Veículo</div>
                <div className="font-mono text-white">{detailOrder.vehicle?.plate || '—'}</div>
                <div className="text-sm text-gray-400">{detailOrder.vehicle?.brand} {detailOrder.vehicle?.model} {detailOrder.vehicle?.year}</div>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="mb-1 text-xs font-semibold uppercase text-gray-400">Problema relatado</div>
              <div className="text-sm text-gray-200">{detailOrder.problemDescription}</div>
            </div>
            {detailOrder.diagnosis && (
              <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="mb-1 text-xs font-semibold uppercase text-gray-400">Diagnóstico / Serviço</div>
                <div className="text-sm text-gray-200">{detailOrder.diagnosis}</div>
              </div>
            )}

            {(detailOrder.parts || []).length > 0 && (
              <div className="mt-4">
                <div className="mb-2 text-xs font-semibold uppercase text-gray-400">Peças utilizadas</div>
                <table className="w-full text-sm">
                  <thead className="text-xs text-gray-400">
                    <tr>
                      <th className="py-1 text-left">Peça</th>
                      <th className="py-1 text-center">Qtd</th>
                      <th className="py-1 text-right">Unit.</th>
                      <th className="py-1 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(detailOrder.parts || []).map((p) => {
                      const qty = p.OrderPart?.quantity || 0;
                      const unit = Number(p.OrderPart?.unitPrice || 0);
                      return (
                        <tr key={p.id} className="border-t border-white/5">
                          <td className="py-1.5 text-gray-200">{p.name}</td>
                          <td className="py-1.5 text-center text-gray-300">{qty}</td>
                          <td className="py-1.5 text-right text-gray-300">R$ {unit.toFixed(2)}</td>
                          <td className="py-1.5 text-right text-white">R$ {(qty * unit).toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-4 border-t border-white/10 pt-4 text-right">
              {Number(detailOrder.laborValue) > 0 && (
                <div className="text-sm text-gray-400">Mão de obra: {formatMoney(detailOrder.laborValue)}</div>
              )}
              <div className="text-xl font-bold text-white">Total: {formatMoney(detailOrder.totalValue)}</div>
              <div className="mt-1 text-sm text-gray-400">
                Status: <span className={`rounded px-2 py-0.5 text-xs ${STATUS_COLORS[detailOrder.status]}`}>{STATUS_LABELS[detailOrder.status]}</span>
                {' | '}Pago: {detailOrder.paid ? `Sim (${formatDate(detailOrder.paymentDate)})` : 'Não'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
