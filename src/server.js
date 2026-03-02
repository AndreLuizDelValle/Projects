const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { sequelize, User } = require('./models');
const { testConnection } = require('./config/database');
const routes = require('./routes');

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : ['http://localhost:5173'];

app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Muitas tentativas de login. Tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth/login', loginLimiter);
app.use('/api', routes);

async function bootstrap() {
  const port = process.env.PORT || 3000;
  await testConnection();
  await sequelize.sync({ alter: true });

  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@oficina.local';
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'Tr0que@Isso!';
  const resetAdmin = process.env.ADMIN_RESET === 'true';
  const admin = await User.findOne({ where: { role: 'admin' } });

  if (!admin) {
    await User.create({
      name: 'Administrador',
      email: adminEmail,
      passwordHash: adminPassword,
      role: 'admin',
    });
    console.log('Usuario admin padrao criado. Altere a senha imediatamente apos o primeiro login.');
  } else if (resetAdmin) {
    admin.passwordHash = adminPassword;
    await admin.save();
    console.log('Senha do admin resetada via ADMIN_RESET=true.');
  }

  app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
  });
}

bootstrap().catch((err) => {
  console.error('Falha ao iniciar servidor:', err);
  process.exit(1);
});
