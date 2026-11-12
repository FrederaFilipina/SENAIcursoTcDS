import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database.js';
import { exigirAutenticacao, exigirAdministrador } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(exigirAutenticacao, exigirAdministrador);

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id_usuario, nome, login, perfil, ativo, criado_em FROM usuarios ORDER BY nome'
    );
    res.json(rows);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { nome, login, senha, perfil = 'Recepcionista' } = req.body || {};
    if (!nome?.trim() || !login?.trim() || !senha) return res.status(400).json({ mensagem: 'Nome, login e senha são obrigatórios.' });
    if (String(senha).length < 8) return res.status(400).json({ mensagem: 'A senha deve ter pelo menos 8 caracteres.' });
    if (!['Administrador', 'Recepcionista'].includes(perfil)) return res.status(400).json({ mensagem: 'Perfil inválido.' });
    const hash = await bcrypt.hash(String(senha), 12);
    const [result] = await pool.execute(
      'INSERT INTO usuarios (nome, login, senha_hash, perfil) VALUES (?, ?, ?, ?)',
      [nome.trim(), login.trim(), hash, perfil]
    );
    res.status(201).json({ id_usuario: result.insertId, mensagem: 'Usuário cadastrado.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensagem: 'Este login já está em uso.' });
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { nome, login, perfil, senha, ativo } = req.body || {};
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ mensagem: 'ID inválido.' });
    const [existing] = await pool.execute('SELECT id_usuario FROM usuarios WHERE id_usuario = ?', [id]);
    if (!existing[0]) return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    if (!nome?.trim() || !login?.trim() || !['Administrador', 'Recepcionista'].includes(perfil)) {
      return res.status(400).json({ mensagem: 'Informe nome, login e perfil válido.' });
    }
    if (id === req.usuario.id_usuario && ativo === false) return res.status(400).json({ mensagem: 'Não é possível desativar o próprio usuário.' });
    const fields = [nome.trim(), login.trim(), perfil, ativo === false ? 0 : 1];
    let sql = 'UPDATE usuarios SET nome = ?, login = ?, perfil = ?, ativo = ?';
    if (senha) {
      if (String(senha).length < 8) return res.status(400).json({ mensagem: 'A senha deve ter pelo menos 8 caracteres.' });
      sql += ', senha_hash = ?';
      fields.push(await bcrypt.hash(String(senha), 12));
    }
    sql += ' WHERE id_usuario = ?';
    fields.push(id);
    const [result] = await pool.execute(sql, fields);
    res.json({ mensagem: 'Usuário atualizado.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensagem: 'Este login já está em uso.' });
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === req.usuario.id_usuario) return res.status(400).json({ mensagem: 'Não é possível desativar o próprio usuário.' });
    const [result] = await pool.execute('UPDATE usuarios SET ativo = 0 WHERE id_usuario = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    res.json({ mensagem: 'Usuário desativado.' });
  } catch (err) { next(err); }
});

export default router;
