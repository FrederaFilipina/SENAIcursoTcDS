import { Router } from "express";
import * as c from "../controllers/postagemController.js";
import { autenticar, apenasAdmin } from "../middlewares/auth.js";
const router=Router();
router.get("/:id/acompanhar",autenticar,c.acompanhar);
router.post("/processar-entregas",autenticar,apenasAdmin,c.processar);
export default router;
