import { db } from "../config/database.js";

const SELECT = `SELECT c.id, c.numero_chamado, c.assunto, c.descricao,
 c.categoria_id, cat.nome AS categoria, c.prioridade, c.solicitante_id,
 s.nome AS solicitante, c.tecnico_responsavel_id, t.nome AS tecnico_responsavel,
 c.data_abertura, c.status
 FROM chamados c JOIN categorias cat ON cat.id=c.categoria_id
 JOIN usuarios s ON s.id=c.solicitante_id
 LEFT JOIN usuarios t ON t.id=c.tecnico_responsavel_id`;

export async function criarChamado(d) {
  const numero = `${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
  const [r] = await db.execute(
    `INSERT INTO chamados (numero_chamado, assunto, descricao, categoria_id, prioridade, solicitante_id, status)
     VALUES (?, ?, ?, ?, ?, ?, 'Aberto')`,
    [numero, d.assunto, d.descricao, d.categoria_id, d.prioridade, d.solicitante_id]
  );
  return buscarChamadoPorId(r.insertId);
}
export async function listarTodosChamados(busca = '') {
  const termo = `%${busca}%`;
  const [rows] = await db.execute(`${SELECT} WHERE (? = '' OR CAST(c.numero_chamado AS CHAR) LIKE ? OR c.assunto LIKE ?) ORDER BY c.data_abertura ASC, c.id ASC`, [busca, termo, termo]);
  return rows;
}
export async function listarChamadosPorSolicitante(id, busca = '') {
  const termo = `%${busca}%`;
  const [rows] = await db.execute(`${SELECT} WHERE c.solicitante_id = ? AND (? = '' OR CAST(c.numero_chamado AS CHAR) LIKE ? OR c.assunto LIKE ?) ORDER BY c.data_abertura ASC, c.id ASC`, [id, busca, termo, termo]);
  return rows;
}
export async function buscarChamadoPorId(id) {
  const [rows] = await db.execute(`${SELECT} WHERE c.id = ?`, [id]);
  return rows[0] || null;
}
export async function atualizarChamado(id, d) {
  await db.execute(`UPDATE chamados SET assunto=?, descricao=?, categoria_id=?, prioridade=? WHERE id=? AND status='Aberto'`, [d.assunto, d.descricao, d.categoria_id, d.prioridade, id]);
  return buscarChamadoPorId(id);
}
export async function possuiHistorico(id) {
  const [rows] = await db.execute('SELECT id FROM historico_atendimentos WHERE chamado_id=? LIMIT 1', [id]);
  return rows.length > 0;
}
export async function excluirChamado(id) {
  const [r] = await db.execute("DELETE FROM chamados WHERE id=? AND status='Aberto'", [id]);
  return r.affectedRows > 0;
}
