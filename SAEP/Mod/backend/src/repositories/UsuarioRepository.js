import { pool } from '../config/database.js';

export async function listarTodos() {
    const [usuarios] = await pool.execute(
        'SELECT id, nome, email, created_at FROM usuarios ORDER BY id'
    );
    return usuarios;
}

export async function buscarPorId(id) {
    const [usuarios] = await pool.execute(
        'SELECT id, nome, email, created_at FROM usuarios WHERE id = ?',
        [id]
    );
    return usuarios[0];
}

export async function buscarPorEmail(email) {
    const [usuarios] = await pool.execute(
        'SELECT id FROM usuarios WHERE email = ?',
        [email]
    );
    return usuarios[0];
}

export async function criar({ nome, email, senha }) {
    const [resultado] = await pool.execute(
        'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
        [nome, email, senha]
    );
    return resultado.insertId;
}

export async function atualizar(id, { nome, email }) {
    await pool.execute(
        'UPDATE usuarios SET nome = ?, email = ? WHERE id = ?',
        [nome, email, id]
    );
}

export async function excluir(id) {
    const [resultado] = await pool.execute(
        'DELETE FROM usuarios WHERE id = ?',
        [id]
    );
    return resultado.affectedRows > 0;
}
