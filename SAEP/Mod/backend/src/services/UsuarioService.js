import bcrypt from 'bcrypt';
import * as usuarioRepository from '../repositories/usuarioRepository.js';

function erroComStatus(mensagem, status) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

function validarId(id) {
    const numero = Number(id);
    if (!Number.isInteger(numero) || numero <= 0) {
        throw erroComStatus('ID inválido.', 400);
    }
    return numero;
}

export async function listarUsuarios() {
    return usuarioRepository.listarTodos();
}

export async function obterUsuario(id) {
    const usuario = await usuarioRepository.buscarPorId(validarId(id));
    if (!usuario) throw erroComStatus('Usuário não encontrado.', 404);
    return usuario;
}

export async function criarUsuario({ nome, email, senha }) {
    if (!nome || !email || !senha) throw erroComStatus('Nome, e-mail e senha são obrigatórios.', 400);
    if (String(senha).length < 6) throw erroComStatus('A senha deve possuir pelo menos 6 caracteres.', 400);
    const emailNormalizado = String(email).trim().toLowerCase();
    if (await usuarioRepository.buscarPorEmail(emailNormalizado)) {
        throw erroComStatus('Este e-mail já está cadastrado.', 409);
    }
    const senhaHash = await bcrypt.hash(String(senha), 10);
    const id = await usuarioRepository.criar({
        nome: String(nome).trim(),
        email: emailNormalizado,
        senha: senhaHash
    });
    return obterUsuario(id);
}

export async function atualizarUsuario(id, { nome, email }) {
    const usuarioId = validarId(id);
    await obterUsuario(usuarioId);
    if (!nome || !email) throw erroComStatus('Nome e e-mail são obrigatórios.', 400);
    const emailNormalizado = String(email).trim().toLowerCase();
    const emailExistente = await usuarioRepository.buscarPorEmail(emailNormalizado);
    if (emailExistente && Number(emailExistente.id) !== usuarioId) {
        throw erroComStatus('Este e-mail já está cadastrado por outro usuário.', 409);
    }
    await usuarioRepository.atualizar(usuarioId, { nome: String(nome).trim(), email: emailNormalizado });
    return obterUsuario(usuarioId);
}

export async function excluirUsuario(id) {
    const usuarioId = validarId(id);
    const excluido = await usuarioRepository.excluir(usuarioId);
    if (!excluido) throw erroComStatus('Usuário não encontrado.', 404);
}
