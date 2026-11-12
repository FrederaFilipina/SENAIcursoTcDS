function validarObjetoBody(req, res, next) {
  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({
      mensagem: "Corpo da requisição inválido."
    });
  }

  return next();
}

function validarCamposPermitidos(dados, camposPermitidos) {
  return Object.keys(dados).every((campo) =>
    camposPermitidos.includes(campo)
  );
}

export function validarId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      mensagem: "ID inválido."
    });
  }

  req.idValidado = id;

  return next();
}

export function validarAberturaChamado(req, res, next) {
  return validarObjetoBody(req, res, () => {
    const {
      assunto,
      descricao,
      categoria_id,
      prioridade
    } = req.body;

    if (
      !validarCamposPermitidos(req.body, [
        "assunto",
        "descricao",
        "categoria_id",
        "prioridade"
      ])
    ) {
      return res.status(400).json({
        mensagem: "A requisição contém campos não permitidos."
      });
    }

    if (
      typeof assunto !== "string" ||
      assunto.trim().length < 3 ||
      assunto.trim().length > 150
    ) {
      return res.status(400).json({
        mensagem: "O assunto deve possuir entre 3 e 150 caracteres."
      });
    }

    if (
      typeof descricao !== "string" ||
      descricao.trim().length < 10 ||
      descricao.trim().length > 2000
    ) {
      return res.status(400).json({
        mensagem: "A descrição deve possuir entre 10 e 2000 caracteres."
      });
    }

    if (
      !Number.isSafeInteger(Number(categoria_id)) ||
      Number(categoria_id) <= 0
    ) {
      return res.status(400).json({
        mensagem: "Categoria inválida."
      });
    }

    if (!["Baixa", "Média", "Alta"].includes(prioridade)) {
      return res.status(400).json({
        mensagem: "Prioridade inválida."
      });
    }

    return next();
  });
}

export function validarEdicaoChamado(req, res, next) {
  return validarObjetoBody(req, res, () => {
    const {
      assunto,
      descricao,
      categoria_id,
      prioridade
    } = req.body;

    if (
      !validarCamposPermitidos(req.body, [
        "assunto",
        "descricao",
        "categoria_id",
        "prioridade"
      ])
    ) {
      return res.status(400).json({
        mensagem: "A requisição contém campos não permitidos."
      });
    }

    if (
      typeof assunto !== "string" ||
      assunto.trim().length < 3 ||
      assunto.trim().length > 150
    ) {
      return res.status(400).json({
        mensagem: "Assunto inválido."
      });
    }

    if (
      typeof descricao !== "string" ||
      descricao.trim().length < 10 ||
      descricao.trim().length > 2000
    ) {
      return res.status(400).json({
        mensagem: "Descrição inválida."
      });
    }

    if (
      !Number.isSafeInteger(Number(categoria_id)) ||
      Number(categoria_id) <= 0
    ) {
      return res.status(400).json({
        mensagem: "Categoria inválida."
      });
    }

    if (!["Baixa", "Média", "Alta"].includes(prioridade)) {
      return res.status(400).json({
        mensagem: "Prioridade inválida."
      });
    }

    return next();
  });
}

export function validarAtendimento(req, res, next) {
  return validarObjetoBody(req, res, () => {
    const {
      observacao,
      solucao,
      status,
      data_hora_atendimento
    } = req.body;

    if (
      !validarCamposPermitidos(req.body, [
        "observacao",
        "solucao",
        "status",
        "data_hora_atendimento"
      ])
    ) {
      return res.status(400).json({
        mensagem: "A requisição contém campos não permitidos."
      });
    }

    if (
      typeof observacao !== "string" ||
      observacao.trim().length < 3 ||
      observacao.trim().length > 2000
    ) {
      return res.status(400).json({
        mensagem: "A observação deve possuir entre 3 e 2000 caracteres."
      });
    }

    if (!["Em atendimento", "Finalizado"].includes(status)) {
      return res.status(400).json({
        mensagem: "Status de atendimento inválido."
      });
    }

    if (
      solucao !== undefined &&
      solucao !== null &&
      typeof solucao !== "string"
    ) {
      return res.status(400).json({
        mensagem: "Formato de solução inválido."
      });
    }

    if (
      typeof solucao === "string" &&
      solucao.trim().length > 2000
    ) {
      return res.status(400).json({
        mensagem: "A solução deve ter no máximo 2000 caracteres."
      });
    }

    if (
      status === "Finalizado" &&
      (
        typeof solucao !== "string" ||
        solucao.trim().length < 5
      )
    ) {
      return res.status(400).json({
        mensagem: "Informe uma solução válida para finalizar o chamado."
      });
    }

    return next();
  });
}
