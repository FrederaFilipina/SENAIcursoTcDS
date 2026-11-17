import jwt from 'jsonwebtoken';

export default function autenticar(req, res, next) {
    const cabecalho = req.headers.authorization;
    if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
        return res.status(401).json({ mensagem: 'Token de autenticação não informado.' });
    }
    const token = cabecalho.split(' ')[1];
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 20 || process.env.JWT_SECRET.startsWith('SUBSTITUA_')) {
        return res.status(500).json({ mensagem: 'JWT_SECRET não está configurada corretamente.' });
    }
    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        return next();
    } catch {
        return res.status(401).json({ mensagem: 'Token inválido ou expirado.' });
    }
}
