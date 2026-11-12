
import { db } from "../config/database.js";

import {
    registrarHistorico,
    listarHistoricoPorChamado
} from "./historicoRepository.js";

// Busca e bloqueia o chamado durante a transação.
async function buscarChamadoParaAtualizacao(conexao, chamadoId) {
    const [resultado] = await conexao.execute(
        `SELECT
            id,
            status,
            solicitante_id,
            tecnico_responsavel_id
         FROM chamados
         WHERE id = ?
         FOR UPDATE`,
        [chamadoId]
    );

    return resultado[0] || null;
}

// Atribui um chamado a um técnico.
export async function atribuirChamado(chamadoId, tecnicoId) {
    const conexao = await db.getConnection();

    try {
        await conexao.beginTransaction();

        const chamado = await buscarChamadoParaAtualizacao(
            conexao,
            chamadoId
        );

        if (!chamado) {
            const error = new Error("Chamado não encontrado.");
            error.status = 404;
            throw error;
        }

        if (chamado.status !== "Aberto") {
            const error = new Error(
                "Somente chamados abertos podem ser assumidos."
            );
            error.status = 409;
            throw error;
        }

        if (
            chamado.tecnico_responsavel_id !== null &&
            chamado.tecnico_responsavel_id !== undefined
        ) {
            const error = new Error(
                "Este chamado já possui um técnico responsável."
            );
            error.status = 409;
            throw error;
        }

        await conexao.execute(
            `UPDATE chamados
             SET tecnico_responsavel_id = ?,
                 status = 'Em atendimento'
             WHERE id = ?`,
            [tecnicoId, chamadoId]
        );

        await registrarHistorico(conexao, {
            chamado_id: chamadoId,
            usuario_id: tecnicoId,
            tecnico_id: tecnicoId,
            tipo_acao: "ATRIBUICAO",
            observacao: "Técnico assumiu o chamado.",
            dados_anteriores: {
                status: chamado.status,
                tecnico_responsavel_id: chamado.tecnico_responsavel_id
            },
            dados_novos: {
                status: "Em atendimento",
                tecnico_responsavel_id: tecnicoId
            },
            status_resultante: "Em atendimento"
        });

        await conexao.commit();

        return true;

    } catch (error) {
        await conexao.rollback();
        throw error;

    } finally {
        conexao.release();
    }
}

// Registra uma atualização ou finalização do atendimento.
export async function registrarAtendimento(
    chamadoId,
    tecnicoId,
    observacao,
    solucao,
    novoStatus
) {
    const conexao = await db.getConnection();

    try {
        await conexao.beginTransaction();

        const chamado = await buscarChamadoParaAtualizacao(
            conexao,
            chamadoId
        );

        if (!chamado) {
            const error = new Error("Chamado não encontrado.");
            error.status = 404;
            throw error;
        }

        if (chamado.status === "Finalizado") {
            const error = new Error(
                "Chamados finalizados não podem ser alterados."
            );
            error.status = 409;
            throw error;
        }

        if (
            Number(chamado.tecnico_responsavel_id) !== Number(tecnicoId)
        ) {
            const error = new Error(
                "Somente o técnico responsável pode atualizar este chamado."
            );
            error.status = 403;
            throw error;
        }

        if (!["Em atendimento", "Finalizado"].includes(novoStatus)) {
            const error = new Error("Status do atendimento inválido.");
            error.status = 400;
            throw error;
        }

        if (
            typeof observacao !== "string" ||
            observacao.trim().length < 3 ||
            observacao.trim().length > 2000
        ) {
            const error = new Error(
                "A observação deve ter entre 3 e 2000 caracteres."
            );
            error.status = 400;
            throw error;
        }

        if (
            solucao !== null &&
            solucao !== undefined &&
            typeof solucao !== "string"
        ) {
            const error = new Error("A solução informada é inválida.");
            error.status = 400;
            throw error;
        }

        if (
            novoStatus === "Finalizado" &&
            (
                typeof solucao !== "string" ||
                solucao.trim().length < 5 ||
                solucao.trim().length > 2000
            )
        ) {
            const error = new Error(
                "Informe uma solução com pelo menos 5 e no máximo 2000 caracteres para finalizar o chamado."
            );
            error.status = 400;
            throw error;
        }

        await registrarHistorico(conexao, {
            chamado_id: chamadoId,
            usuario_id: tecnicoId,
            tecnico_id: tecnicoId,
            tipo_acao: novoStatus === "Finalizado"
                ? "FINALIZACAO"
                : "ATENDIMENTO",
            observacao: observacao.trim(),
            solucao: solucao?.trim() || null,
            dados_anteriores: {
                status: chamado.status
            },
            dados_novos: {
                status: novoStatus
            },
            status_resultante: novoStatus
        });

        await conexao.execute(
            `UPDATE chamados
             SET status = ?
             WHERE id = ?`,
            [novoStatus, chamadoId]
        );

        await conexao.commit();

        return true;

    } catch (error) {
        await conexao.rollback();
        throw error;

    } finally {
        conexao.release();
    }
}

// Mantém a compatibilidade com o atendimentoService.js.
export { listarHistoricoPorChamado as listarHistorico };
