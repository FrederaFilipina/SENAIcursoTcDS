import * as usuarioService from '../services/usuarioService.js';

export async function listar(req, res, next) {
    try {
        return res.status(200).json(await usuarioService.listarUsuarios());
    } catch (erro) { next(erro); }
}

export async function buscarPorId(req, res, next) {
    try {
        return res.status(200).json(await usuarioService.obterUsuario(req.params.id));
    } catch (erro) { next(erro); }
}

export async function criar(req, res, next) {
    try {
        const usuario = await usuarioService.criarUsuario(req.body);
        return res.status(201).json({ mensagem: 'Usuário criado com sucesso.', usuario });
    } catch (erro) { next(erro); }
}

export async function atualizar(req, res, next) {
    try {
        const usuario = await usuarioService.atualizarUsuario(req.params.id, req.body);
        return res.status(200).json({ mensagem: 'Usuário atualizado com sucesso.', usuario });
    } catch (erro) { next(erro); }
}

export async function excluir(req, res, next) {
    try {
        await usuarioService.excluirUsuario(req.params.id);
        return res.status(200).json({ mensagem: 'Usuário excluído com sucesso.' });
    } catch (erro) { next(erro); }
}
