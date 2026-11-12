import { listarCategorias, buscarPorId, buscarPorNome, criarCategoria, atualizarCategoria, excluirCategoria } from "../repositories/categoriaRepository.js";

function validarId(id) {
    const idNumerico = Number(id);

    if (!Number.isSafeInteger(idNumerico) || idNumerico <= 0) {
        throw new Error("ID da categoria inválido.");
    }

    return idNumerico;
}

function validarNome(nome) {
    if (typeof nome !== "string" || !nome.trim()) {
        throw new Error("O nome da categoria é obrigatório.");
    }

    return nome.trim();
}

function validarDescricao(descricao) {
    if (descricao === undefined || descricao === null) {
        return null;
    }

    if (typeof descricao !== "string") {
        throw new Error("A descrição da categoria deve ser um texto.");
    }

    return descricao.trim() || null;
}

export async function consultarCategorias() {
    return listarCategorias();
}


export async function consultarCategoriaPorId(id) {
    const idNumerico = validarId(id);

    const categoria = await buscarPorId(idNumerico);

    if (!categoria) {
        throw new Error("Categoria não encontrada.");
    }

    return categoria;
}


export async function cadastrarCategoria(nome, descricao) {
    nome = validarNome(nome);
    descricao = validarDescricao(descricao);

    const categoriaExistente = await buscarPorNome(nome);

    if (categoriaExistente) {
        throw new Error("Já existe uma categoria com esse nome.");
    }

    const id = await criarCategoria(nome, descricao);

    return await buscarPorId(id);
}


export async function editarCategoria(id, nome, descricao) {
    const idNumerico = validarId(id);

    nome = validarNome(nome);
    descricao = validarDescricao(descricao);

    const categoria = await buscarPorId(idNumerico);

    if (!categoria) {
        throw new Error("Categoria não encontrada.");
    }

    const categoriaExistente = await buscarPorNome(nome);

    if (
        categoriaExistente &&
        categoriaExistente.id !== idNumerico
    ) {
        throw new Error("Já existe uma categoria com esse nome.");
    }

    return await atualizarCategoria(
        idNumerico,
        nome,
        descricao
    );
}


export async function removerCategoria(id) {
    const idNumerico = validarId(id);

    const categoria = await buscarPorId(idNumerico);

    if (!categoria) {
        throw new Error("Categoria não encontrada.");
    }

    const excluida = await excluirCategoria(idNumerico);

    if (!excluida) {
        throw new Error("Não foi possível excluir a categoria.");
    }

    return {
        mensagem: "Categoria excluída com sucesso."
    };
}
