import { Router } from 'express';
import { pool } from '../config/database.js';
import { exigirAutenticacao } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(exigirAutenticacao);

router.get('/', async (req, res, next) => {
  try {
    const termo = String(req.query.busca || '').trim();
    const [rows] = await pool.execute(
      `SELECT p.id_pet, p.id_tutor, p.nome, p.especie, p.raca, p.sexo,
              p.data_nascimento, p.peso, p.observacoes, t.nome AS nome_tutor
       FROM pets p INNER JOIN tutores t ON t.id_tutor = p.id_tutor
       WHERE p.ativo = 1 AND t.ativo = 1 AND (p.nome LIKE ? OR t.nome LIKE ?)
       ORDER BY p.nome`,
      [`%${termo}%`, `%${termo}%`]
    );
    res.json(rows);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { id_tutor, nome, especie, raca = null, sexo = 'Nao informado',
      data_nascimento = null, peso = null, observacoes = null } = req.body || {};
    if (!id_tutor || !nome?.trim() || !especie?.trim()) {
      return res.status(400).json({ mensagem: 'Tutor, nome e espécie são obrigatórios.' });
    }
    const [tutor] = await pool.execute('SELECT id_tutor FROM tutores WHERE id_tutor = ? AND ativo = 1', [Number(id_tutor)]);
    if (!tutor[0]) return res.status(400).json({ mensagem: 'Selecione um tutor ativo.' });
    const [result] = await pool.execute(
      `INSERT INTO pets (id_tutor, nome, especie, raca, sexo, data_nascimento, peso, observacoes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [Number(id_tutor), nome.trim(), especie.trim(), raca, sexo, data_nascimento || null, peso || null, observacoes]
    );
    res.status(201).json({ id_pet: result.insertId, mensagem: 'Pet cadastrado.' });
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id_tutor, nome, especie, raca = null, sexo = 'Nao informado',
      data_nascimento = null, peso = null, observacoes = null } = req.body || {};
    if (!id_tutor || !nome?.trim() || !especie?.trim()) return res.status(400).json({ mensagem: 'Tutor, nome e espécie são obrigatórios.' });
    const [existing] = await pool.execute('SELECT id_pet FROM pets WHERE id_pet = ? AND ativo = 1', [Number(req.params.id)]);
    if (!existing[0]) return res.status(404).json({ mensagem: 'Pet não encontrado.' });
    const [result] = await pool.execute(
      `UPDATE pets SET id_tutor = ?, nome = ?, especie = ?, raca = ?, sexo = ?,
       data_nascimento = ?, peso = ?, observacoes = ?
       WHERE id_pet = ? AND ativo = 1`,
      [Number(id_tutor), nome.trim(), especie.trim(), raca, sexo, data_nascimento || null,
       peso || null, observacoes, Number(req.params.id)]
    );
    res.json({ mensagem: 'Pet atualizado.' });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ mensagem: 'Tutor informado não existe.' });
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('UPDATE pets SET ativo = 0 WHERE id_pet = ? AND ativo = 1', [Number(req.params.id)]);
    if (!result.affectedRows) return res.status(404).json({ mensagem: 'Pet não encontrado.' });
    res.json({ mensagem: 'Pet desativado.' });
  } catch (err) { next(err); }
});

export default router;
