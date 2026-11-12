import { db } from "../config/database.js";

export async function registrarHistorico(conexao, dados) {
  const { chamado_id, tecnico_id, tipo_acao, data_hora_atendimento, observacao, solucao = null, status_resultante } = dados;
  await conexao.execute(
    `INSERT INTO historico_atendimentos
      (chamado_id, tecnico_id, tipo_acao, data_hora_atendimento, observacao, solucao, status_resultante)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [chamado_id, tecnico_id, tipo_acao, data_hora_atendimento, observacao, solucao, status_resultante]
  );
}

export async function listarHistoricoPorChamado(chamadoId) {
  const [rows] = await db.execute(
    `SELECT h.id, h.chamado_id, h.tecnico_id, u.nome AS tecnico,
            h.tipo_acao, h.data_hora_atendimento, h.observacao,
            h.solucao, h.status_resultante
       FROM historico_atendimentos h
       JOIN usuarios u ON u.id = h.tecnico_id
      WHERE h.chamado_id = ?
      ORDER BY h.data_hora_atendimento ASC, h.id ASC`, [chamadoId]
  );
  return rows;
}
