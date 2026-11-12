import { db } from "../config/database.js";

export async function buscarPorEmail(email) {
    const [resultado] = await db.execute(
        `SELECT id, nome, email, senha_hash, perfil
         FROM usuarios
         WHERE email = ?`,
        [email]
    );

    return resultado[0] || null;
}

export async function buscarPorId(id) {
    const [resultado] = await db.execute(
        `SELECT id, nome, email, perfil, data_cadastro
         FROM usuarios
         WHERE id = ?`,
        [id]
    );

    return resultado[0] || null;
}

export async function buscarPorIdComSenha(id) {
    const [resultado] = await db.execute(
        `SELECT id, nome, email, senha_hash, perfil
         FROM usuarios
         WHERE id = ?`,
        [id]
    );

    return resultado[0] || null;
}

export async function listarUsuarios() {
    const [resultado] = await db.execute(
        `SELECT id, nome, email, perfil, data_cadastro
         FROM usuarios
         ORDER BY nome ASC`
    );

    return resultado;
}

export async function criarUsuario(nome, email, senhaHash) {
    const [resultado] = await db.execute(
        `INSERT INTO usuarios (nome, email, senha_hash, perfil)
         VALUES (?, ?, ?, 'Solicitante')`,
        [nome, email, senhaHash]
    );

    return resultado.insertId;
}

export async function atualizarUsuario(id, nome, email, senhaHash) {
    const [resultado] = await db.execute(
        `UPDATE usuarios
         SET nome = ?, email = ?, senha_hash = ?
         WHERE id = ?`,
        [nome, email, senhaHash, id]
    );

    if (resultado.affectedRows === 0) {
        return null;
    }

    return buscarPorId(id);
}
