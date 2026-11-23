import { Router } from "express";
import * as c from "../controllers/cartasController.js";
import { autenticar } from "../middlewares/auth.js";
const router=Router();
router.use(autenticar);
router.post("/",c.enviar);
router.get("/",c.listar);
export default router;
