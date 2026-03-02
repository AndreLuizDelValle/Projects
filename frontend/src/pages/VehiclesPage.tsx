import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type Client = { id: number; name: string };
type Vehicle = { id: number; plate: string; model: string; brand: string; year?: number };

export function VehiclesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState<number | ''>('');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [brand, setBrand] = useState('');
  const [year, setYear] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPlate, setEditPlate] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editYear, setEditYear] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/clients').then((r) => setClients(r.data || [])).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (clientId === '') {
      setVehicles([]);
      return;
    }
    api.get(`/clients/${clientId}/vehicles`).then((r) => setVehicles(r.data || [])).catch(() => undefined);
  }, [clientId]);

  async function createVehicle(e: React.FormEvent) {
    e.preventDefault();
    if (clientId === '') return;
    setError('');
    try {
      await api.post('/vehicles', { clientId, plate, model, brand, year: year ? Number(year) : undefined });
      setPlate('');
      setModel('');
      setBrand('');
      setYear('');
      const res = await api.get(`/clients/${clientId}/vehicles`);
      setVehicles(res.data || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao criar veículo.');
    }
  }

  function startEdit(v: Vehicle) {
    setEditingId(v.id);
    setEditPlate(v.plate || '');
    setEditModel(v.model || '');
    setEditBrand(v.brand || '');
    setEditYear(v.year ? String(v.year) : '');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditPlate('');
    setEditModel('');
    setEditBrand('');
    setEditYear('');
  }

  async function saveEdit(id: number) {
    setError('');
    try {
      await api.put(`/vehicles/${id}`, {
        plate: editPlate,
        model: editModel,
        brand: editBrand,
        year: editYear ? Number(editYear) : null,
      });
      cancelEdit();
      if (clientId !== '') {
        const res = await api.get(`/clients/${clientId}/vehicles`);
        setVehicles(res.data || []);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao editar veículo.');
    }
  }

  async function removeVehicle(id: number) {
    if (!window.confirm('Deseja deletar este veículo?')) return;
    setError('');
    try {
      await api.delete(`/vehicles/${id}`);
      if (editingId === id) cancelEdit();
      if (clientId !== '') {
        const res = await api.get(`/clients/${clientId}/vehicles`);
        setVehicles(res.data || []);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao deletar veículo.');
    }
  }

  const filteredVehicles = vehicles.filter((v) => {
    const s = search.toLowerCase();
    return !s || v.plate.toLowerCase().includes(s) || v.model.toLowerCase().includes(s) || v.brand.toLowerCase().includes(s);
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-white">Veículos</h2>
      {error ? (
        <div className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      <div className="flex gap-3">
        <select value={clientId} onChange={(e) => { setClientId(e.target.value ? Number(e.target.value) : ''); setSearch(''); }} className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white">
          <option value="">Selecione cliente...</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {clientId !== '' && (
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por placa, modelo ou marca..."
            className="flex-1 rounded border border-white/10 bg-black/20 px-3 py-2 text-sm text-white"
          />
        )}
      </div>
      <form onSubmit={createVehicle} className="grid gap-2 md:grid-cols-5">
        <input value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="Placa" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Modelo" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Marca" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={year} onChange={(e) => setYear(e.target.value)} placeholder="Ano" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <button className="rounded bg-blue-600 px-3 py-2 text-white">Criar</button>
      </form>
      <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-gray-200">
        {clientId !== '' && filteredVehicles.length === 0 && (
          <div className="py-4 text-center text-gray-500">Nenhum veículo encontrado.</div>
        )}
        {filteredVehicles.map((v) => (
          <div key={v.id} className="mb-2 rounded border border-white/10 bg-black/20 p-3">
            {editingId === v.id ? (
              <div className="grid gap-2 md:grid-cols-6">
                <input value={editPlate} onChange={(e) => setEditPlate(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <input value={editModel} onChange={(e) => setEditModel(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <input value={editBrand} onChange={(e) => setEditBrand(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <input value={editYear} onChange={(e) => setEditYear(e.target.value)} className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white" />
                <button onClick={() => saveEdit(v.id)} className="rounded bg-green-600 px-2 py-1 text-white">
                  Salvar
                </button>
                <button onClick={cancelEdit} className="rounded bg-white/10 px-2 py-1 text-white">
                  Cancelar
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>{v.plate} — {v.model} ({v.brand}) {v.year ? `- ${v.year}` : ''}</div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(v)} className="rounded bg-yellow-600 px-2 py-1 text-xs text-white">
                    Editar
                  </button>
                  <button onClick={() => removeVehicle(v.id)} className="rounded bg-red-600 px-2 py-1 text-xs text-white">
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
