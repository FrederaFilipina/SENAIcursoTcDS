import * as service from "../services/denunciasService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const criar = asyncHandler(async (req, res) =>
  res.status(201).json(await service.criar(req.usuario.id, req.body))
);
export const listarMinhas = asyncHandler(async (req, res) =>
  res.json(await service.listarMinhas(req.usuario.id))
);
export const listarTodas = asyncHandler(async (req, res) =>
  res.json(await service.listarTodas())
);
export const atualizarStatus = asyncHandler(async (req, res) =>
  res.json(await service.atualizarStatus(req.params.id, req.body, req.usuario.id))
);
