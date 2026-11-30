import jwt from "jsonwebtoken";

export function autenticar(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ mensagem: "Token não informado." });
  }
  try {
    req.usuario = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ["HS256"] });
    next();
  } catch {
    return res.status(401).json({ mensagem: "Token inválido ou expirado." });
  }
}

export function apenasAdmin(req, res, next) {
  if (req.usuario?.tipo !== "ADMIN") return res.status(403).json({ mensagem: "Acesso permitido apenas ao administrador." });
  next();
}
