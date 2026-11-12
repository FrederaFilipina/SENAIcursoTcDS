
import { Router } from "express";

import {
    cadastrar,
    listar,
    buscarPorId,
    atualizar,
    excluir
} from "../controllers/chamadoController.js";

import {
    atribuir,
    registrar,
    historico
} from "../controllers/atendimentoController.js";

import {
    autenticarToken,
    autorizarPerfil
} from "../middlewares/authMiddleware.js";

import {
    validarId,
    validarAberturaChamado,
    validarEdicaoChamado,
    validarAtendimento
} from "../middlewares/validacaoMiddleware.js";

const router = Router();

// Todas as rotas exigem autenticação.
router.use(autenticarToken);

// Cadastro de chamados.
router.post(
    "/",
    autorizarPerfil("Solicitante"),
    validarAberturaChamado,
    cadastrar
);

// Listagem de chamados.
// O Service deve retornar todos para Técnico e apenas os próprios para Solicitante.
router.get(
    "/",
    listar
);

// Consulta de um chamado específico.
router.get(
    "/:id",
    validarId,
    buscarPorId
);

// Edição de chamados.
router.put(
    "/:id",
    validarId,
    validarEdicaoChamado,
    atualizar
);

// Exclusão de chamados.
router.delete(
    "/:id",
    validarId,
    excluir
);

// Técnico assume um chamado.
router.patch(
    "/:id/atribuir",
    validarId,
    autorizarPerfil("Técnico"),
    atribuir
);

// Técnico registra atendimento ou finaliza chamado.
router.post(
    "/:id/atendimentos",
    validarId,
    autorizarPerfil("Técnico"),
    validarAtendimento,
    registrar
);

// Consulta do histórico.
// O Service verifica o perfil e a propriedade do chamado.
router.get(
    "/:id/historico",
    validarId,
    historico
);

export default router;
