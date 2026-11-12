import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    "JWT_SECRET não configurado ou possui menos de 32 caracteres."
  );
}

export function autenticarToken(req, res, next) {
  const autorizacao = req.headers.authorization;

  if (!autorizacao) {
    return res.status(401).json({
      mensagem: "Token de autenticação não informado."
    });
  }

  const partes = autorizacao.trim().split(/\s+/);

  if (
    partes.length !== 2 ||
    partes[0] !== "Bearer" ||
    !partes[1]
  ) {
    return res.status(401).json({
      mensagem: "Formato do token inválido."
    });
  }

  const token = partes[1];

  try {
    const dados = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"]
    });

    if (
      !dados ||
      typeof dados !== "object" ||
      !Number.isSafeInteger(Number(dados.id)) ||
      Number(dados.id) <= 0 ||
      !["Solicitante", "Técnico"].includes(dados.perfil)
    ) {
      return res.status(401).json({
        mensagem: "Dados do token inválidos."
      });
    }

    req.usuario = {
      id: Number(dados.id),
      perfil: dados.perfil
    };

    return next();

  } catch (error) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado."
    });
  }
}

export function autorizarPerfil(...perfisPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensagem: "Usuário não autenticado."
      });
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        mensagem: "Você não possui permissão para acessar este recurso."
      });
    }

    return next();
  };
}
