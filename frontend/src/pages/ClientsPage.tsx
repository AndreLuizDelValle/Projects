import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type Client = { id: number; name: string; phone?: string; document?: string };

export function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [document, setDocument] = useState('');
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDocument, setEditDocument] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  async function load() {
    const res = await api.get('/clients');
    setClients(Array.isArray(res.data) ? res.data : []);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function createClient(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError('');
    try {
      await api.post('/clients', { name, phone, document });
      setName('');
      setPhone('');
      setDocument('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao criar cliente.');
    }
  }

  function startEdit(client: Client) {
    setEditingId(client.id);
    setEditName(client.name || '');
    setEditPhone(client.phone || '');
    setEditDocument(client.document || '');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName('');
    setEditPhone('');
    setEditDocument('');
  }

  async function saveEdit(id: number) {
    if (!editName.trim()) return;
    setError('');
    try {
      await api.put(`/clients/${id}`, {
        name: editName.trim(),
        phone: editPhone.trim() || undefined,
        document: editDocument.trim() || undefined,
      });
      cancelEdit();
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao editar cliente.');
    }
  }

  async function removeClient(id: number) {
    if (!window.confirm('Deseja deletar este cliente?')) return;
    setError('');
    try {
      await api.delete(`/clients/${id}`);
      if (editingId === id) cancelEdit();
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao deletar cliente.');
    }
  }

  const filtered = clients.filter((c) => {
    const s = search.toLowerCase();
    return !s || c.name.toLowerCase().includes(s) || (c.phone || '').includes(s) || (c.document || '').includes(s);
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-white">Clientes</h2>
      {error ? (
        <div className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nome, telefone ou CPF/CNPJ..."
        className="w-full rounded border border-white/10 bg-black/20 px-3 py-2 text-sm text-white"
      />
      <form onSubmit={createClient} className="grid gap-2 md:grid-cols-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefone" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <input value={document} onChange={(e) => setDocument(e.target.value)} placeholder="CPF/CNPJ" className="rounded border border-white/10 bg-black/20 px-3 py-2 text-white" />
        <button className="rounded bg-blue-600 px-3 py-2 text-white">Criar</button>
      </form>
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <ul className="space-y-2 text-sm text-gray-200">
          {filtered.length === 0 && <li className="py-4 text-center text-gray-500">Nenhum cliente encontrado.</li>}
          {filtered.map((c) => (
            <li key={c.id} className="rounded border border-white/10 bg-black/20 p-3">
              {editingId === c.id ? (
                <div className="grid gap-2 md:grid-cols-5">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white"
                  />
                  <input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white"
                  />
                  <input
                    value={editDocument}
                    onChange={(e) => setEditDocument(e.target.value)}
                    className="rounded border border-white/10 bg-black/30 px-2 py-1 text-white"
                  />
                  <button
                    onClick={() => saveEdit(c.id)}
                    className="rounded bg-green-600 px-2 py-1 text-white"
                  >
                    Salvar
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="rounded bg-white/10 px-2 py-1 text-white"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    {c.name} — {c.phone || 'sem telefone'} — {c.document || 'sem documento'}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(c)}
                      className="rounded bg-yellow-600 px-2 py-1 text-xs text-white"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => removeClient(c.id)}
                      className="rounded bg-red-600 px-2 py-1 text-xs text-white"
                    >
                      Deletar
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
