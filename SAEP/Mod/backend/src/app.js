import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import usuarioRoutes from './routes/usuarioRoutes.js';
import tratarErros from './middlewares/error.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({ mensagem: 'API funcionando!' });
});

app.use('/auth', authRoutes);
app.use('/usuarios', usuarioRoutes);

app.use(tratarErros);

export default app;
