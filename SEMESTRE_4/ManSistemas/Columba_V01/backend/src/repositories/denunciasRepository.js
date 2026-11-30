import { pool } from "../config/database.js";

export async function criar({ denunciante, denunciado, motivo, descricao }) {
  const [r] = await pool.execute(
    `INSERT INTO denuncias (id_denunciante, id_denunciado, motivo, descricao)
     VALUES (?, ?, ?, ?)`,
    [denunciante, denunciado, motivo, descricao || null]
  );
  return buscarPorId(r.insertId);
}

export async function buscarPorId(id) {
  const [r] = await pool.execute(
    `SELECT d.id_denuncia, d.id_denunciante, d.id_denunciado, d.motivo,
            d.descricao, d.status, d.observacao_admin, d.data_criacao,
            d.data_atualizacao, d.analisado_por
     FROM denuncias d WHERE d.id_denuncia = ?`, [id]
  );
  return r[0] || null;
}

export async function listarDoUsuario(idUsuario) {
  const [r] = await pool.execute(
    `SELECT d.id_denuncia, d.id_denunciado, u.username AS usuario_denunciado,
            d.motivo, d.descricao, d.status, d.data_criacao, d.data_atualizacao
     FROM denuncias d JOIN usuarios u ON u.id_usuario = d.id_denunciado
     WHERE d.id_denunciante = ? ORDER BY d.data_criacao DESC`, [idUsuario]
  );
  return r;
}

export async function listarTodas() {
  const [r] = await pool.execute(
    `SELECT d.id_denuncia, d.motivo, d.descricao, d.status,
            d.observacao_admin, d.data_criacao, d.data_atualizacao,
            d.id_denunciante, autor.username AS denunciante,
            d.id_denunciado, alvo.username AS denunciado,
            d.analisado_por, admin.username AS administrador
     FROM denuncias d
     JOIN usuarios autor ON autor.id_usuario = d.id_denunciante
     JOIN usuarios alvo ON alvo.id_usuario = d.id_denunciado
     LEFT JOIN usuarios admin ON admin.id_usuario = d.analisado_por
     ORDER BY FIELD(d.status, 'PENDENTE', 'EM_ANALISE', 'RESOLVIDA', 'ARQUIVADA'), d.data_criacao ASC`
  );
  return r;
}

export async function atualizarStatus(id, status, observacao, adminId) {
  const [r] = await pool.execute(
    `UPDATE denuncias SET status = ?, observacao_admin = ?, analisado_por = ?,
       data_atualizacao = CURRENT_TIMESTAMP WHERE id_denuncia = ?`,
    [status, observacao || null, adminId, id]
  );
  return r.affectedRows > 0;
}
