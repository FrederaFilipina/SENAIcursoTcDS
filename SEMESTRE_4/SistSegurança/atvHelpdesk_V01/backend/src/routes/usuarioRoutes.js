import { Router } from "express";
import { listar, buscarPorId, atualizar } from "../controllers/usuarioController.js";
import { autenticarToken, autorizarPerfil } from "../middlewares/authMiddleware.js";
import { validarId } from "../middlewares/validacaoMiddleware.js";

const router = Router();

router.use(autenticarToken);
router.get( "/", autorizarPerfil("Tecnico"), listar );
router.get( "/:id", validarId, buscarPorId );
router.patch( "/me", atualizar );

export default router;
