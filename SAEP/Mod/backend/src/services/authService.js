import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as authRepository from '../repositories/authRepository.js';

function obterChaveJWT() {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 20 || process.env.JWT_SECRET.startsWith('SUBSTITUA_')) {
        throw new Error('Configure uma JWT_SECRET válida no arquivo .env (mínimo de 20 caracteres).');
    }
    return process.env.JWT_SECRET;
}

export async function registrar({ nome, email, senha }) {
    if (!nome || !email || !senha) {
        const erro = new Error('Nome, e-mail e senha são obrigatórios.');
        erro.status = 400;
        throw erro;
    }
    if (String(senha).length < 6) {
        const erro = new Error('A senha deve possuir pelo menos 6 caracteres.');
        erro.status = 400;
        throw erro;
    }
    const emailNormalizado = String(email).trim().toLowerCase();
    const existente = await authRepository.buscarPorEmail(emailNormalizado);
    if (existente) {
        const erro = new Error('Este e-mail já está cadastrado.');
        erro.status = 409;
        throw erro;
    }
    const senhaHash = await bcrypt.hash(String(senha), 10);
    const id = await authRepository.criarUsuario({
        nome: String(nome).trim(),
        email: emailNormalizado,
        senha: senhaHash
    });
    return { id, nome: String(nome).trim(), email: emailNormalizado };
}

export async function login({ email, senha }) {
    if (!email || !senha) {
        const erro = new Error('E-mail e senha são obrigatórios.');
        erro.status = 400;
        throw erro;
    }
    const usuario = await authRepository.buscarPorEmail(String(email).trim().toLowerCase());
    if (!usuario || !(await bcrypt.compare(String(senha), usuario.senha))) {
        const erro = new Error('E-mail ou senha inválidos.');
        erro.status = 401;
        throw erro;
    }
    const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        obterChaveJWT(),
        { expiresIn: '2h' }
    );
    return {
        token,
        usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
    };
}
