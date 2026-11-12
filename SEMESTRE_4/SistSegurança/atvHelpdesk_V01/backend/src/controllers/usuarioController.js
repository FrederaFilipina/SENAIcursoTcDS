import { consultarUsuarios, consultarUsuarioPorId, atualizarDadosUsuario } from "../services/usuarioService.js";

function responderErro(res, error, operacao) {
    console.error(`Erro ao ${operacao}:`, error);

    if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            mensagem: "Este e-mail já está cadastrado."
        });
    }

    if (error.message === "Usuário não encontrado.") {
        return res.status(404).json({
            mensagem: error.message
        });
    }

    const errosValidacao = [
        "ID de usuário inválido.",
        "Informe dados válidos para atualização.",
        "Informe um nome válido.",
        "O nome deve possuir entre 3 e 100 caracteres.",
        "Informe um e-mail válido.",
        "Este e-mail já está cadastrado.",
        "Informe uma senha válida.",
        "A senha deve possuir pelo menos 8 caracteres e no máximo 72 bytes."
    ];

    if (errosValidacao.includes(error.message)) {
        return res.status(400).json({
            mensagem: error.message
        });
    }

    // Erro inesperado
    return res.status(500).json({
        mensagem: "Erro interno ao processar a solicitação."
    });
}

export async function listar(req, res) {
    try {
        const usuarios = await consultarUsuarios();

        return res.status(200).json({
            usuarios
        });
    } catch (error) {
        return responderErro(res, error, "listar usuários");
    }
}

export async function buscarPorId(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID de usuário inválido."
            });
        }

        const usuarioId = Number(req.usuario.id);

        if (
            req.usuario.perfil !== "Tecnico" &&
            usuarioId !== id
        ) {
            return res.status(403).json({
                mensagem: "Você não tem permissão para consultar este usuário."
            });
        }

        const usuario = await consultarUsuarioPorId(id);

        return res.status(200).json({
            usuario
        });
    } catch (error) {
        return responderErro(res, error, "consultar usuário");
    }
}

export async function atualizar(req, res) {
    try {
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Informe dados válidos para atualização."
            });
        }

        const camposPermitidos = ["nome", "email", "senha"];

        const camposRecebidos = Object.keys(req.body);

        const campoInvalido = camposRecebidos.some(
            campo => !camposPermitidos.includes(campo)
        );

        if (campoInvalido) {
            return res.status(400).json({
                mensagem: "A solicitação contém campos não permitidos."
            });
        }

        const { nome, email, senha } = req.body;

        const usuario = await atualizarDadosUsuario(
            req.usuario.id,
            { nome, email, senha }
        );

        return res.status(200).json({
            mensagem: "Dados atualizados com sucesso!",
            usuario
        });
    } catch (error) {
        return responderErro(res, error, "atualizar usuário");
    }
}
