import dotenv from 'dotenv';
import app from './app.js';
import { testarConexao, pool } from './config/database.js';

dotenv.config();

const port = Number(process.env.PORT || 3000);

try {
  await testarConexao();
  const server = app.listen(port, () => {
    console.log(`Backend disponível em http://localhost:${port}`);
  });

  const encerrar = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGINT', encerrar);
  process.on('SIGTERM', encerrar);
} catch (error) {
  console.error('Não foi possível iniciar o backend:', error.message);
  process.exit(1);
}
