import { pool } from "../config/database.js";
import * as repo from "../repositories/amizadesRepository.js";
export const listar = id => repo.listar(id);
export async function solicitar(id, amigo) {
  if (!amigo || Number(amigo)===Number(id)) throw Object.assign(new Error("Informe outro usuário para adicionar."),{status:400});
  const [u] = await pool.execute("SELECT id_usuario FROM usuarios WHERE id_usuario=?",[amigo]);
  if (!u.length) throw Object.assign(new Error("Usuário não encontrado."),{status:404});
  const [bloqueio] = await pool.execute("SELECT id_bloqueio FROM bloqueios WHERE (id_bloqueador=? AND id_bloqueado=?) OR (id_bloqueador=? AND id_bloqueado=?)",[id,amigo,amigo,id]);
  if (bloqueio.length) throw Object.assign(new Error("Não é possível criar amizade devido a uma restrição de recebimento."),{status:403});
  return repo.solicitar(id,amigo);
}
export async function bloquear(id, alvo) {
  await pool.execute("INSERT IGNORE INTO bloqueios (id_bloqueador,id_bloqueado) VALUES (?,?)",[id,alvo]);
  await pool.execute("DELETE FROM amizades WHERE (id_usuario=? AND id_amigo=?) OR (id_usuario=? AND id_amigo=?)",[id,alvo,alvo,id]);
  return { mensagem:"Usuário bloqueado." };
}
export async function desbloquear(id, alvo) {
  await pool.execute("DELETE FROM bloqueios WHERE id_bloqueador=? AND id_bloqueado=?",[id,alvo]);
  return { mensagem:"Usuário desbloqueado." };
}
