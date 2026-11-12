import { cadastrar, autenticar, consultarUsuario } from "../services/authService.js";

function erroDeValidacao(mensagem) {
  const erros = [
    "Preencha todos os campos.",
    "O nome deve possuir pelo menos 3 caracteres.",
    "O nome deve possuir entre 3 e 100 caracteres.",
    "Informe um e-mail válido.",
    "A senha deve possuir pelo menos 8 caracteres e no máximo 72 bytes.",
    "Informe o e-mail e a senha.",
    "ID de usuário inválido."
  ];

  return erros.includes(mensagem);
}

export async function registrar(req, res) {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        mensagem: "Informe dados válidos para o cadastro."
      });
    }

    const { nome, email, senha } = req.body;

    const usuario = await cadastrar(nome, email, senha);

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      usuario
    });

  } catch (error) {
    console.error("Erro ao cadastrar usuário:", error);

    if (
      error.code === "ER_DUP_ENTRY" ||
      error.message === "Este e-mail já está cadastrado."
    ) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    if (erroDeValidacao(error.message)) {
      return res.status(400).json({
        mensagem: error.message
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao realizar o cadastro."
    });
  }
}

export async function login(req, res) {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        mensagem: "Informe dados válidos para o login."
      });
    }

    const { email, senha } = req.body;

    const resultado = await autenticar(email, senha);

    res.locals.registrarResultadoLogin?.(true);

    return res.status(200).json(resultado);

  } catch (error) {
    console.error("Erro ao realizar login:", error);

    if (error.message === "E-mail ou senha inválidos.") {
      res.locals.registrarResultadoLogin?.(false);

      return res.status(401).json({
        mensagem: "E-mail ou senha inválidos."
      });
    }

    if (error.message === "Informe o e-mail e a senha.") {
      return res.status(400).json({
        mensagem: error.message
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login."
    });
  }
}

export async function perfil(req, res) {
  try {
    const usuario = await consultarUsuario(req.usuario.id);

    return res.status(200).json({
      usuario
    });

  } catch (error) {
    console.error("Erro ao consultar perfil:", error);

    if (error.message === "Usuário não encontrado.") {
      return res.status(404).json({
        mensagem: error.message
      });
    }

    if (error.message === "ID de usuário inválido.") {
      return res.status(400).json({
        mensagem: error.message
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao consultar perfil."
    });
  }
}
