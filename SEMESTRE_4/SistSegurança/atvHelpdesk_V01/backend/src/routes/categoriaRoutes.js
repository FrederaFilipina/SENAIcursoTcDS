import { Router } from "express";
import { listar, buscarPorId, cadastrar, atualizar, excluir } from "../controllers/categoriaController.js";
import { autenticarToken, autorizarPerfil } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(autenticarToken);
router.get("/", listar);
router.get("/:id", buscarPorId);
router.post("/", autorizarPerfil("Tecnico"), cadastrar);
router.put("/:id", autorizarPerfil("Tecnico"), atualizar);
router.delete("/:id", autorizarPerfil("Tecnico"), excluir);

export default router;
