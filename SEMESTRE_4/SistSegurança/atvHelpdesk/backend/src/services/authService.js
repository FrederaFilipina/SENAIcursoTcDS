import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { buscarPorEmail, buscarPorId, criarUsuario } from "../repositories/usuarioRepository.js";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error(
        "JWT_SECRET deve possuir pelo menos 32 caracteres."
    );
}

const ALGORITMO_JWT = "HS256";

export async function cadastrar(nome, email, senha) {
    if (
        typeof nome !== "string" ||
        typeof email !== "string" ||
        typeof senha !== "string"
    ) {
        throw new Error("Informe dados válidos para o cadastro.");
    }

    const nomeNormalizado = nome.trim();
    const emailNormalizado = email.trim().toLowerCase();

    if (!nomeNormalizado || !emailNormalizado || !senha) {
        throw new Error("Preencha todos os campos.");
    }

    if (nomeNormalizado.length < 3 || nomeNormalizado.length > 100) {
        throw new Error(
            "O nome deve possuir entre 3 e 100 caracteres."
        );
    }

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado) ||
        emailNormalizado.length > 150
    ) {
        throw new Error("Informe um e-mail válido.");
    }

    if (
        senha.length < 8 ||
        Buffer.byteLength(senha, "utf8") > 72
    ) {
        throw new Error(
            "A senha deve possuir pelo menos 8 caracteres e no máximo 72 bytes."
        );
    }

    const usuarioExistente = await buscarPorEmail(emailNormalizado);

    if (usuarioExistente) {
        throw new Error("Este e-mail já está cadastrado.");
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const id = await criarUsuario(
        nomeNormalizado,
        emailNormalizado,
        senhaHash
    );

    return {
        id,
        nome: nomeNormalizado,
        email: emailNormalizado,
        perfil: "Solicitante"
    };
}

export async function autenticar(email, senha) {
    if (
        typeof email !== "string" ||
        typeof senha !== "string" ||
        !email.trim() ||
        !senha
    ) {
        throw new Error("Informe o e-mail e a senha.");
    }

    const emailNormalizado = email.trim().toLowerCase();

    const usuario = await buscarPorEmail(emailNormalizado);

    if (!usuario) {
        throw new Error("E-mail ou senha inválidos.");
    }

    const senhaValida = await bcrypt.compare(
        senha,
        usuario.senha_hash
    );

    if (!senhaValida) {
        throw new Error("E-mail ou senha inválidos.");
    }

    const token = jwt.sign(
        {
            id: Number(usuario.id),
            perfil: usuario.perfil
        },
        JWT_SECRET,
        {
            algorithm: ALGORITMO_JWT,
            expiresIn: "1h"
        }
    );

    return {
        token,
        usuario: {
            id: Number(usuario.id),
            nome: usuario.nome,
            email: usuario.email,
            perfil: usuario.perfil
        }
    };
}

export async function consultarUsuario(id) {
    const usuarioId = Number(id);

    if (
        !Number.isSafeInteger(usuarioId) ||
        usuarioId <= 0
    ) {
        throw new Error("ID de usuário inválido.");
    }

    const usuario = await buscarPorId(usuarioId);

    if (!usuario) {
        throw new Error("Usuário não encontrado.");
    }

    return usuario;
}
