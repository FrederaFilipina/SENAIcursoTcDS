export default function tratarErros(erro, req, res, next) {
    console.error(erro);
    if (erro.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ mensagem: 'Já existe um cadastro com esses dados.' });
    }
    const status = erro.status || 500;
    return res.status(status).json({
        mensagem: status === 500 ? 'Erro interno do servidor.' : erro.message
    });
}
