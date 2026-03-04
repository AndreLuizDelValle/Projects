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
  message: { message: 'Too many login attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth/login', loginLimiter);
app.use('/api', routes);

async function bootstrap() {
  const port = Number(process.env.PORT || 3000);
  await testConnection();
  await sequelize.sync({ alter: true });

  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@workshop.local';
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'ChangeMe@123';
  const resetAdmin = process.env.ADMIN_RESET === 'true';
  const admin = await User.findOne({ where: { role: 'admin' } });

  if (!admin) {
    await User.create({
      name: 'Administrator',
      email: adminEmail,
      passwordHash: adminPassword,
      role: 'admin',
    });
    console.log('Default admin user created. Change the password after the first login.');
  } else if (resetAdmin) {
    admin.passwordHash = adminPassword;
    await admin.save();
    console.log('Admin password reset via ADMIN_RESET=true.');
  }

  const ports = Array.from(new Set([port, 5000]));
  ports.forEach((p) => {
    const server = app.listen(p, () => {
      console.log(`Server running on port ${p}`);
    });
    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        console.warn(`Port ${p} already in use. Skipping compatibility listener.`);
        return;
      }
      console.error(`Failed to open port ${p}:`, err.message || err);
    });
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
