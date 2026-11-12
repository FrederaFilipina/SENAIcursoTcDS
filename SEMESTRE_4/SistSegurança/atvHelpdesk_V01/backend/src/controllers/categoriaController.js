
import {
    consultarCategorias,
    consultarCategoriaPorId,
    cadastrarCategoria,
    editarCategoria,
    removerCategoria
} from "../services/categoriaService.js";

function validarId(id) {
    const idNumerico = Number(id);

    if (!Number.isSafeInteger(idNumerico) || idNumerico <= 0) {
        return null;
    }

    return idNumerico;
}

function tratarErroCategoria(error, res, operacao) {
    console.error(`Erro ao ${operacao} categoria:`, error);

    if (error.message === "Categoria não encontrada.") {
        return res.status(404).json({
            mensagem: error.message
        });
    }

    if (
        error.message === "ID da categoria inválido." ||
        error.message === "O nome da categoria é obrigatório." ||
        error.message === "A descrição da categoria deve ser um texto."
    ) {
        return res.status(400).json({
            mensagem: error.message
        });
    }

    if (
        error.message === "Já existe uma categoria com esse nome." ||
        error.code === "ER_DUP_ENTRY" ||
        error.code === "ER_ROW_IS_REFERENCED_2" ||
        error.code === "ER_ROW_IS_REFERENCED"
    ) {
        const mensagem = error.code === "ER_DUP_ENTRY"
            ? "Já existe uma categoria com esse nome."
            : error.code
                ? "Não é possível excluir uma categoria vinculada a chamados."
                : error.message;

        return res.status(409).json({
            mensagem
        });
    }

    return res.status(500).json({
        mensagem: "Erro interno ao processar a operação."
    });
}

export async function listar(req, res) {
    try {
        const categorias = await consultarCategorias();

        return res.status(200).json({
            categorias
        });

    } catch (error) {
        return tratarErroCategoria(error, res, "listar");
    }
}

export async function buscarPorId(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID de categoria inválido."
            });
        }

        const categoria = await consultarCategoriaPorId(id);

        return res.status(200).json({
            categoria
        });

    } catch (error) {
        return tratarErroCategoria(error, res, "consultar");
    }
}

export async function cadastrar(req, res) {
    try {
        const { nome, descricao } = req.body ?? {};

        const categoria = await cadastrarCategoria(nome, descricao);

        return res.status(201).json({
            mensagem: "Categoria cadastrada com sucesso!",
            categoria
        });

    } catch (error) {
        return tratarErroCategoria(error, res, "cadastrar");
    }
}

export async function atualizar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID de categoria inválido."
            });
        }

        const { nome, descricao } = req.body ?? {};

        const categoria = await editarCategoria(id, nome, descricao);

        return res.status(200).json({
            mensagem: "Categoria atualizada com sucesso!",
            categoria
        });

    } catch (error) {
        return tratarErroCategoria(error, res, "atualizar");
    }
}

export async function excluir(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID de categoria inválido."
            });
        }

        const resultado = await removerCategoria(id);

        return res.status(200).json(resultado);

    } catch (error) {
        return tratarErroCategoria(error, res, "excluir");
    }
}
