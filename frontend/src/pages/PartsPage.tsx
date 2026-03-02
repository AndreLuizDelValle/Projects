import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type Part = { id: number; name: string; quantity: number; minQuantity: number; price: string | number };

export function PartsPage() {
  const [parts, setParts] = useState<Part[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('0');
  const [minQuantity, setMinQuantity] = useState('0');
  const [price, setPrice] = useState('0');
  const [editName, setEditName] = useState('');
  const [editQuantity, setEditQuantity] = useState('0');
  const [editMinQuantity, setEditMinQuantity] = useState('0');
  const [editPrice, setEditPrice] = useState('0');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  async function load() {
    const res = await api.get('/parts');
    setParts(Array.isArray(res.data) ? res.data : []);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function createPart(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError('');
    try {
      await api.post('/parts', { name, quantity: Number(quantity), minQuantity: Number(minQuantity), price: Number(price) });
      setName('');
      setQuantity('0');
      setMinQuantity('0');
      setPrice('0');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao criar peça.');
    }
  }

  function startEdit(p: Part) {
    setEditingId(p.id);
    setEditName(p.name || '');
    setEditQuantity(String(p.quantity ?? 0));
    setEditMinQuantity(String(p.minQuantity ?? 0));
    setEditPrice(String(Number(p.price ?? 0)));
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName('');
    setEditQuantity('0');
    setEditMinQuantity('0');
    setEditPrice('0');
  }

  async function saveEdit(id: number) {
    setError('');
    try {
      await api.put(`/parts/${id}`, {
        name: editName,
        quantity: Number(editQuantity),
        minQuantity: Number(editMinQuantity),
        price: Number(editPrice),
      });
      cancelEdit();
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao editar peça.');
    }
  }

  async function removePart(id: number) {
    if (!window.confirm('Deseja deletar esta peça?')) return;
    setError('');
    try {
      await api.delete(`/parts/${id}`);
      if (editingId === id) cancelEdit();
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao deletar peça.');
    }
  }

  const filtered = parts.filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()));
  const lowStock = parts.filter((p) => p.quantity <= p.minQuantity);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Peças / Estoque</h2>
        {lowStock.length > 0 && (
          <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-semibold text-red-400">
            {lowStock.length} peça{lowStock.length > 1 ? 's' : ''} com estoque baixo
          </span>
        )}
      </div>
      {error ? (
        <div className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nome da peça..."
        className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-sm text-white"
      />
      <form onSubmit={createPart} className="grid gap-2 md:grid-cols-5">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Qtd" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={minQuantity} onChange={(e) => setMinQuantity(e.target.value)} placeholder="Mín" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Preço" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <button className="rounded bg-blue-600 px-3 py-2 text-white">Criar</button>
      </form>
      <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-gray-200">
        {filtered.length === 0 && <div className="py-4 text-center text-gray-500">Nenhuma peça encontrada.</div>}
        {filtered.map((p) => (
          <div key={p.id} className={`mb-2 rounded border p-3 ${p.quantity <= p.minQuantity ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 bg-black/20'}`}>
            {editingId === p.id ? (
              <div className="grid gap-2 md:grid-cols-7">
                <input value={editName} onChange={(e) => setEditName(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <input value={editQuantity} onChange={(e) => setEditQuantity(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <input value={editMinQuantity} onChange={(e) => setEditMinQuantity(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <input value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <button onClick={() => saveEdit(p.id)} className="rounded bg-green-600 px-2 py-1 text-white">
                  Salvar
                </button>
                <button onClick={cancelEdit} className="rounded bg-white/10 px-2 py-1 text-white">
                  Cancelar
                </button>
                <div />
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span>{p.name} — qtd {p.quantity} / mín {p.minQuantity} — R$ {Number(p.price || 0).toFixed(2)}</span>
                  {p.quantity <= p.minQuantity && (
                    <span className="rounded bg-red-500/20 px-2 py-0.5 text-xs font-semibold text-red-400">Estoque baixo</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(p)} className="rounded bg-yellow-600 px-2 py-1 text-xs text-white">
                    Editar
                  </button>
                  <button onClick={() => removePart(p.id)} className="rounded bg-red-600 px-2 py-1 text-xs text-white">
                    Deletar
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
