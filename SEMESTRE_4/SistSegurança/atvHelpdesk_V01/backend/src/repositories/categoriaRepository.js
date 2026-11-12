
import { db } from "../config/database.js";

export async function listarCategorias() {
  const [resultado] = await db.execute(
    `SELECT id, nome, descricao
     FROM categorias
     ORDER BY nome ASC`
  );

  return resultado;
}

export async function buscarPorId(id) {
  const [resultado] = await db.execute(
    `SELECT id, nome, descricao
     FROM categorias
     WHERE id = ?`,
    [id]
  );

  return resultado[0] || null;
}

export async function buscarPorNome(nome) {
  const [resultado] = await db.execute(
    `SELECT id, nome, descricao
     FROM categorias
     WHERE nome = ?`,
    [nome]
  );

  return resultado[0] || null;
}

export async function criarCategoria(nome, descricao) {
  const [resultado] = await db.execute(
    `INSERT INTO categorias (nome, descricao)
     VALUES (?, ?)`,
    [nome, descricao]
  );

  return resultado.insertId;
}

export async function atualizarCategoria(id, nome, descricao) {
  await db.execute(
    `UPDATE categorias
     SET nome = ?, descricao = ?
     WHERE id = ?`,
    [nome, descricao, id]
  );

  return buscarPorId(id);
}

export async function excluirCategoria(id) {
  const [resultado] = await db.execute(
    `DELETE FROM categorias
     WHERE id = ?`,
    [id]
  );

  return resultado.affectedRows > 0;
}
