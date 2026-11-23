import { pool } from "../config/database.js";
export async function registrarFalha(email) {
  const [rows] = await pool.execute("SELECT tentativas, bloqueado_ate FROM controle_login WHERE email = ?", [email]);
  const agora = new Date();
  let tentativas = rows[0]?.tentativas || 0;
  let bloqueadoAte = rows[0]?.bloqueado_ate;
  if (bloqueadoAte && new Date(bloqueadoAte) > agora) return { bloqueado: true, bloqueadoAte };
  tentativas += 1;
  bloqueadoAte = tentativas >= 5 ? new Date(agora.getTime() + 10 * 60 * 1000) : null;
  await pool.execute(`INSERT INTO controle_login (email, tentativas, bloqueado_ate) VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE tentativas = VALUES(tentativas), bloqueado_ate = VALUES(bloqueado_ate)`,
    [email, tentativas >= 5 ? 0 : tentativas, bloqueadoAte]);
  return { bloqueado: Boolean(bloqueadoAte), bloqueadoAte };
}
export async function limparFalhas(email) {
  await pool.execute("DELETE FROM controle_login WHERE email = ?", [email]);
}
