import { Router } from "express";
import * as c from "../controllers/notificacoesController.js";
import { autenticar } from "../middlewares/auth.js";
const router=Router();
router.use(autenticar);
router.get("/",c.listar);
router.patch("/:id/lida",c.marcarLida);
export default router;
