import { abrirChamado, consultarChamados, consultarChamadoPorId, editarChamado, removerChamado } from "../services/chamadoService.js";

function responderErro(res, error) {
  const mensagem = error.message || "Erro interno do servidor.";

  const errosDeValidacao = [
    "O assunto é obrigatório e deve ter até 150 caracteres.",
    "A descrição é obrigatória.",
    "Categoria inválida.",
    "Prioridade inválida.",
    "A categoria informada não existe."
  ];

  const errosDePermissao = [
    "Você não tem permissão para consultar este chamado.",
    "Você não tem permissão para editar este chamado.",
    "Você não tem permissão para excluir este chamado.",
    "Somente o solicitante pode editar nesta etapa.",
    "Somente o solicitante pode excluir nesta etapa."
  ];

  if (mensagem === "Chamado não encontrado.") {
    return res.status(404).json({ mensagem });
  }

  if (errosDeValidacao.includes(mensagem)) {
    return res.status(400).json({ mensagem });
  }

  if (errosDePermissao.includes(mensagem)) {
    return res.status(403).json({ mensagem });
  }

  if (
    mensagem.includes("Somente chamados") ||
    mensagem.includes("possui histórico")
  ) {
    return res.status(409).json({ mensagem });
  }

  console.error("Erro no gerenciamento de chamados:", error);

  return res.status(500).json({
    mensagem: "Erro interno ao processar a operação."
  });
}

export async function cadastrar(req, res) {
  try {
    const chamado = await abrirChamado(
      req.body,
      req.usuario.id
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
    const chamados = await consultarChamados(req.usuario);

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
