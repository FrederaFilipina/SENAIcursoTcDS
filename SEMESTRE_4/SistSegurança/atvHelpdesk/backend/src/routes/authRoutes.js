import { Router } from "express";
import { registrar, login, perfil } from "../controllers/authController.js";
import { autenticarToken } from "../middlewares/authMiddleware.js";
import { limitarLogin } from "../middlewares/rateLimitMiddleware.js";

const router = Router();


router.post("/register", registrar);
router.post("/login", limitarLogin, login);
router.get("/me", autenticarToken, perfil);

export default router;
