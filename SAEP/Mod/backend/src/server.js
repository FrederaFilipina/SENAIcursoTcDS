import dotenv from 'dotenv';
import app from './app.js';
import { pool } from './config/database.js';

dotenv.config();

const PORT = process.env.PORT || 8081;

async function iniciarServidor() {
    try {
        await pool.query('SELECT 1');
        console.log('Banco de dados conectado com sucesso!');

        app.listen(PORT, () => {
            console.log(`Servidor rodando em http://localhost:${PORT}`);
        });
    } catch (erro) {
        console.error('Não foi possível conectar ao banco de dados:', erro.message);
        process.exit(1);
    }
}

iniciarServidor();
