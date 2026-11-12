import { abrirChamado, consultarChamados, consultarChamadoPorId, editarChamado, removerChamado } from "../services/chamadoService.js";

function responderErro(res, error) {
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error("Erro no gerenciamento de chamados:", error);
  return res.status(status).json({ mensagem: status === 500 ? "Erro interno ao processar a operação." : error.message });
}

export async function cadastrar(req, res) {
  try {
    const chamado = await abrirChamado(
      req.body,
      req.usuario
    );

    return res.status(201).json({
      mensagem: "Chamado aberto com sucesso.",
      chamado
    });
  } catch (error) {
    return responderErro(res, error);
  }
}

export async function listar(req, res) {
  try {
    const chamados = await consultarChamados(req.usuario, String(req.query.busca || '').trim());

    return res.status(200).json(chamados);
  } catch (error) {
    return responderErro(res, error);
  }
}

export async function buscarPorId(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        mensagem: "ID do chamado inválido."
      });
    }

    const chamado = await consultarChamadoPorId(
      id,
      req.usuario
    );

    return res.status(200).json(chamado);
  } catch (error) {
    return responderErro(res, error);
  }
}

export async function atualizar(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        mensagem: "ID do chamado inválido."
      });
    }

    const chamado = await editarChamado(
      id,
      req.body,
      req.usuario
    );

    return res.status(200).json({
      mensagem: "Chamado atualizado com sucesso.",
      chamado
    });
  } catch (error) {
    return responderErro(res, error);
  }
}

export async function excluir(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        mensagem: "ID do chamado inválido."
      });
    }

    await removerChamado(id, req.usuario);

    return res.status(200).json({
      mensagem: "Chamado excluído com sucesso."
    });
  } catch (error) {
    return responderErro(res, error);
  }
}
