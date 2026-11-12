import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { pool } from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import tutoresRoutes from './routes/tutores.routes.js';
import petsRoutes from './routes/pets.routes.js';
import agendamentosRoutes from './routes/agendamentos.routes.js';
import { tratarErro } from './middlewares/error.middleware.js';

dotenv.config();

const app = express();
if (!process.env.SESSION_SECRET) throw new Error('Configure SESSION_SECRET no arquivo .env do backend.');
const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gestao_veterinaria',
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: Number(process.env.SESSION_MAX_AGE_MS || 30 * 60 * 1000)
});

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

app.use(session({
  name: 'vet.sid',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: Number(process.env.SESSION_MAX_AGE_MS || 30 * 60 * 1000)
  }
}));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { mensagem: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' }
});

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', banco: 'conectado' });
  } catch (err) { next(err); }
});

app.use('/api/auth', (req, res, next) => req.path === '/login' ? loginLimiter(req, res, next) : next(), authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/tutores', tutoresRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/agendamentos', agendamentosRoutes);

app.use((req, res) => res.status(404).json({ mensagem: 'Rota não encontrada.' }));
app.use(tratarErro);

export default app;
