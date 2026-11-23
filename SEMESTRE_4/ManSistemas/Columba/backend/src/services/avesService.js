import * as repo from "../repositories/avesRepository.js";
export const listar = () => repo.listar();
export async function salvar(dados, id) {
  if (!dados.nome || !Number.isFinite(Number(dados.velocidade)) || Number(dados.velocidade) <= 0) {
    throw Object.assign(new Error("Nome e velocidade maior que zero são obrigatórios."), { status: 400 });
  }
  for (const campo of ["resistencia","orientacao"]) {
    if (dados[campo] !== undefined && (Number(dados[campo]) < 0 || Number(dados[campo]) > 100)) {
      throw Object.assign(new Error(`${campo} deve estar entre 0 e 100.`), { status: 400 });
    }
  }
  return id ? repo.atualizar(id,dados) : repo.criar(dados);
}
