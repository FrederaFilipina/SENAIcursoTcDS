export function tratarErro(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res.status(status).json({
    mensagem: status === 500 ? 'Ocorreu um erro interno.' : err.message
  });
}
