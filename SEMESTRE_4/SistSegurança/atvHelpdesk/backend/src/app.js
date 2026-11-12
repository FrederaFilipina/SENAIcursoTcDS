import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import categoriaRoutes from "./routes/categoriaRoutes.js";
import chamadoRoutes from "./routes/chamadoRoutes.js";

import { configurarSeguranca } from "./middlewares/segurancaMiddleware.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(configurarSeguranca);

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({
  limit: "20kb"
}));


app.use("/api/auth", authRoutes);

app.use("/api/usuarios", usuarioRoutes);

app.use("/api/categorias", categoriaRoutes);

app.use("/api/chamados", chamadoRoutes);

app.use(express.static(path.join(__dirname, "../public")));
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "../public/index.html")));


app.use((req, res) => {
  return res.status(404).json({
    mensagem: "Rota não encontrada."
  });
});

app.use((err, req, res, next) => {
  console.error("Erro na API:", err);

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      mensagem: "O conteúdo enviado excede o limite permitido."
    });
  }

  if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    "body" in err
  ) {
    return res.status(400).json({
      mensagem: "JSON inválido."
    });
  }

  return res.status(500).json({
    mensagem: "Erro interno do servidor."
  });
});

export default app;
