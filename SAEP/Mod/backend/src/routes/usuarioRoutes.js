import { Router } from 'express';
import autenticar from '../middlewares/auth.js';
import { listar, buscarPorId, criar, atualizar, excluir } from '../controllers/usuarioController.js';

const router = Router();

// Todas as rotas de CRUD exigem um token JWT válido.
router.use(autenticar);
router.get('/', listar);
router.get('/:id', buscarPorId);
router.post('/', criar);
router.put('/:id', atualizar);
router.delete('/:id', excluir);

export default router;
