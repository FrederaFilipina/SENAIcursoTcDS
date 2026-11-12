
import {
    criarChamado,
    listarTodosChamados,
    listarChamadosPorSolicitante,
    buscarChamadoPorId,
    atualizarChamado,
    possuiHistorico,
    excluirChamado
} from "../repositories/chamadoRepository.js";

import {
    buscarPorId as buscarCategoriaPorId
} from "../repositories/categoriaRepository.js";

function erro(mensagem, status = 400) {
    const error = new Error(mensagem);
    error.status = status;
    return error;
}

function validarDadosChamado(dados) {
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
        throw erro("Dados do chamado inválidos.");
    }

    if (
        typeof dados.assunto !== "string" ||
        dados.assunto.trim().length < 3 ||
        dados.assunto.trim().length > 150
    ) {
        throw erro("O assunto deve ter entre 3 e 150 caracteres.");
    }

    if (
        typeof dados.descricao !== "string" ||
        dados.descricao.trim().length < 10 ||
        dados.descricao.trim().length > 2000
    ) {
        throw erro("A descrição deve ter entre 10 e 2000 caracteres.");
    }

    if (
        !Number.isSafeInteger(Number(dados.categoria_id)) ||
        Number(dados.categoria_id) <= 0
    ) {
        throw erro("Categoria inválida.");
    }

    if (!["Baixa", "Media", "Alta"].includes(dados.prioridade)) {
        throw erro("Prioridade inválida.");
    }
}

export async function abrirChamado(dados, usuario) {
    if (usuario.perfil !== "Solicitante") {
        throw erro("Somente solicitantes podem abrir chamados.", 403);
    }

    validarDadosChamado(dados);

    const categoria = await buscarCategoriaPorId(dados.categoria_id);

    if (!categoria) {
        throw erro("Categoria não encontrada.", 404);
    }

    return criarChamado({
        assunto: dados.assunto.trim(),
        descricao: dados.descricao.trim(),
        categoria_id: Number(dados.categoria_id),
        prioridade: dados.prioridade,
        solicitante_id: usuario.id
    });
}

export async function consultarChamados(usuario) {
    if (usuario.perfil === "Tecnico") {
        return listarTodosChamados();
    }

    if (usuario.perfil === "Solicitante") {
        return listarChamadosPorSolicitante(usuario.id);
    }

    throw erro("Perfil de usuário não autorizado.", 403);
}

export async function consultarChamadoPorId(id, usuario) {
    if (!["Tecnico", "Solicitante"].includes(usuario.perfil)) {
        throw erro("Perfil de usuário não autorizado.", 403);
    }

    const chamado = await buscarChamadoPorId(id);

    if (!chamado) {
        throw erro("Chamado não encontrado.", 404);
    }

    if (
        usuario.perfil === "Solicitante" &&
        Number(chamado.solicitante_id) !== Number(usuario.id)
    ) {
        throw erro("Você não tem permissão para consultar este chamado.", 403);
    }

    return chamado;
}

export async function editarChamado(id, dados, usuario) {
    if (usuario.perfil !== "Solicitante") {
        throw erro("Somente solicitantes podem editar seus chamados.", 403);
    }

    validarDadosChamado(dados);

    const chamado = await buscarChamadoPorId(id);

    if (!chamado) {
        throw erro("Chamado não encontrado.", 404);
    }

    if (Number(chamado.solicitante_id) !== Number(usuario.id)) {
        throw erro("Você não pode editar este chamado.", 403);
    }

    if (chamado.status !== "Aberto") {
        throw erro("Somente chamados abertos podem ser editados.", 409);
    }

    const categoria = await buscarCategoriaPorId(dados.categoria_id);

    if (!categoria) {
        throw erro("Categoria não encontrada.", 404);
    }

    return atualizarChamado(id, {
        assunto: dados.assunto.trim(),
        descricao: dados.descricao.trim(),
        categoria_id: Number(dados.categoria_id),
        prioridade: dados.prioridade
    });
}

export async function removerChamado(id, usuario) {
    if (usuario.perfil !== "Solicitante") {
        throw erro("Somente solicitantes podem excluir chamados.", 403);
    }

    const chamado = await buscarChamadoPorId(id);

    if (!chamado) {
        throw erro("Chamado não encontrado.", 404);
    }

    if (Number(chamado.solicitante_id) !== Number(usuario.id)) {
        throw erro("Você não pode excluir este chamado.", 403);
    }

    if (chamado.status !== "Aberto") {
        throw erro("Somente chamados abertos podem ser excluídos.", 409);
    }

    if (await possuiHistorico(id)) {
        throw erro("Não é possível excluir um chamado que possui histórico.", 409);
    }

    await excluirChamado(id);

    return { mensagem: "Chamado excluído com sucesso." };
}
