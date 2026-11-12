export function exigirAutenticacao(req, res, next) {
  if (!req.session?.usuario) {
    return res.status(401).json({ mensagem: 'Sessão expirada ou usuário não autenticado.' });
  }
  req.usuario = req.session.usuario;
  next();
}

export function exigirAdministrador(req, res, next) {
  if (req.usuario?.perfil !== 'Administrador') {
    return res.status(403).json({ mensagem: 'Apenas administradores podem realizar esta operação.' });
  }
  next();
}
