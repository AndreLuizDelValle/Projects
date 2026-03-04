import { Link } from 'react-router-dom';

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold text-white">Workshop</div>
            <div className="text-xs text-gray-300">Management system for mechanical workshops</div>
          </div>
          <Link to="/login" className="rounded bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/15">
            Sign in
          </Link>
        </header>

        <section className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-semibold text-white">
              Manage clients, vehicles, service orders, and inventory in one place.
            </h1>
            <p className="mt-4 text-gray-200">
              A simple dashboard to organize your workshop daily operations.
            </p>
            <div className="mt-6 flex gap-3">
              <Link to="/login" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">
                Open dashboard
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/25 p-6">
            <div className="text-sm font-medium text-white">Modules</div>
            <ul className="mt-3 space-y-2 text-sm text-gray-200">
              <li>Clients and vehicles</li>
              <li>Service orders</li>
              <li>Parts and inventory</li>
              <li>Finance</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
