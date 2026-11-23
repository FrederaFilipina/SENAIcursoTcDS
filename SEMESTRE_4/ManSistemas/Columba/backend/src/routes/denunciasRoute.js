import { Router } from "express";
import * as controller from "../controllers/denunciasController.js";
import { autenticar, exigirSenhaAtualizada, apenasAdmin } from "../middlewares/auth.js";

const router = Router();
router.use(autenticar, exigirSenhaAtualizada);
router.post("/", controller.criar);
router.get("/minhas", controller.listarMinhas);
router.get("/", apenasAdmin, controller.listarTodas);
router.patch("/:id/status", apenasAdmin, controller.atualizarStatus);
export default router;
