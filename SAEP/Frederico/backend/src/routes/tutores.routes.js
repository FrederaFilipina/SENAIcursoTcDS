import { Router } from 'express';
import { pool } from '../config/database.js';
import { exigirAutenticacao } from '../middlewares/auth.middleware.js';
import { criptografarCpf, normalizarCpf } from '../services/crypto.service.js';

const router = Router();
router.use(exigirAutenticacao);

router.get('/', async (req, res, next) => {
  try {
    const termo = String(req.query.busca || '').trim();
    const [rows] = await pool.execute(
      `SELECT id_tutor, nome, telefone, email, endereco, ativo, criado_em,
              CASE WHEN cpf_criptografado IS NULL THEN NULL ELSE '***.***.***-**' END AS cpf
       FROM tutores
       WHERE ativo = 1 AND nome LIKE ?
       ORDER BY nome`,
      [`%${termo}%`]
    );
    res.json(rows);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id_tutor, nome, telefone, email, endereco, ativo,
              CASE WHEN cpf_criptografado IS NULL THEN NULL ELSE '***.***.***-**' END AS cpf
       FROM tutores WHERE id_tutor = ? AND ativo = 1`,
      [Number(req.params.id)]
    );
    if (!rows[0]) return res.status(404).json({ mensagem: 'Tutor não encontrado.' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { nome, telefone, email = null, endereco = null, cpf = '' } = req.body || {};
    if (!nome?.trim() || !telefone?.trim()) return res.status(400).json({ mensagem: 'Nome e telefone são obrigatórios.' });
    let cpfData = { cpf_criptografado: null, cpf_iv: null, cpf_tag: null, cpf_hash: null };
    if (normalizarCpf(cpf)) cpfData = criptografarCpf(cpf);
    const [result] = await pool.execute(
      `INSERT INTO tutores
       (nome, telefone, email, endereco, cpf_criptografado, cpf_iv, cpf_tag, cpf_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nome.trim(), telefone.trim(), email, endereco, cpfData.cpf_criptografado,
       cpfData.cpf_iv, cpfData.cpf_tag, cpfData.cpf_hash]
    );
    res.status(201).json({ id_tutor: result.insertId, mensagem: 'Tutor cadastrado.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensagem: 'Já existe um tutor cadastrado com este CPF.' });
    if (err.message?.includes('CPF')) return res.status(400).json({ mensagem: err.message });
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { nome, telefone, email = null, endereco = null, cpf = '' } = req.body || {};
    if (!nome?.trim() || !telefone?.trim()) return res.status(400).json({ mensagem: 'Nome e telefone são obrigatórios.' });
    const [existing] = await pool.execute(
      'SELECT cpf_criptografado, cpf_iv, cpf_tag, cpf_hash FROM tutores WHERE id_tutor = ? AND ativo = 1',
      [id]
    );
    if (!existing[0]) return res.status(404).json({ mensagem: 'Tutor não encontrado.' });
    const cpfData = normalizarCpf(cpf) ? criptografarCpf(cpf) : existing[0];
    const [result] = await pool.execute(
      `UPDATE tutores SET nome = ?, telefone = ?, email = ?, endereco = ?,
       cpf_criptografado = ?, cpf_iv = ?, cpf_tag = ?, cpf_hash = ?
       WHERE id_tutor = ? AND ativo = 1`,
      [nome.trim(), telefone.trim(), email, endereco, cpfData.cpf_criptografado,
       cpfData.cpf_iv, cpfData.cpf_tag, cpfData.cpf_hash, id]
    );
    res.json({ mensagem: 'Tutor atualizado.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensagem: 'Já existe um tutor cadastrado com este CPF.' });
    if (err.message?.includes('CPF')) return res.status(400).json({ mensagem: err.message });
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      'UPDATE tutores SET ativo = 0 WHERE id_tutor = ? AND ativo = 1',
      [Number(req.params.id)]
    );
    if (!result.affectedRows) return res.status(404).json({ mensagem: 'Tutor não encontrado.' });
    res.json({ mensagem: 'Tutor excluído (desativado). O histórico foi preservado.' });
  } catch (err) { next(err); }
});

export default router;
