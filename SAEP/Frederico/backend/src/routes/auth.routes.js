import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database.js';
import { exigirAutenticacao } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const { login, senha } = req.body || {};
    if (!login || !senha) return res.status(400).json({ mensagem: 'Informe login e senha.' });

    const [rows] = await pool.execute(
      'SELECT id_usuario, nome, login, senha_hash, perfil, ativo FROM usuarios WHERE login = ? LIMIT 1',
      [String(login).trim()]
    );
    const usuario = rows[0];
    const senhaValida = usuario && await bcrypt.compare(String(senha), usuario.senha_hash);

    if (!usuario || !senhaValida || !usuario.ativo) {
      return res.status(401).json({ mensagem: 'Login ou senha inválidos.' });
    }

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.usuario = {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        login: usuario.login,
        perfil: usuario.perfil
      };
      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.json({ usuario: req.session.usuario });
      });
    });
  } catch (err) { next(err); }
});

router.get('/me', exigirAutenticacao, (req, res) => res.json({ usuario: req.usuario }));

router.post('/logout', exigirAutenticacao, (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('vet.sid');
    res.json({ mensagem: 'Sessão encerrada.' });
  });
});

export default router;
