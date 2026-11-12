
import {
    atribuirChamado,
    registrarAtendimento,
    listarHistorico
} from "../repositories/atendimentoRepository.js";

import {
    buscarChamadoPorId
} from "../repositories/chamadoRepository.js";

// Padroniza os erros enviados para o Controller.
function erro(mensagem, status = 400) {
    const error = new Error(mensagem);
    error.status = status;
    return error;
}

// Valida identificadores.
function validarId(id, nome = "ID") {
    const numero = Number(id);

    if (!Number.isSafeInteger(numero) || numero <= 0) {
        throw erro(`${nome} inválido.`);
    }

    return numero;
}

// Valida o usuário técnico.
function validarTecnico(usuario) {
    if (
        !usuario ||
        usuario.perfil !== "Tecnico"
    ) {
        throw erro("Apenas técnicos podem executar esta ação.", 403);
    }

    validarId(usuario.id, "ID do técnico");
}

// Valida os dados enviados para atualização do atendimento.
function validarDadosAtendimento(dados) {
    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        throw erro("Dados do atendimento inválidos.");
    }

    if (
        typeof dados.observacao !== "string" ||
        dados.observacao.trim().length < 3 ||
        dados.observacao.trim().length > 2000
    ) {
        throw erro(
            "A observação deve ter entre 3 e 2000 caracteres."
        );
    }

    if (
        !["Em atendimento", "Finalizado"].includes(dados.status)
    ) {
        throw erro("Status do atendimento inválido.");
    }

    if (
        dados.solucao !== undefined &&
        dados.solucao !== null &&
        typeof dados.solucao !== "string"
    ) {
        throw erro("A solução informada é inválida.");
    }

    if (
        dados.status === "Finalizado" &&
        (
            typeof dados.solucao !== "string" ||
            dados.solucao.trim().length < 5 ||
            dados.solucao.trim().length > 2000
        )
    ) {
        throw erro(
            "Informe uma solução com pelo menos 5 e no máximo 2000 caracteres para finalizar o chamado."
        );
    }
}

// Técnico assume um chamado aberto.
export async function assumirChamado(chamadoId, usuario) {
    validarTecnico(usuario);

    const id = validarId(chamadoId, "ID do chamado");

    const chamado = await buscarChamadoPorId(id);

    if (!chamado) {
        throw erro("Chamado não encontrado.", 404);
    }

    if (chamado.status !== "Aberto") {
        throw erro(
            "Somente chamados abertos podem ser assumidos.",
            409
        );
    }

    if (
        chamado.tecnico_responsavel_id !== null &&
        chamado.tecnico_responsavel_id !== undefined
    ) {
        throw erro(
            "Este chamado já possui um técnico responsável.",
            409
        );
    }

    return atribuirChamado(id, Number(usuario.id));
}

// Técnico responsável atualiza ou finaliza o atendimento.
export async function atualizarAtendimento(
    chamadoId,
    dados,
    usuario
) {
    validarTecnico(usuario);
    validarDadosAtendimento(dados);

    const id = validarId(chamadoId, "ID do chamado");

    const chamado = await buscarChamadoPorId(id);

    if (!chamado) {
        throw erro("Chamado não encontrado.", 404);
    }

    if (chamado.status === "Finalizado") {
        throw erro(
            "Chamados finalizados não podem ser alterados.",
            409
        );
    }

    if (
        Number(chamado.tecnico_responsavel_id) !==
        Number(usuario.id)
    ) {
        throw erro(
            "Somente o técnico responsável pode atualizar este chamado.",
            403
        );
    }

    return registrarAtendimento(
        id,
        Number(usuario.id),
        dados.observacao.trim(),
        dados.solucao?.trim() || null,
        dados.status
    );
}

// Consulta o histórico de um chamado.
export async function consultarHistorico(chamadoId, usuario) {
    if (
        !usuario ||
        !["Tecnico", "Solicitante"].includes(usuario.perfil)
    ) {
        throw erro("Perfil de usuário não autorizado.", 403);
    }

    validarId(usuario.id, "ID do usuário");

    const id = validarId(chamadoId, "ID do chamado");

    const chamado = await buscarChamadoPorId(id);

    if (!chamado) {
        throw erro("Chamado não encontrado.", 404);
    }

    if (
        usuario.perfil === "Solicitante" &&
        Number(chamado.solicitante_id) !== Number(usuario.id)
    ) {
        throw erro(
            "Você não tem permissão para consultar este histórico.",
            403
        );
    }

    return listarHistorico(id);
}
