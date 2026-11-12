
import { db } from "../config/database.js";

// Registra uma ação no histórico do chamado.
export async function registrarHistorico(conexao, dados) {
    const {
        chamado_id,
        usuario_id,
        tecnico_id = null,
        tipo_acao,
        observacao = null,
        solucao = null,
        dados_anteriores = null,
        dados_novos = null,
        status_resultante
    } = dados;

    // Valida os campos obrigatórios.
    if (!chamado_id || !usuario_id || !tipo_acao || !status_resultante) {
        const error = new Error(
            "Dados obrigatórios para registrar o histórico não informados."
        );
        error.status = 400;
        throw error;
    }

    await conexao.execute(
        `INSERT INTO historico_atendimentos (
            chamado_id,
            usuario_id,
            tecnico_id,
            tipo_acao,
            data_hora_atendimento,
            observacao,
            solucao,
            dados_anteriores,
            dados_novos,
            status_resultante
        ) VALUES (?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?)`,
        [
            chamado_id,
            usuario_id,
            tecnico_id,
            tipo_acao,
            observacao,
            solucao,
            dados_anteriores === null
                ? null
                : JSON.stringify(dados_anteriores),
            dados_novos === null
                ? null
                : JSON.stringify(dados_novos),
            status_resultante
        ]
    );
}

// Consulta o histórico de um chamado em ordem cronológica.
export async function listarHistoricoPorChamado(chamadoId) {
    const [resultado] = await db.execute(
        `SELECT
            h.id,
            h.chamado_id,
            h.usuario_id,
            u.nome AS usuario,
            u.perfil AS perfil_usuario,
            h.tecnico_id,
            t.nome AS tecnico,
            h.tipo_acao,
            h.data_hora_atendimento,
            h.observacao,
            h.solucao,
            h.dados_anteriores,
            h.dados_novos,
            h.status_resultante
        FROM historico_atendimentos h
        LEFT JOIN usuarios u ON u.id = h.usuario_id
        LEFT JOIN usuarios t ON t.id = h.tecnico_id
        WHERE h.chamado_id = ?
        ORDER BY
            h.data_hora_atendimento ASC,
            h.id ASC`,
        [chamadoId]
    );

    // Normaliza os campos JSON para objetos JavaScript.
    return resultado.map((registro) => ({
        ...registro,
        dados_anteriores:
            typeof registro.dados_anteriores === "string"
                ? JSON.parse(registro.dados_anteriores)
                : registro.dados_anteriores,

        dados_novos:
            typeof registro.dados_novos === "string"
                ? JSON.parse(registro.dados_novos)
                : registro.dados_novos
    }));
}
