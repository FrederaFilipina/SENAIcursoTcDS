import { pool } from '../config/database.js';

export async function buscarPorEmail(email) {
    const [usuarios] = await pool.execute(
        'SELECT id, nome, email, senha FROM usuarios WHERE email = ?',
        [email]
    );
    return usuarios[0];
}

export async function criarUsuario({ nome, email, senha }) {
    const [resultado] = await pool.execute(
        'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
        [nome, email, senha]
    );
    return resultado.insertId;
}
