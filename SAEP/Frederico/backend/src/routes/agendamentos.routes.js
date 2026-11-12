import { Router } from 'express';
import { pool } from '../config/database.js';
import { exigirAutenticacao } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(exigirAutenticacao);

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT a.id_agendamento, a.id_tutor, a.id_pet, a.data_hora,
              a.tipo_consulta, a.descricao, a.status,
              t.nome AS nome_tutor, t.telefone,
              p.nome AS nome_pet, p.especie, p.raca
       FROM agendamentos a
       INNER JOIN tutores t ON t.id_tutor = a.id_tutor
       INNER JOIN pets p ON p.id_pet = a.id_pet AND p.id_tutor = a.id_tutor
       ORDER BY a.data_hora ASC`
    );
    res.json(rows);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { id_tutor, id_pet, data_hora, tipo_consulta, descricao = null, status = 'Agendado' } = req.body || {};
    if (!id_tutor || !id_pet || !data_hora || !tipo_consulta?.trim()) {
      return res.status(400).json({ mensagem: 'Tutor, pet, data e tipo de consulta são obrigatórios.' });
    }
    const [result] = await pool.execute(
      `INSERT INTO agendamentos (id_tutor, id_pet, data_hora, tipo_consulta, descricao, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [Number(id_tutor), Number(id_pet), data_hora, tipo_consulta.trim(), descricao, status]
    );
    res.status(201).json({ id_agendamento: result.insertId, mensagem: 'Agendamento cadastrado.' });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ mensagem: 'O pet selecionado não pertence ao tutor informado.' });
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id_tutor, id_pet, data_hora, tipo_consulta, descricao = null, status = 'Agendado' } = req.body || {};
    if (!id_tutor || !id_pet || !data_hora || !tipo_consulta?.trim()) {
      return res.status(400).json({ mensagem: 'Tutor, pet, data e tipo de consulta são obrigatórios.' });
    }
    const [existing] = await pool.execute('SELECT id_agendamento FROM agendamentos WHERE id_agendamento = ?', [Number(req.params.id)]);
    if (!existing[0]) return res.status(404).json({ mensagem: 'Agendamento não encontrado.' });
    const [result] = await pool.execute(
      `UPDATE agendamentos SET id_tutor = ?, id_pet = ?, data_hora = ?,
       tipo_consulta = ?, descricao = ?, status = ? WHERE id_agendamento = ?`,
      [Number(id_tutor), Number(id_pet), data_hora, tipo_consulta.trim(), descricao, status, Number(req.params.id)]
    );
    res.json({ mensagem: 'Agendamento atualizado.' });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ mensagem: 'O pet selecionado não pertence ao tutor informado.' });
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      "UPDATE agendamentos SET status = 'Cancelado' WHERE id_agendamento = ?",
      [Number(req.params.id)]
    );
    if (!result.affectedRows) return res.status(404).json({ mensagem: 'Agendamento não encontrado.' });
    res.json({ mensagem: 'Agendamento cancelado.' });
  } catch (err) { next(err); }
});

export default router;
