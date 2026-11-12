
import {
    assumirChamado,
    atualizarAtendimento,
    consultarHistorico
} from "../services/atendimentoService.js";

// Converte os erros do Service em respostas HTTP.
function responderErro(res, error) {
    const mensagem = error.message;

    // Utiliza o status definido pelo Service.
    if (
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status < 500
    ) {
        return res.status(error.status).json({ mensagem });
    }

    console.error("Erro no atendimento:", error);

    return res.status(500).json({
        mensagem: "Erro interno ao processar o atendimento."
    });
}

// Atribui um chamado ao técnico autenticado.
export async function atribuir(req, res) {
    try {
        const chamadoId = Number(req.params.id);

        if (!Number.isSafeInteger(chamadoId) || chamadoId <= 0) {
            return res.status(400).json({
                mensagem: "ID do chamado inválido."
            });
        }

        await assumirChamado(chamadoId, req.usuario);

        return res.status(200).json({
            mensagem: "Chamado atribuído ao técnico com sucesso."
        });

    } catch (error) {
        return responderErro(res, error);
    }
}

// Registra uma atualização ou finalização do atendimento.
export async function registrar(req, res) {
    try {
        const chamadoId = Number(req.params.id);

        if (!Number.isSafeInteger(chamadoId) || chamadoId <= 0) {
            return res.status(400).json({
                mensagem: "ID do chamado inválido."
            });
        }

        await atualizarAtendimento(
            chamadoId,
            req.body,
            req.usuario
        );

        return res.status(200).json({
            mensagem: req.body.status === "Finalizado"
                ? "Chamado finalizado com sucesso."
                : "Atendimento registrado com sucesso."
        });

    } catch (error) {
        return responderErro(res, error);
    }
}

// Consulta o histórico de um chamado.
export async function historico(req, res) {
    try {
        const chamadoId = Number(req.params.id);

        if (!Number.isSafeInteger(chamadoId) || chamadoId <= 0) {
            return res.status(400).json({
                mensagem: "ID do chamado inválido."
            });
        }

        const registros = await consultarHistorico(
            chamadoId,
            req.usuario
        );

        return res.status(200).json(registros);

    } catch (error) {
        return responderErro(res, error);
    }
}
