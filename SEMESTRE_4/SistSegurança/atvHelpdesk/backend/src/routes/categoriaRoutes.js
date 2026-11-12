import { Router } from "express";
import { listar, buscarPorId, cadastrar, atualizar, excluir } from "../controllers/categoriaController.js";
import { autenticarToken, autorizarPerfil } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(autenticarToken);
router.get("/", listar);
router.get("/:id", buscarPorId);
router.post("/", autorizarPerfil("Técnico"), cadastrar);
router.put("/:id", autorizarPerfil("Técnico"), atualizar);
router.delete("/:id", autorizarPerfil("Técnico"), excluir);

export default router;
