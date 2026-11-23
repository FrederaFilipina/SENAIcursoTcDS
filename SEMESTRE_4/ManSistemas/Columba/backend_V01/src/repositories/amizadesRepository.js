import { pool } from "../config/database.js";
export async function listar(id) {
  const [r] = await pool.execute(`SELECT am.id_amizade,am.status,u.id_usuario AS id_amigo,u.nome,u.username
    FROM amizades am JOIN usuarios u ON u.id_usuario=IF(am.id_usuario=?,am.id_amigo,am.id_usuario)
    WHERE (am.id_usuario=? OR am.id_amigo=?)`,[id,id,id]);
  return r;
}
export async function solicitar(id, amigo) {
  const [r] = await pool.execute("INSERT INTO amizades (id_usuario,id_amigo,status) VALUES (?,?,'PENDENTE')",[id,amigo]);
  return r.insertId;
}
export async function atualizarStatus(id, usuario, status) {
  const [r] = await pool.execute("UPDATE amizades SET status=? WHERE id_amizade=? AND id_amigo=?",[status,id,usuario]);
  return r.affectedRows;
}
