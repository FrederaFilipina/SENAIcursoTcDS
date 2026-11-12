import bcrypt from "bcryptjs";
import { buscarPorEmail, buscarPorId, listarUsuarios, atualizarUsuario } from "../repositories/usuarioRepository.js";

export async function consultarUsuarios() {
    return await listarUsuarios();
}

export async function consultarUsuarioPorId(id) {
    const usuarioId = Number(id);

    if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
        throw new Error("ID de usuário inválido.");
    }

    const usuario = await buscarPorId(usuarioId);

    if (!usuario) {
        throw new Error("Usuário não encontrado.");
    }

    return usuario;
}

export async function atualizarDadosUsuario(id, dados) {
    const usuarioId = Number(id);

    if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
        throw new Error("ID de usuário inválido.");
    }

    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        throw new Error("Informe dados válidos para atualização.");
    }

    const usuarioAtual = await buscarPorId(usuarioId);

    if (!usuarioAtual) {
        throw new Error("Usuário não encontrado.");
    }

    let nome = usuarioAtual.nome;

    if (dados.nome !== undefined) {
        if (typeof dados.nome !== "string") {
            throw new Error("Informe um nome válido.");
        }

        nome = dados.nome.trim();

        if (nome.length < 3 || nome.length > 100) {
            throw new Error(
                "O nome deve possuir entre 3 e 100 caracteres."
            );
        }
    }

    let email = usuarioAtual.email;

    if (dados.email !== undefined) {
        if (typeof dados.email !== "string") {
            throw new Error("Informe um e-mail válido.");
        }

        email = dados.email.trim().toLowerCase();

        if (
            email.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            throw new Error("Informe um e-mail válido.");
        }

        const usuarioComEmail = await buscarPorEmail(email);

        if (
            usuarioComEmail &&
            Number(usuarioComEmail.id) !== usuarioId
        ) {
            throw new Error("Este e-mail já está cadastrado.");
        }
    }

    let senhaHash = usuarioAtual.senha_hash;

    if (dados.senha !== undefined && dados.senha !== "") {
        if (typeof dados.senha !== "string") {
            throw new Error("Informe uma senha válida.");
        }

        if (
            dados.senha.length < 8 ||
            Buffer.byteLength(dados.senha, "utf8") > 72
        ) {
            throw new Error(
                "A senha deve possuir pelo menos 8 caracteres e no máximo 72 bytes."
            );
        }

        senhaHash = await bcrypt.hash(dados.senha, 10);
    }

    return await atualizarUsuario(
        usuarioId,
        nome,
        email,
        senhaHash
    );
}
