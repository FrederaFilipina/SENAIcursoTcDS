import * as authService from '../services/authService.js';

export async function registrar(req, res, next) {
    try {
        const usuario = await authService.registrar(req.body);
        return res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso.', usuario });
    } catch (erro) {
        next(erro);
    }
}

export async function login(req, res, next) {
    try {
        const resultado = await authService.login(req.body);
        return res.status(200).json({ mensagem: 'Login realizado com sucesso.', ...resultado });
    } catch (erro) {
        next(erro);
    }
}
