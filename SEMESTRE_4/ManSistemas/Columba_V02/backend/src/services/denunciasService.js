import { pool } from "../config/database.js";
import * as repo from "../repositories/denunciasRepository.js";

const STATUS_VALIDOS = ["PENDENTE", "EM_ANALISE", "RESOLVIDA", "ARQUIVADA"];
function erro(mensagem, status = 400) {
  return Object.assign(new Error(mensagem), { status });
}

export async function criar(denuncianteId, dados) {
  const denunciadoId = Number(dados.id_usuario_denunciado);
  const motivo = String(dados.motivo || "").trim();
  const descricao = dados.descricao == null ? null : String(dados.descricao).trim();
  if (!Number.isInteger(denunciadoId) || denunciadoId <= 0 || !motivo) {
    throw erro("Informe o usuário denunciado e o motivo da denúncia.");
  }
  if (denunciadoId === Number(denuncianteId)) throw erro("Você não pode denunciar a própria conta.");
  if (motivo.length > 100) throw erro("O motivo deve ter no máximo 100 caracteres.");
  if (descricao && descricao.length > 5000) throw erro("A descrição deve ter no máximo 5000 caracteres.");
  const [alvo] = await pool.execute("SELECT id_usuario FROM usuarios WHERE id_usuario = ?", [denunciadoId]);
  if (!alvo.length) throw erro("Usuário denunciado não encontrado.", 404);
  return repo.criar({ denunciante: denuncianteId, denunciado: denunciadoId, motivo, descricao });
}

export const listarMinhas = id => repo.listarDoUsuario(id);
export const listarTodas = () => repo.listarTodas();

export async function atualizarStatus(id, dados, adminId) {
  const status = String(dados.status || "").toUpperCase();
  if (!STATUS_VALIDOS.includes(status)) throw erro("Status inválido.");
  const existente = await repo.buscarPorId(id);
  if (!existente) throw erro("Denúncia não encontrada.", 404);
  await repo.atualizarStatus(id, status, dados.observacao_admin, adminId);
  return repo.buscarPorId(id);
}
