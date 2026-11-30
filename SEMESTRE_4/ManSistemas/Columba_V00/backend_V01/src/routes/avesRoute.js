import { Router } from "express";
import * as c from "../controllers/avesController.js";
import { autenticar, apenasAdmin } from "../middlewares/auth.js";
const router=Router();
router.get("/",autenticar,c.listar);
router.post("/",autenticar,apenasAdmin,c.criar);
router.put("/:id",autenticar,apenasAdmin,c.atualizar);
export default router;
