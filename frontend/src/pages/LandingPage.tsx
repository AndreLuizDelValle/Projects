import { Link } from 'react-router-dom';

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold text-white">Oficina</div>
            <div className="text-xs text-gray-300">Sistema de gestão para oficina mecânica</div>
          </div>
          <Link to="/login" className="rounded bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/15">
            Entrar
          </Link>
        </header>

        <section className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-semibold text-white">
              Controle clientes, veículos, ordens e estoque em um só lugar.
            </h1>
            <p className="mt-4 text-gray-200">
              Um painel simples para organizar o dia a dia da oficina.
            </p>
            <div className="mt-6 flex gap-3">
              <Link to="/login" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">
                Acessar painel
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/25 p-6">
            <div className="text-sm font-medium text-white">Módulos</div>
            <ul className="mt-3 space-y-2 text-sm text-gray-200">
              <li>Clientes e veículos</li>
              <li>Ordens de serviço</li>
              <li>Peças e estoque</li>
              <li>Financeiro</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
