import { db } from "../config/database.js";
import { registrarHistorico } from "./historicoRepository.js";

export function gerarNumeroChamado() {
    const horario = Date.now();
    const aleatorio = Math.floor(1000 + Math.random() * 9000);

    return `${horario}${aleatorio}`;
}


export async function criarChamado(dados) {
    const conexao = await db.getConnection();

    try {
        await conexao.beginTransaction();

        const numeroChamado = gerarNumeroChamado();

        const [resultado] = await conexao.execute(
            `INSERT INTO chamados ( numero_chamado, assunto, descricao, categoria_id, prioridade, solicitante_id, status ) VALUES (?, ?, ?, ?, ?, ?, 'Aberto')`,
            [
                numeroChamado,
                dados.assunto,
                dados.descricao,
                dados.categoria_id,
                dados.prioridade,
                dados.solicitante_id
            ]
        );

        const chamadoId = resultado.insertId;

        await registrarHistorico(conexao, {
            chamado_id: chamadoId,
            usuario_id: dados.usuario_id,
            tipo_acao: "ABERTURA",
            observacao: "Chamado aberto pelo solicitante.",
            dados_novos: {
                numero_chamado: numeroChamado,
                assunto: dados.assunto,
                descricao: dados.descricao,
                categoria_id: dados.categoria_id,
                prioridade: dados.prioridade,
                status: "Aberto"
            },
            status_resultante: "Aberto"
        });

        await conexao.commit();

        return buscarChamadoPorId(chamadoId);
    } catch (error) {
        await conexao.rollback();
        throw error;
    } finally {
        conexao.release();
    }
}


export async function listarTodosChamados() {
    const [resultado] = await db.execute(
        `SELECT c.id, c.numero_chamado, c.assunto, c.descricao, c.categoria_id, cat.nome AS categoria, c.prioridade, c.solicitante_id, u.nome AS solicitante, c.tecnico_responsavel_id, t.nome AS tecnico_responsavel, c.data_abertura, c.status FROM chamados c INNER JOIN categorias cat ON cat.id = c.categoria_id INNER JOIN usuarios u ON u.id = c.solicitante_id LEFT JOIN usuarios t ON t.id = c.tecnico_responsavel_id ORDER BY c.data_abertura ASC`
    );

    return resultado;
}

export async function listarChamadosPorSolicitante(solicitanteId) {
    const [resultado] = await db.execute(
        `SELECT c.id, c.numero_chamado, c.assunto, c.descricao, c.categoria_id, cat.nome AS categoria, c.prioridade, c.solicitante_id, u.nome AS solicitante, c.tecnico_responsavel_id, t.nome AS tecnico_responsavel, c.data_abertura, c.status FROM chamados c INNER JOIN categorias cat ON cat.id = c.categoria_id INNER JOIN usuarios u ON u.id = c.solicitante_id LEFT JOIN usuarios t ON t.id = c.tecnico_responsavel_id WHERE c.solicitante_id = ? ORDER BY c.data_abertura ASC`,
        [solicitanteId]
    );

    return resultado;
}

export async function buscarChamadoPorId(id) {
    const [resultado] = await db.execute(
        `SELECT c.id, c.numero_chamado, c.assunto, c.descricao, c.categoria_id, cat.nome AS categoria, c.prioridade, c.solicitante_id, u.nome AS solicitante, c.tecnico_responsavel_id, t.nome AS tecnico_responsavel, c.data_abertura, c.status FROM chamados c INNER JOIN categorias cat ON cat.id = c.categoria_id INNER JOIN usuarios u ON u.id = c.solicitante_id LEFT JOIN usuarios t ON t.id = c.tecnico_responsavel_id WHERE c.id = ?`,
        [id]
    );

    return resultado[0] || null;
}


export async function atualizarChamado(
    id,
    assunto,
    descricao,
    categoriaId,
    prioridade,
    usuarioId
) {
    const conexao = await db.getConnection();

    try {
        await conexao.beginTransaction();

        const [resultado] = await conexao.execute(
            `SELECT
        assunto,
        descricao,
        categoria_id,
        prioridade,
        status
       FROM chamados
       WHERE id = ?
       FOR UPDATE`,
            [id]
        );

        const chamadoAnterior = resultado[0];

        if (!chamadoAnterior) {
            throw new Error("Chamado não encontrado.");
        }

        const dadosNovos = {
            assunto,
            descricao,
            categoria_id: categoriaId,
            prioridade
        };

        const dadosAnteriores = {
            assunto: chamadoAnterior.assunto,
            descricao: chamadoAnterior.descricao,
            categoria_id: chamadoAnterior.categoria_id,
            prioridade: chamadoAnterior.prioridade
        };

        await conexao.execute(
            `UPDATE chamados
       SET assunto = ?,
           descricao = ?,
           categoria_id = ?,
           prioridade = ?
       WHERE id = ?`,
            [
                assunto,
                descricao,
                categoriaId,
                prioridade,
                id
            ]
        );

        await registrarHistorico(conexao, {
            chamado_id: id,
            usuario_id: usuarioId,
            tipo_acao: "EDICAO",
            observacao: "Dados do chamado alterados pelo solicitante.",
            dados_anteriores: dadosAnteriores,
            dados_novos: dadosNovos,
            status_resultante: chamadoAnterior.status
        });

        await conexao.commit();

        return buscarChamadoPorId(id);
    } catch (error) {
        await conexao.rollback();
        throw error;
    } finally {
        conexao.release();
    }
}


export async function possuiHistorico(chamadoId) {
    const [resultado] = await db.execute(
        `SELECT id FROM historico_atendimentos WHERE chamado_id = ? LIMIT 1`,
        [chamadoId]
    );

    return resultado.length > 0;
}

export async function excluirChamado(id) {
    const [resultado] = await db.execute(
        `DELETE FROM chamados WHERE id = ?`,
        [id]
    );

    return resultado.affectedRows > 0;
}
