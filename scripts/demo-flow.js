if (typeof fetch !== 'function') {
  console.error('Este script precisa de Node 18+ (fetch nativo).');
  process.exit(1);
}

const BASE_URL = process.env.API_URL || 'http://localhost:3000/api';
const DEMO_EMAIL = process.env.ADMIN_DEFAULT_EMAIL || 'admin@workshop.local';
const DEMO_PASSWORD = process.env.ADMIN_DEFAULT_PASSWORD;

if (!DEMO_PASSWORD) {
  console.error('Set ADMIN_DEFAULT_PASSWORD in your .env before running this script.');
  process.exit(1);
}

async function main() {
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: DEMO_EMAIL, password: DEMO_PASSWORD }),
  });
  const login = await loginRes.json();
  if (!loginRes.ok) return console.error('Falha no login:', login);

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${login.token}` };

  const clientRes = await fetch(`${BASE_URL}/clients`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ name: 'Cliente Demo', phone: '11999990000', document: '123.456.789-00' }),
  });
  const client = await clientRes.json();
  if (!clientRes.ok) return console.error('Falha ao criar cliente:', client);

  const vehicleRes = await fetch(`${BASE_URL}/vehicles`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ clientId: client.id, plate: `DEM${Date.now().toString().slice(-4)}`, model: 'Gol 1.6', brand: 'VW', year: 2015 }),
  });
  const vehicle = await vehicleRes.json();
  if (!vehicleRes.ok) return console.error('Falha ao criar veiculo:', vehicle);

  const partRes = await fetch(`${BASE_URL}/parts`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ name: `Oleo Demo ${Date.now()}`, quantity: 10, minQuantity: 2, price: 80 }),
  });
  const part = await partRes.json();
  if (!partRes.ok) return console.error('Falha ao criar peca:', part);

  const orderRes = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      clientId: client.id,
      vehicleId: vehicle.id,
      problemDescription: 'Troca de oleo',
      diagnosis: 'Oleo vencido',
      parts: [{ partId: part.id, quantity: 1 }],
    }),
  });
  const order = await orderRes.json();
  if (!orderRes.ok) return console.error('Falha ao criar ordem:', order);

  console.log('Demo OK:', { clientId: client.id, vehicleId: vehicle.id, partId: part.id, orderId: order.id });
}

main().catch((err) => console.error(err));
